"use server";

import { createServiceClient } from "@/lib/supabase/server";

export async function bootstrapProfile(userId: string, email: string, fullName: string | null) {
  const supabase = await createServiceClient();

  // Auto-confirm email so user can sign in immediately
  await supabase.auth.admin.updateUserById(userId, {
    email_confirm: true,
  });

  // Check if profile already exists (trigger may have created it)
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (existing) return { success: true };

  // Create profile
  const { error: profileError } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      email,
      full_name: fullName,
    });

  if (profileError) return { error: profileError.message };

  // Create user preferences
  const { error: prefError } = await supabase
    .from("user_preferences")
    .insert({ user_id: userId });

  if (prefError) {
    // Profile was created but prefs failed — non-fatal
    console.error("Failed to create user_preferences:", prefError.message);
  }

  return { success: true };
}
