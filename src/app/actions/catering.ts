"use server";

import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import { notifyAdminsOfCateringLead } from "@/lib/sms";
import { CATERING_MIN_QUANTITY, tierCentsPerEmpanada } from "@/lib/limits";

const cateringLeadSchema = z.object({
  customerName: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email"),
  phone: z.string().trim().min(7, "Please enter a phone number").max(40),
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

  const { data: lead, error: insertErr } = await supabase
    .from("catering_leads")
    .insert({
      customer_name: parsed.data.customerName,
      email: parsed.data.email,
      phone: parsed.data.phone,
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
