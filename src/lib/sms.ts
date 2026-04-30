import twilio from "twilio";
import type { SupabaseClient } from "@supabase/supabase-js";

type AdminOrderNotification = {
  orderId: string;
  type: "pickup" | "subscription_new" | "subscription_cycle";
  totalCents: number;
  customerName: string | null;
  /** ISO date (YYYY-MM-DD) for subscription orders; ISO datetime for pickup. */
  when: string;
};

type AdminCateringLeadNotification = {
  leadId: string;
  customerName: string;
  email: string;
  totalQuantity: number;
  estimateCents: number;
  /** ISO date (YYYY-MM-DD) or null when the customer hasn't picked one yet. */
  eventDate: string | null;
};

/**
 * Send an SMS to every admin (profiles.role='admin') with a phone on file.
 * Best-effort: per-recipient failures are logged and swallowed so callers
 * never fail because Twilio failed. No-ops when SMS_DRY_RUN=true (logs
 * instead) or when Twilio creds are missing.
 *
 * Requires a Supabase client with read access to profiles. Pass a service
 * client; RLS otherwise blocks the cross-user SELECT.
 */
async function sendAdminSMS(message: string, supabase: SupabaseClient): Promise<void> {
  const { data: admins, error } = await supabase
    .from("profiles")
    .select("phone")
    .eq("role", "admin")
    .not("phone", "is", null);

  if (error) {
    console.error("[SMS] Failed to look up admins:", error.message);
    return;
  }
  if (!admins?.length) {
    console.log("[SMS] No admins with phones on file; skipping notification");
    return;
  }

  const recipients = admins
    .map((a) => normalizePhone(a.phone as string))
    .filter((p): p is string => p.length > 0);

  if (recipients.length === 0) {
    console.log("[SMS] All admin phones invalid; skipping");
    return;
  }

  if (process.env.SMS_DRY_RUN === "true") {
    for (const to of recipients) {
      console.log(`[SMS DRY RUN] → ${to}: ${message}`);
    }
    return;
  }

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;
  if (!sid || !token || !from) {
    console.warn(
      "[SMS] Twilio creds missing — set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER (or SMS_DRY_RUN=true to skip)"
    );
    return;
  }

  const client = twilio(sid, token);

  const results = await Promise.allSettled(
    recipients.map((to) => client.messages.create({ to, from, body: message }))
  );

  const sent = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.length - sent;

  if (failed === 0) {
    console.log(`[SMS] sendAdminSMS: ${sent} sent`);
    return;
  }
  console.warn(`[SMS] sendAdminSMS: ${sent} sent, ${failed} failed`);
  for (const r of results) {
    if (r.status === "rejected") {
      const msg = r.reason instanceof Error ? r.reason.message : String(r.reason);
      console.warn(`[SMS]   - ${msg}`);
    }
  }
}

export async function notifyAdminsOfOrder(
  notification: AdminOrderNotification,
  supabase: SupabaseClient
): Promise<void> {
  await sendAdminSMS(formatOrderMessage(notification), supabase);
}

export async function notifyAdminsOfCateringLead(
  notification: AdminCateringLeadNotification,
  supabase: SupabaseClient
): Promise<void> {
  await sendAdminSMS(formatCateringLeadMessage(notification), supabase);
}

function formatOrderMessage(n: AdminOrderNotification): string {
  const total = (n.totalCents / 100).toFixed(2);
  const name = n.customerName ?? "Customer";
  const id = n.orderId.slice(0, 8);

  if (n.type === "pickup") {
    const when = new Date(n.when).toLocaleString("en-CA", {
      dateStyle: "medium",
      timeStyle: "short",
    });
    return `Real Empanada: New PICKUP order ${id} - $${total} - ${name} - pickup ${when}`;
  }
  if (n.type === "subscription_new") {
    return `Real Empanada: New SUBSCRIPTION order ${id} - $${total} - ${name} - delivery ${n.when}`;
  }
  return `Real Empanada: SUBSCRIPTION rollover ${id} - $${total} - ${name} - delivery ${n.when}`;
}

function formatCateringLeadMessage(n: AdminCateringLeadNotification): string {
  const total = (n.estimateCents / 100).toFixed(2);
  const id = n.leadId.slice(0, 8);
  const dateStr = n.eventDate ? ` for ${n.eventDate}` : "";
  return `Real Empanada: NEW CATERING LEAD ${id} - ${n.totalQuantity} empanadas (~$${total})${dateStr} - ${n.customerName} (${n.email})`;
}

/** Normalize CA/US 10- or 11-digit phone to E.164. Empty input → empty out. */
function normalizePhone(raw: string): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (trimmed.startsWith("+")) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return trimmed;
}
