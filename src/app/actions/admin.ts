"use server";

import { createClient } from "@/lib/supabase/server";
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

export async function getOrderDetails(orderId: string) {
  const { error, supabase } = await requireAdmin();
  if (error || !supabase) return { error: error ?? "Unauthorized" };

  const { data, error: fetchError } = await supabase
    .from("orders")
    .select("*, profiles:user_id(full_name, email)")
    .eq("id", orderId)
    .single();

  if (fetchError) return { error: fetchError.message };
  return { data };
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
