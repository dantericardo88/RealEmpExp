// ============================================================
// Real Empanada — Canonical Event System (Track 15 Kernel)
// All cross-track signals conform to this envelope
// ============================================================

import type { UserRole } from "./database";

export interface EventEnvelope<T = Record<string, unknown>> {
  event_id: string;
  event_type: string;
  producer_track: string;
  aggregate_type: string;
  aggregate_id: string;
  actor_id: string | null;
  role: UserRole | null;
  correlation_id: string;
  causation_id: string | null;
  occurred_at: string;
  schema_version: number;
  idempotency_key: string;
  payload: T;
}

// ── Track 1 Events ───────────────────────────────────────────
export type AuthSuccessPayload = { user_id: string; method: string };
export type ProfileCreatedPayload = { user_id: string; email: string };

// ── Track 2 Events ───────────────────────────────────────────
export type ProductCreatedPayload = { product_id: string; name: string };
export type ProductPublishedPayload = { product_id: string };

// ── Track 3 Events ───────────────────────────────────────────
export type MenuWindowPublishedPayload = { menu_window_id: string; start_date: string; end_date: string };
export type SoldOutDetectedPayload = { menu_item_id: string; product_id: string; menu_window_id: string };
export type CutoffReachedPayload = { menu_window_id: string };

// ── Track 4 Events ───────────────────────────────────────────
export type PlanDraftValidatedPayload = { plan_draft_id: string; user_id: string; plan_size: number };

// ── Track 5 Events ───────────────────────────────────────────
export type BoxCompletedPayload = { box_selection_id: string; user_id: string; slot_count: number };

// ── Track 6 Events ───────────────────────────────────────────
export type ReservationConfirmedPayload = { reservation_id: string; slot_id: string; user_id: string };

// ── Track 7 Events ───────────────────────────────────────────
export type SubscriptionCreatedPayload = { subscription_id: string; user_id: string; plan_size: number };
export type SubscriptionStatusChangedPayload = { subscription_id: string; old_status: string; new_status: string };
export type CycleAdvancedPayload = { subscription_id: string; next_delivery_at: string; cutoff_at: string };

// ── Track 8 Events ───────────────────────────────────────────
export type OrderCreatedPayload = { order_id: string; subscription_id: string; delivery_date: string };
export type OrderStatusChangedPayload = { order_id: string; old_status: string; new_status: string };

// ── Track 9 Events ───────────────────────────────────────────
export type InvoicePaidPayload = { payment_id: string; amount_cents: number; stripe_invoice_id: string };
export type PaymentFailedPayload = { payment_id: string; retry_count: number };

// ── Track 10 Events ──────────────────────────────────────────
export type CreditIssuedPayload = { entry_id: string; user_id: string; amount_cents: number; reason_code: string };

// ── Track 11 Events ──────────────────────────────────────────
export type NotificationSentPayload = { job_id: string; channel: string; template_key: string };

// ── Track 13 Events ──────────────────────────────────────────
export type ReferralValidatedPayload = { code: string; referee_id: string; referrer_id: string };
export type PromotionAppliedPayload = { promo_id: string; user_id: string; discount_cents: number };

// ── Track 14 Events ──────────────────────────────────────────
export type TicketCreatedPayload = { ticket_id: string; user_id: string; category: string };
export type ResolutionCompletedPayload = { ticket_id: string; resolution_notes: string };

// ── Track 17 Events ──────────────────────────────────────────
export type SubstitutionDecisionPayload = {
  record_id: string;
  original_product_id: string;
  substitute_product_id: string | null;
  decision: string;
};
