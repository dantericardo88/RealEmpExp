"use server";

import { createClient } from "@/lib/supabase/server";
import { createEvent, emitEvent } from "@/lib/events/emit";

export async function createTicket(params: {
  subject: string;
  description: string;
  category: string;
  orderId?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("support_tickets")
    .insert({
      user_id: user.id,
      subject: params.subject,
      description: params.description,
      category: params.category,
      order_id: params.orderId ?? null,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  await emitEvent(
    createEvent({
      event_type: "TicketCreated",
      producer_track: "track_14_support",
      aggregate_type: "support_ticket",
      aggregate_id: data.id,
      actor_id: user.id,
      role: "customer",
      payload: {
        ticket_id: data.id,
        user_id: user.id,
        category: params.category,
      },
    }),
    supabase
  );

  return { data };
}

export async function updatePreferences(params: {
  spicePreference?: string;
  proteinPreferences?: string[];
  allergenExclusions?: string[];
  isKidFriendlyMode?: boolean;
  autoFillEnabled?: boolean;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("user_preferences")
    .update({
      spice_preference: params.spicePreference,
      protein_preferences: params.proteinPreferences,
      allergen_exclusions: params.allergenExclusions,
      is_kid_friendly_mode: params.isKidFriendlyMode,
      auto_fill_enabled: params.autoFillEnabled,
    })
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  await emitEvent(
    createEvent({
      event_type: "PreferencesUpdated",
      producer_track: "track_12_preferences",
      aggregate_type: "user_preference",
      aggregate_id: user.id,
      actor_id: user.id,
      role: "customer",
      payload: {
        user_id: user.id,
        updated_fields: Object.keys(params),
      },
    }),
    supabase
  );

  return { success: true };
}

export async function updateProfile(params: {
  fullName?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  province?: string;
  postalCode?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Update profile
  if (params.fullName || params.phone) {
    await supabase
      .from("profiles")
      .update({
        full_name: params.fullName,
        phone: params.phone,
      })
      .eq("id", user.id);
  }

  // Update address in preferences
  if (params.addressLine1 || params.city || params.postalCode) {
    await supabase
      .from("user_preferences")
      .update({
        default_address_line1: params.addressLine1,
        default_address_line2: params.addressLine2,
        default_city: params.city,
        default_province: params.province,
        default_postal_code: params.postalCode,
      })
      .eq("user_id", user.id);
  }

  return { success: true };
}

export async function applyReferralCode(code: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  // Find the referral code
  const { data: referral } = await supabase
    .from("referral_codes")
    .select("*")
    .eq("code", code.toUpperCase())
    .eq("is_active", true)
    .single();

  if (!referral) return { error: "Invalid or expired referral code" };

  // Check for self-referral
  if (referral.referrer_user_id === user.id) {
    return { error: "Cannot use your own referral code" };
  }

  // Check max uses
  if (referral.max_uses && referral.use_count >= referral.max_uses) {
    return { error: "This code has reached its maximum uses" };
  }

  // Get current balance
  const { data: lastEntry } = await supabase
    .from("credits_ledger")
    .select("balance_after_cents")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const currentBalance = lastEntry?.balance_after_cents ?? 0;

  // Issue credit to referee
  await supabase.from("credits_ledger").insert({
    user_id: user.id,
    amount_cents: referral.referee_credit_amount_cents,
    balance_after_cents: currentBalance + referral.referee_credit_amount_cents,
    reason_code: "referral",
    description: `Referral credit from code ${code}`,
    reference_type: "referral_code",
    reference_id: referral.id,
  });

  // Increment use count
  await supabase
    .from("referral_codes")
    .update({ use_count: referral.use_count + 1 })
    .eq("id", referral.id);

  // Issue credit to referrer
  const { data: referrerLastEntry } = await supabase
    .from("credits_ledger")
    .select("balance_after_cents")
    .eq("user_id", referral.referrer_user_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const referrerBalance = referrerLastEntry?.balance_after_cents ?? 0;

  await supabase.from("credits_ledger").insert({
    user_id: referral.referrer_user_id,
    amount_cents: referral.credit_amount_cents,
    balance_after_cents: referrerBalance + referral.credit_amount_cents,
    reason_code: "referral",
    description: `Referral reward — someone used your code`,
    reference_type: "referral_code",
    reference_id: referral.id,
  });

  await emitEvent(
    createEvent({
      event_type: "ReferralValidated",
      producer_track: "track_13_referrals",
      aggregate_type: "referral_code",
      aggregate_id: referral.id,
      actor_id: user.id,
      role: "customer",
      payload: {
        code,
        referee_id: user.id,
        referrer_id: referral.referrer_user_id,
      },
    }),
    supabase
  );

  return { success: true, creditAmount: referral.referee_credit_amount_cents };
}

export async function updateTicketMediaUrls(
  ticketId: string,
  mediaUrls: string[]
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("support_tickets")
    .update({ media_urls: mediaUrls })
    .eq("id", ticketId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  return { success: true };
}
