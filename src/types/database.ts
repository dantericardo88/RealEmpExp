// ============================================================
// Real Empanada — Complete Database Type Definitions
// Maps to all 17 tracks from the Interoperability PRD
// ============================================================

// ── Enums ────────────────────────────────────────────────────

export type UserRole = "customer" | "admin" | "ops" | "support";

export type SubscriptionStatus =
  | "pending"
  | "active"
  | "paused"
  | "cancelled"
  | "expired";

export type OrderStatus =
  | "pending"
  | "prepared"
  | "out_for_delivery"
  | "delivered"
  | "failed"
  | "skipped";

export type DeliveryDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday";

export type PlanCadence = "weekly" | "biweekly" | "monthly";

export type PlanSize = 12 | 24 | 36;

export type PaymentStatus =
  | "pending"
  | "succeeded"
  | "failed"
  | "refunded"
  | "requires_action";

export type CreditReasonCode =
  | "referral"
  | "promo"
  | "goodwill"
  | "failed_delivery"
  | "proration"
  | "substitution_fallback"
  | "admin_override";

export type TicketStatus =
  | "new"
  | "triaged"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "closed";

export type NotificationChannel = "email" | "sms" | "push";

export type NotificationStatus =
  | "queued"
  | "sent"
  | "delivered"
  | "failed"
  | "suppressed";

export type SubstitutionDecision =
  | "auto_applied"
  | "user_accepted"
  | "user_rejected"
  | "removal_fallback";

export type AuditSeverity = "info" | "warning" | "critical";

export type MenuWindowStatus = "draft" | "published" | "locked" | "archived";

export type SpiceLevel = "mild" | "medium" | "hot" | "extra_hot";

export type ProteinType =
  | "beef"
  | "chicken"
  | "pork"
  | "vegetarian"
  | "vegan"
  | "mixed";

// ── Track 1: Identity & Session Manager ──────────────────────

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  stripe_customer_id: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

// ── Track 2: Catalog & Product Manager ───────────────────────

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  protein_type: ProteinType;
  spice_level: SpiceLevel;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_kid_friendly: boolean;
  allergens: string[];
  tags: string[];
  calories_per_serving: number;
  protein_grams: number;
  carbs_grams: number;
  fat_grams: number;
  image_url: string | null;
  price_cents: number;
  is_active: boolean;
  is_archived: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

// ── Track 3: Menu & Inventory Manager ────────────────────────

export interface MenuWindow {
  id: string;
  name: string;
  description: string | null;
  start_date: string;
  end_date: string;
  cutoff_at: string;
  status: MenuWindowStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  menu_window_id: string;
  product_id: string;
  display_order: number;
  is_sold_out: boolean;
  is_low_stock: boolean;
  available_quantity: number | null;
  substitution_eligible: boolean;
  created_at: string;
  updated_at: string;
  // Joined
  product?: Product;
}

// ── Track 4: Plan Draft & Builder ────────────────────────────

export interface PlanDraft {
  id: string;
  user_id: string;
  plan_size: PlanSize;
  cadence: PlanCadence;
  delivery_day: DeliveryDay;
  price_per_delivery_cents: number;
  price_per_item_cents: number;
  is_validated: boolean;
  is_frozen: boolean;
  created_at: string;
  updated_at: string;
}

// ── Track 5: Box Selection & Composer ────────────────────────

export interface BoxSelection {
  id: string;
  user_id: string;
  menu_window_id: string;
  subscription_id: string | null;
  plan_draft_id: string | null;
  slots: BoxSlot[];
  is_complete: boolean;
  is_committed: boolean;
  auto_filled: boolean;
  created_at: string;
  updated_at: string;
}

export interface BoxSlot {
  slot_index: number;
  product_id: string;
  quantity: number;
  is_auto_filled: boolean;
  added_at: string;
  // Joined
  product?: Product;
}

// ── Track 6: Delivery Slot & Scheduler ───────────────────────

export interface DeliverySlot {
  id: string;
  date: string;
  day_of_week: DeliveryDay;
  zone_id: string;
  capacity: number;
  reserved_count: number;
  is_published: boolean;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  postal_code_prefixes: string[];
  is_active: boolean;
  delivery_fee_cents: number;
  created_at: string;
}

export interface SlotReservation {
  id: string;
  delivery_slot_id: string;
  user_id: string;
  subscription_id: string | null;
  plan_draft_id: string | null;
  status: "held" | "confirmed" | "released";
  held_at: string;
  expires_at: string;
  confirmed_at: string | null;
}

// ── Track 7: Subscription Orchestrator ───────────────────────

export interface Subscription {
  id: string;
  user_id: string;
  plan_size: PlanSize;
  cadence: PlanCadence;
  delivery_day: DeliveryDay;
  status: SubscriptionStatus;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  next_delivery_at: string | null;
  cutoff_at: string | null;
  paused_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
}

// ── Track 8: Delivery & Order Manager ────────────────────────

export interface Order {
  id: string;
  subscription_id: string;
  user_id: string;
  delivery_slot_id: string | null;
  box_selection_id: string | null;
  status: OrderStatus;
  delivery_date: string;
  total_cents: number;
  is_locked: boolean;
  locked_at: string | null;
  skipped_at: string | null;
  skip_reason: string | null;
  delivered_at: string | null;
  failed_at: string | null;
  failure_reason: string | null;
  created_at: string;
  updated_at: string;
}

// ── Track 9: Billing & Payment Processor ─────────────────────

export interface Payment {
  id: string;
  user_id: string;
  order_id: string | null;
  subscription_id: string | null;
  stripe_invoice_id: string | null;
  stripe_payment_intent_id: string | null;
  amount_cents: number;
  currency: string;
  status: PaymentStatus;
  retry_count: number;
  next_retry_at: string | null;
  paid_at: string | null;
  failed_at: string | null;
  created_at: string;
  updated_at: string;
}

// ── Track 10: Credits & Ledger Manager ───────────────────────

export interface CreditLedgerEntry {
  id: string;
  user_id: string;
  amount_cents: number;
  balance_after_cents: number;
  reason_code: CreditReasonCode;
  description: string;
  reference_type: string | null;
  reference_id: string | null;
  expires_at: string | null;
  consumed_at: string | null;
  created_at: string;
}

// ── Track 11: Notification & Reminder Engine ─────────────────

export interface NotificationJob {
  id: string;
  user_id: string;
  channel: NotificationChannel;
  template_key: string;
  subject: string | null;
  payload: Record<string, unknown>;
  status: NotificationStatus;
  scheduled_at: string;
  sent_at: string | null;
  retry_count: number;
  correlation_id: string | null;
  created_at: string;
}

// ── Track 12: Preference & Profile Manager ───────────────────

export interface UserPreference {
  id: string;
  user_id: string;
  spice_preference: SpiceLevel | null;
  protein_preferences: ProteinType[];
  allergen_exclusions: string[];
  dietary_tags: string[];
  is_kid_friendly_mode: boolean;
  auto_fill_enabled: boolean;
  default_address_line1: string | null;
  default_address_line2: string | null;
  default_city: string | null;
  default_province: string | null;
  default_postal_code: string | null;
  created_at: string;
  updated_at: string;
}

// ── Track 13: Referral & Promotion Engine ────────────────────

export interface ReferralCode {
  id: string;
  code: string;
  referrer_user_id: string;
  credit_amount_cents: number;
  referee_credit_amount_cents: number;
  max_uses: number | null;
  use_count: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface Promotion {
  id: string;
  code: string;
  name: string;
  description: string | null;
  discount_type: "percentage" | "fixed_amount" | "free_delivery";
  discount_value: number;
  min_order_cents: number | null;
  max_uses: number | null;
  use_count: number;
  is_active: boolean;
  starts_at: string;
  expires_at: string | null;
  created_at: string;
}

// ── Track 14: Support & Issue Resolution ─────────────────────

export interface SupportTicket {
  id: string;
  user_id: string;
  order_id: string | null;
  subject: string;
  description: string;
  category: string;
  status: TicketStatus;
  priority: "low" | "medium" | "high" | "urgent";
  assigned_to: string | null;
  resolution_notes: string | null;
  resolved_at: string | null;
  media_urls: string[];
  created_at: string;
  updated_at: string;
}

// ── Track 15: Audit & Event Logger ───────────────────────────

export interface AuditEvent {
  id: string;
  event_type: string;
  producer_track: string;
  aggregate_type: string;
  aggregate_id: string;
  actor_id: string | null;
  actor_role: UserRole | null;
  correlation_id: string;
  causation_id: string | null;
  occurred_at: string;
  schema_version: number;
  idempotency_key: string;
  severity: AuditSeverity;
  payload: Record<string, unknown>;
  payload_hash: string | null;
  before_state: Record<string, unknown> | null;
  after_state: Record<string, unknown> | null;
}

// ── Track 16: Admin views (read models) ──────────────────────

export interface AdminDashboardStats {
  total_subscribers: number;
  active_subscribers: number;
  paused_subscribers: number;
  orders_this_week: number;
  revenue_this_week_cents: number;
  open_tickets: number;
  low_stock_items: number;
}

// ── Track 17: Substitution & Out-of-Stock Handler ────────────

export interface SubstitutionRecord {
  id: string;
  order_id: string | null;
  box_selection_id: string | null;
  original_product_id: string;
  substitute_product_id: string | null;
  decision: SubstitutionDecision;
  reason: string;
  consent_basis: string | null;
  credit_issued_cents: number | null;
  user_id: string;
  created_at: string;
}
