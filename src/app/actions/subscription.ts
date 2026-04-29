"use server";

import { createClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";
import type { PlanSize, PlanCadence, DeliveryDay } from "@/types/database";

export async function createPlanDraft(params: {
  planSize: PlanSize;
  cadence: PlanCadence;
  deliveryDay: DeliveryDay;
  firstDeliveryDate: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const priceMap: Record<PlanSize, { delivery: number; item: number }> = {
    12: { delivery: 3599, item: 300 },
    24: { delivery: 5999, item: 250 },
    36: { delivery: 7999, item: 222 },
  };

  const pricing = priceMap[params.planSize];

  const { data, error } = await supabase
    .from("plan_drafts")
    .insert({
      user_id: user.id,
      plan_size: params.planSize,
      cadence: params.cadence,
      delivery_day: params.deliveryDay,
      first_delivery_date: params.firstDeliveryDate,
      price_per_delivery_cents: pricing.delivery,
      price_per_item_cents: pricing.item,
      is_validated: true,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  await emitEvent(
    createEvent({
      event_type: "PlanDraftValidated",
      producer_track: "track_4_plan_builder",
      aggregate_type: "plan_draft",
      aggregate_id: data.id,
      actor_id: user.id,
      role: "customer",
      payload: {
        plan_draft_id: data.id,
        user_id: user.id,
        plan_size: params.planSize,
      },
    }),
    supabase
  );

  return { data };
}

export async function createSubscription(params: {
  planDraftId: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Fetch the validated plan draft
  const { data: draft, error: draftError } = await supabase
    .from("plan_drafts")
    .select("*")
    .eq("id", params.planDraftId)
    .eq("user_id", user.id)
    .eq("is_validated", true)
    .single();

  if (draftError || !draft) return { error: "Invalid plan draft" };

  // Create subscription. The user picked their first delivery date during
  // /plan; we copy it onto the subscription so commitBox + the recurring
  // webhook can advance it by cadence days each cycle.
  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .insert({
      user_id: user.id,
      plan_size: draft.plan_size,
      cadence: draft.cadence,
      delivery_day: draft.delivery_day,
      next_delivery_date: draft.first_delivery_date,
      status: "pending",
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // Freeze the draft
  await supabase
    .from("plan_drafts")
    .update({ is_frozen: true })
    .eq("id", draft.id);

  await emitEvent(
    createEvent({
      event_type: "SubscriptionCreated",
      producer_track: "track_7_subscription",
      aggregate_type: "subscription",
      aggregate_id: subscription.id,
      actor_id: user.id,
      role: "customer",
      payload: {
        subscription_id: subscription.id,
        user_id: user.id,
        plan_size: draft.plan_size,
      },
    }),
    supabase
  );

  return { data: subscription };
}

export async function pauseSubscription(subscriptionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("subscriptions")
    .update({
      status: "paused",
      paused_at: new Date().toISOString(),
    })
    .eq("id", subscriptionId)
    .eq("user_id", user.id)
    .eq("status", "active");

  if (error) return { error: error.message };

  await emitEvent(
    createEvent({
      event_type: "SubscriptionStatusChanged",
      producer_track: "track_7_subscription",
      aggregate_type: "subscription",
      aggregate_id: subscriptionId,
      actor_id: user.id,
      role: "customer",
      payload: {
        subscription_id: subscriptionId,
        old_status: "active",
        new_status: "paused",
      },
    }),
    supabase
  );

  return { success: true };
}

export async function resumeSubscription(subscriptionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("subscriptions")
    .update({
      status: "active",
      paused_at: null,
    })
    .eq("id", subscriptionId)
    .eq("user_id", user.id)
    .eq("status", "paused");

  if (error) return { error: error.message };

  await emitEvent(
    createEvent({
      event_type: "SubscriptionStatusChanged",
      producer_track: "track_7_subscription",
      aggregate_type: "subscription",
      aggregate_id: subscriptionId,
      actor_id: user.id,
      role: "customer",
      payload: {
        subscription_id: subscriptionId,
        old_status: "paused",
        new_status: "active",
      },
    }),
    supabase
  );

  return { success: true };
}

export async function cancelSubscription(subscriptionId: string, reason?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("subscriptions")
    .update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      cancel_reason: reason ?? null,
    })
    .eq("id", subscriptionId)
    .eq("user_id", user.id)
    .in("status", ["active", "paused"]);

  if (error) return { error: error.message };

  await emitEvent(
    createEvent({
      event_type: "SubscriptionStatusChanged",
      producer_track: "track_7_subscription",
      aggregate_type: "subscription",
      aggregate_id: subscriptionId,
      actor_id: user.id,
      role: "customer",
      payload: {
        subscription_id: subscriptionId,
        new_status: "cancelled",
        reason: reason ?? null,
      },
    }),
    supabase
  );

  return { success: true };
}

export async function skipDelivery(orderId: string, reason?: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Check order is skippable (not locked)
  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .eq("status", "pending")
    .eq("is_locked", false)
    .single();

  if (!order) return { error: "Order cannot be skipped" };

  const { error } = await supabase
    .from("orders")
    .update({
      status: "skipped",
      skipped_at: new Date().toISOString(),
      skip_reason: reason ?? "User requested skip",
    })
    .eq("id", orderId);

  if (error) return { error: error.message };

  await emitEvent(
    createEvent({
      event_type: "SkipApplied",
      producer_track: "track_8_delivery",
      aggregate_type: "order",
      aggregate_id: orderId,
      actor_id: user.id,
      role: "customer",
      payload: { order_id: orderId, reason: reason ?? "User requested skip" },
    }),
    supabase
  );

  return { success: true };
}
