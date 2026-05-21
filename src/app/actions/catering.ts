"use server";

import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import { notifyAdminsOfCateringLead } from "@/lib/sms";
import { CATERING_MIN_QUANTITY, tierCentsPerEmpanada } from "@/lib/limits";
import { validatePhone } from "@/lib/phone";
import { getStripeServer } from "@/lib/stripe/server";
import { appUrl, isCheckoutEnabled, isTaxEnabled } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const cateringLeadSchema = z.object({
  customerName: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z
    .string()
    .trim()
    .refine((v) => validatePhone(v).valid, {
      message: "Please enter a valid 10-digit Canadian or US phone number",
    }),
  items: z
    .array(
      z.object({
        productId: z.string().uuid("Invalid product id"),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Please pick at least one empanada"),
  eventDate: z.string().trim().min(1).optional().nullable(),
  location: z.string().trim().max(240).optional().nullable(),
  occasion: z.string().trim().max(80).optional().nullable(),
  dietaryNotes: z.string().trim().max(2000).optional().nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
});

export async function createCateringLead(input: z.infer<typeof cateringLeadSchema>) {
  // Rate limit: 5 submissions per IP per 15 minutes to block spam.
  const ip = await getClientIp();
  const rl = checkRateLimit(`catering:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      error: `Too many requests. Please try again in ${rl.retryAfterSeconds} seconds or call us directly.`,
    };
  }

  const parsed = cateringLeadSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createServiceClient();

  // Re-validate prices + names against the products table — never trust
  // the client. Same pattern as createPickupCheckoutSession.
  const productIds = parsed.data.items.map((i) => i.productId);
  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("id, name, price_cents")
    .in("id", productIds);
  if (prodErr) return { error: prodErr.message };

  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  const lineItems: {
    product_id: string;
    name: string;
    quantity: number;
    unit_price_cents: number;
  }[] = [];
  let totalQuantity = 0;
  for (const item of parsed.data.items) {
    const p = byId.get(item.productId);
    if (!p) return { error: `Product ${item.productId} not found` };
    if (item.quantity <= 0) continue;
    lineItems.push({
      product_id: p.id,
      name: p.name,
      quantity: item.quantity,
      unit_price_cents: p.price_cents,
    });
    totalQuantity += item.quantity;
  }
  if (lineItems.length === 0) {
    return { error: "Please pick at least one empanada" };
  }
  if (totalQuantity < CATERING_MIN_QUANTITY) {
    return {
      error: `Catering starts at ${CATERING_MIN_QUANTITY} empanadas. For smaller orders, please use our menu page.`,
    };
  }

  const tierCents = tierCentsPerEmpanada(totalQuantity);
  const estimateCents = totalQuantity * tierCents;

  const phoneE164 = validatePhone(parsed.data.phone);
  if (!phoneE164.valid) {
    return { error: phoneE164.reason };
  }

  const { data: lead, error: insertErr } = await supabase
    .from("catering_leads")
    .insert({
      customer_name: parsed.data.customerName,
      email: parsed.data.email,
      phone: phoneE164.e164,
      items: lineItems,
      total_quantity: totalQuantity,
      estimate_cents: estimateCents,
      event_date: parsed.data.eventDate || null,
      location: parsed.data.location || null,
      occasion: parsed.data.occasion || null,
      dietary_notes: parsed.data.dietaryNotes || null,
      message: parsed.data.message || null,
      status: "new",
    })
    .select("id")
    .single();
  if (insertErr) {
    console.error("[createCateringLead] insert failed:", insertErr);
    return { error: "Something went wrong. Please try again or call us directly." };
  }

  try {
    await emitEvent(
      createEvent({
        event_type: "CateringLeadCreated",
        producer_track: "track_2_marketing",
        aggregate_type: "catering_lead",
        aggregate_id: lead.id,
        actor_id: null,
        role: null,
        payload: {
          lead_id: lead.id,
          total_quantity: totalQuantity,
          estimate_cents: estimateCents,
          email: parsed.data.email,
          event_date: parsed.data.eventDate ?? null,
        },
      }),
      supabase
    );
  } catch (err) {
    console.error("[createCateringLead] emitEvent failed:", err);
  }

  try {
    await notifyAdminsOfCateringLead(
      {
        leadId: lead.id,
        customerName: parsed.data.customerName,
        email: parsed.data.email,
        totalQuantity,
        estimateCents,
        eventDate: parsed.data.eventDate || null,
      },
      supabase
    );
  } catch (err) {
    console.error("[createCateringLead] SMS notify failed:", err);
  }

  return { success: true, leadId: lead.id, estimateCents, totalQuantity };
}

/* ─────────────────────────────────────────────────────────────────────
 * Customer-facing payment: turn a quoted catering lead into a Stripe
 * Checkout session.
 *
 * Public — no auth. The lead ID in the URL (a long random UUID) is the
 * access token; whoever has the link can pay. Status must be 'quoted'
 * (admin-finalized) and payment_status must not already be 'paid'.
 *
 * Charges the revised totals if the admin set them, otherwise the
 * original estimate. The Stripe webhook flips payment_status to 'paid'
 * + status to 'won' on checkout.session.completed (idempotent via the
 * stripe_session_id partial-unique index from migration 00013).
 * ──────────────────────────────────────────────────────────────────── */

export async function createCateringQuoteCheckout(leadId: string) {
  if (!isCheckoutEnabled()) {
    return {
      error:
        "Online payment is temporarily unavailable while we finalize our payment system. Please call (416) 575-4421 to complete this catering order.",
    };
  }

  if (!leadId || typeof leadId !== "string") {
    return { error: "Missing quote ID" };
  }

  // Rate limit: 10 checkout attempts per IP per hour to prevent UUID enumeration.
  const ip = await getClientIp();
  const rl = checkRateLimit(`catering-checkout:${ip}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) {
    return { error: `Too many requests. Please try again in ${rl.retryAfterSeconds} seconds.` };
  }

  // Public-readable view via service client (RLS would otherwise block
  // an anonymous read of the leads table — only admins can SELECT).
  // Knowing the UUID is the access grant.
  const supabase = await createServiceClient();
  const { data: lead, error: leadErr } = await supabase
    .from("catering_leads")
    .select(
      "id, customer_name, email, phone, status, payment_status, items, total_quantity, estimate_cents, revised_items, revised_total_quantity, revised_estimate_cents, event_date"
    )
    .eq("id", leadId)
    .maybeSingle();
  if (leadErr) return { error: leadErr.message };
  if (!lead) return { error: "Quote not found" };

  if (lead.status !== "quoted" && lead.status !== "won") {
    return { error: "This quote is not ready to pay yet. We'll text you when it's finalized." };
  }
  if (lead.payment_status === "paid") {
    return { error: "This quote has already been paid." };
  }

  const items = (lead.revised_items as { product_id: string; name: string; quantity: number; unit_price_cents: number }[] | null) ?? (lead.items as { product_id: string; name: string; quantity: number; unit_price_cents: number }[]);
  const totalCents = lead.revised_estimate_cents ?? lead.estimate_cents;
  const totalQty = lead.revised_total_quantity ?? lead.total_quantity;
  if (!items?.length || !totalCents || totalCents <= 0) {
    return { error: "This quote has no items priced. Please contact us." };
  }

  const stripe = getStripeServer();

  // Single Stripe line item for the whole quote. We could expand into
  // per-flavor line items, but a single "Catering Order" line shows
  // cleaner on the receipt and matches how the admin negotiated the price.
  const taxOn = isTaxEnabled();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: lead.email,
    line_items: [
      {
        price_data: {
          currency: "cad",
          product_data: {
            name: `Real Empanada Catering — Quote #${lead.id.slice(0, 8).toUpperCase()}`,
            description: `${totalQty} empanadas`,
          },
          unit_amount: totalCents,
          tax_behavior: "exclusive",
        },
        quantity: 1,
      },
    ],
    ...(taxOn
      ? {
          automatic_tax: { enabled: true } as const,
          billing_address_collection: "required" as const,
        }
      : {}),
    success_url: `${appUrl()}/catering/quote/${lead.id}?paid=success`,
    cancel_url: `${appUrl()}/catering/quote/${lead.id}?paid=cancelled`,
    metadata: {
      order_type: "catering",
      catering_lead_id: lead.id,
      total_cents: String(totalCents),
      total_quantity: String(totalQty),
    },
  });

  await supabase
    .from("catering_leads")
    .update({
      payment_status: "pending",
      stripe_session_id: session.id,
    })
    .eq("id", lead.id);

  return { url: session.url };
}

