"use server";

import { createClient } from "@/lib/supabase/server";
import { getStripeServer } from "@/lib/stripe/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import { appUrl, isCheckoutEnabled, isTaxEnabled } from "@/lib/env";

const CHECKOUT_DISABLED_MESSAGE =
  "Online checkout is temporarily unavailable while we finalize our payment system. Please call (416) 575-4421 to place an order.";
import { MAX_PICKUP_QUANTITY } from "@/lib/limits";
import { calcTotal } from "@/lib/empanada-pricing";

// Canonical plan pricing — single source of truth for subscription checkout.
// Never trust the client-supplied priceCents; always derive from planSize here.
const PLAN_PRICE_CENTS: Record<number, number> = { 12: 3599, 24: 5999, 36: 7999 };

export async function createCheckoutSession(params: {
  subscriptionId: string;
  planSize: number;
  priceCents: number;
  cadence: string;
}) {
  if (!isCheckoutEnabled()) return { error: CHECKOUT_DISABLED_MESSAGE };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Verify price server-side — ignore client-supplied priceCents entirely.
  const authorizedPriceCents = PLAN_PRICE_CENTS[params.planSize];
  if (!authorizedPriceCents) {
    return { error: "Invalid plan size" };
  }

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

  const recurring = intervalMap[params.cadence];
  if (!recurring) return { error: "Invalid cadence. Must be weekly, biweekly, or monthly." };
  const baseUrl = appUrl();

  const taxOn = isTaxEnabled();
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
          unit_amount: authorizedPriceCents,
          recurring,
          tax_behavior: "exclusive",
        },
        quantity: 1,
      },
    ],
    ...(taxOn
      ? {
          automatic_tax: { enabled: true } as const,
          customer_update: { address: "auto", name: "auto" } as const,
          billing_address_collection: "required" as const,
        }
      : {}),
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
  /** Complimentary 1oz salsas — 1 free per 3 empanadas in the order.
   *  Validated server-side against the actual empanada count + product
   *  category. Sent to Stripe as $0 line items so the receipt shows
   *  them as gifts. */
  freeSalsas?: { productId: string; quantity: number }[];
  pickupAt: string; // ISO timestamp
}) {
  if (!isCheckoutEnabled()) return { error: CHECKOUT_DISABLED_MESSAGE };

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

  // Look up products to get the authoritative price + name + category
  // (don't trust the client; products.csv is the source of truth).
  // Free salsa product IDs are looked up here too so we can validate
  // they're actually 1oz salsas in a single round-trip.
  const freeSalsasInput = params.freeSalsas ?? [];
  const allProductIds = [
    ...params.items.map((i) => i.productId),
    ...freeSalsasInput.map((f) => f.productId),
  ];
  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("id, name, price_cents, category")
    .in("id", allProductIds);
  if (prodErr) return { error: prodErr.message };

  const byId = new Map((products ?? []).map((p) => [p.id, p]));

  // Split the cart into empanadas (bulk-tier priced) and non-empanadas
  // (flat retail × qty). Empanada flavors are kept per-product so the
  // order's line_items jsonb retains the kitchen breakdown, but they
  // are billed as a single combined Stripe line item at the bulk total
  // — otherwise Stripe charges retail × qty and the customer sees a
  // higher number than the cart promised.
  const empanadaItems: { productId: string; name: string; quantity: number }[] = [];
  const nonEmpanadaLines: {
    productId: string;
    name: string;
    quantity: number;
    unitPriceCents: number;
    isFree: boolean;
  }[] = [];
  let empanadaQty = 0;

  for (const item of params.items) {
    const product = byId.get(item.productId);
    if (!product) return { error: `Product ${item.productId} not found` };
    if (item.quantity <= 0) continue;

    if (product.category === "empanada") {
      empanadaItems.push({
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
      });
      empanadaQty += item.quantity;
    } else {
      nonEmpanadaLines.push({
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPriceCents: product.price_cents,
        isFree: false,
      });
    }
  }
  if (empanadaItems.length === 0 && nonEmpanadaLines.length === 0) {
    return { error: "Cart is empty" };
  }

  const empanadaTier = calcTotal(empanadaQty);
  const nonEmpanadaCents = nonEmpanadaLines.reduce(
    (s, l) => s + l.unitPriceCents * l.quantity,
    0
  );
  const totalCents = empanadaTier.totalCents + nonEmpanadaCents;

  // Validate complimentary salsas: must be 1oz salsa products and
  // total claimed quantity can't exceed floor(empanadaQty / 3).
  if (freeSalsasInput.length > 0) {
    const allowed = Math.floor(empanadaQty / 3);
    const requested = freeSalsasInput.reduce((s, f) => s + f.quantity, 0);
    if (requested > allowed) {
      return {
        error: `You can claim ${allowed} free 1oz salsa${allowed === 1 ? "" : "s"} with ${empanadaQty} empanadas — you tried to claim ${requested}.`,
      };
    }
    for (const fs of freeSalsasInput) {
      if (fs.quantity <= 0) continue;
      const product = byId.get(fs.productId);
      if (!product) return { error: `Free salsa ${fs.productId} not found` };
      if (product.category !== "salsa" || !/\(1oz\)/i.test(product.name)) {
        return {
          error: `${product.name} isn't eligible for the complimentary 1oz salsa offer.`,
        };
      }
      nonEmpanadaLines.push({
        productId: product.id,
        name: `${product.name} — complimentary`,
        quantity: fs.quantity,
        unitPriceCents: 0,
        isFree: true,
      });
    }
  }

  const totalQuantity =
    empanadaQty +
    nonEmpanadaLines.reduce((s, l) => s + l.quantity, 0);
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

  // Build Stripe line items:
  //   * Empanadas → ONE combined line item at the bulk-tier total. Per-flavor
  //     breakdown lives in the description so the receipt still shows what
  //     was ordered.
  //   * Non-empanadas → individual lines at retail price.
  //   * Free salsas → individual lines at $0 (already pushed into
  //     nonEmpanadaLines with unitPriceCents=0, isFree=true).
  const stripeLineItems: {
    price_data: {
      currency: string;
      product_data: { name: string; description?: string };
      unit_amount: number;
      tax_behavior?: "exclusive" | "inclusive" | "unspecified";
    };
    quantity: number;
  }[] = [];

  if (empanadaQty > 0 && empanadaTier.totalCents > 0) {
    const description = empanadaItems
      .map((ei) => `${ei.name} × ${ei.quantity}`)
      .join(", ");
    stripeLineItems.push({
      price_data: {
        currency: "cad",
        product_data: {
          name: `Empanadas (${empanadaTier.tierLabel})`,
          description,
        },
        unit_amount: empanadaTier.totalCents,
        tax_behavior: "exclusive",
      },
      quantity: 1,
    });
  }

  for (const li of nonEmpanadaLines) {
    stripeLineItems.push({
      price_data: {
        currency: "cad",
        product_data: { name: li.name },
        unit_amount: li.unitPriceCents,
        tax_behavior: "exclusive",
      },
      quantity: li.quantity,
    });
  }

  // Per-flavor encoding for the webhook → order.line_items jsonb.
  // Empanada flavors are encoded at the bulk per-unit rate (centsEach)
  // so the kitchen-facing breakdown reflects what the customer paid
  // proportionally — Stripe's session.amount_total stays the source
  // of truth for the actual paid amount.
  const metadataLineItems = [
    ...empanadaItems.map(
      (ei) => `${ei.productId}:${ei.quantity}:${empanadaTier.centsEach}`
    ),
    ...nonEmpanadaLines.map(
      (li) => `${li.productId}:${li.quantity}:${li.unitPriceCents}`
    ),
  ].join(",");

  const taxOn = isTaxEnabled();
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "payment",
    line_items: stripeLineItems,
    ...(taxOn
      ? {
          automatic_tax: { enabled: true } as const,
          customer_update: { address: "auto", name: "auto" } as const,
          billing_address_collection: "required" as const,
        }
      : {}),
    success_url: `${baseUrl}/deliveries?pickup=success`,
    cancel_url: `${baseUrl}/menu?pickup=cancelled`,
    metadata: {
      order_type: "pickup",
      supabase_user_id: user.id,
      pickup_at: pickupDate.toISOString(),
      // 500-char metadata limit — compact id:qty:price format. Webhook decodes back.
      line_items: metadataLineItems,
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
        item_count: empanadaItems.length + nonEmpanadaLines.length,
        total_cents: totalCents,
        pickup_at: pickupDate.toISOString(),
      },
    }),
    supabase
  );

  return { url: session.url };
}
