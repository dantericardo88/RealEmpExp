"use server";

import { createClient, createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated", supabase: null, user: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { error: "Unauthorized", supabase: null, user: null };
  }

  return { error: null, supabase, user };
}

/* Order detail for the Manage Order dialog. Returns everything the
 * kitchen / admin needs at a glance: customer info, items (empanadas
 * from box_slots for subscriptions, line_items for pickup), salsas,
 * payment status.
 *
 * Uses the service-role client for cross-user reads (box_slots,
 * payments, other users' profiles) because the per-user RLS policies
 * block admin access. requireAdmin() already verified the caller is
 * authorized to see all this data. */
export async function getOrderDetails(orderId: string) {
  const { error } = await requireAdmin();
  if (error) return { error };

  const admin = await createServiceClient();

  const { data: order, error: orderErr } = await admin
    .from("orders")
    .select("id, order_type, status, total_cents, created_at, pickup_at, delivery_date, line_items, box_selection_id, subscription_id, user_id")
    .eq("id", orderId)
    .maybeSingle();
  if (orderErr) return { error: orderErr.message };
  if (!order) return { error: "Order not found" };

  // Customer profile
  const { data: customer } = await admin
    .from("profiles")
    .select("id, email, full_name, phone")
    .eq("id", order.user_id)
    .maybeSingle();

  // Subscription metadata (for subscription orders)
  const subscription = order.subscription_id
    ? (await admin
        .from("subscriptions")
        .select("plan_size, cadence, status")
        .eq("id", order.subscription_id)
        .maybeSingle()).data
    : null;

  // Subscription empanadas come from box_slots. Aggregate by product so
  // the dialog shows "3 × Beef" rather than 3 individual rows.
  type ItemRow = { product_id: string; name: string; quantity: number; category: string; unit_price_cents: number };
  let subscriptionEmpanadas: ItemRow[] = [];
  if (order.order_type === "subscription" && order.box_selection_id) {
    const { data: slots } = await admin
      .from("box_slots")
      .select("product_id, product:products(name, category)")
      .eq("box_selection_id", order.box_selection_id);
    const counts = new Map<string, ItemRow>();
    for (const slot of slots ?? []) {
      const pid = slot.product_id as string;
      const prod = slot.product as unknown as { name?: string; category?: string } | null;
      const existing = counts.get(pid);
      if (existing) existing.quantity++;
      else counts.set(pid, {
        product_id: pid,
        name: prod?.name ?? "Empanada",
        category: prod?.category ?? "empanada",
        quantity: 1,
        unit_price_cents: 0,
      });
    }
    subscriptionEmpanadas = Array.from(counts.values());
  }

  // Enrich line_items with product name + category so the dialog can show
  // flavor names instead of UUIDs. line_items stores compact rows
  // {product_id, quantity, unit_price_cents}; everything else lives in
  // products and is joined here at display time.
  type RawLineItem = { product_id?: string; quantity?: number; unit_price_cents?: number; is_complimentary?: boolean };
  const rawLineItems = (order.line_items as RawLineItem[] | null) ?? [];
  const lineItemProductIds = rawLineItems.map((li) => li.product_id).filter((x): x is string => !!x);
  const { data: lineItemProducts } = lineItemProductIds.length > 0
    ? await admin.from("products").select("id, name, category").in("id", lineItemProductIds)
    : { data: [] };
  const productById = new Map(
    (lineItemProducts ?? []).map((p) => [p.id as string, { name: p.name as string, category: p.category as string }])
  );
  const enrichedLineItems: ItemRow[] = rawLineItems.map((li) => {
    const prod = li.product_id ? productById.get(li.product_id) : null;
    return {
      product_id: li.product_id ?? "",
      name: prod?.name ?? "Item",
      category: prod?.category ?? "unknown",
      quantity: li.quantity ?? 0,
      unit_price_cents: li.unit_price_cents ?? 0,
    };
  });

  // Latest payment row
  const { data: payment } = await admin
    .from("payments")
    .select("amount_cents, status, stripe_session_id, stripe_invoice_id, paid_at")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    order: {
      id: order.id,
      type: order.order_type,
      status: order.status,
      total_cents: order.total_cents,
      created_at: order.created_at,
      pickup_at: order.pickup_at,
      delivery_date: order.delivery_date,
      line_items: enrichedLineItems,
    },
    customer,
    subscription,
    empanadas: subscriptionEmpanadas,
    payment,
  };
}

// --- Products ---

export async function createProduct(params: {
  name: string;
  slug: string;
  shortDescription: string;
  proteinType: string;
  spiceLevel: string;
  priceCents: number;
  caloriesPerServing: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  isVegetarian: boolean;
  isKidFriendly: boolean;
  allergens: string[];
}) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { data, error: insertError } = await supabase
    .from("products")
    .insert({
      name: params.name,
      slug: params.slug,
      short_description: params.shortDescription,
      protein_type: params.proteinType,
      spice_level: params.spiceLevel,
      price_cents: params.priceCents,
      calories_per_serving: params.caloriesPerServing,
      protein_grams: params.proteinGrams,
      carbs_grams: params.carbsGrams,
      fat_grams: params.fatGrams,
      is_vegetarian: params.isVegetarian,
      is_kid_friendly: params.isKidFriendly,
      allergens: params.allergens,
    })
    .select()
    .single();

  if (insertError) return { error: insertError.message };
  return { data };
}

export async function archiveProduct(productId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("products")
    .update({ is_archived: true, is_active: false })
    .eq("id", productId);

  if (updateError) return { error: updateError.message };
  return { success: true };
}

export async function toggleProductActive(productId: string, isActive: boolean) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("products")
    .update({ is_active: isActive })
    .eq("id", productId);

  if (updateError) return { error: updateError.message };
  return { success: true };
}

// --- Menu Windows ---

export async function createMenuWindow(params: {
  name: string;
  startDate: string;
  endDate: string;
  cutoffAt: string;
}) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { data, error: insertError } = await supabase
    .from("menu_windows")
    .insert({
      name: params.name,
      start_date: params.startDate,
      end_date: params.endDate,
      cutoff_at: params.cutoffAt,
      status: "draft",
    })
    .select()
    .single();

  if (insertError) return { error: insertError.message };
  return { data };
}

export async function publishMenuWindow(menuWindowId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("menu_windows")
    .update({ status: "published" })
    .eq("id", menuWindowId)
    .eq("status", "draft");

  if (updateError) return { error: updateError.message };
  return { success: true };
}

export async function lockMenuWindow(menuWindowId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("menu_windows")
    .update({ status: "locked" })
    .eq("id", menuWindowId)
    .eq("status", "published");

  if (updateError) return { error: updateError.message };
  return { success: true };
}

// --- Promotions ---

export async function createPromotion(params: {
  code: string;
  name: string;
  discountType: string;
  discountValue: number;
  maxUses?: number;
  expiresAt?: string;
}) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { data, error: insertError } = await supabase
    .from("promotions")
    .insert({
      code: params.code.toUpperCase(),
      name: params.name,
      discount_type: params.discountType,
      discount_value: params.discountValue,
      max_uses: params.maxUses ?? null,
      expires_at: params.expiresAt ?? null,
      is_active: true,
    })
    .select()
    .single();

  if (insertError) return { error: insertError.message };
  return { data };
}

export async function togglePromotion(promotionId: string, isActive: boolean) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("promotions")
    .update({ is_active: isActive })
    .eq("id", promotionId);

  if (updateError) return { error: updateError.message };
  return { success: true };
}

// --- Support Tickets ---

const VALID_TICKET_STATUSES = ["open", "pending", "in-progress", "resolved", "closed"] as const;
const VALID_TICKET_PRIORITIES = ["low", "medium", "high", "urgent"] as const;

export async function updateTicketStatus(ticketId: string, status: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  if (!(VALID_TICKET_STATUSES as readonly string[]).includes(status)) {
    return { error: "Invalid status value" };
  }

  const updateData: Record<string, unknown> = { status };
  if (status === "resolved") updateData.resolved_at = new Date().toISOString();

  const { error: updateError } = await supabase
    .from("support_tickets")
    .update(updateData)
    .eq("id", ticketId);

  if (updateError) return { error: updateError.message };
  return { success: true };
}

export async function updateTicketPriority(ticketId: string, priority: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  if (!(VALID_TICKET_PRIORITIES as readonly string[]).includes(priority)) {
    return { error: "Invalid priority value" };
  }

  const { error: updateError } = await supabase
    .from("support_tickets")
    .update({ priority })
    .eq("id", ticketId);

  if (updateError) return { error: updateError.message };
  return { success: true };
}

// --- Orders ---

export async function updateOrderStatus(orderId: string, status: string) {
  const { error, supabase, user } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  // Read the previous status so we can emit a meaningful event and skip
  // touching status-specific timestamp columns when the status didn't
  // actually change (idempotent).
  const { data: existing } = await supabase
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .single();

  const previous = existing?.status as string | undefined;
  if (previous === status) return { success: true };

  // Map terminal statuses to their timestamp columns. The schema has
  // delivered_at, failed_at, skipped_at — set them to NOW() when the
  // status flips into the matching terminal state, and clear them on
  // any status change AWAY (so an accidental forward-then-rollback
  // doesn't leave a stale timestamp).
  const now = new Date().toISOString();
  const update: Record<string, unknown> = {
    status,
    delivered_at: status === "delivered" ? now : null,
    failed_at: status === "failed" ? now : null,
    skipped_at: status === "skipped" ? now : null,
  };

  const { error: updateError } = await supabase
    .from("orders")
    .update(update)
    .eq("id", orderId);

  if (updateError) return { error: updateError.message };

  await emitEvent(
    createEvent({
      event_type: "OrderStatusChanged",
      producer_track: "track_8_delivery",
      aggregate_type: "order",
      aggregate_id: orderId,
      actor_id: user!.id,
      role: "admin",
      payload: {
        order_id: orderId,
        old_status: previous ?? null,
        new_status: status,
      },
    }),
    supabase
  );

  return { success: true };
}

// --- Admin Subscriptions ---

export async function adminPauseSubscription(subscriptionId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("subscriptions")
    .update({ status: "paused", paused_at: new Date().toISOString() })
    .eq("id", subscriptionId)
    .eq("status", "active");

  if (updateError) return { error: updateError.message };
  return { success: true };
}

export async function adminResumeSubscription(subscriptionId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("subscriptions")
    .update({ status: "active", paused_at: null })
    .eq("id", subscriptionId)
    .eq("status", "paused");

  if (updateError) return { error: updateError.message };
  return { success: true };
}

export async function adminCancelSubscription(subscriptionId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { error: updateError } = await supabase
    .from("subscriptions")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("id", subscriptionId)
    .in("status", ["active", "paused"]);

  if (updateError) return { error: updateError.message };
  return { success: true };
}

// --- Menu Items (for View) ---

export async function getMenuWindowItems(menuWindowId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { data, error: fetchError } = await supabase
    .from("menu_items")
    .select("*, product:products(name, price_cents, spice_level)")
    .eq("menu_window_id", menuWindowId)
    .order("display_order", { ascending: true });

  if (fetchError) return { error: fetchError.message };
  return { data: data ?? [] };
}
