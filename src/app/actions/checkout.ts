"use server";

import { createClient } from "@/lib/supabase/server";
import { getStripeServer } from "@/lib/stripe/server";
import { createEvent, emitEvent } from "@/lib/events/emit";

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
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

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
    success_url: `${appUrl}/box?checkout=success`,
    cancel_url: `${appUrl}/plan?checkout=cancelled`,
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
