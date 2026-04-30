"use server";

import { createClient } from "@/lib/supabase/server";
import { getStripeServer } from "@/lib/stripe/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import { appUrl } from "@/lib/env";
import { MAX_PICKUP_QUANTITY } from "@/lib/limits";

export async function createCheckoutSession(params: {
  subscriptionId: string;
  planSize: number;
  priceCents: number;
  cadence: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const stripe = getStripeServer();

  // Get or create Stripe customer
  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id, email, full_name")
    .eq("id", user.id)
    .single();

  if (!profile) return { error: "Profile not found" };

  let customerId = profile.stripe_customer_id;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: profile.email,
      name: profile.full_name ?? undefined,
      metadata: { supabase_user_id: user.id },
    });
    customerId = customer.id;

    await supabase
      .from("profiles")
      .update({ stripe_customer_id: customerId })
      .eq("id", user.id);
  }

  // Map cadence to Stripe recurring interval
  const intervalMap: Record<string, { interval: "week" | "month"; interval_count: number }> = {
    weekly: { interval: "week", interval_count: 1 },
    biweekly: { interval: "week", interval_count: 2 },
    monthly: { interval: "month", interval_count: 1 },
  };

  const recurring = intervalMap[params.cadence] ?? intervalMap.weekly;
  const baseUrl = appUrl();

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [
      {
        price_data: {
          currency: "cad",
          product_data: {
            name: `Real Empanada — ${params.planSize} Pack`,
            description: `${params.planSize} empanadas per delivery`,
          },
          unit_amount: params.priceCents,
          recurring,
        },
        quantity: 1,
      },
    ],
    subscription_data: {
      metadata: {
        subscription_id: params.subscriptionId,
        supabase_user_id: user.id,
      },
    },
    success_url: `${baseUrl}/box?checkout=success`,
    cancel_url: `${baseUrl}/plan?checkout=cancelled`,
    metadata: {
      subscription_id: params.subscriptionId,
      supabase_user_id: user.id,
    },
  });

  await emitEvent(
    createEvent({
      event_type: "CheckoutSessionCreated",
      producer_track: "track_9_billing",
      aggregate_type: "subscription",
      aggregate_id: params.subscriptionId,
      actor_id: user.id,
      role: "customer",
      payload: {
        subscription_id: params.subscriptionId,
        stripe_session_id: session.id,
        plan_size: params.planSize,
      },
    }),
    supabase
  );

  return { url: session.url };
}

/* ─────────────────────────────────────────────────────────────
 * Pickup orders: one-shot purchase from /menu.
 *
 * Customer picks empanadas + a pickup datetime, then we hand them off
 * to Stripe Checkout in payment mode (not subscription). On webhook
 * completion, the order row is created and the customer can pick up
 * their box at the chosen time.
 * ──────────────────────────────────────────────────────────────── */

export async function createPickupCheckoutSession(params: {
  items: { productId: string; quantity: number }[];
  pickupAt: string; // ISO timestamp
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  if (!params.items.length) return { error: "Cart is empty" };
  if (!params.pickupAt) return { error: "Pickup time is required" };

  const pickupDate = new Date(params.pickupAt);
  if (Number.isNaN(pickupDate.getTime())) return { error: "Invalid pickup time" };
  if (pickupDate.getTime() < Date.now()) {
    return { error: "Pickup time must be in the future" };
  }

  // Look up products to get the authoritative price + name (don't trust
  // the client; products.csv is the source of truth).
  const productIds = params.items.map((i) => i.productId);
  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("id, name, price_cents")
    .in("id", productIds);
  if (prodErr) return { error: prodErr.message };

  const byId = new Map((products ?? []).map((p) => [p.id, p]));
  const lineItems: { productId: string; name: string; quantity: number; unitPriceCents: number }[] = [];
  let totalCents = 0;
  for (const item of params.items) {
    const product = byId.get(item.productId);
    if (!product) return { error: `Product ${item.productId} not found` };
    if (item.quantity <= 0) continue;
    lineItems.push({
      productId: product.id,
      name: product.name,
      quantity: item.quantity,
      unitPriceCents: product.price_cents,
    });
    totalCents += product.price_cents * item.quantity;
  }
  if (lineItems.length === 0) return { error: "Cart is empty" };

  const totalQuantity = lineItems.reduce((sum, li) => sum + li.quantity, 0);
  if (totalQuantity > MAX_PICKUP_QUANTITY) {
    return {
      error: `Pickup orders are limited to ${MAX_PICKUP_QUANTITY} empanadas. For larger orders, please visit our catering page.`,
    };
  }

  const stripe = getStripeServer();

  // Reuse / create a Stripe customer (same pattern as subscription checkout)
  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id, email, full_name")
    .eq("id", user.id)
    .single();
  if (!profile) return { error: "Profile not found" };

  let customerId = profile.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: profile.email,
      name: profile.full_name ?? undefined,
      metadata: { supabase_user_id: user.id },
    });
    customerId = customer.id;
    await supabase
      .from("profiles")
      .update({ stripe_customer_id: customerId })
      .eq("id", user.id);
  }

  const baseUrl = appUrl();

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "payment",
    line_items: lineItems.map((li) => ({
      price_data: {
        currency: "cad",
        product_data: { name: li.name },
        unit_amount: li.unitPriceCents,
      },
      quantity: li.quantity,
    })),
    success_url: `${baseUrl}/deliveries?pickup=success`,
    cancel_url: `${baseUrl}/menu?pickup=cancelled`,
    metadata: {
      order_type: "pickup",
      supabase_user_id: user.id,
      pickup_at: pickupDate.toISOString(),
      // Stripe metadata caps each value at 500 chars, so compact-encode the
      // line items as "id:qty:price,id:qty:price". Webhook decodes back.
      line_items: lineItems.map((li) => `${li.productId}:${li.quantity}:${li.unitPriceCents}`).join(","),
      total_cents: String(totalCents),
    },
  });

  await emitEvent(
    createEvent({
      event_type: "PickupCheckoutCreated",
      producer_track: "track_9_billing",
      aggregate_type: "user",
      aggregate_id: user.id,
      actor_id: user.id,
      role: "customer",
      payload: {
        stripe_session_id: session.id,
        item_count: lineItems.length,
        total_cents: totalCents,
        pickup_at: pickupDate.toISOString(),
      },
    }),
    supabase
  );

  return { url: session.url };
}
