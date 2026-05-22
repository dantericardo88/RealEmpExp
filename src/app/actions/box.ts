"use server";

import { createClient, createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import { notifyAdminsOfOrder } from "@/lib/sms";

export async function createBoxSelection(params: {
  menuWindowId: string;
  subscriptionId?: string;
  planDraftId?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("box_selections")
    .insert({
      user_id: user.id,
      menu_window_id: params.menuWindowId,
      subscription_id: params.subscriptionId ?? null,
      plan_draft_id: params.planDraftId ?? null,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  return { data };
}

export async function addSlotToBox(params: {
  boxSelectionId: string;
  slotIndex: number;
  productId: string;
  isAutoFilled?: boolean;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Verify ownership via RLS-protected query
  const { data: box } = await supabase
    .from("box_selections")
    .select("id")
    .eq("id", params.boxSelectionId)
    .eq("user_id", user.id)
    .single();

  if (!box) return { error: "Box not found" };

  // Use service client to bypass box_slots RLS (ownership verified above)
  const admin = await createServiceClient();
  const { error } = await admin.from("box_slots").upsert({
    box_selection_id: params.boxSelectionId,
    slot_index: params.slotIndex,
    product_id: params.productId,
    is_auto_filled: params.isAutoFilled ?? false,
  });

  if (error) return { error: error.message };
  return { success: true };
}

export async function removeSlotFromBox(params: {
  boxSelectionId: string;
  slotIndex: number;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Verify ownership
  const { data: box } = await supabase
    .from("box_selections")
    .select("id")
    .eq("id", params.boxSelectionId)
    .eq("user_id", user.id)
    .single();

  if (!box) return { error: "Box not found" };

  // Use service client to bypass box_slots RLS (ownership verified above)
  const admin = await createServiceClient();
  const { error } = await admin
    .from("box_slots")
    .delete()
    .eq("box_selection_id", params.boxSelectionId)
    .eq("slot_index", params.slotIndex);

  if (error) return { error: error.message };
  return { success: true };
}

export async function replaceAllSlots(params: {
  boxSelectionId: string;
  items: { productId: string; quantity: number }[];
  /** Complimentary 1oz salsas — 1 free per 3 empanadas in this box.
   *  Validated against actual slot count at commit time. Saved to
   *  box_selections.salsa_selections jsonb so the webhook can carry
   *  them forward each cycle alongside the empanada slots. */
  salsas?: { productId: string; quantity: number }[];
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Verify ownership via RLS-protected query
  const { data: box } = await supabase
    .from("box_selections")
    .select("id")
    .eq("id", params.boxSelectionId)
    .eq("user_id", user.id)
    .single();

  if (!box) return { error: "Box not found" };

  // Use service client for box_slots writes (ownership verified above)
  const admin = await createServiceClient();

  // Delete all existing slots
  await admin
    .from("box_slots")
    .delete()
    .eq("box_selection_id", params.boxSelectionId);

  // Expand items into individual slots
  const slots: { box_selection_id: string; slot_index: number; product_id: string; is_auto_filled: boolean }[] = [];
  let slotIndex = 0;
  for (const item of params.items) {
    for (let q = 0; q < item.quantity; q++) {
      slots.push({
        box_selection_id: params.boxSelectionId,
        slot_index: slotIndex++,
        product_id: item.productId,
        is_auto_filled: false,
      });
    }
  }

  if (slots.length > 0) {
    const { error } = await admin.from("box_slots").insert(slots);
    if (error) return { error: error.message };
  }

  // Persist salsa picks. Normalize to positive-quantity entries; final
  // count validation against empanada count happens in commitBox.
  const normalizedSalsas = (params.salsas ?? [])
    .filter((s) => s.quantity > 0)
    .map((s) => ({ productId: s.productId, quantity: s.quantity }));
  const { error: salsaErr } = await admin
    .from("box_selections")
    .update({ salsa_selections: normalizedSalsas })
    .eq("id", params.boxSelectionId);
  if (salsaErr) return { error: salsaErr.message };

  return { success: true, slotCount: slots.length };
}

/* Days to advance next_delivery_date by, per cadence. Always whole-week
 * multiples so deliveries stay on Wednesdays. Monthly = 4 weeks. */
const CADENCE_DAYS: Record<string, number> = {
  weekly: 7,
  biweekly: 14,
  monthly: 28,
};

/* Price per delivery, keyed by plan_size. Mirrors the map used in
 * subscription.ts / plan/page.tsx — a future refactor could centralize this. */
const PLAN_PRICE_CENTS: Record<number, number> = {
  12: 3599,
  24: 5999,
  36: 7999,
};

function addDaysIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function commitBox(boxSelectionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Get box + plan draft + linked subscription. We need the subscription to
  // know the delivery date and to roll it forward after committing.
  const { data: box } = await supabase
    .from("box_selections")
    .select("*, plan_draft:plan_drafts(*), subscription:subscriptions(*)")
    .eq("id", boxSelectionId)
    .eq("user_id", user.id)
    .single();

  if (!box) return { error: "Box not found" };

  const admin = await createServiceClient();
  const { count: slotCount } = await admin
    .from("box_slots")
    .select("*", { count: "exact", head: true })
    .eq("box_selection_id", boxSelectionId);

  const planDraft = (box as unknown as { plan_draft: { plan_size: number; price_per_delivery_cents: number } | null }).plan_draft;
  const subscription = (box as unknown as { subscription: { id: string; cadence: string; next_delivery_date: string | null; plan_size: number } | null }).subscription;
  const planSize = planDraft?.plan_size ?? subscription?.plan_size;
  const totalCents = planDraft?.price_per_delivery_cents ?? (planSize ? PLAN_PRICE_CENTS[planSize] : 0) ?? 0;

  if (planSize && slotCount !== planSize) {
    return { error: `Box requires exactly ${planSize} items, but has ${slotCount}` };
  }

  if (!subscription) {
    return { error: "Box is not linked to a subscription" };
  }
  if (!subscription.next_delivery_date) {
    return { error: "Subscription is missing a delivery date" };
  }

  // Validate complimentary salsa picks against the empanada count.
  // 1 free 1oz salsa per 3 empanadas, same rule as pickup orders.
  // Salsas are server-verified against the products table here so we
  // never trust the client-supplied selection.
  const rawSalsas = (box as unknown as { salsa_selections: { productId: string; quantity: number }[] | null }).salsa_selections ?? [];
  const salsaTotal = rawSalsas.reduce((sum, s) => sum + (s.quantity || 0), 0);
  const empanadaCount = slotCount ?? 0;
  const entitlement = Math.floor(empanadaCount / 3);
  if (salsaTotal > entitlement) {
    return { error: `Too many salsas — entitled to ${entitlement}, picked ${salsaTotal}` };
  }

  let salsaLineItems: { product_id: string; name: string; quantity: number; unit_price_cents: number; is_complimentary: true }[] = [];
  if (rawSalsas.length > 0) {
    const salsaIds = rawSalsas.map((s) => s.productId);
    const { data: salsaProducts, error: spErr } = await admin
      .from("products")
      .select("id, name, category")
      .in("id", salsaIds);
    if (spErr) return { error: spErr.message };

    const byId = new Map((salsaProducts ?? []).map((p) => [p.id, p]));
    for (const pick of rawSalsas) {
      const product = byId.get(pick.productId);
      if (!product) return { error: `Salsa ${pick.productId} not found` };
      if (product.category !== "salsa") {
        return { error: `${product.name} is not a salsa` };
      }
      if (!/\(1oz\)/i.test(product.name)) {
        return { error: `Only 1oz salsas are complimentary; ${product.name} is not eligible` };
      }
      salsaLineItems.push({
        product_id: product.id,
        name: product.name,
        quantity: pick.quantity,
        unit_price_cents: 0,
        is_complimentary: true,
      });
    }
  }

  // 1. Mark the box committed
  const { error: commitErr } = await supabase
    .from("box_selections")
    .update({ is_complete: true, is_committed: true })
    .eq("id", boxSelectionId);
  if (commitErr) return { error: commitErr.message };

  const deliveryDate = subscription.next_delivery_date;

  // 2. Create the order. Service client bypasses RLS so we can write the
  //    box_selection_id link in one shot. Idempotent on (box_selection_id):
  //    if the user re-commits, we don't double-create.
  // Note: empanada selections live in box_slots (joined via box_selection_id);
  // line_items here only carries the $0 complimentary salsa picks.
  const { data: existingOrder } = await admin
    .from("orders")
    .select("id")
    .eq("box_selection_id", boxSelectionId)
    .maybeSingle();

  let orderId = existingOrder?.id as string | undefined;
  if (!orderId) {
    const { data: order, error: orderErr } = await admin
      .from("orders")
      .insert({
        subscription_id: subscription.id,
        user_id: user.id,
        box_selection_id: boxSelectionId,
        delivery_date: deliveryDate,
        total_cents: totalCents,
        status: "pending",
        line_items: salsaLineItems,
      })
      .select("id")
      .single();
    if (orderErr) return { error: orderErr.message };
    const newOrderId = order.id as string;
    orderId = newOrderId;

    const { data: profile } = await admin
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();
    try {
      await notifyAdminsOfOrder(
        {
          orderId: newOrderId,
          type: "subscription_new",
          totalCents,
          customerName: profile?.full_name ?? null,
          when: deliveryDate,
        },
        admin
      );
    } catch (err) {
      console.error("[commitBox] notifyAdminsOfOrder failed:", err);
    }
  }

  // 3. Create a pending payment row. The Stripe webhook will flip status
  //    to "succeeded" when invoice.paid arrives for this subscription.
  const { data: existingPayment } = await admin
    .from("payments")
    .select("id")
    .eq("order_id", orderId)
    .maybeSingle();

  if (!existingPayment) {
    await admin.from("payments").insert({
      user_id: user.id,
      order_id: orderId,
      subscription_id: subscription.id,
      amount_cents: totalCents,
      status: "pending",
    });
  }

  // 4. Advance the subscription's next_delivery_date by the cadence so the
  //    Stripe invoice.paid handler knows when to schedule the NEXT order.
  const cadenceDays = CADENCE_DAYS[subscription.cadence] ?? 7;
  await admin
    .from("subscriptions")
    .update({ next_delivery_date: addDaysIso(deliveryDate, cadenceDays) })
    .eq("id", subscription.id);

  await emitEvent(
    createEvent({
      event_type: "BoxCompleted",
      producer_track: "track_5_box_composer",
      aggregate_type: "box_selection",
      aggregate_id: boxSelectionId,
      actor_id: user.id,
      role: "customer",
      payload: {
        box_selection_id: boxSelectionId,
        order_id: orderId,
        user_id: user.id,
        slot_count: slotCount ?? 0,
        delivery_date: deliveryDate,
      },
    }),
    supabase
  );

  return { success: true, orderId, deliveryDate };
}
