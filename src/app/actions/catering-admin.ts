"use server";

/* ─────────────────────────────────────────────────────────────────────
 * Admin-only catering lead operations.
 *
 * All actions in this file gate on profiles.role='admin' via the user's
 * auth context (RLS on catering_leads enforces this server-side, but
 * we double-check here so we can return clear error messages instead
 * of empty rows).
 * ──────────────────────────────────────────────────────────────────── */

import { z } from "zod";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import { notifyCustomerOfQuoteReady } from "@/lib/sms";
import { tierCentsPerEmpanada, CATERING_MIN_QUANTITY } from "@/lib/limits";
import { appUrl } from "@/lib/env";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Not authenticated" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return { ok: false as const, error: "Admins only" };
  }
  return { ok: true as const, userId: user.id };
}

const updateSchema = z.object({
  leadId: z.string().uuid(),
  status: z
    .enum(["new", "contacted", "quoted", "won", "lost"])
    .optional(),
  adminNotes: z.string().max(4000).nullable().optional(),
  revisedItems: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().nonnegative(),
      })
    )
    .optional(),
  fulfillmentStatus: z
    .enum(["pending", "prepared", "delivered"])
    .optional(),
});

export async function updateCateringLead(
  input: z.infer<typeof updateSchema>
) {
  const auth = await requireAdmin();
  if (!auth.ok) return { error: auth.error };

  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createServiceClient();

  const update: Record<string, unknown> = {};

  if (parsed.data.status !== undefined) {
    update.status = parsed.data.status;
  }
  if (parsed.data.adminNotes !== undefined) {
    update.admin_notes = parsed.data.adminNotes ?? null;
  }
  if (parsed.data.fulfillmentStatus !== undefined) {
    update.fulfillment_status = parsed.data.fulfillmentStatus;
    // Stamp the timestamp for the stage we're entering. Stepping
    // backwards (e.g. delivered → prepared to fix a mis-click) clears
    // the later stage's timestamp so the audit trail stays honest.
    const now = new Date().toISOString();
    if (parsed.data.fulfillmentStatus === "prepared") {
      update.prepared_at = now;
      update.delivered_at = null;
    } else if (parsed.data.fulfillmentStatus === "delivered") {
      // Delivering implies prep happened. If prepared_at is already
      // set (admin walked through the stages normally) preserve it;
      // if not (admin jumped pending → delivered) stamp it now too.
      const { data: current } = await supabase
        .from("catering_leads")
        .select("prepared_at")
        .eq("id", parsed.data.leadId)
        .single();
      update.delivered_at = now;
      update.prepared_at = current?.prepared_at ?? now;
    } else {
      // back to pending — clear both
      update.prepared_at = null;
      update.delivered_at = null;
    }
  }

  // Revising items: re-price against the products table, recompute the
  // tier-based estimate. Same pattern as createCateringLead — never
  // trust the client's prices.
  if (parsed.data.revisedItems !== undefined) {
    const filtered = parsed.data.revisedItems.filter((i) => i.quantity > 0);
    if (filtered.length === 0) {
      return { error: "Revised quote needs at least one empanada" };
    }
    const ids = filtered.map((i) => i.productId);
    const { data: products, error: prodErr } = await supabase
      .from("products")
      .select("id, name, price_cents")
      .in("id", ids);
    if (prodErr) return { error: prodErr.message };
    const byId = new Map((products ?? []).map((p) => [p.id, p]));

    const lineItems: { product_id: string; name: string; quantity: number; unit_price_cents: number }[] = [];
    let totalQty = 0;
    for (const item of filtered) {
      const p = byId.get(item.productId);
      if (!p) return { error: `Product ${item.productId} not found` };
      lineItems.push({
        product_id: p.id,
        name: p.name,
        quantity: item.quantity,
        unit_price_cents: p.price_cents,
      });
      totalQty += item.quantity;
    }
    if (totalQty < CATERING_MIN_QUANTITY) {
      return {
        error: `Revised quote must be at least ${CATERING_MIN_QUANTITY} empanadas`,
      };
    }

    const tierCents = tierCentsPerEmpanada(totalQty);
    update.revised_items = lineItems;
    update.revised_total_quantity = totalQty;
    update.revised_estimate_cents = totalQty * tierCents;
  }

  if (Object.keys(update).length === 0) {
    return { error: "Nothing to update" };
  }

  const { error: updateErr } = await supabase
    .from("catering_leads")
    .update(update)
    .eq("id", parsed.data.leadId);
  if (updateErr) return { error: updateErr.message };

  await emitEvent(
    createEvent({
      event_type: "CateringLeadUpdated",
      producer_track: "track_2_marketing",
      aggregate_type: "catering_lead",
      aggregate_id: parsed.data.leadId,
      actor_id: auth.userId,
      role: "admin",
      payload: { fields: Object.keys(update) },
    }),
    supabase
  );

  return { success: true };
}

/* ─────────────────────────────────────────────────────────────────────
 * Push the finalized quote to the customer.
 *
 * Transitions status → 'quoted', stamps quote_sent_at, sends an SMS to
 * the customer with their quote URL. Idempotent in spirit: re-running
 * sends a fresh SMS and updates quote_sent_at, useful when a customer
 * didn't receive the first text.
 *
 * Pre-condition: the lead has revised_items set (admin must enter a
 * finalized quote first). We don't auto-fall-back to original_items
 * because forgetting to revise is a more likely human error than
 * intending to send the original estimate as-is.
 * ──────────────────────────────────────────────────────────────────── */

const sendSchema = z.object({ leadId: z.string().uuid() });

export async function sendCateringQuote(input: z.infer<typeof sendSchema>) {
  const auth = await requireAdmin();
  if (!auth.ok) return { error: auth.error };

  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid lead ID" };

  const supabase = await createServiceClient();
  const { data: lead, error: leadErr } = await supabase
    .from("catering_leads")
    .select(
      "id, customer_name, phone, status, revised_items, revised_total_quantity, revised_estimate_cents"
    )
    .eq("id", parsed.data.leadId)
    .maybeSingle();
  if (leadErr) return { error: leadErr.message };
  if (!lead) return { error: "Lead not found" };

  if (!lead.revised_items || !lead.revised_estimate_cents || !lead.revised_total_quantity) {
    return {
      error: "Enter the revised quote (items + price) before sending. Customer should see the agreed-on numbers.",
    };
  }

  const quoteUrl = `${appUrl()}/catering/quote/${lead.id}`;
  const quoteNumber = lead.id.slice(0, 8).toUpperCase();

  const smsResult = await notifyCustomerOfQuoteReady({
    customerPhone: lead.phone,
    customerName: lead.customer_name,
    quoteNumber,
    totalQuantity: lead.revised_total_quantity,
    estimateCents: lead.revised_estimate_cents,
    quoteUrl,
  });

  // Whether or not the SMS succeeded, mark the quote as sent and stamp
  // the time. If the SMS failed, the admin gets a warning back so they
  // can copy the URL manually — but the lead state still reflects that
  // a quote has been authored and is ready for the customer.
  const update: Record<string, unknown> = {
    quote_sent_at: new Date().toISOString(),
  };
  if (lead.status === "new" || lead.status === "contacted") {
    update.status = "quoted";
  }
  await supabase
    .from("catering_leads")
    .update(update)
    .eq("id", lead.id);

  await emitEvent(
    createEvent({
      event_type: "CateringQuoteSent",
      producer_track: "track_2_marketing",
      aggregate_type: "catering_lead",
      aggregate_id: lead.id,
      actor_id: auth.userId,
      role: "admin",
      payload: {
        sms_ok: smsResult.ok,
        sms_reason: smsResult.ok ? null : smsResult.reason,
      },
    }),
    supabase
  );

  if (!smsResult.ok) {
    return {
      success: true,
      smsFailed: true,
      smsError: smsResult.reason,
      quoteUrl,
    };
  }
  return { success: true, smsFailed: false, quoteUrl };
}
