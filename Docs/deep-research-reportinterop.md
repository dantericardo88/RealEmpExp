# Interoperability Architecture Blueprint for a Modular Subscription Food Platform

## System synthesis

### Executive synthesis

This blueprint turns the 17 ratified tracks into one buildable, interoperability-grade platform by enforcing a strict separation of **state ownership**, a single cross-track **command + event fabric**, and deterministic **time/cycle rules** (cutoffs, locks, holds, expirations) as first-class state—not implied behavior.

At a high level, the system behaves like a deterministic pipeline:

1. **Identity is established** and roles are enforced at the database and API layers (Track 1).
2. **Master truth is defined** (products/SKUs and user safety/preferences) (Tracks 2 and 12).
3. A **time-bounded offer** is published via menu windows and availability (Track 3).
4. A customer creates a **plan draft**, composes a **box selection**, and reserves a **delivery slot** (Tracks 4, 5, 6).
5. The system ratifies a recurring contract—**the subscription**—computes the next cycle and cutoff, and orchestrates cycle creation (Track 7).
6. The cycle proceeds through **billing**, **fulfillment**, **notifications**, and **exception handling**, with all material mutations auditable and replay-safe (Tracks 8–11, 14–17).
7. The **Admin & Ops Console** is a control plane and read-model surface—not a hidden source of truth (Track 16).

The interoperability backbone is:

- **Commands** to ask an owning track to mutate its own state.
- **Immutable events** emitted by the owning track after committed state transitions.
- **Read adapters** (read models / query surfaces) that provide cross-track views without cross-track writes.
- **Replay-safe auditability** through an outbox + audit/event logging approach to prevent “dual-writes” and make every important mutation reconstructable.

This design explicitly satisfies the non-negotiable laws:

- **Single-writer per domain surface** (every state domain is owned by exactly one track).
- **No direct table writes across track boundaries** (enforced by DB roles, schema boundary, and code-level affordances).
- **Cross-track coordination only through commands/events/read adapters** (no backdoors).
- **Every important mutation auditable + replay-safe** (outbox pattern + append-only audit/event log). citeturn0search3
- **Webhook signature verification + idempotency** for externally sourced callbacks, particularly billing. citeturn0search0turn0search1turn0search4turn1search1
- **Explicit deterministic time state** for cutoffs/holds/locks/expirations and cycle dates (stored, not inferred).
- **Safety overrides convenience** (allergens, exclusions, consent, lock rules are hard constraints).
- **Clean-room implementation**: harvest mechanical patterns, not donor code/schemas.

### Reconciliation between the deep-research report and the 17 tracks

The deep-research report contains useful **workflow/UX patterns** and “implementation views” that sometimes split responsibilities more finely than the 17-track constitution. The blueprint reconciles that by treating the report as:

- **Secondary** input for UX flow, lifecycle framing, reminders, and gap spotting.
- **Non-authoritative** for ownership and state placement.

Concrete mismatches handled:

- **Analytics/experiments** appears as a separate “machine” in the report, but it is **not one of the ratified 17 tracks**. It is surfaced explicitly here as a **future track**, rather than leaking analytics logic into unrelated tracks.
- The report’s finer splits like “Cart & Quote,” “Stripe Checkout,” and “Stripe Webhook Sync” are treated as **organs or implementation subcomponents** inside Tracks 4/5/9—not new owners of state.

### Explicit missing or future tracks

These are not buried; they are enumerated as future additions:

- **Analytics & Experimentation** (future Track): event-driven metrics, funnels, A/B tests, cohort analysis; must consume events, never own business truth.
- **Policy & Configuration Manager** (future Track or a carefully versioned configuration surface within each owning track): shared, versioned business policies (cutoff rules, substitution policy templates, credit policy, promotion stacking). Without this, policy risks becoming informal logic scattered across tracks.
- **Search/Recommendation** (future Track): advanced retrieval and ranking for products/menus; must remain a read-model and suggestion engine, not a writer of box decisions.
- **External logistics integrations** (future Track): third‑party delivery providers, routing, tracking webhooks.

## Context boundaries and contracts

### Canonical bounded-context map

The table below is the system’s “constitution map”: what each track **owns**, **reads**, **emits**, and **must never own**.

| Track | Owns (single-writer state) | Reads (via adapters) | Emits (immutable events) | Must never own |
|---|---|---|---|---|
| Identity & Session Manager | identities, sessions, roles/claims, external identity links | none (root) | identity/session/role events | preferences, billing, subscription, catalog |
| Catalog & Product Manager | products, SKUs, tags, allergen + nutrition facts, catalog lifecycle | audit log for provenance | catalog change events | inventory availability, menus, box state |
| Menu & Inventory Manager | menu windows, menu items, availability state, cutoff locks at menu scope | catalog SKUs, scheduling constraints | menu window + availability events | subscription cadence, order state, billing |
| Plan Draft & Builder | plan drafts, quote inputs, draft validation state | menus, delivery slots, promo preview | draft initialized/validated events | subscription record, payment execution |
| Box Selection & Composer | box selections, slot fill state, selection history, add-ons *within box* | menu availability, preferences, substitution suggestions | box committed/changed events | inventory truth, slot capacity, billing |
| Delivery Slot & Scheduler | slots, zones, capacity, holds/reservations | address list, subscription cadence constraints | hold/confirm/release events | box content, subscription lifecycle, payments |
| Subscription Orchestrator | subscription lifecycle, cadence rules, next cycle timestamps, cycle locks at subscription scope | committed box, confirmed slot, billing outcomes | subscription + cycle events | taking payments, fulfillment status |
| Delivery & Order Manager | orders, deliveries, fulfillment status progression, skip/lock outcomes | subscription cycle plan, slot reservation status | order/delivery status events | charging customers, catalog definitions |
| Billing & Payment Processor | invoices mirror, payment attempts, webhook receipts, dunning state | subscription billing triggers, credits offsets | invoice paid/failed events | subscription status authority, fulfillment |
| Credits & Ledger Manager | append-only credits ledger, balances, expiry, applications | order exceptions, billing outcomes, promo entitlement | credit issued/applied/expired events | direct card charges, modifying orders |
| Notification & Reminder Engine | notification jobs, templates, provider delivery receipts | events from all tracks, user comm preferences | notification job + delivery events | deciding business policy, mutating orders |
| Preference & Profile Manager | preferences, allergens/exclusions, addresses, consents | catalog taxonomy, support overrides | profile/pref/consent events | auth sessions, subscription lifecycle |
| Referral & Promotion Engine | referral relations, promo codes, eligibility enforcement, redemptions | subscription activation milestones, ledger API | referral validated/reward events | owning credit ledger, owning invoices |
| Support & Issue Resolution | tickets, assignments, evidence, resolution orchestration | orders/deliveries, billing, credits | ticket lifecycle + resolution events | charging/refunding directly, editing subscription directly |
| Audit & Event Logger | append-only audit events, event integrity, replay checkpoints | all published events | tamper + logging events | making business decisions |
| Admin & Ops Console | admin read models, dashboards, action request logs | all tracks’ read adapters | override requested events | owning core business tables |
| Substitution & Out-of-Stock Handler | substitution cases, candidate sets, decisions, consent basis, fallback triggers | availability events, preferences, box/order context | substitution decision + fallback events | inventory truth, box selection authorship |

### Organs per track and why they are separate

Each track has “organs” to prevent accidental coalescing of responsibilities. They remain separate because they often differ in: input shape, determinism guarantees, error handling, audit requirements, and idempotency needs.

- **Identity & Session Manager**
  - Session Resolution Organ: isolated to guarantee deterministic session decoding and renewal behavior.
  - Profile Bootstrap Organ: ensures an internal identity anchor exists regardless of auth method.
  - RBAC & Claims Organ: isolates authorization rules (and audits changes).
  - External Identity Linker Organ: isolates Stripe customer mapping logic from auth decisions.
  - Security Incident Organ: centralizes access-denied and suspicious activity logging.

- **Catalog & Product Manager**
  - SKU Registry Organ: stable “what the thing is.”
  - Classification Organ: tags/diets/allergens modeled for filtering.
  - Nutrition/Allergen Facts Organ: separate because safety rules require stricter change control.
  - Media Metadata Organ: asset refs and images do not change product semantics.
  - Publication Lifecycle Organ: publish/archive/version boundaries.

- **Menu & Inventory Manager**
  - Menu Window Orchestrator: defines “this week’s offer.”
  - Menu Composition Organ: which SKUs are in a window.
  - Availability Gate Organ: availability, sold-out, low-stock state.
  - Cutoff & Lock Organ: time-based locks by window.
  - Substitution Eligibility Organ: separate because it influences Track 17 only via signals.

- **Plan Draft & Builder**
  - Draft State Organ: wizard progress and draft persistence.
  - Rules/Validation Organ: allowed size/cadence/day combinations.
  - Quote Preview Organ: computes preview pricing inputs (not invoices).
  - Draft Freeze Organ: immutability boundary for downstream steps.
  - Draft Revision Organ: explicit “revise” events rather than implicit edits.

- **Box Selection & Composer**
  - Slot Model Organ: exactly‑N slots and completion truth.
  - Filtering Organ: deterministic filtering constrained by allergies/exclusions.
  - Autofill/Suggestions Organ: proposes but never bypasses safety constraints.
  - Edit/Swap History Organ: evidence-grade tracking for disputes.
  - Commit Organ: hard commitment boundary with idempotency and lock checks.

- **Delivery Slot & Scheduler**
  - Zone Mapping Organ: postal code → zone → slot eligibility.
  - Slot Inventory Organ: capacity definition and visibility.
  - Reservation/Hold Organ: concurrency-safe hold placement, expiry, and confirmation.
  - Overbooking Guard Organ: transaction-level locks and conflict detection. citeturn1search3turn1search7
  - Slot Lock Organ: lock behavior when fulfillment begins.

- **Subscription Orchestrator**
  - Subscription Lifecycle Organ: status state machine.
  - Cycle Calculator Organ: deterministic next_delivery_at / cutoff_at computation.
  - Cycle Lock Organ: subscription-level “edit allowed” truth.
  - Billing Trigger Organ: emits billing commands (does not bill).
  - Retention/Cancel Organ: cancel flow gating, with explicit retention outcomes.

- **Delivery & Order Manager**
  - Provisioning Organ: creates orders for cycles.
  - Fulfillment State Organ: strict status transitions and timestamps.
  - Skip/Lock Organ: per-cycle skip/lock truth post cutoff.
  - Exception Organ: failed delivery, missing items, replacement policy triggers.
  - Manifest/Operational Ship Organ: read surfaces for ops.

- **Billing & Payment Processor**
  - Invoice Mirror Organ: stores canonical local mirror of provider invoice facts.
  - Webhook Receipt & Verification Organ: signature verification + idempotent processing. citeturn0search0turn0search4turn0search1turn1search1
  - Payment Attempt Organ: retries, attempt scheduling, dunning orchestration. citeturn1search0turn1search8
  - Credit Offset Interface Organ: integrates with ledger without owning it.
  - Reconciliation Organ: detects drift between provider and local state.

- **Credits & Ledger Manager**
  - Ledger Append Organ: immutable credit entries.
  - Balance Projection Organ: derived balance read model.
  - Application Organ: deterministic application rules and idempotency.
  - Expiry Organ: expirations as explicit scheduled state transitions.
  - Audit Link Organ: every entry ties back to causation.

- **Notification & Reminder Engine**
  - Template Organ: versioned templates and variables.
  - Job Scheduler Organ: enqueueing and dedupe.
  - Provider Delivery Organ: email/SMS/push execution through providers like entity["company","Twilio","sms provider"] or entity["company","Resend","email provider"].
  - Receipt/Retry Organ: delivery callbacks and retry policy.
  - Suppression/Preferences Organ: respects user comm settings.

- **Preference & Profile Manager**
  - Address Book Organ: canonical addresses and delivery instructions.
  - Allergy/Exclusion Organ: hard constraints.
  - Taste Profile Organ: “likes/dislikes” and ranking weights.
  - Consent Organ: substitution/marketing consents.
  - Profile Versioning Organ: immutable snapshots for historical correctness.

- **Referral & Promotion Engine**
  - Code Generation/Validation Organ: uniqueness/eligibility rules.
  - Referral Relationship Organ: referrer/referee linkage.
  - Promotion Rules Organ: stacking constraints, expirations.
  - Redemption Organ: redemption records and constraints.
  - Reward Trigger Organ: issues reward via Credits track (not direct).

- **Support & Issue Resolution**
  - Intake Organ: reporting UI and ticket creation.
  - Evidence Organ: photos, attachments, storage policies.
  - Assignment/Workflow Organ: routing and statuses.
  - Resolution Orchestration Organ: calls Credits/Billing/Orders via commands.
  - Follow-up Organ: customer updates and satisfaction.

- **Audit & Event Logger**
  - Append Writer Organ: audit/event persistence as append-only.
  - Integrity Organ: hashing/tamper evidence.
  - Actor/Context Normalizer Organ: consistent metadata and correlation.
  - Query/Replay Organ: replay projection checkpoints and queries.
  - Alert Organ: critical events and tamper detection.

- **Admin & Ops Console**
  - Dashboard Read Model Organ: aggregated Admin views only.
  - Bulk Action Request Organ: creates action requests (not direct writes).
  - Override Coordination Organ: routes to owning track via commands.
  - Ops Queue Organ: exceptions queue and workload mgmt.
  - Audit Viewer Organ: read-only audit access.

- **Substitution & Out-of-Stock Handler**
  - Case Trigger Organ: listens to sold-out events and impacted boxes/orders.
  - Candidate Generator Organ: deterministic candidate set.
  - Consent/Decision Organ: explicit consent gating.
  - Fallback Organ: removal + credit flow if no substitute.
  - Audit Organ: full explainability for each decision.

### Dependency graph for interoperability

```mermaid
flowchart TD
  I[Identity & Session] --> P[Preference & Profile]
  I --> A[Audit & Event Logger]
  P --> B[Box Composer]
  C[Catalog] --> M[Menu & Inventory]
  C --> B
  M --> B
  M --> S17[Substitution Handler]
  D[Plan Draft] --> B
  D --> SCH[Delivery Slot Scheduler]
  B --> SCH
  SCH --> SUB[Subscription Orchestrator]
  SUB --> BILL[Billing & Payment]
  BILL --> CR[Credits Ledger]
  SUB --> ORD[Delivery & Order]
  ORD --> CR
  ORD --> NOTIF[Notification Engine]
  BILL --> NOTIF
  CR --> NOTIF
  S17 --> CR
  S17 --> NOTIF
  ORD --> SUP[Support]
  SUP --> CR
  SUP --> NOTIF
  ALL[(All Tracks)] --> A
  ALL --> ADMIN[Admin & Ops Console]
```

## Data and API blueprint

### Data model blueprint

#### Global conventions

- Primary keys: `uuid` (server-generated).
- Time: stored as `timestamptz` (RFC 3339 compatible in APIs). citeturn2search7
- Soft-delete: `deleted_at` used only for **mutable** operational tables where historical preservation matters; for append-only ledgers/audit logs, use **reversal entries** instead of deletion.
- Optimistic concurrency for mutable aggregates: `version int not null default 1` incremented on update.
- Every material mutation writes an **outbox event** in the same DB transaction (Transactional Outbox), then a dispatcher publishes to consumers and to Audit. citeturn0search3
- Authorization: enforce Row Level Security in the database (defense-in-depth), not just UI. citeturn0search2

#### Track-owned schemas and tables

Below is the canonical database blueprint. It defines what is **append-only**, **mutable**, **derived**, or **cache**, plus constraints needed for deterministic behavior.

##### Identity & Session Manager

**Schema:** `identity`

- `identity.users`
  - **Type:** mutable (system-managed)
  - **PK:** `user_id uuid`
  - **Unique:** `email` (case-insensitive canonical), `phone_e164` (nullable)
  - **Fields:** `email`, `email_verified_at`, `phone_e164`, `status enum(user_status)`, `created_at`, `updated_at`, `deleted_at`, `version`
- `identity.sessions`
  - **Type:** append-only-ish (expire instead of delete; revoke is mutation)
  - **PK:** `session_id uuid`
  - **FK:** `user_id -> identity.users.user_id`
  - **Fields:** `issued_at`, `expires_at`, `revoked_at`, `revoked_reason`, `ip_hash`, `user_agent_hash`, `created_at`
  - **Constraints:** `(user_id, revoked_at is null)` does not imply single session; allow multiple, but enforce “current session” in app logic if needed.
- `identity.roles`
  - **Type:** mutable
  - **PK:** `role_id uuid`
  - **Unique:** `role_name`
  - **Fields:** `permissions_json`, `created_at`, `updated_at`
- `identity.user_roles`
  - **Type:** mutable
  - **PK:** `user_role_id uuid`
  - **FK:** `user_id -> identity.users`, `role_id -> identity.roles`
  - **Unique:** `(user_id, role_id)` where deleted_at is null
- `identity.external_identities`
  - **Type:** mutable
  - **PK:** `external_identity_id uuid`
  - **FK:** `user_id -> identity.users`
  - **Unique:** `(provider, provider_subject_id)` where deleted_at is null
  - **Fields:** `provider enum(external_provider)`, `provider_subject_id text`, `metadata_json`, `created_at`, `updated_at`, `deleted_at`

##### Catalog & Product Manager

**Schema:** `catalog`

- `catalog.products`
  - **Type:** mutable with versioning
  - **PK:** `product_id uuid`
  - **Fields:** `name`, `description`, `is_active boolean`, `product_type`, `created_at`, `updated_at`, `archived_at`, `version`
- `catalog.skus`
  - **Type:** mutable with strict change control
  - **PK:** `sku_id uuid`
  - **FK:** `product_id -> catalog.products`
  - **Unique:** `sku_code` (human-readable), `(product_id, variant_key)` if variants exist
  - **Fields:** `display_name`, `base_price_cents`, `currency`, `ingredients_text`, `is_active`, `created_at`, `updated_at`, `archived_at`, `version`
- `catalog.sku_allergens`
  - **Type:** mutable (but audited)
  - **PK:** `sku_allergen_id uuid`
  - **FK:** `sku_id -> catalog.skus`
  - **Unique:** `(sku_id, allergen_code)`
- `catalog.sku_nutrition`
  - **Type:** versioned facts (append-only per publish)
  - **PK:** `sku_nutrition_id uuid`
  - **FK:** `sku_id -> catalog.skus`
  - **Fields:** macros/calories, `effective_from`, `effective_to nullable`, `created_at`
  - **Rule:** new nutrition publishes create a new row and close prior `effective_to`.

##### Menu & Inventory Manager

**Schema:** `menu`

- `menu.menu_windows`
  - **Type:** mutable
  - **PK:** `menu_window_id uuid`
  - **Fields:** `cycle_key text unique`, `start_at`, `end_at`, `cutoff_at`, `status enum(menu_window_status)`, `locked_at`, `created_at`, `updated_at`, `version`
  - **Invariant:** `cutoff_at < start_at` and once `locked_at` set, menu changes restricted.
- `menu.menu_items`
  - **Type:** mutable
  - **PK:** `menu_item_id uuid`
  - **FK:** `menu_window_id -> menu.menu_windows`, `sku_id -> catalog.skus`
  - **Unique:** `(menu_window_id, sku_id)` where deleted_at is null
  - **Fields:** `is_available`, `max_quantity nullable`, `sold_out_at`, `low_stock_at`, `substitution_allowed boolean`, `created_at`, `updated_at`, `deleted_at`, `version`
- `menu.inventory_snapshots`
  - **Type:** append-only (facts)
  - **PK:** `inventory_snapshot_id uuid`
  - **FK:** `menu_window_id`, `sku_id`
  - **Fields:** `available_units int`, `reserved_units int`, `snapshot_at`, `source enum(inventory_source)`, `created_at`

##### Plan Draft & Builder

**Schema:** `plan`

- `plan.plan_drafts`
  - **Type:** mutable
  - **PK:** `plan_draft_id uuid`
  - **FK:** `user_id -> identity.users`
  - **Fields:** `status enum(plan_draft_status)`, `plan_size enum(plan_size)`, `cadence enum(cadence)`, `preferred_delivery_day enum(day_of_week)`, `timezone text`, `pricing_preview_json`, `locked_at`, `expires_at`, `created_at`, `updated_at`, `version`
  - **Invariant:** only one active draft per user where `status in (draft, validated)` and `expires_at > now()`, enforced via partial unique index.
- `plan.plan_draft_validations`
  - **Type:** append-only
  - **PK:** `validation_id uuid`
  - **FK:** `plan_draft_id`
  - **Fields:** `validated_at`, `result enum(validation_result)`, `errors_json`, `policy_version`, `created_at`

##### Box Selection & Composer

**Schema:** `box`

- `box.box_selections`
  - **Type:** mutable until committed, then locked
  - **PK:** `box_selection_id uuid`
  - **FK:** `user_id`, `plan_draft_id -> plan.plan_drafts`, `menu_window_id -> menu.menu_windows`
  - **Fields:** `status enum(box_status)`, `required_slots int`, `filled_slots int`, `is_locked boolean`, `locked_at`, `created_at`, `updated_at`, `version`
  - **Invariant:** `filled_slots <= required_slots`; commit allowed only when equal.
- `box.box_selection_items`
  - **Type:** mutable until commit, then append-only via edits-as-events
  - **PK:** `box_selection_item_id uuid`
  - **FK:** `box_selection_id -> box.box_selections`, `sku_id -> catalog.skus`
  - **Unique:** `(box_selection_id, slot_index)` where deleted_at is null
  - **Fields:** `slot_index int`, `quantity int default 1`, `note text`, `created_at`, `updated_at`, `deleted_at`, `version`
- `box.box_selection_events`
  - **Type:** append-only (selection history)
  - **PK:** `box_event_id uuid`
  - **FK:** `box_selection_id`
  - **Fields:** `event_type`, `payload_json`, `actor_user_id`, `occurred_at`, `correlation_id`, `created_at`

##### Delivery Slot & Scheduler

**Schema:** `schedule`

- `schedule.zones`
  - **Type:** mutable
  - **PK:** `zone_id uuid`
  - **Unique:** `zone_code`
  - **Fields:** `name`, `is_active`, `created_at`, `updated_at`
- `schedule.zone_postal_codes`
  - **Type:** mutable
  - **PK:** `zone_postal_code_id uuid`
  - **FK:** `zone_id -> schedule.zones`
  - **Unique:** `(postal_code_prefix, country_code)` where deleted_at is null
- `schedule.delivery_slots`
  - **Type:** mutable
  - **PK:** `delivery_slot_id uuid`
  - **FK:** `zone_id -> schedule.zones`, `menu_window_id -> menu.menu_windows`
  - **Unique:** `(zone_id, slot_start_at, slot_end_at)` where deleted_at is null
  - **Fields:** `slot_start_at`, `slot_end_at`, `capacity int`, `reserved_count int`, `status enum(slot_status)`, `locked_at`, `created_at`, `updated_at`, `version`
- `schedule.slot_reservations`
  - **Type:** mutable (state machine)
  - **PK:** `reservation_id uuid`
  - **FK:** `delivery_slot_id`, `user_id`, `plan_draft_id`, `box_selection_id`
  - **Unique:** `(box_selection_id)` where `status in ('hold','confirmed')`
  - **Fields:** `status enum(reservation_status)`, `hold_expires_at`, `confirmed_at`, `released_at`, `release_reason`, `created_at`, `updated_at`, `version`
  - **Concurrency:** acquire transaction-level advisory lock on `(delivery_slot_id)` during hold/confirm to prevent overbooking. citeturn1search7turn1search3

##### Subscription Orchestrator

**Schema:** `subscription`

- `subscription.subscriptions`
  - **Type:** mutable (state machine)
  - **PK:** `subscription_id uuid`
  - **FK:** `user_id -> identity.users`, `active_plan_draft_id -> plan.plan_drafts` (historical pointer), `default_slot_zone_id -> schedule.zones`
  - **Unique:** one active subscription per user (partial unique index where `status in ('trialing','active','paused')`)
  - **Fields:** `status enum(subscription_status)`, `cadence`, `plan_size`, `next_delivery_at`, `cutoff_at`, `pause_effective_at`, `cancel_effective_at`, `cancel_reason_code`, `created_at`, `updated_at`, `version`
- `subscription.subscription_cycles`
  - **Type:** mutable with append-only cycle history events
  - **PK:** `cycle_id uuid`
  - **FK:** `subscription_id`, `menu_window_id`, `reservation_id -> schedule.slot_reservations`, `box_selection_id -> box.box_selections`
  - **Unique:** `(subscription_id, cycle_key)` where deleted_at is null
  - **Fields:** `cycle_key`, `delivery_at`, `cutoff_at`, `cycle_status enum(cycle_status)`, `locked_at`, `billed_at`, `fulfilled_at`, `created_at`, `updated_at`, `version`
- `subscription.subscription_events`
  - **Type:** append-only
  - **PK:** `subscription_event_id uuid`
  - **FK:** `subscription_id`
  - **Fields:** `event_type`, `occurred_at`, `payload_json`, `actor_user_id`, `correlation_id`, `causation_id`

##### Delivery & Order Manager

**Schema:** `fulfillment`

- `fulfillment.orders`
  - **Type:** mutable (state machine)
  - **PK:** `order_id uuid`
  - **FK:** `cycle_id -> subscription.subscription_cycles`
  - **Unique:** `(cycle_id)` where deleted_at is null
  - **Fields:** `order_status enum(order_status)`, `locked_at`, `skip_reason`, `created_at`, `updated_at`, `version`
- `fulfillment.order_items`
  - **Type:** append-only once order locked
  - **PK:** `order_item_id uuid`
  - **FK:** `order_id`, `sku_id`
  - **Fields:** `quantity`, `unit_price_cents`, `created_at`
- `fulfillment.deliveries`
  - **Type:** mutable
  - **PK:** `delivery_id uuid`
  - **FK:** `order_id`, `delivery_slot_id`
  - **Fields:** `delivery_status enum(delivery_status)`, `address_snapshot_json`, `driver_notes`, `proof_media_url`, `delivered_at`, `failed_at`, `failure_reason`, `created_at`, `updated_at`, `version`

##### Billing & Payment Processor

**Schema:** `billing`

- `billing.invoices`
  - **Type:** mutable mirror of provider facts
  - **PK:** `invoice_id uuid`
  - **FK:** `cycle_id -> subscription.subscription_cycles`, `user_id`
  - **Unique:** `provider_invoice_id` where deleted_at is null
  - **Fields:** `provider enum(payment_provider)`, `provider_invoice_id`, `status enum(invoice_status)`, `amount_due_cents`, `amount_paid_cents`, `currency`, `due_at`, `paid_at`, `failed_at`, `created_at`, `updated_at`, `version`
- `billing.payment_attempts`
  - **Type:** append-only-ish (attempt history)
  - **PK:** `payment_attempt_id uuid`
  - **FK:** `invoice_id`
  - **Fields:** `attempt_no int`, `attempted_at`, `result enum(attempt_result)`, `failure_code`, `next_retry_at`, `created_at`
- `billing.webhook_receipts`
  - **Type:** append-only
  - **PK:** `webhook_receipt_id uuid`
  - **Unique:** `(provider, provider_event_id)`
  - **Fields:** `provider_event_id`, `signature_verified boolean`, `received_at`, `processed_at`, `processing_status`, `payload_hash`, `idempotency_key`
  - **Rules:** signature verify for Stripe webhooks. citeturn0search0turn0search4

##### Credits & Ledger Manager

**Schema:** `credits`

- `credits.credit_ledger_entries`
  - **Type:** append-only (ledger)
  - **PK:** `ledger_entry_id uuid`
  - **FK:** `user_id`, `cycle_id nullable`, `ticket_id nullable`
  - **Fields:** `entry_type enum(credit_entry_type)`, `amount_cents signed int`, `currency`, `reason_code`, `expires_at`, `created_at`, `correlation_id`, `causation_id`
  - **Invariant:** no deletion; reversals are new entries.
- `credits.credit_balance_projection`
  - **Type:** derived read model/cache
  - **PK/FK:** `user_id`
  - **Fields:** `available_cents`, `pending_cents`, `expired_cents`, `updated_at`
- `credits.credit_applications`
  - **Type:** append-only
  - **PK:** `credit_application_id uuid`
  - **FK:** `invoice_id`, `ledger_entry_id`
  - **Unique:** `(invoice_id, ledger_entry_id)` to prevent duplicate application.

##### Notification & Reminder Engine

**Schema:** `notify`

- `notify.notification_jobs`
  - **Type:** mutable (job state machine)
  - **PK:** `job_id uuid`
  - **Fields:** `channel enum(notify_channel)`, `recipient_user_id`, `template_id`, `status enum(job_status)`, `scheduled_for`, `dedupe_key`, `payload_json`, `created_at`, `updated_at`, `version`
  - **Unique:** `dedupe_key` where active.
- `notify.notification_attempts`
  - **Type:** append-only
  - **PK:** `attempt_id uuid`
  - **FK:** `job_id`
  - **Fields:** `attempted_at`, `result`, `provider_message_id`, `provider_status`, `created_at`
- `notify.template_versions`
  - **Type:** append-only
  - **PK:** `template_version_id uuid`
  - **Fields:** `template_key`, `version`, `channel`, `content`, `created_at`

##### Preference & Profile Manager

**Schema:** `profile`

- `profile.user_profiles`
  - **Type:** mutable
  - **PK/FK:** `user_id -> identity.users`
  - **Fields:** `display_name`, `phone_e164`, `timezone`, `created_at`, `updated_at`, `version`
- `profile.delivery_addresses`
  - **Type:** mutable
  - **PK:** `address_id uuid`
  - **FK:** `user_id`
  - **Fields:** `label`, `line1`, `line2`, `city`, `region`, `postal_code`, `country_code`, `delivery_instructions`, `is_default`, `created_at`, `updated_at`, `deleted_at`, `version`
- `profile.allergen_exclusions`
  - **Type:** mutable but audited
  - **PK:** `exclusion_id uuid`
  - **FK:** `user_id`
  - **Unique:** `(user_id, allergen_code)` where deleted_at is null
- `profile.substitution_consents`
  - **Type:** append-only (consent history)
  - **PK:** `consent_id uuid`
  - **FK:** `user_id`
  - **Fields:** `consent_type enum(consent_type)`, `granted boolean`, `effective_at`, `source enum(consent_source)`, `created_at`

##### Referral & Promotion Engine

**Schema:** `promo`

- `promo.promo_campaigns`
  - **Type:** mutable
  - **PK:** `campaign_id uuid`
  - **Fields:** `name`, `campaign_type`, `starts_at`, `ends_at`, `rules_json`, `created_at`, `updated_at`, `version`
- `promo.promo_codes`
  - **Type:** mutable
  - **PK:** `promo_code_id uuid`
  - **FK:** `campaign_id`
  - **Unique:** `code`
  - **Fields:** `code`, `status`, `max_redemptions`, `created_at`, `updated_at`
- `promo.redemptions`
  - **Type:** append-only
  - **PK:** `redemption_id uuid`
  - **FK:** `promo_code_id`, `user_id`, `invoice_id nullable`, `subscription_id nullable`
  - **Unique:** `(promo_code_id, user_id)` when policy requires single-use per user.
- `promo.referrals`
  - **Type:** mutable (relationship state)
  - **PK:** `referral_id uuid`
  - **FK:** `referrer_user_id`, `referee_user_id`
  - **Unique:** `(referrer_user_id, referee_user_id)`

##### Support & Issue Resolution

**Schema:** `support`

- `support.tickets`
  - **Type:** mutable (state machine)
  - **PK:** `ticket_id uuid`
  - **FK:** `user_id`, `order_id nullable`, `invoice_id nullable`
  - **Fields:** `category`, `status enum(ticket_status)`, `priority`, `assigned_to_user_id nullable`, `created_at`, `updated_at`, `version`
- `support.ticket_messages`
  - **Type:** append-only
  - **PK:** `message_id uuid`
  - **FK:** `ticket_id`
  - **Fields:** `sender_type enum(sender_type)`, `body`, `created_at`
- `support.ticket_artifacts`
  - **Type:** append-only
  - **PK:** `artifact_id uuid`
  - **FK:** `ticket_id`
  - **Fields:** `artifact_type`, `storage_path`, `created_at`
- `support.resolution_actions`
  - **Type:** append-only
  - **PK:** `action_id uuid`
  - **FK:** `ticket_id`
  - **Fields:** `action_type`, `target_track`, `command_payload_json`, `executed_at`, `result`

##### Audit & Event Logger

**Schema:** `audit`

- `audit.audit_events`
  - **Type:** append-only (tamper-evident)
  - **PK:** `audit_event_id uuid`
  - **Fields:** `event_type`, `producer_track`, `actor_user_id`, `actor_role`, `aggregate_type`, `aggregate_id`, `occurred_at`, `payload_json`, `payload_hash`, `correlation_id`, `causation_id`, `schema_version`
- `audit.event_receipts`
  - **Type:** append-only (global dedupe)
  - **PK:** `receipt_id uuid`
  - **Unique:** `event_id`
  - **Fields:** `event_id`, `received_at`, `processed_at`, `status`
- `audit.replay_checkpoints`
  - **Type:** mutable
  - **PK:** `checkpoint_id uuid`
  - **Fields:** `consumer_name`, `last_event_id`, `updated_at`

##### Admin & Ops Console

**Schema:** `admin`

- `admin.action_requests`
  - **Type:** append-only
  - **PK:** `action_request_id uuid`
  - **Fields:** `request_type`, `requested_by_user_id`, `target_track`, `command_payload_json`, `status`, `created_at`
- `admin.read_models_*`
  - **Type:** derived read models (one per dashboard surface)
  - **Rule:** populated only by consuming events/read adapters; never treated as truth.

##### Substitution & Out-of-Stock Handler

**Schema:** `substitution`

- `substitution.substitution_cases`
  - **Type:** mutable (case state machine)
  - **PK:** `case_id uuid`
  - **FK:** `menu_window_id`, `box_selection_id nullable`, `order_id nullable`, `user_id`
  - **Fields:** `status enum(sub_case_status)`, `trigger_reason`, `created_at`, `updated_at`, `version`
- `substitution.candidate_sets`
  - **Type:** append-only (explainability)
  - **PK:** `candidate_set_id uuid`
  - **FK:** `case_id`
  - **Fields:** `generated_at`, `candidates_json`, `ranking_inputs_json`, `created_at`
- `substitution.decisions`
  - **Type:** append-only
  - **PK:** `decision_id uuid`
  - **FK:** `case_id`, `consent_id nullable`
  - **Fields:** `decision_type enum(sub_decision_type)`, `selected_sku_id nullable`, `fallback_credit_cents nullable`, `decided_at`, `actor_user_id nullable`, `created_at`

### API and action surface design

#### Global API principles

- Customer-initiated calls use session auth (Track 1), backed by database RLS for “defense in depth.” citeturn0search2
- Server-to-server calls between tracks are either:
  - Internal RPC (server actions) that still invoke the destination track’s command handler, or
  - HTTP calls authenticated with a service credential and strict allowlist.
- Every mutation API accepts:
  - `idempotency_key` (required for POST/commands),
  - `correlation_id` and optional `causation_id`,
  - `actor` context (derived from session for customer calls; explicit for system/webhook calls).
- Billing webhooks:
  - accept raw bodies and verify signatures. citeturn0search0turn0search4
  - record webhook receipts to guarantee idempotency. citeturn0search1turn1search1

#### Recommended endpoints by track

Below is the canonical action surface; each endpoint is owned by a track and must mutate only its own state.

**Identity & Session (customer-facing + system-only)**
- `POST /api/identity/signup` (customer-facing)
- `POST /api/identity/login` (customer-facing)
- `POST /api/identity/logout` (customer-facing)
- `POST /api/identity/roles/assign` (admin-only)
- `GET /api/identity/me` (customer-facing)
- RBAC: admin endpoints require `admin` role; enforce at DB and API.

**Catalog (admin-only + read-only customer)**
- `GET /api/catalog/products` (customer-facing read)
- `GET /api/catalog/skus/:sku_id` (customer-facing read)
- `POST /api/catalog/products` (admin-only)
- `POST /api/catalog/skus` (admin-only)
- `POST /api/catalog/skus/:sku_id/archive` (admin-only)

**Menu & Inventory (admin + system)**
- `GET /api/menu/windows/active` (customer-facing read)
- `GET /api/menu/windows/:menu_window_id/items` (customer-facing read)
- `POST /api/menu/windows` (admin-only)
- `POST /api/menu/windows/:id/publish` (admin-only)
- `POST /api/menu/windows/:id/lock` (ops/admin-only, audited)
- `POST /api/menu/inventory/snapshot` (system-only)

**Plan Draft (customer)**
- `POST /api/plan/drafts` (customer)
- `PATCH /api/plan/drafts/:id` (customer)
- `POST /api/plan/drafts/:id/validate` (customer/system)
- `POST /api/plan/drafts/:id/freeze` (system-only; transition to validated)

**Box Composer (customer + system)**
- `POST /api/box/selections` (customer)
- `PATCH /api/box/selections/:id/items` (customer)
- `POST /api/box/selections/:id/autofill` (customer)
- `POST /api/box/selections/:id/commit` (customer; must be idempotent)
- `POST /api/box/selections/:id/lock` (system-only at cutoff)

**Scheduler (customer + system + ops)**
- `GET /api/schedule/slots` (customer)
- `POST /api/schedule/reservations/hold` (customer; idempotent)
- `POST /api/schedule/reservations/confirm` (system-only; idempotent)
- `POST /api/schedule/reservations/release` (system-only; idempotent)
- `POST /api/schedule/slots/:id/lock` (ops/system-only)

**Subscription Orchestrator (customer + system + ops)**
- `POST /api/subscription/create` (customer/system; requires committed box + confirmed reservation)
- `POST /api/subscription/:id/pause` (customer)
- `POST /api/subscription/:id/resume` (customer)
- `POST /api/subscription/:id/cancel` (customer)
- `POST /api/subscription/:id/advance_cycle` (system scheduler only)
- `GET /api/subscription/:id/next` (customer)

**Billing (webhook-only + customer portal + system)**
- `POST /api/billing/invoices/create` (system-only)
- `POST /api/billing/invoices/apply_credits` (system-only)
- `POST /api/webhooks/stripe` (webhook-only; signature-verified) citeturn0search0turn1search5turn1search1
- `GET /api/billing/portal_link` (customer; returns provider portal URL)

**Credits (system + customer read)**
- `GET /api/credits/balance` (customer)
- `POST /api/credits/issue` (ops/support/system-only; requires reason + ticket/order linkage)
- `POST /api/credits/apply_to_invoice` (system-only)

**Notifications (system-only triggers + admin)**
- `POST /api/notify/enqueue` (system-only; used by event consumers)
- `POST /api/notify/templates` (admin-only)
- `GET /api/notify/preferences` (customer; proxied to Profile)

**Profile/Preferences (customer + support)**
- `GET /api/profile` (customer)
- `PATCH /api/profile` (customer)
- `POST /api/profile/addresses` (customer)
- `PATCH /api/profile/addresses/:id` (customer)
- `POST /api/profile/allergens` (customer)
- `POST /api/profile/consents` (customer)

**Promo/Referral (customer + system + admin)**
- `POST /api/promo/validate` (customer)
- `POST /api/promo/redeem` (customer/system)
- `POST /api/referral/code` (customer)
- `POST /api/referral/convert` (system-only on milestone)

**Support (customer + ops/support)**
- `POST /api/support/tickets` (customer)
- `GET /api/support/tickets/:id` (customer/support)
- `POST /api/support/tickets/:id/message` (customer/support)
- `POST /api/support/tickets/:id/resolve` (support-only; triggers commands elsewhere)

**Substitution (customer + system + ops)**
- `POST /api/substitution/cases/create` (system-only)
- `GET /api/substitution/cases/:id` (customer/support)
- `POST /api/substitution/cases/:id/decide` (customer/support; consent gating)
- `POST /api/substitution/cases/:id/fallback_credit` (system-only; idempotent)

**Admin & Ops Console (admin-only)**
- `GET /api/admin/*` (read models)
- `POST /api/admin/actions/request` (admin/ops)
- `POST /api/admin/actions/:id/execute` (system-only executor; routes to owner commands)

## Deterministic workflows and UX assembly

### Command + event contract pack

#### Canonical event envelope

All events published cross-track must use a consistent envelope so they can be logged, replayed, deduped, and correlated.

```json
{
  "event_id": "uuid",
  "event_type": "string",
  "event_version": 1,
  "producer_track": "string",
  "aggregate_type": "string",
  "aggregate_id": "uuid|string",
  "occurred_at": "RFC3339 timestamp",
  "actor": {
    "actor_type": "user|system|webhook",
    "actor_id": "uuid|null",
    "actor_role": "customer|admin|ops|support|system"
  },
  "correlation_id": "uuid",
  "causation_id": "uuid|null",
  "idempotency_key": "string|null",
  "trace": {
    "traceparent": "string|null",
    "tracestate": "string|null"
  },
  "payload": { }
}
```

Trace propagation aligns with W3C Trace Context for cross-service correlation. citeturn2search0turn2search12

#### Command contract shape

Commands are synchronous requests into the owning track:

```json
{
  "command_id": "uuid",
  "command_type": "string",
  "command_version": 1,
  "idempotency_key": "string",
  "actor": { "...": "same as event.actor" },
  "correlation_id": "uuid",
  "causation_id": "uuid|null",
  "requested_at": "RFC3339 timestamp",
  "payload": { }
}
```

All mutating commands must be idempotent. This is critical for payment/billing and order provisioning flows. For payment-related POSTs, use idempotency keys consistently. citeturn0search1turn0search22

#### Versioning strategy

- **Event types are immutable contracts**; they evolve via `event_version`.
- Changes allowed without a new version:
  - additive optional fields
  - additive enum values where consumers treat unknown as “other”
- Requires new version:
  - removing fields
  - changing meaning/units (e.g., cents to dollars)
  - changing invariants
- Consumers must support a **version range** and apply per-version decoding.

#### High-value command and event contracts

Below is the minimum contract pack required to achieve low integration risk.

**Identity**
- Command: `identity.create_user`
- Event: `identity.user_created`
  - Invariants: one internal `user_id` per person; external links are separate.

**Catalog**
- Event: `catalog.sku_published`
- Event: `catalog.sku_archived`

**Menu**
- Event: `menu.window_published`
- Event: `menu.item_sold_out`
  - Invariant: sold-out is authoritative for selection at that moment.

**Plan**
- Command: `plan.validate_draft`
- Event: `plan.draft_validated`
  - Invariant: validated draft becomes immutable input for downstream creation.

**Box**
- Command: `box.commit_selection`
- Event: `box.selection_committed`
  - Invariants: filled slots == required slots; selection references one menu window; locked_at set.

**Scheduler**
- Command: `schedule.place_hold`
- Event: `schedule.hold_placed`
- Command: `schedule.confirm_reservation`
- Event: `schedule.reservation_confirmed`
  - Invariants: only one active hold/confirm per box selection; hold has explicit expiry.

**Subscription**
- Command: `subscription.create_from_validated_inputs`
- Event: `subscription.created`
- Event: `subscription.status_changed`
- Event: `subscription.cycle_planned`
- Event: `subscription.cycle_locked`
  - Invariants: no overlapping active cycles for one subscription; cutoff/next delivery stored.

**Billing**
- Command: `billing.create_invoice_for_cycle`
- Event: `billing.invoice_created`
- Event: `billing.invoice_paid`
- Event: `billing.invoice_payment_failed`
  - Invariants: webhook processing is signature verified, idempotent; invoice facts mirror provider. citeturn0search0turn1search1turn1search13

**Credits**
- Command: `credits.issue_credit`
- Event: `credits.issued`
- Command: `credits.apply_credit_to_invoice`
- Event: `credits.applied`
  - Invariant: ledger is append-only; balance is derived.

**Fulfillment**
- Command: `fulfillment.provision_order_for_cycle`
- Event: `fulfillment.order_created`
- Event: `fulfillment.order_status_changed`

**Notifications**
- Event: `notify.job_enqueued`
- Event: `notify.delivery_attempted`

**Substitution**
- Event: `substitution.case_opened`
- Event: `substitution.decision_recorded`
- Event: `substitution.fallback_credit_requested`

**Support**
- Event: `support.ticket_created`
- Event: `support.resolution_action_executed`

**Admin**
- Event: `admin.override_requested`
- Event: `admin.override_executed`

### End-to-end deterministic workflows

Each workflow below is described as a **state transition system** with explicit locks, invariants, and cross-track contracts.

#### Signup to first active subscription

**Deterministic sequence**

1. Track 1: `identity.create_user`  
   Emits `identity.user_created`.
2. Track 12: on `identity.user_created`, create profile defaults and consents snapshot.  
   Emits `profile.created_or_updated`.
3. Track 4: `plan.create_draft` → draft persisted.
4. Track 4: `plan.validate_draft`  
   Emits `plan.draft_validated` with `policy_version`.
5. Track 3: client reads active `menu_window` and items.
6. Track 5: user builds box selection (mutable), then `box.commit_selection` (idempotent).  
   Emits `box.selection_committed`.
7. Track 6: `schedule.place_hold` (idempotent) + confirm.  
   Emits `schedule.reservation_confirmed` with explicit `hold_expires_at` and `confirmed_at`.
8. Track 7: `subscription.create_from_validated_inputs` with references:
   - `plan_draft_id`
   - `box_selection_id`
   - `reservation_id`
   Emits `subscription.created` and `subscription.cycle_planned`.
9. Track 9: `billing.create_invoice_for_cycle` for the planned cycle.
10. Track 9: Stripe webhook confirms payment outcome (signature verified).  
    Emits `billing.invoice_paid` or `billing.invoice_payment_failed`. citeturn0search0turn1search1turn1search5
11. Track 7: on `billing.invoice_paid`, transition subscription to `active`, compute `next_delivery_at` and `cutoff_at`, lock cycle as needed.  
    Emits `subscription.status_changed`, `subscription.cycle_locked` when cutoff reached.
12. Track 8: on `subscription.cycle_planned` + billing success, provision order:
    `fulfillment.provision_order_for_cycle`  
    Emits `fulfillment.order_created`.
13. Track 11: send confirmation notifications on `order_created` and `invoice_paid`.

```mermaid
sequenceDiagram
  participant U as User
  participant T1 as Identity
  participant T12 as Profile
  participant T4 as Plan
  participant T5 as Box
  participant T6 as Scheduler
  participant T7 as Subscription
  participant T9 as Billing
  participant T8 as Orders
  participant T11 as Notify

  U->>T1: signup/login
  T1-->>T12: identity.user_created
  U->>T4: create/validate plan_draft
  U->>T5: build + commit box
  U->>T6: place_hold + confirm
  T6-->>T7: reservation_confirmed
  T5-->>T7: selection_committed
  T4-->>T7: draft_validated
  T7->>T9: create_invoice_for_cycle
  T9-->>T7: invoice_paid (via webhook)
  T7->>T8: provision_order_for_cycle
  T8-->>T11: order_created
  T9-->>T11: invoice_paid
  T11-->>U: confirmation messages
```

#### Weekly edit and cutoff cycle

Key principle: **edits exist only in tracks that own the editable domain**, and every edit is gated by explicit cutoff/lock state.

- Editing surfaces:
  - Plan edits (Track 4) — only before subscription cycle lock.
  - Box edits (Track 5) — only before box lock.
  - Slot edits (Track 6) — only before reservation lock window.
- Lock truth:
  - Cycle cutoff truth is authored in Track 7 cycle state (`cutoff_at`, `locked_at`).
  - Menu window lock truth is authored in Track 3 (`menu_windows.locked_at`).

**Flow**

1. Track 7 schedules next cycle:
   - creates/updates `subscription_cycles` row with explicit `cutoff_at`.
   - emits `subscription.cycle_planned`.
2. Track 11 creates reminder jobs at deterministic offsets (T–48h, T–24h).
3. User edits plan/box as long as:
   - current cycle exists,
   - now < cutoff_at,
   - box not locked,
   - no “hold” states block edits.
4. At cutoff:
   - Track 7 transitions cycle to locked, emits `subscription.cycle_locked`.
   - Track 5 locks box selection if not already locked.
   - Track 6 locks reservation (no further reschedule).
5. Billing triggers and order provisioning occur after lock.

#### Skip / pause / resume / cancel

This must be **deterministic** and **auditable**, with explicit effective dates.

**Subscription state machine**

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> trialing: payment_method_confirmed
  pending --> active: first_payment_paid
  trialing --> active: trial_end
  active --> paused: pause_effective_at
  paused --> active: resume
  active --> cancelled: cancel_effective_at
  paused --> cancelled: cancel_effective_at
  cancelled --> [*]
```

- **Skip** is per-cycle (Track 8 owns skip outcome for a cycle/order).
- **Pause/resume/cancel** are subscription-level (Track 7).

**Skip flow**
1. Customer issues command to Track 8: `fulfillment.skip_cycle(cycle_id, reason)` before cutoff.
2. Track 8 marks cycle/order as skipped and emits `fulfillment.skip_applied`.
3. Track 7 consumes that event for recurrence accounting but does not own the skip flag.

**Pause flow**
1. Customer issues `subscription.pause(subscription_id, effective_at)`.
2. Track 7 validates policy (cannot pause retroactively past cutoff without an exception path).
3. Track 7 emits `subscription.status_changed` with `paused` and `pause_effective_at`.

#### Delivery fulfillment progression

Track 8 owns the fulfillment state machine; it cannot be modified by billing or subscriptions directly.

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> confirmed: cycle_locked_and_billed
  confirmed --> in_production: ops_start
  in_production --> packed: packing_complete
  packed --> out_for_delivery: handoff_driver
  out_for_delivery --> delivered: proof_received
  out_for_delivery --> failed: delivery_failed
  failed --> resolved: exception_processed
  delivered --> [*]
  resolved --> [*]
```

- If delivery fails, Track 8 emits `fulfillment.exception_triggered` with reason codes.
- Track 10 issues credits based on that event (never Track 8 writing credits directly).

#### Failed payment retry and dunning

Stripe Billing can automatically retry failed invoice/subscription payments (Smart Retries or configured retries). The platform must:
- mirror attempts,
- schedule customer reminders,
- update subscription policy deterministically.

Stripe docs for smart retries and invoice payment failure events: citeturn1search0turn1search1turn1search8

**Flow**
1. Track 9 receives `invoice.payment_failed` (signature verified and deduped). citeturn1search1turn0search0
2. Track 9 records a `payment_attempts` row with `next_retry_at` (from provider facts or platform policy).
3. Track 11 schedules dunning reminders (e.g., immediate + 24h + 72h).
4. Track 7 consumes `billing.invoice_payment_failed` and transitions subscription/cycle into a deterministic “payment_hold” substate (modeled as `cycle_status=payment_failed` rather than ad-hoc flags).
5. If Stripe later emits `invoice.paid`, Track 9 emits `billing.invoice_paid`, Track 7 unlocks continuation.

#### Credit issuance and application

Credits are strictly controlled by Track 10:

- **Issuance**: always new ledger entry, with reason + causation.
- **Application**: deterministic application to invoice, with dedupe.

**Issuance flow**
1. Source event (e.g., `fulfillment.exception_triggered` or `support.resolution_action_executed`) triggers Track 10 command `credits.issue_credit`.
2. Track 10 appends `credit_ledger_entries` and recomputes projection.
3. Track 11 notifies customer.

**Application flow**
1. Track 9 asks Track 10 for applicable credits when generating invoice or payable amount.
2. Track 10 issues `credits.apply_credit_to_invoice` (idempotent) and emits `credits.applied`.
3. Track 9 mirrors the final payable amount.

#### Support issue intake to resolution

Support orchestrates, never owns billing/credits/orders:

1. Customer creates ticket (Track 14).
2. Ticket is triaged/assigned; evidence stored.
3. Resolution action is chosen:
   - issue credits (Track 10),
   - arrange replacement order (Track 8),
   - billing adjustment (Track 9).
4. Support records the resolution action outcome and closes ticket; notifications scheduled.

#### Out-of-stock substitution and fallback

Core safety law: **no silent substitution unless explicit user pre-consent exists**.

**Flow**
1. Track 3 emits `menu.item_sold_out` for a SKU in a menu window.
2. Track 17 opens a substitution case for impacted boxes/orders.
3. Track 17 generates candidate set subject to:
   - allergens/exclusions (Track 12),
   - menu substitution allowed flags (Track 3),
   - similarity rules (Track 17 deterministic).
4. If consent exists:
   - Track 17 can auto-apply using an explicit consent record.
5. Otherwise:
   - customer is prompted to accept one candidate or choose fallback.
6. If no acceptable candidate exists:
   - Track 17 triggers fallback credit issuance via Track 10.

#### Referral conversion and reward issuance

1. Track 13 validates referral code at signup or checkout.
2. Track 13 stores referral relationship and redemption eligibility.
3. On milestone (e.g., subscription becomes active and first invoice paid):
   - Track 13 emits `promo.referral_milestone_reached`.
4. Track 10 issues reward credit; Track 11 notifies.

#### Admin override and audit replay

Admin actions must never bypass owning track command surfaces:

1. Admin console creates `admin.action_request`.
2. System executor routes command to owning track with:
   - explicit actor identity (admin user),
   - reason code,
   - correlation id.
3. Owning track performs the mutation and emits event.
4. Track 15 logs the event and stores tamper-evident record.

Replay:
- Track 15 provides replay checkpoints so derived read models (Admin dashboards, projections) can be rebuilt deterministically from events.

### UI and UX assembly map

#### Customer-facing surfaces mapped to tracks

- Authentication (Track 1): signup/login screens
- Onboarding preferences (Track 12): allergies, dislikes, family mode, substitution consent
- Plan Builder (Track 4): plan size/cadence/day selection, pricing preview
- Box Composer (Track 5): slot grid, filters, autofill, swap, availability warnings
- Delivery Slot picker (Track 6): eligible slots by address/zone, capacity warnings, hold countdown
- Checkout/billing portal (Track 9): payment method setup, invoice view, “fix payment”
- Subscription dashboard (Track 7): next delivery date, cutoff countdown, pause/resume/cancel controls
- Orders & delivery tracking (Track 8): status timeline, proof of delivery, issue reporting entrypoint
- Credits wallet (Track 10): balance, expiry, history
- Referrals/promotions (Track 13): referral code, redemption status
- Notifications preferences (Track 11 + 12): channel 선택 and suppression rules
- Support (Track 14): ticket list, ticket detail, messages, attachments

#### Admin/ops surfaces mapped to tracks

- Catalog admin (Track 2): SKUs, allergens/nutrition, publish/archive
- Menu planning (Track 3): menu windows, item availability, lock control
- Slot & capacity planning (Track 6): slot templates, zone maps, capacity ramps
- Subscription operations (Track 7): subscriber status views, lifecycle actions via commands
- Billing ops (Track 9): invoice failures, retry status, reconciliation alerts
- Credits ops (Track 10): issue credits with reason codes, expired credits review
- Fulfillment ops (Track 8): manifests, batching by slot/zone, exception queues
- Substitution ops (Track 17): substitution cases, consent visibility, fallback outcomes
- Support ops (Track 14): ticket queues, assignment, resolution actions
- Audit viewer (Track 15): event timelines, actor attribution, replay operations
- Admin Console (Track 16): aggregated read models and action routing only

#### Shared UI primitives that must display authoritative state

- Cutoff banner and countdown (Track 7 cutoff_at; Track 3 menu lock indicators)
- Locked state warnings (box locked, cycle locked, reservation locked)
- Allergen/exclusion hard-block warnings (Track 12 authoritative)
- Sold-out/low stock status badges (Track 3 authoritative)
- Substitution consent prompt and explanation (Track 17; backed by consent record)
- Credits balance badge and application preview (Track 10 authoritative)
- Payment failure banner and repair CTA (Track 9 authoritative)
- Accessibility: keyboard-first composer grid, ARIA labels for slot selections, high-contrast warnings, and “screen-reader readable” error summaries.

## Antigravity execution and clean-room plan

### Antigravity execution plan

The project is designed to be assembled by parallel agents with strict boundary discipline. Each work package below produces reviewable artifacts before code generation and ends with acceptance tests that prove interoperability.

#### Cross-agent global rules to load into Antigravity

- **Repository layout is by track**: `tracks/track-01-identity`, … `tracks/track-17-substitution`.
- **DB access is by schema + credential**: each track has a distinct DB role granting write only to its schema.
- **No cross-track SQL writes**: enforced by DB permissions and code review gates.
- **All mutations require commands**; **all fan-out requires events**.
- **Outbox is mandatory**: every command handler that mutates state writes an outbox event in the same transaction. citeturn0search3
- **Webhook handlers must**:
  - verify signatures (Stripe) citeturn0search0turn0search4
  - be idempotent (store receipt by provider event id) citeturn0search1turn1search1
- **Admin console never writes business tables**; it only submits action requests and displays read models.
- **Every track must ship**:
  - command contracts,
  - event contracts,
  - invariants,
  - tests (unit + contract + integration),
  - audit coverage checklist.

#### Parallel work packages

Each package must begin in **Planning mode** (architecture + migrations + contracts + tests) and only then move to **Fast mode** (code generation, UI scaffolding, refactors).

**Package Kernel**
- Scope: shared types/enums, event envelope, command envelope, correlation/trace propagation, outbox dispatcher framework, audit sink wiring.
- Dependencies: none.
- Required artifacts: contract library, “time rules” spec, outbox dispatcher plan, trace propagation spec.
- Review checkpoints: envelope stability, versioning rules, idempotency policy.
- Acceptance tests: contract compilation test across all tracks; replay simulation harness.

**Package Identity + Profile**
- Tracks: 1, 12.
- Dependencies: Kernel.
- Artifacts: RLS policy plan, role model, profile bootstrap flow, consent model.
- Acceptance tests: signup/login; profile creation; admin role assignment; RLS denies cross-user reads. citeturn0search2

**Package Catalog + Menu**
- Tracks: 2, 3.
- Dependencies: Kernel, Identity (admin RBAC).
- Artifacts: SKU schema, menu window schema, sold-out signals, lock rules.
- Acceptance tests: publish menu window; sold-out propagation; cutoff lock prevents edits.

**Package Plan + Box**
- Tracks: 4, 5.
- Dependencies: Kernel, Catalog+Menu, Profile.
- Artifacts: plan draft validation rules, box slot model, commit constraints, edit history.
- Walkthrough artifacts required: mobile slot-filling demo, warning states demo, accessibility audit notes.
- Acceptance tests: exact‑N slot completion; allergen hard-block; sold-out prevention on commit.

**Package Scheduler**
- Track: 6.
- Dependencies: Kernel, Profile (addresses), Menu (window).
- Artifacts: zone mapping, slot capacity model, hold/confirm/release state machine, concurrency plan using advisory locks. citeturn1search7turn1search3
- Acceptance tests: reservation race test; hold expiry test; overbooking prevention test.

**Package Subscription + Billing**
- Tracks: 7, 9.
- Dependencies: Kernel, Plan+Box, Scheduler.
- Artifacts: subscription lifecycle transitions, cycle planning rules, webhook receipt schema, invoice mirror rules, dunning schedule plan. citeturn1search0turn1search1turn1search5
- Acceptance tests: create subscription end-to-end; webhook replay idempotency; payment_failed → retry schedule; payment recovery path.

**Package Credits + Promo**
- Tracks: 10, 13.
- Dependencies: Kernel, Billing, Subscription.
- Artifacts: append-only ledger schema, expiry rules, referral milestone rules, anti-fraud constraints.
- Acceptance tests: credit issuance is append-only; credit application dedup; referral conversion triggers credit issuance.

**Package Fulfillment + Substitution + Notify + Support**
- Tracks: 8, 17, 11, 14.
- Dependencies: Kernel, Subscription, Billing, Credits, Menu.
- Artifacts: order/delivery state machine, substitution case flow, notification job dedupe rules, support ticket orchestration plan.
- Walkthrough artifacts required: delivery tracking UI, substitution consent flow, support ticket flow.
- Acceptance tests: failed delivery → credit issuance; substitution fallback credit; notification dedupe on retries; support resolution triggers downstream commands.

**Package Admin Console**
- Track: 16.
- Dependencies: Kernel + all event contracts.
- Artifacts: read model projections, action request routing, role gating.
- Acceptance tests: admin cannot directly write owner tables; override routed through command; audit log shows actor/reason.

### Clean-room harvesting plan

The goal is to harvest **mechanical patterns** (not code) from donor ecosystems.

- Identity: patterns from entity["company","Supabase","database and auth platform"] auth + RLS + profile triggers; avoid copying triggers verbatim; treat as conceptual reference. citeturn1search2turn0search2
- Billing: patterns from entity["company","Stripe","payments platform"] subscription webhooks, invoice event types, smart retries; harvest the invariants and idempotency strategies. citeturn1search5turn1search1turn1search0turn0search1
- Scheduler: appointment booking/capacity reservation patterns; harvest concurrency control via advisory locks and reservation holds. citeturn1search7turn1search3
- Outbox + eventing: Transactional Outbox pattern; harvest the dual-write avoidance structure. citeturn0search3
- Commerce modularity: study open source platforms like entity["company","Medusa","oss commerce platform"], entity["organization","Saleor","oss commerce platform"], and entity["organization","Vendure","oss commerce platform"] for bounded contexts and extensibility (patterns only).
- Observability: adopt entity["organization","OpenTelemetry","observability project"] semantic conventions and W3C trace propagation for correlation. citeturn2search0turn2search1

Anti-patterns to avoid:
- “Admin writes” that mutate business tables directly (breaks single-writer law).
- Synchronous cross-track writes in one request handler (creates hidden coupling and dual-write failures).
- Implicit time logic (“cutoff is just 2 days before delivery” but not stored).
- Silent substitutions without consent.
- Credits as mutable balances (must be ledger + projection).

## Quality and roadmap

### Quality, testing, and observability plan

#### Test strategy by category

- **Unit tests (per organ)**
  - validation logic, state transitions, invariant checks
- **Contract tests**
  - command schema validation and semantic invariants
  - event decoding across versions
- **Integration tests**
  - Postgres constraints, RLS policies, and permission boundaries (defense in depth). citeturn0search2
- **Replay tests**
  - rebuild projections/read models from event log and ensure identical outputs (determinism)
- **Concurrency/race tests**
  - slot reservation overbooking prevention using advisory locks. citeturn1search7turn1search3
  - box commit vs sold-out race: commit must fail or reroute to substitution flow
- **Webhook idempotency tests**
  - verify Stripe signature checks; replay same event id multiple times; confirm single effect. citeturn0search0turn0search1turn1search1
- **Lock/cutoff tests**
  - ensure post-cutoff edits are blocked and produce explicit errors
  - ensure ops overrides route through commands + audit
- **Permission/RLS tests**
  - “customer A cannot see customer B data” across all track schemas
- **Audit completeness tests**
  - for each high-value command, confirm exactly one outbox event and exactly one audit event exist (or a documented exception).

#### Observability plan

- **Tracing**: propagate `traceparent`/`tracestate` across requests and event handling. citeturn2search0turn2search12
- **Metrics dashboards**
  - Payment: invoice failure rates, retry recovery rate, aging dunning queue. citeturn1search0turn1search1
  - Fulfillment: orders by status, late deliveries, failure reasons
  - Inventory/menu: sold-out frequency, substitution incidence
  - Credits: issued vs applied vs expired, “credit burn rate”
  - Support: ticket volume by category, time-to-first-response, resolution time
- **Alerts**
  - webhook signature verification failures spike
  - repeated event processing without progress (dead-letter build-up)
  - slot reservation overbooking detected
  - audit integrity/tamper warnings
  - spike in substitutions or fallback credits

### Build roadmap

#### MVP

Goal: deliver the “subscription loop” end-to-end with deterministic cutoffs/locks and auditable billing.

- Track 15 (Audit/Event) + Kernel outbox
- Track 1 (Identity)
- Track 12 (Profile: addresses + allergens + substitution consent)
- Track 2 (Catalog)
- Track 3 (Menu windows + availability + lock)
- Track 4 (Plan draft + validation)
- Track 5 (Box composer + commit)
- Track 6 (Slot scheduler + reservations)
- Track 7 (Subscription orchestrator + cycle planning)
- Track 9 (Billing + Stripe webhooks + invoice mirror)
- Track 8 (Order provisioning + basic delivery status)
- Track 11 (Core notifications: confirmations, cutoff reminders, payment failed)
- Track 16 (Minimal admin: menu publish/lock, slot capacity editing, view orders)

#### V1

Goal: operational resilience and customer trust loops.

- Track 10 (Credits ledger: issuance + application + expiry)
- Track 14 (Support: ticket intake + resolution orchestration)
- Track 17 (Substitution: case generation + consent prompt + fallback)
- Track 13 (Referral/promo: codes + milestone payout)
- Expanded admin read models and exception queues (Track 16)

#### V2

Goal: scale, optimization, and growth tooling without corrupting boundaries.

- Future Analytics/Experiments track (event-consumer only)
- Policy & Configuration track (versioned policies; remove scattered logic)
- Advanced recommendation/search as read models
- Multi-location, multi-zone operational scaling
- Advanced fulfillment integrations

### Explicit assumptions and open questions

Assumptions (chosen defaults where the corpus is silent):
- You operate one primary brand and catalog, with potential for later multi-location expansion.
- Currency is a single currency initially; tax/shipping rules can be added later.
- Cutoff policy is deterministic (e.g., a fixed offset before delivery) and stored per cycle/menu window.
- Credits are internal offsets applied to invoices; direct refunds remain in the payment provider.

Open questions (must be answered to finalize policy tables and state machines):
- What are the exact plan sizes and whether add-ons are allowed outside the slot grid?
- How many delivery days per week, and are there distinct pickup vs delivery modalities?
- Cutoff definition: fixed duration (e.g., 48h) vs day/time rule (e.g., “Wednesday 11:59pm local time”)?
- Substitution policy: permitted similarity dimensions (protein, vegetarian, spice), and whether “equal-or-lower allergen risk” is required beyond hard exclusions.
- Promotion stacking rules and whether promotions can apply to shipping vs items vs subscription price.
- Dunning policy: “grace period then pause” vs “pause immediately after N failures.”
- Support resolution taxonomy: which ticket categories can trigger auto-credit vs require manual approval.
- Operational constraints: do you need production run planning outputs (kitchen counts) as first-class artifacts in Track 16 read models, and at what cutoff do they become immutable?