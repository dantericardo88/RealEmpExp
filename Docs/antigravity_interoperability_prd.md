# Interoperability PRD — Antigravity Assembly Specification

## 1. Purpose
This document synthesizes the full planning corpus into one interoperability product requirements document. Its job is to explain how every uploaded track, machine, and organ should work together as a clean-room, modular system that can be assembled safely inside an Antigravity-style agentic build workflow.

## 2. Review corpus
I reviewed all 18 uploaded documents: 17 track constitutions and 1 system-wide deep research report.
- Track 1: Identity & Session Manager — Track 1 Identity & Session Manager (auth, profiles, RBAC).txt
- Track 2: Catalog & Product Manager — Track 2 Catalog & Product Manager (products, SKUs, tags, allergens, nutrition).txt
- Track 3: Menu & Inventory Manager — Track 3 Menu & Inventory Manager (menu_windows, menu_items, availability, sold-out handling).txt
- Track 4: Plan Draft & Builder — Track 4 Plan Draft & Builder (plan_drafts, plan size_cadence_delivery day selection).txt
- Track 5: Box Selection & Composer — Track 5 Box Selection & Composer (box_selections, slot-filling, add_swap_auto-fill).txt
- Track 6: Delivery Slot & Scheduler — Track 6 Delivery Slot & Scheduler (delivery_slots, reservations, capacity, postal zones).txt
- Track 7: Subscription Orchestrator — Track 7 Subscription Orchestrator (subscriptions table, status transitions, nextDelivery_cutoff).txt
- Track 8: Delivery & Order Manager — Track 8 Delivery & Order Manager (deliveries, orders, status progression, skipped_locked).txt
- Track 9: Billing & Payment Processor — Track 9 Billing & Payment Processor (payments, Stripe invoices, webhook sync, failed payment retry).txt
- Track 10: Credits & Ledger Manager — Track 10 Credits & Ledger Manager (credits_ledger, refunds_credits issuance).txt
- Track 11: Notification & Reminder Engine — Track 11 Notification & Reminder Engine (notification_jobs, email_SMS triggers, cutoffs_reminders).txt
- Track 12: Preference & Profile Manager — Track 12 Preference & Profile Manager (user preferences, food profiles, allergens_excludes).txt
- Track 13: Referral & Promotion Engine — Track 13 Referral & Promotion Engine (referrals, codes, credits application).txt
- Track 14: Support & Issue Resolution — Track 14 Support & Issue Resolution (support_tickets, report issue flow, photo triage).txt
- Track 15: Audit & Event Logger — Track 15 Audit & Event Logger (audit_events, traceability).txt
- Track 16: Admin & Ops Console — Track 16 Admin & Ops Console (admin views for menus, production runs, manifests, inventory).txt
- Track 17: Substitution & Out-of-Stock Handler — Track 17 Substitution & Out-of-Stock Handler (substitution engine, consent-based swaps).txt
- deep-research-report.md — prior system-wide UX, workflow, and roadmap analysis

## 3. Source reconciliation
Primary authority: the 17 track constitutions. Secondary authority: the deep-research report, which provides valuable cross-track workflows, roadmap guidance, and gap detection. When the report and the tracks differ in granularity, the track constitutions win.
- Analytics / experiments exists in the deep-research report as a separate machine, but it is not ratified as one of the 17 uploaded tracks. Treat it as a future track rather than burying analytics logic inside random modules.
- The deep-research report also splits some commerce concerns more finely (for example Cart & Quote, Stripe Checkout, Stripe Webhook Sync), while the 17-track set consolidates those responsibilities mainly into Tracks 7, 9, 10, and 13. The PRD below uses the 17-track constitution as the authoritative source and treats the report’s finer splits as implementation views.
- Track 1 and Track 12 together cover identity, profile bootstrap, and personalization. This boundary must stay explicit so authentication security and taste/safety preferences do not collapse into one overgrown module.

## 4. Executive architecture decision
The platform should be built as a deterministic event-shaped system with single-writer ownership per domain surface. Each track owns one authoritative state area, exposes sanctioned commands for mutation, emits immutable signals for downstream consumers, and never reaches into another track’s tables as a backdoor.

Core laws:
- One state owner per domain surface. Admin views, caches, and reports never become hidden sources of truth.
- Commands mutate only inside the owning track. Cross-track coordination happens by events or narrow query contracts.
- Every important mutation produces an audit event with actor, target, correlation ID, and before/after context.
- Every externally sourced callback, especially billing/auth webhooks, must be idempotent and signature/identity verified.
- Time is a first-class dependency. Cutoffs, cycles, holds, lock states, and expiration timestamps are explicit and deterministic.
- Safety constraints outrank convenience. Allergen exclusions, consent rules, and lock rules override personalization or automation.
- Customer-facing UX tracks propose and validate choices; system tracks ratify, provision, bill, fulfill, and reconcile them.

## 5. Layered machine topology
### Layer A — Trust, Identity, and Traceability
Establish who is acting, what they can do, and a tamper-evident record of every important mutation.
Included tracks: 1 Identity & Session Manager, 15 Audit & Event Logger.

### Layer B — Master Data and Personalization
Own stable product truth and persistent user taste/safety truth.
Included tracks: 2 Catalog & Product Manager, 12 Preference & Profile Manager.

### Layer C — Offer Configuration and Customer Composition
Turn catalog truth into time-bound menus, validated plan drafts, committed box selections, and delivery reservations.
Included tracks: 3 Menu & Inventory Manager, 4 Plan Draft & Builder, 5 Box Selection & Composer, 6 Delivery Slot & Scheduler.

### Layer D — Recurrence, Billing, and Commercial Adjustments
Own the recurring contract, money flow, credits, and incentive logic.
Included tracks: 7 Subscription Orchestrator, 9 Billing & Payment Processor, 10 Credits & Ledger Manager, 13 Referral & Promotion Engine.

### Layer E — Fulfillment, Communication, and Exceptions
Execute each delivery cycle, talk to the customer, and resolve failures or stock exceptions.
Included tracks: 8 Delivery & Order Manager, 11 Notification & Reminder Engine, 14 Support & Issue Resolution, 17 Substitution & Out-of-Stock Handler.

### Layer F — Operational Control Plane
Expose read models, planning views, bulk actions, and overrides without becoming a hidden system of record.
Included tracks: 16 Admin & Ops Console.

## 6. Canonical state ownership
- **Identity/session** — owner Track 1; authoritative state: auth sessions, claims, identity links.
- **Profile/personalization** — owner Track 12; authoritative state: preferences, allergens, profile extensions.
- **Catalog** — owner Track 2; authoritative state: products, SKUs, tags, nutrition, media metadata.
- **Menu availability** — owner Track 3; authoritative state: menu windows, menu_items, sold-out/low-stock, cutoff locks.
- **Plan configuration** — owner Track 4; authoritative state: plan_drafts and pricing preview inputs.
- **Box composition** — owner Track 5; authoritative state: box_selections, slot completion truth, autofill proposals.
- **Delivery scheduling** — owner Track 6; authoritative state: delivery_slots, reservations, capacity, zone mapping.
- **Subscription recurrence** — owner Track 7; authoritative state: subscriptions, next_delivery_at, cutoff_at, lifecycle.
- **Per-cycle fulfillment** — owner Track 8; authoritative state: orders, deliveries, skip/lock/exception outcomes.
- **Billing** — owner Track 9; authoritative state: payments, invoices, webhook sync, retry state.
- **Credits** — owner Track 10; authoritative state: credits_ledger, balances, consumption, expiry.
- **Notifications** — owner Track 11; authoritative state: notification_jobs, templates, delivery status.
- **Referrals/promotions** — owner Track 13; authoritative state: codes, promotion rules, referral relations.
- **Support** — owner Track 14; authoritative state: support_tickets, triage, resolution orchestration.
- **Audit/traceability** — owner Track 15; authoritative state: audit_events, event hashes, severity.
- **Ops control plane** — owner Track 16; authoritative state: dashboards, bulk actions, overrides, manifests.
- **Substitution recovery** — owner Track 17; authoritative state: substitution decisions, consent records, fallback.

## 7. System-wide interoperability fabric
### 7.1 Canonical event envelope
All cross-track signals should conform to one envelope:
`event_id, event_type, producer_track, aggregate_type, aggregate_id, actor_id, role, correlation_id, causation_id, occurred_at, schema_version, idempotency_key, payload`

### 7.2 Cross-track communication rules
- Use commands only for sanctioned owner mutations, for example `CreateSubscription`, `IssueCredit`, `ApplyPromotion`, `ResolveTicket`.
- Use immutable events for fan-out, for example `SubscriptionCreated`, `InvoicePaid`, `OrderStatusChanged`, `CreditIssued`.
- Use read models or query adapters for synchronous display needs; never let consumers write into owner tables directly.
- Every event must be replay-safe. Consumers deduplicate using `event_id` and `idempotency_key`.
- Track 15 receives a copy of all material events and writes them append-only before or alongside business completion.
- Track 16 can trigger actions but only through owner-approved command surfaces.

### 7.3 Global interoperability invariants
- A user cannot become an active subscriber without passing through trusted identity, a validated plan, a committed box, a confirmed slot, and a successful subscription/billing handshake.
- A box cannot contain unavailable items at commit time, and locked deliveries cannot be silently mutated after cutoff.
- A credit cannot appear without a ledger entry, reason code, and audit trail.
- A refund, promotion, or support resolution never mutates money state directly outside Tracks 9, 10, and 13.
- Admin overrides are visible, reversible where possible, and always audited.
- Substitutions require either explicit consent or deterministic removal-plus-credit fallback.

## 8. End-to-end workflows
### Signup to first active subscription
1. Track 1 authenticates the user, establishes a trusted session, and ensures a profile bootstrap row exists.
2. Track 12 enriches the user profile with food preferences, allergens, address, and communication context if available.
3. Track 4 creates a plan draft, validates size/cadence/day combinations, and produces a frozen draft for downstream use.
4. Track 3 provides the active menu window for the chosen delivery cycle; Track 5 composes a valid box against that menu.
5. Track 6 reserves a delivery slot and capacity hold for the chosen zone and time window.
6. Track 7 creates the subscription shell from validated draft + committed box + confirmed slot.
7. Track 9 creates the billing instrument and syncs Stripe payment outcomes back into platform state.
8. On successful billing or initial subscription confirmation, Track 7 transitions the subscription to active and computes next_delivery_at and cutoff_at.
9. Track 8 provisions the first order/delivery record; Track 11 sends confirmation; Track 15 records the entire chain.

### Weekly edit and cutoff loop
1. Track 7 computes the upcoming cycle and authoritative cutoff timestamp.
2. Track 11 schedules reminder notifications relative to that cutoff.
3. Before cutoff, the user may revise Track 4 plan details where allowed, update Track 5 box selections, or skip through Track 8/7 flows.
4. Track 3 continues to publish availability changes into Track 5 until cutoff is reached.
5. At cutoff, Track 3 and Track 8 lock editing surfaces, while Track 6 confirms or freezes slot commitments for ops use.
6. Track 9 finalizes the bill for the cycle, and Track 7 advances recurrence state once billing succeeds.
7. Track 16 exposes the locked manifest and operational views for production and delivery teams.

### Out-of-stock and substitution handling
1. Track 3 detects SoldOutDetected or LowStockWarning for a menu item already selected or reserved.
2. Track 17 consumes the stock exception plus Track 5 selection context and Track 12 preference/exclusion data.
3. Track 17 ranks acceptable substitutes and decides whether to prompt, auto-apply under prior consent, or trigger removal/fallback.
4. If a substitute is accepted, Track 5 or Track 8 receives the revised item composition depending on whether the cycle is still editable or already locked.
5. If no acceptable substitute exists, Track 17 triggers Track 10 for deterministic credit fallback and Track 11 for customer communication.
6. Track 15 records every candidate set, decision, consent basis, fallback, and notification.

### Failed payment, credit, and support loop
1. Track 9 receives invoice.payment_failed or equivalent failure state and creates a retry/dunning schedule.
2. Track 11 issues payment-repair reminders with the proper portal or next-step links.
3. If failure causes service interruption, Track 7 updates subscription state according to policy and timing rules.
4. Where goodwill, proration, or compensation is required, Track 10 issues an auditable ledger entry and exposes balance changes back to billing.
5. If the customer opens an issue, Track 14 owns the ticket lifecycle and orchestrates resolution actions by calling Tracks 9, 10, 8, or 11 as needed.
6. Track 16 gives ops/support teams a unified control view without taking ownership of billing, support, or subscription truth.
7. Track 15 captures every retry, ticket update, refund/credit reason, and override.

## 9. Machine interoperability cards
### Track 1 — Identity & Session Manager
**Mandate:** Handles user authentication, session management, profile creation/sync, and role-based access control (RBAC) in a Next.js + Supabase + Stripe subscription system for Real Empanada. This machine enforces secure user identity, mirrors Supabase auth events to profiles table, applies basic roles (e.g., customer, admin, ops), and integrates with RLS for data protection. It must support email/password, OAuth providers, session persistence via cookies/JWT, and webhook-triggered profile updates without duplicating Supabase auth logic.
**Owns:** auth sessions, identity links, profile bootstrap row, role claims.
**Receives:** email/password or OAuth login intent; Supabase auth/webhook events; admin role changes.
**Emits:** AuthSuccess, SessionChanged, ProfileCreated/Updated, ClaimsInjected, AccessDenied.
**Organs:** Auth Session Handler, Profile Sync Engine, RBAC Claim Injector, Authorization Enforcer, Stripe Identity Linker.
**Key invariants:**
- Never duplicates Supabase auth as a second source of truth.
- Every authenticated user resolves to exactly one internal profile identity.
- Authorization decisions are enforced by RBAC/RLS, not only by UI.
**Interface posture:** Supabase Auth; JWT/cookies; profiles bootstrap; RBAC claims for downstream RLS.

### Track 2 — Catalog & Product Manager
**Mandate:** Manages the master product catalog for Real Empanada subscription service. This machine owns the definition, versioning, and availability metadata of empanada SKUs, including names, descriptions, pricing base, tags (spice level, vegetarian, kid-friendly, etc.), allergen flags, nutritional information (calories, macros per serving), images/metadata references, and active/inactive status. It provides read-optimized access for menu windows, box composer filtering, and frontend PDP views. It enforces immutability of core SKU attributes after creation, supports soft deletes/versions for historical pricing/nutrition accuracy, and integrates with inventory availability signals without owning stock logic.
**Owns:** products, SKUs, catalog metadata, tags, allergens, nutrition, images, active/inactive lifecycle.
**Receives:** admin catalog create/update/archive commands.
**Emits:** ProductCreated, SKUCreated, SKUUpdated, ProductPublished, ProductArchived, CatalogChange.
**Organs:** Product & SKU Registry, Metadata & Classification Engine, Catalog Query & Filter Surface, Lifecycle & Immutability Guard, Access & RLS Boundary.
**Key invariants:**
- Catalog owns product definition, not stock levels or menu timing.
- Historical SKU semantics stay immutable enough for audit, invoicing, and nutrition accuracy.
- Soft archive/versioning is preferred over destructive mutation.
**Interface posture:** Catalog query APIs/read models for menu, box filtering, product displays.

### Track 3 — Menu & Inventory Manager
**Mandate:** Owns the time-bound menu windows for weekly/bi-weekly deliveries, the assignment of available SKUs to each window, real-time sold-out / low-stock tracking per window, capacity constraints per delivery slot, and substitution eligibility rules. This machine receives signals from Catalog (new SKUs published, archived), orchestrates menu population (manual admin + auto-fill rules), enforces hard cutoffs for edits, handles out-of-stock events with user-visible warnings or auto-substitution candidates, and emits signals to Box Composer and Delivery Scheduler. It never owns product definitions — only their availability within bounded time windows.
**Owns:** menu_windows, menu_items, per-window availability, low-stock/sold-out state, cutoff lock state, substitution eligibility.
**Receives:** catalog publish/archive signals; admin menu publish/lock actions; inventory availability updates.
**Emits:** MenuWindowPublished, AvailabilityUpdated, SoldOutDetected, LowStockWarning, CutoffReached, SubstitutionCandidates.
**Organs:** Menu Window Orchestrator, Per-Window Availability Gate, Sold-Out & Exhaustion Detector, Cutoff & Lock Enforcer, Substitution Candidate Provider.
**Key invariants:**
- Menu owns availability within a time window, not the underlying product master.
- Once a cutoff/lock is reached, downstream edits must be blocked or rerouted through exceptions.
- Sold-out truth is authoritative for selection flows.
**Interface posture:** Menu window feeds to Box Composer and Delivery Slot capacity visibility.

### Track 4 — Plan Draft & Builder
**Mandate:** Handles the user-facing onboarding and plan configuration flow for Real Empanada subscriptions. This machine manages transient plan_drafts during signup/onboarding and weekly edits: selection of plan size (# empanadas per delivery: e.g., 12/24/36), cadence (weekly/biweekly/monthly), preferred delivery day (from allowed days per cadence), timezone handling, and basic validation before proceeding to box filling. It creates immutable plan drafts that feed into subscription creation, enforces allowed combinations (e.g., larger sizes may require weekly only), provides pricing preview calculations, and emits signals to downstream Box Composer and Subscription Orchestrator once validated.
**Owns:** plan_drafts, onboarding wizard progress, plan size/cadence/day/timezone choices, quote preview inputs.
**Receives:** identity/profile context; menu/schedule constraints; pricing rules.
**Emits:** DraftInitialized, QuoteUpdated, PlanDraftValidated, ValidationFailed.
**Organs:** Wizard Flow & Draft Manager, Size & Cadence Selector, Delivery Day & Preference Capture, Pricing & Quote Preview Engine, Validation & Proceed Gatekeeper.
**Key invariants:**
- Plan draft is transient and cannot masquerade as an active subscription.
- Allowed combinations are validated before box selection and checkout.
- A validated draft becomes immutable for downstream creation unless explicitly revised.
**Interface posture:** Plan draft APIs and validation contracts to Box Composer, Slot Scheduler, Subscription Orchestrator.

### Track 5 — Box Selection & Composer
**Mandate:** Owns the weekly “fill my box” experience for Real Empanada subscribers. This machine manages the slot-filling UI where users select exactly N empanadas per delivery based on their plan size (12/24/36 slots), apply filters (spice, vegetarian, allergens exclude, kid-friendly, protein type), swap items, use auto-fill (“Chef’s picks” or preference-based), handle sold-out / low-stock warnings from the current menu window, and support add-ons outside the main slots. It enforces slot completion before checkout, provides real-time feedback on constraints, and emits final box selections to order creation and delivery provisioning.
**Owns:** box_selections for a cycle/draft, slot completion truth, autofill proposals, swap/edit history.
**Receives:** validated plan draft; current menu window; preferences/exclusions; availability constraints.
**Emits:** BoxCompletionStatus, SlotFilled, SlotSwapped, AutoFillApplied, AvailabilityConstraintViolation.
**Organs:** Slot Manager & Completion Gate, Filter & Result Engine, Auto-Fill & Suggestion Engine, Slot Editor & Swap Handler, Availability & Constraint Checker.
**Key invariants:**
- Exactly N slots must be filled for the chosen plan size before proceeding.
- Composer can read availability but never mutate stock truth.
- Autofill and swap actions must obey preferences and sold-out constraints.
**Interface posture:** Selection APIs/UI state; emits final committed selection to Subscription and Delivery flows.

### Track 6 — Delivery Slot & Scheduler
**Mandate:** Owns the time-based delivery slot allocation, capacity management per slot/day/zone, reservation holds for subscribers, postal code → zone mapping, and slot availability signaling to the box composer and checkout flows. This machine receives signals from Menu & Inventory (menu window publish/lock) and Plan Draft (validated plan + preferred day), enforces per-slot hard/soft capacity limits, handles reservation creation/release on box commit/skip/cancel, and emits slot confirmation to order/delivery provisioning. It never owns menu contents or box selections — only when and where deliveries can occur.
**Owns:** delivery_slots, reservations/holds, zone maps, capacity counters, slot publish/lock status.
**Receives:** validated plan/delivery preference; menu window publish/lock; address/postal code.
**Emits:** HoldPlaced, ReservationConfirmed, ReservationReleased, CapacityReject, SlotAvailabilityChanged.
**Organs:** Slot Window Orchestrator, Postal Zone & Capacity Mapper, Reservation & Hold Manager, Concurrency & Overbooking Guard, Slot Availability Broadcaster.
**Key invariants:**
- Only one active reservation per draft/order intent.
- Capacity is authoritative here, not in box, billing, or order flows.
- Overbooking protection must be concurrency-safe and auditable.
**Interface posture:** Slot reservation service for plan signup, reschedules, skips, and order provisioning.

### Track 7 — Subscription Orchestrator
**Mandate:** The central recurring state machine for Real Empanada subscriptions. This machine owns the subscriptions table lifecycle: creation from validated plan draft + box selection + slot reservation, status transitions (pending → active → paused → cancelled → expired), computation of next_delivery_at and cutoff_at per cycle, proration and billing trigger coordination with Stripe, webhook event ingestion for payment success/failure, and orchestration signals to delivery provisioning, notification engine, and box composer for weekly loops. It enforces subscription invariants (no double-billing, consistent cadence, cutoff alignment with menu windows), handles pause/resume/cancel logic with retention deflection, and serves as the single source of truth for subscriber recurrence state.
**Owns:** subscriptions, recurrence state, next_delivery_at, cutoff_at, pause/resume/cancel lifecycle, Stripe subscription mapping.
**Receives:** validated draft + committed box + confirmed slot; Stripe webhook/payment signals; user lifecycle requests.
**Emits:** SubscriptionCreated, SubscriptionStatusChanged, CycleAdvanced, BillingEventTriggered, RetentionOutcome.
**Organs:** Subscription Creation Handler, State Transition Engine, Cycle & Timing Calculator, Webhook Ingestion & Sync Processor, Billing Coordination & Retention Coordinator.
**Key invariants:**
- Subscription is the single source of truth for recurrence status.
- No overlapping active cycles or double-billing.
- Cycle timing and cutoffs are deterministic functions of cadence and state.
**Interface posture:** Lifecycle APIs; webhook sync contracts; signals to billing, orders, notifications, credits.

### Track 8 — Delivery & Order Manager
**Mandate:** Owns the per-delivery operational state for each subscription cycle. This machine creates and progresses order records tied to each subscription delivery (one order per delivery cycle), tracks delivery status through stages (pending → prepared → out_for_delivery → delivered → failed), handles skipped deliveries (user skip or auto-skip on hold), locked deliveries (post-cutoff), manages exceptions (failed delivery → credit issuance), coordinates with packaging/pickup loops, and emits signals to notifications, credits ledger, and analytics. It receives signals from Subscription Orchestrator (cycle advance, status change) and Slot Scheduler (reservation confirmation), but never owns subscription recurrence, box contents, or slot capacity — only the fulfillment outcome of each individual delivery.
**Owns:** orders, deliveries, per-cycle fulfillment states, skip/lock state, exception outcomes.
**Receives:** cycle advance and reservation confirmation; fulfillment operations updates; user skip requests.
**Emits:** OrderCreated, OrderStatusChanged, SkipApplied, LockApplied, ExceptionTriggered, CreditRequestIssued.
**Organs:** Order Creation & Lifecycle Manager, Skip / Lock / Hold Handler, Exception & Failure Processor, Fulfillment Status Broadcaster, Cycle Closeout & Integration Coordinator.
**Key invariants:**
- One delivery/order record per provisioned cycle intent.
- Order flow owns fulfillment status, not recurring subscription status.
- Post-cutoff locked deliveries need exception pathways, not silent edits.
**Interface posture:** Ops fulfillment APIs, packing manifests, driver status hooks, issue triggers.

### Track 9 — Billing & Payment Processor
**Mandate:** The payment and invoicing execution layer for Real Empanada subscriptions. This machine owns the creation and management of Stripe invoices per subscription cycle, payment status tracking (succeeded/failed/pending), webhook ingestion for invoice events (invoice.created/paid/payment_failed), failed payment retry scheduling (with exponential backoff), dunning workflows (reminders, grace periods), proration handling on mid-cycle changes, and coordination with credits ledger for refunds/credits. It receives signals from Subscription Orchestrator (cycle advance, proration needed) and never owns subscription state, order fulfillment, or delivery scheduling — only the monetary transaction flow and payment status.
**Owns:** payments, invoices, webhook sync, retry schedule, dunning state, proration events.
**Receives:** billing triggers from subscriptions; Stripe events; promotion/credit offsets.
**Emits:** InvoiceCreated, InvoicePaid, PaymentFailed, RetryAttempted, FinalPaymentFailed, BillingOutcomeTriggered.
**Organs:** Invoice Creation & Initiation Engine, Payment Status & Webhook Sync Processor, Failed Payment Retry & Dunning Scheduler, Proration & Mid-Cycle Adjustment Processor, Billing Event Coordination & Outcome Signaling.
**Key invariants:**
- Stripe remains payment execution authority; local system mirrors and orchestrates.
- Webhook handling is verified and idempotent.
- Billing cannot directly mutate subscription/order truth without defined signals.
**Interface posture:** Stripe checkout/invoice/webhook adapters; payment repair links; dunning scheduler.

### Track 10 — Credits & Ledger Manager
**Mandate:** The financial goodwill and adjustment layer for Real Empanada subscriptions. This machine owns the credits_ledger table: issuance of credits/refunds (for failed deliveries, proration, goodwill, referrals), credit balance tracking per user, expiration rules, application logic during checkout/invoice payment, rollover/usage constraints, and audit trail for all credit events. It receives signals from Delivery & Order Manager (failure credit), Billing & Payment Processor (proration credit), Subscription Orchestrator (early cancel credit), and Referral Engine (referral credit), but never owns subscription state, order fulfillment, delivery scheduling, or direct Stripe transactions — only the internal credit economy and its application offsets.
**Owns:** credits_ledger, balances, applications, expirations, goodwill/refund/referral credit entries.
**Receives:** credit/refund requests from orders, billing, subscription cancels, referrals, support.
**Emits:** CreditIssued, CreditApplied, BalanceUpdated, CreditExpired, NotificationQueued.
**Organs:** Credit Issuance & Ledger Entry Creator, Balance Computation & Query Engine, Credit Application & Offset Processor, Expiration & Rollover Manager, Audit & Integration Signaling.
**Key invariants:**
- Ledger is append-only for financial traceability.
- Credits offset charges but do not replace payment authority.
- Every issuance and consumption must have a reason code and audit trail.
**Interface posture:** Ledger service for apply/consume/query; offsets to billing and communications.

### Track 11 — Notification & Reminder Engine
**Mandate:** The proactive communication layer for Real Empanada subscribers and ops team. This machine owns the notification_jobs queue/table: scheduling, deduplication, and delivery of time-sensitive reminders (pre-cutoff edit reminders, payment failed dunning, delivery out-for-delivery/delivered, order issue alerts, credit received/used), email/SMS/push triggers via providers (Resend/Twilio/etc.), status callbacks (delivered/bounced), retry logic for transient failures, and personalized content rendering. It receives signals from all upstream machines (cutoff approaching, payment failed, order status change, cycle advance, credit event) and never owns subscription state, order details, or billing logic — only the outbound communication and delivery reliability.
**Owns:** notification_jobs, templates, channel preference enforcement, retries, delivery receipts.
**Receives:** signals from subscriptions, billing, orders, credits, support, referrals, admin.
**Emits:** JobQueued, JobSuppressed, DeliveryAttempted, DeliverySent, RetryScheduled, DeliveryStatusUpdated.
**Organs:** Job Scheduler & Queue Manager, Multi-Channel Delivery Executor, Retry & Delivery Status Handler, Deduplication, Suppression & Preference Engine, Template Rendering & Personalization Renderer.
**Key invariants:**
- Notification engine owns outbound communication reliability, not business decisions.
- Deduplication and suppression rules prevent message storms.
- Every notification references a business event and audience context.
**Interface posture:** Email/SMS/push providers; templating and personalization inputs from profile/preferences.

### Track 12 — Preference & Profile Manager
**Mandate:** The personalized taste and constraint layer for Real Empanada subscribers. This machine owns the user profiles table extensions and preference modeling: core profile fields (name, phone, timezone, default address), food preference profile (“often/sometimes/never” style for spice, proteins, diets, flavors), allergen & exclusion lists (nuts, dairy, gluten, custom), kid-friendly / family mode toggles, and auto-fill preference weights. It provides preference signals to box auto-fill, filtering in box composer, substitution ranking, and personalization in notifications. It receives signals from identity creation and profile updates, but never owns authentication, subscription state, box selections, or delivery scheduling — only the persistent user taste & safety model.
**Owns:** extended user profile, taste preferences, allergen/exclude model, preference weights, family mode.
**Receives:** identity bootstrap; user updates; support/admin overrides.
**Emits:** ProfileUpdated, ExclusionListUpdated, PreferenceScoreComputed, ProfileSignalBroadcast.
**Organs:** Preference Profile Repository, Allergen & Exclusion Enforcer, Preference Scoring & Weighting Engine, Preference Onboarding & Update Coordinator, Personalization Signal Broadcaster.
**Key invariants:**
- Preferences are persistent personalization inputs, not box decisions themselves.
- Allergen/exclusion rules must override recommendation convenience.
- Preference scoring can influence ranking but cannot bypass safety rules.
**Interface posture:** Profile/preferences APIs for composer, substitutions, notifications.

### Track 13 — Referral & Promotion Engine
**Mandate:** The viral growth and incentive layer for Real Empanada subscriptions. This machine owns the referral system: generation and validation of referral codes, tracking of referrer → referee relationships, issuance of referral credits upon successful signup/conversion, promotion/voucher/coupon management (discounts, free delivery, bonus credits), credit application rules during checkout, expiration & usage limits, fraud prevention (self-referral block, minimum spend), and audit trail for all promotion events. It integrates with Credits & Ledger Manager for credit issuance/consumption and Billing & Payment Processor for discount application, but never owns subscription creation, payment processing, or user authentication — only referral relationships, promotion logic, and incentive distribution.
**Owns:** referral codes, referral relations, promo rules, vouchers, fraud checks, incentive application rules.
**Receives:** signup/conversion milestones; checkout/billing intents; admin promotion configuration.
**Emits:** ReferralValidated, MilestoneCreditIssued, PromotionApplied, FraudDetectionAlert, OffsetApplied.
**Organs:** Referral Code Generator & Validator, Milestone Credit Issuer, Promotion & Voucher Engine, Credit Application & Balance Offset Coordinator, Fraud Prevention & Audit Signaling.
**Key invariants:**
- Promotion logic cannot directly charge or refund money.
- Fraud controls block self-referral and invalid stacking.
- Credit issuance routes through the ledger rather than bypassing it.
**Interface posture:** Promo validation APIs; referral code generation; offsets routed to billing/ledger.

### Track 14 — Support & Issue Resolution
**Mandate:** The customer care and exception resolution layer for Real Empanada subscriptions. This machine owns the support_tickets table and full lifecycle of user-reported issues: in-app report flow (delivery problems, product quality, wrong items, missing items, billing confusion), photo/video upload for triage, ticket status progression (new → triaged → assigned → in_progress → resolved → closed), internal assignment routing (ops team, kitchen, delivery partner), escalation rules, resolution actions (credit issuance trigger, replacement order, refund coordination), communication back to user (updates, resolution notes), and post-resolution feedback/satisfaction loop. It receives signals from Delivery & Order Manager (failed delivery), Credits & Ledger (credit issued), and Billing (refund processed), but never owns subscription recurrence, order creation, delivery scheduling, or payment processing — only the support exception handling and resolution workflow.
**Owns:** support_tickets, media triage queue, assignments, resolution actions, customer issue communications.
**Receives:** IssueReported from user or ops; failed delivery/payment outcomes; support staff actions.
**Emits:** TicketCreated, TicketAssigned, ResolutionActionTriggered, ResolutionCompleted, UserNotificationQueued.
**Organs:** Issue Report & Ticket Creation Handler, Ticket Status & Assignment Router, Photo & Media Triage Queue, Resolution Action Coordinator, Audit, Communication & Integration Broadcaster.
**Key invariants:**
- Support owns ticket state and orchestration, not direct payment or subscription state.
- Resolution actions must call owning machines for credits/refunds/replacements.
- Every issue has SLA and audit context.
**Interface posture:** Issue intake, media upload, assignment queues, resolution connectors to billing/credits/orders.

### Track 15 — Audit & Event Logger
**Mandate:** The immutable traceability backbone for the entire Real Empanada platform. This machine owns the audit_events table and all cross-system event logging: every meaningful action, state transition, signal emission, failure, security-relevant event, configuration change, and user/admin interaction must be captured with actor, timestamp, target, before/after snapshots (where applicable), payload_hash, severity, and context. It provides the single source of truth for forensic reconstruction, compliance auditing, incident response, and system-wide observability. It receives signals from every other machine but never owns business logic, state, or decision-making — only records and makes them tamper-evident.
**Owns:** audit_events, event hashes, normalized context, severity classification, append-only trace.
**Receives:** events from every machine and admin action.
**Emits:** EventLogged, TamperDetectionAlert, CriticalAlertTriggered, EventDeduplicated.
**Organs:** Event Capture & Append-Only Writer, Payload Hashing & Tamper-Evidence Guard, Actor / Context / Timestamp Normalizer, Severity Classification & Alerting Engine, Deduplication, Idempotency & Queryable Log Access.
**Key invariants:**
- Audit log is immutable and append-only.
- Every material state change and override is logged with actor/context.
- Traceability survives retries and duplicate message delivery.
**Interface posture:** Central audit append/query API; observability sink; forensic replay source.

### Track 16 — Admin & Ops Console
**Mandate:** The central operational control plane and visibility layer for Real Empanada internal teams. This machine owns all admin-facing views, dashboards, and action surfaces: menu curation & publish controls, production run planning & monitoring, daily packing manifests, inventory reconciliation & low-stock alerts, order batching by slot/zone, exception resolution queues, credit issuance approval, referral/promotion management, user profile overrides, subscription bulk actions (pause/resume/cancel), and real-time observability (fulfillment bottlenecks, failure hotspots, credit burn rate). It consumes read signals and aggregated data from every other machine but never owns core business state — only read-only views, bulk actions, and manual overrides with full audit trail.
**Owns:** read models, dashboards, bulk action surfaces, manual overrides, ops queues, oversight views.
**Receives:** aggregated data and action permissions from all machines.
**Emits:** BulkActionExecuted, OverrideApplied, ExceptionEnqueued, InventoryAlert, RunPlanned.
**Organs:** Role-Based View & Dashboard Composer, Bulk Action & Override Executor, Exception & Resolution Queue Manager, Inventory & Production Run Oversight, Audit Trail & System Oversight Viewer.
**Key invariants:**
- Admin console is a control plane, not a business-state owner.
- All overrides must route through owning machines or explicit sanctioned commands.
- Every view/action is role-gated and audited.
**Interface posture:** Back-office UI, production planning, manifests, exception queues, reporting.

### Track 17 — Substitution & Out-of-Stock Handler
**Mandate:** The fallback & recovery layer for Real Empanada boxes when items go out-of-stock or low-stock after reservation. This machine owns the substitution engine: detecting out-of-stock/low-stock events, generating ranked substitution candidates (based on similarity, preference match, nutrition balance, price proximity), presenting consent-based swap prompts to subscribers, applying user-accepted substitutions (or auto-apply if pre-consented), handling removal/credit fallback when no good substitute exists, and maintaining substitution audit trail. It receives signals from Menu & Inventory (SoldOutDetected, LowStockWarning), Box Composer (selection attempt), and Preference & Profile Manager (user prefs), but never owns inventory truth, box composition, or delivery scheduling — only the post-reservation out-of-stock recovery flow.
**Owns:** substitution decisions, candidate rankings, consent records, removal/credit fallback logic, substitution audit trail.
**Receives:** SoldOutDetected/LowStockWarning; box selections; preferences/exclusions; admin substitution policies.
**Emits:** SubstitutionCandidates, SubstitutionDecisionMade, RemovalFallbackTriggered, CreditRequestIssued, SubstitutionNotificationQueued.
**Organs:** Out-of-Stock Event Listener & Trigger Router, Substitution Candidate Generator & Ranker, Consent-Based Swap & Decision Engine, Removal & Fallback Coordinator, Substitution Audit & Signaling Broadcaster.
**Key invariants:**
- Substitution does not own inventory truth or box ownership.
- Silent replacement is forbidden unless explicit user pre-consent exists.
- If no acceptable substitute exists, removal/credit fallback is deterministic.
**Interface posture:** Substitution proposal APIs; consent flow; triggers to box/orders/credits/notifications.

## 10. Recommended assembly order for Antigravity
The easiest way to assemble this system in Antigravity is to treat each phase as a bounded artifact package with a schema diff, command/event contract, UI proof if applicable, and acceptance test pack.
### Phase 0 — Kernel
Define the canonical event envelope, audit append API, correlation IDs, idempotency keys, shared enum package, and cross-track date/time rules.
Tracks in scope: 15 Audit & Event Logger.
Required phase artifacts:
- implementation plan with domain boundaries and assumptions
- migration plan and owned-table schema
- command and event contract definitions
- API or action surface definition
- happy-path tests plus failure/idempotency tests
- audit coverage checklist

### Phase 1 — Identity and master truth
Build secure access and the first stable records so every later machine has trusted IDs, roles, products, and preferences.
Tracks in scope: 1 Identity & Session Manager, 2 Catalog & Product Manager, 12 Preference & Profile Manager.
Required phase artifacts:
- implementation plan with domain boundaries and assumptions
- migration plan and owned-table schema
- command and event contract definitions
- API or action surface definition
- happy-path tests plus failure/idempotency tests
- audit coverage checklist

### Phase 2 — Offer configuration
Build the subscriber planning chain from menu window to plan draft to slot reservation.
Tracks in scope: 3 Menu & Inventory Manager, 4 Plan Draft & Builder, 6 Delivery Slot & Scheduler.
Required phase artifacts:
- implementation plan with domain boundaries and assumptions
- migration plan and owned-table schema
- command and event contract definitions
- API or action surface definition
- happy-path tests plus failure/idempotency tests
- audit coverage checklist

### Phase 3 — Box composition
Build exact-N selection, filter/autofill/swap behavior, and sold-out constraint checks.
Tracks in scope: 5 Box Selection & Composer.
Required phase artifacts:
- implementation plan with domain boundaries and assumptions
- migration plan and owned-table schema
- command and event contract definitions
- API or action surface definition
- happy-path tests plus failure/idempotency tests
- audit coverage checklist

### Phase 4 — Recurrence and money
Connect subscription lifecycle, billing, credits, and promotions into a single deterministic commercial core.
Tracks in scope: 7 Subscription Orchestrator, 9 Billing & Payment Processor, 10 Credits & Ledger Manager, 13 Referral & Promotion Engine.
Required phase artifacts:
- implementation plan with domain boundaries and assumptions
- migration plan and owned-table schema
- command and event contract definitions
- API or action surface definition
- happy-path tests plus failure/idempotency tests
- audit coverage checklist

### Phase 5 — Fulfillment and communications
Provision orders and deliveries, send reminders and delivery updates, and resolve payment or quality issues.
Tracks in scope: 8 Delivery & Order Manager, 11 Notification & Reminder Engine, 14 Support & Issue Resolution.
Required phase artifacts:
- implementation plan with domain boundaries and assumptions
- migration plan and owned-table schema
- command and event contract definitions
- API or action surface definition
- happy-path tests plus failure/idempotency tests
- audit coverage checklist

### Phase 6 — Exception recovery and ops
Add robust substitution automation and the back-office control plane after the core loop is stable.
Tracks in scope: 17 Substitution & Out-of-Stock Handler, 16 Admin & Ops Console.
Required phase artifacts:
- implementation plan with domain boundaries and assumptions
- migration plan and owned-table schema
- command and event contract definitions
- API or action surface definition
- happy-path tests plus failure/idempotency tests
- audit coverage checklist

## 11. Antigravity-specific working model
To make assembly easy in Antigravity, the project should be split into parallel but convergent agent work packages:
- **Agent A — Kernel and contracts:** Own shared enums, event envelope, audit adapters, correlation/idempotency middleware, and boundary tests.
- **Agent B — Customer planning flow:** Own Tracks 3, 4, 5, and 6 UI/API contracts with deterministic handoffs into subscription creation.
- **Agent C — Commercial core:** Own Tracks 7, 9, 10, and 13 with Stripe/ledger/promotion coordination and state-machine tests.
- **Agent D — Fulfillment and exceptions:** Own Tracks 8, 11, 14, and 17 with delivery lifecycle, notifications, support, and substitution recovery.
- **Agent E — Control plane:** Own Track 16 read models, manifests, exception queues, and role-gated override surfaces.

Each agent should work in planning mode first, produce an implementation plan artifact, then generate schema/API/test artifacts before code. Cross-agent integration should happen through reviewed artifacts and shared contract files, not through ad hoc copy-paste.

## 12. Acceptance gates for system integration
- Gate 1: cross-track contract pack exists and all tracks compile against shared event/enum definitions.
- Gate 2: end-to-end signup simulation succeeds from identity through active subscription without manual DB edits.
- Gate 3: cutoff lock test proves that post-cutoff edits are blocked or rerouted to sanctioned exception flows.
- Gate 4: webhook replay test proves idempotent handling for auth and billing callbacks.
- Gate 5: failed delivery test proves deterministic credit issuance, notification, support ticket linkage, and audit coverage.
- Gate 6: sold-out substitution test proves consent-aware substitution or fallback credit behavior.
- Gate 7: admin override test proves owner-routed mutation with visible audit trail and user-facing aftermath where required.

## 13. Missing or future tracks
- Analytics / experiments exists in the deep-research report as a separate machine, but it is not ratified as one of the 17 uploaded tracks. Treat it as a future track rather than burying analytics logic inside random modules.
- The deep-research report also splits some commerce concerns more finely (for example Cart & Quote, Stripe Checkout, Stripe Webhook Sync), while the 17-track set consolidates those responsibilities mainly into Tracks 7, 9, 10, and 13. The PRD below uses the 17-track constitution as the authoritative source and treats the report’s finer splits as implementation views.
- Track 1 and Track 12 together cover identity, profile bootstrap, and personalization. This boundary must stay explicit so authentication security and taste/safety preferences do not collapse into one overgrown module.
- Consider formalizing Analytics / Experiments as Track 18 once the core recurrence, fulfillment, and exception loops are stable.

## 14. Ultimate deep research prompt
The following prompt is designed for a deep-research run or an Antigravity planning-mode agent:

You are acting as the principal systems architect, product strategist, and clean-room implementation planner for a modular subscription food platform similar to Real Empanada.

YOUR JOB
Read the full planning corpus and produce the definitive implementation blueprint that turns the ratified tracks into one buildable platform. Do not produce shallow summaries. Produce an interoperability-grade, build-ready architecture package.

SOURCE OF TRUTH HIERARCHY
1. The 17 ratified track documents are the constitutional source of truth.
2. The deep-research-report is secondary and may be used for workflow, UX, roadmap, and gap analysis.
3. If the report and the tracks differ, prefer the 17 tracks.

PROJECT INTENT
Build a deterministic, modular subscription commerce platform where each track owns one state domain and interoperates through commands, read contracts, and immutable signals. The result must be easy to assemble in Antigravity using parallel agents and artifact review.

PRIMARY TRACKS
1 Identity & Session Manager
2 Catalog & Product Manager
3 Menu & Inventory Manager
4 Plan Draft & Builder
5 Box Selection & Composer
6 Delivery Slot & Scheduler
7 Subscription Orchestrator
8 Delivery & Order Manager
9 Billing & Payment Processor
10 Credits & Ledger Manager
11 Notification & Reminder Engine
12 Preference & Profile Manager
13 Referral & Promotion Engine
14 Support & Issue Resolution
15 Audit & Event Logger
16 Admin & Ops Console
17 Substitution & Out-of-Stock Handler

NON-NEGOTIABLE ARCHITECTURAL LAWS
- Single-writer ownership per domain surface.
- No direct table writes across track boundaries.
- Cross-track coordination happens through explicit commands, immutable events, and read adapters.
- Every important mutation is auditable and replay-safe.
- Webhook handling is signature-verified and idempotent.
- Cutoffs, holds, locks, expirations, and cycle dates are explicit deterministic state.
- Safety rules (allergens, exclusions, consent, lock rules) override convenience automation.
- Clean-room implementation only: harvest patterns, not code.

WHAT YOU MUST DELIVER
Produce one integrated architecture package with the following sections:

A. Executive synthesis
- Explain the whole system in one cohesive narrative.
- Reconcile any mismatches between the deep-research report and the 17 tracks.
- Identify missing or future tracks explicitly instead of burying them.

B. Canonical bounded-context map
- Show every track, what it owns, what it reads, what it emits, and what it must never own.
- Include all organs under each track and explain why they are separate.

C. Data model blueprint
- Define the canonical database entities/tables by track.
- Show primary keys, foreign keys, unique constraints, status enums, timestamps, soft-delete/versioning rules, and audit requirements.
- Identify which tables are append-only, mutable, derived read models, or caches.

D. Command + event contract pack
- Define the command surfaces and event schemas between tracks.
- Provide a canonical event envelope.
- List required fields, idempotency keys, correlation/causation IDs, and invariants for each high-value signal.
- Include versioning strategy for events and commands.

E. End-to-end deterministic workflows
Write exact state-transition flows for:
- signup to first active subscription
- weekly edit and cutoff cycle
- skip / pause / resume / cancel
- delivery fulfillment progression
- failed payment retry and dunning
- credit issuance and application
- support issue intake to resolution
- out-of-stock substitution and fallback
- referral conversion and reward issuance
- admin override and audit replay

F. API / action surface design
- Recommend backend endpoints or server actions by track.
- Recommend auth and RBAC rules per endpoint/action.
- Show which actions are customer-facing, admin-only, ops-only, system-only, or webhook-only.

G. UI and UX assembly map
- Map which pages, panels, and flows belong to each track.
- Identify shared UI primitives and where the UX must display authoritative locked state, warnings, credits, substitutions, and schedule data.
- Include mobile-first and accessibility constraints.

H. Antigravity execution plan
Design the project for Antigravity specifically:
- Split the build into parallel agent work packages.
- For each package define: scope, dependencies, required artifacts, review checkpoints, and acceptance tests.
- Specify which tasks should run in Planning mode versus Fast mode.
- Require implementation-plan artifacts before code generation.
- Require walkthrough/screenshot/browser-validation artifacts for every user-facing flow.
- Specify the rules/workflows that should be loaded into Antigravity so agents follow boundary discipline.

I. Clean-room harvesting plan
- Name the kinds of donor systems or OSS patterns worth studying for each track.
- Extract only mechanical patterns, not code.
- Flag anti-patterns to avoid.

J. Quality, testing, and observability plan
- Unit, integration, contract, replay, concurrency, and end-to-end tests.
- Webhook replay/idempotency tests.
- Reservation race tests.
- Lock/cutoff tests.
- Permission/RLS tests.
- Audit completeness tests.
- Operational dashboards and alert conditions.

K. Build roadmap
- Recommend build order by dependency and business value.
- Separate MVP, V1, and V2 clearly.
- Identify what can be deferred safely.

OUTPUT FORMAT
- Use clear headings.
- Include tables where useful.
- Include Mermaid diagrams for dependency graph, sequence flows, and state machines.
- Include explicit assumptions and open questions at the end.
- Be decisive. Where the corpus is silent, choose sensible defaults and explain them.

CRITICAL BEHAVIOR
- Do not collapse multiple tracks into one vague service.
- Do not allow the Admin & Ops Console to become a hidden source of truth.
- Do not bury unresolved gaps; surface them.
- Do not copy any donor code or schemas verbatim.
- Do not stop at UX; connect UX to data, events, ownership, and testing.
- Think like an integration architect, not a feature list writer.

SUCCESS CRITERION
At the end, a strong engineering/product team should be able to take your output and assign Antigravity agents to implement the platform in parallel with low ambiguity and low integration risk.