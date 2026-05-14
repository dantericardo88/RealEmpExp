"use server";

import { createServiceClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function bootstrapProfile(userId: string, email: string, fullName: string | null) {
  // Rate limit: 3 profile bootstraps per IP per hour to slow automated signup abuse.
  const ip = await getClientIp();
  const rl = checkRateLimit(`signup:${ip}`, 3, 60 * 60 * 1000);
  if (!rl.allowed) {
    return { error: "Too many signup attempts. Please try again later." };
  }

  const supabase = await createServiceClient();

  // Auto-confirm email so the user can sign in immediately. This is only
  // needed when Supabase email confirmations are enabled — in local dev
  // (enable_confirmations=false) the email is already confirmed and this
  // call may fail or be redundant. Either way it must not block signup.
  try {
    await supabase.auth.admin.updateUserById(userId, { email_confirm: true });
  } catch (err) {
    console.warn("[bootstrapProfile] email_confirm skipped:", err);
  }

  // The handle_new_user trigger creates profile + user_preferences rows
  // synchronously on auth.users insert, so they should already exist. The
  // inserts below are a safety net for environments where the trigger
  // is missing or disabled.
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (existing) return { success: true };

  const { error: profileError } = await supabase
    .from("profiles")
    .insert({ id: userId, email, full_name: fullName });

  if (profileError) return { error: profileError.message };

  const { error: prefError } = await supabase
    .from("user_preferences")
    .insert({ user_id: userId });

  if (prefError) {
    console.error("Failed to create user_preferences:", prefError.message);
  }

  return { success: true };
}
