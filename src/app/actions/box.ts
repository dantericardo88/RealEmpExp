"use server";

import { createClient, createServiceClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";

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

  return { success: true, slotCount: slots.length };
}

export async function commitBox(boxSelectionId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Get box with slots
  const { data: box } = await supabase
    .from("box_selections")
    .select("*, plan_draft:plan_drafts(*)")
    .eq("id", boxSelectionId)
    .eq("user_id", user.id)
    .single();

  if (!box) return { error: "Box not found" };

  // Use service client for slot count (RLS only allows SELECT)
  const admin = await createServiceClient();
  const { count: slotCount } = await admin
    .from("box_slots")
    .select("*", { count: "exact", head: true })
    .eq("box_selection_id", boxSelectionId);

  // Validate slot count matches plan size
  const planSize = (box as unknown as { plan_draft: { plan_size: number } }).plan_draft?.plan_size;
  if (planSize && slotCount !== planSize) {
    return { error: `Box requires exactly ${planSize} items, but has ${slotCount}` };
  }

  // Commit
  const { error } = await supabase
    .from("box_selections")
    .update({ is_complete: true, is_committed: true })
    .eq("id", boxSelectionId);

  if (error) return { error: error.message };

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
        user_id: user.id,
        slot_count: slotCount ?? 0,
      },
    }),
    supabase
  );

  return { success: true };
}
