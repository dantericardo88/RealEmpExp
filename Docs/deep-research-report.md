# Ultimate Food Subscription UX for Real Empanada

## Executive summary

Designing the “ultimate” Real Empanada subscription experience is less about adding features and more about assembling a **tight conversion → retention flywheel** with **low-friction control** (skip/pause/swap) and **transparent schedule + pricing**. The best Canadian patterns (notably from yumba.ca, Fresh Prep, and Goodfood) converge on four outcomes: **predictability**, **control**, **trust**, and **low cognitive load**. citeturn11search0turn0search5turn1search2

The most reusable patterns for an empanada subscription product are:

- **Plan-first + slot-filling selection:** “Pick a plan size → fill X slots.” This reduces decision fatigue and maps naturally to “empanadas per delivery.” Blue Apron’s plan framing (plan → customize weekly) and prepared-meal plan sizes (e.g., 4/6/8/10) are strong references for how to communicate slots and weekly edits. citeturn9search5turn9search15  
- **Hard cutoff with friendly reminders:** Top services explicitly surface an **order deadline** (often Wednesday night) and treat it as a core UX object, not fine print. Yumba explicitly states an order deadline for next-week deliveries and ties cancellation/editing to that deadline; Fresh Prep and Sunbasket likewise anchor changes to weekly cutoffs. citeturn11search1turn0search32turn2search2  
- **Self-serve subscription control:** “Skip/pause/cancel anytime” must be real, visible, and fast. Competitors document step-by-step skip/pause flows and frequently support multi-week scheduling. citeturn1search1turn1search2turn2search1turn2search7turn3search12  
- **Pricing transparency:** The strongest conversion pages reduce surprises: either “tax/shipping included” (Yumba), or clearly separate shipping from per-serving cost (Blue Apron) and show it inside account/plan docs. citeturn11search0turn9search6  
- **Trust builders as workflow elements:** Calories/portion guidance, storage window, packaging, and clear refund/credit rules reduce anxiety and support retention. For example, Yumba explains portion expectations and shelf-life considerations, while Daily Harvest states perishable return constraints and uses credits/refunds workflows. citeturn0search4turn11search1turn3search21  

To structure implementation using your Titan-style harvest approach (pattern extraction only; no copying), the report defines:

- An OSS donor set of **14 primary donors** (8–15 required; we used 14) with ranked “superpowers,” clusters, and clean-room metacode pseudo-functions. citeturn4search0turn4search1turn4search8turn5search1turn6search2turn7search0turn10search6turn10search7  
- A complete Machine Inventory with **TOTAL MACHINE COUNT = 18**, and **estimated TOTAL FUNCTION COUNT = 128** operations across machines (including state transitions, signals, and failure handling).  
- A wiring/dependency graph, signal contracts (conceptual schemas), a harvest matrix mapping machines → competitor patterns → OSS clusters → metacode → tests/gates, plus a Titan UX Harvest output (pseudo-wireframes + interaction metacode + accessibility constraints). citeturn8search11turn7search2turn5search3  

---

## Clean-room harvest method and constraints

This project must maintain strict “pattern extraction only” behavior:

- **Allowed:** learning from public competitor UX copy/help/FAQ and extracting abstract patterns (e.g., “weekly cutoff with reminders,” “slot-filling meal selection,” “portal supports skip/pause”).  
- **Forbidden:** copying proprietary code, cloning UI layouts pixel-for-pixel, reproducing screenshots, or recreating brand-specific interaction details. (This report does not reproduce proprietary UI artifacts; it cites primary sources.)  

Why this matters in practice:
- Competitors frequently express key mechanics (cutoffs, cancellation/skip procedures, plan structure) in **FAQs/help centers/terms**—these are the highest-signal, lowest-IP-risk sources for pattern extraction. citeturn11search1turn1search32turn2search3turn3search4  
- OSS donors provide “implementation accelerators,” but your clean-room framework still requires re-deriving the implementation, using donors as **reference architectures** and **metacode idioms** rather than copied code. Stripe’s own sample repos explicitly position themselves as educational roadmaps you adapt to your system. citeturn4search0turn4search6  

---

## Competitive UX teardown

### Competitive set analyzed

The competitive set below is intentionally skewed toward Canada-first services because Real Empanada is building for a Canadian market and Canadian customer expectations around delivery windows, cutoff deadlines, and transparent taxation/shipping presentation.

| Service | Region | Model | Notable patterns to harvest (high-signal) | Primary sources |
|---|---:|---|---|---|
| yumba.ca | Canada | Prepared meals | Transparent “tax/shipping included,” clear weekly order deadline (Wed 11:59pm), pause/change/cancel before deadline, reusable packaging, split deliveries (Mon/Thu) | citeturn11search0turn11search1turn11search3 |
| **entity["company","Fresh Prep","meal delivery | canada"]** | Canada | Meal kits + ready-to-eat | Skip/pause/cancel anytime, weekly cutoff, reusable/returnable packaging flow, delivery window texting, minimum order guidance | citeturn0search5turn0search1turn9search0turn9search1 |
| **entity["company","Goodfood","meal kits | canada"]** | Canada | Meal kits + grocery | “Weekly deliveries” schedule management with skip/unskip, ability to manage weeks ahead, cancellation via support/live chat (friction point), cutoff rules in terms | citeturn0search18turn0search3turn1search28 |
| **entity["company","Chef’s Plate","meal kits | canada"]** | Canada | Meal kits | Official “how to skip week” instructions; messaging that subscriptions can be paused/canceled; budget framing | citeturn1search1turn1search20turn1search27 |
| **entity["company","WeCook","prepared meals | canada"]** | Canada | Prepared meals | Account-level skip/cancel controls (claims), explicit skip/cancel in FAQ; (note: cancellation UX signals vary—watch friction risk) | citeturn1search0turn1search15 |
| **entity["company","Inspired Go","salad delivery | canada"]** | Canada | Prepared meals (salads) | “Subscribe + Save” discount framing, reminders to adjust order, pause/skip/cancel in portal, subscription FAQ coverage (address/payment/date/frequency) | citeturn1search7turn1search3turn1search18 |
| **entity["company","Factor","meal delivery brand"]** | CA/US | Prepared meals | Meal preferences, weekly menu count, substantial add-ons, pause/change/cancel anytime | citeturn1search30turn3search19turn3search2 |
| **entity["company","Blue Apron","meal kits | us"]** | US | Meal kits + prepared | Onboarding plan wizard, explicit “no commitment,” shipping transparency, “Prepared & Ready” plan sizes, customization/swap framing | citeturn9search5turn9search6turn9search15 |
| **entity["company","Home Chef","meal kits | us"]** | US | Meal kits | Highly explicit “upcoming orders” delivery management, skip/unskip flows, cancellation deadline, frequency options (bi-weekly/monthly) | citeturn2search1turn2search9turn2search5turn2search21 |
| **entity["company","Sunbasket","meal kits | us"]** | US | Meal kits | “Convenient subscription with no commitment,” weekly cutoff timing, address forwarding/temporary address pattern | citeturn2search6turn2search2turn2search14turn2search10 |
| **entity["company","Purple Carrot","meal kits | us"]** | US | Meal kits (+ ready-to-eat) | Pre-filled cart based on plan + “edit each week,” skip without charges, pause durations (6/8/10 weeks), clear subscription help docs | citeturn2search7turn2search3 |
| **entity["company","Hungryroot","grocery + meal kits | us"]** | US | Hybrid grocery + meal kits | Credits-based “budget container,” food profile preferences, skip/pause/cancel rules, add-on credits, wallet/rollover concepts | citeturn9search2turn9search9turn3search34turn9search11 |
| **entity["company","Daily Harvest","frozen food subscription | us"]** | US | Frozen prepared | Calendar-driven delivery management, “edit/skip cutoff,” explicit perishable returns policy and make-good workflow (credit/refund) | citeturn3search0turn3search14turn3search21 |

### Feature teardown table: best patterns and adaptation

This table is written for direct translation into Real Empanada requirements. It avoids implementation details and focuses on UX mechanics you can clean-room implement.

| Feature area | Best pattern | Why it works | How to adapt to Real Empanada |
|---|---|---|---|
| Onboarding entry point | “How it works” as a 3-step loop + immediate CTA | Compresses the concept into a repeatable mental model; reduces bounce | Use “Pick your empanadas → we prep & deliver → bake/heat & enjoy.” Add “freeze-friendly” callout if true. citeturn11search0turn9search5 |
| Plan builder structure | **Plan-first**: choose plan size + cadence, then choose items | Eliminates “infinite choice” fatigue; gives structure for selection UI | Plan size = “empanadas per delivery” (e.g., 12/24/36). Cadence = weekly/biweekly/monthly. Confirm default delivery day early. citeturn9search15turn9search5turn2search9 |
| Meal/box selection UI | **Slot-filling**: “You have X slots” + filters + swap | Converts browsing into a “completion task”; supports personalization | Slots = empanada count. Filters: spice, vegetarian, beef/chicken, kid-friendly, allergens. Add “Chef’s picks” auto-fill for low-effort subscribers. citeturn2search7turn9search9turn11search1 |
| Default behavior if user doesn’t choose | Pre-fill cart/menu based on plan + preferences | Reduces churn from “decision fatigue week-to-week” | Provide a “Let us choose” toggle: auto-generate a variety pack matching preference profile. Make it transparent and editable. citeturn2search7turn9search9turn9search3 |
| Delivery scheduling | “Choose delivery day” + visible cutoff rules + show upcoming weeks | Predictability reduces support load and churn | Treat “Next delivery date” as a first-class object everywhere (cart, dashboard, reminders). Include a weekly deadline banner with exact time. citeturn11search1turn3search14turn2search2 |
| Cutoff UX | Hard cutoff + proactive reminders | Aligns production/inventory; prevents disputes | Use countdown: “Edits close Wed 11:59pm.” Send email/SMS reminders 48h + 24h before. citeturn11search1turn0search32turn3search0 |
| Skip / pause | One-click skip; pause for N weeks; multi-week schedule editing | Control is the strongest churn reducer | Build a delivery calendar with “skip/unskip” toggles. Allow skipping multiple weeks ahead (e.g., up to 8). citeturn0search18turn3search32turn2search21 |
| Cancel flow | Self-serve cancel with confirmation + reason capture (optional) | Builds trust; reduces chargebacks; improves insights | Provide “Cancel at end of cycle” or “Cancel immediately” options. Offer “pause” as alternative. Capture reason and optionally offer “retention coupon.” citeturn7search6turn2search3turn3search1 |
| Add-ons / upsells | Add-ons attached to plan editing, not a separate store | Increases AOV with minimal extra navigation | Add dips/sauces, desserts, breakfast empanadas, party packs, catering trays as add-ons during slot-filling and pre-checkout. citeturn1search30turn9search13turn9search6 |
| Pricing transparency | Either “all-in pricing” or explicit shipping/tax line items early | Prevents checkout surprise abandonment | Decide your stance: (A) all-in like Yumba, or (B) “empanada price + delivery fee” with clarity. Show it at plan builder and cart. citeturn11search0turn9search6 |
| Packaging + sustainability | Reuse/return loop explained as a workflow | Treats sustainability as a feature, not marketing | If you use reusable bags/containers, make returns part of the subscriber loop: “leave bag out next time.” Add an “I’m on pause—schedule pickup” path. citeturn11search0turn9search0turn9search17 |
| Trust builders | Portion guidance, calories, shelf life, heating instructions | Answers “will this work for me?” before purchase | Empanada flow needs “how many per person,” “reheat/bake time,” “freezer life,” “spice,” “allergens.” Make it on PDP + cart. citeturn0search4turn11search1turn9search15 |
| Refund/credit expectations | Clear “perishable” policy + make-good workflow | Disputes are expensive; clarity prevents escalation | Publish policy: after-delivery issues become credit/refund at your discretion. Build a “report an issue” flow to attach photos and auto-triage. citeturn3search21turn8search4 |
| Subscriber dashboard | “Next delivery” is the hub; everything else is secondary | Retention depends on speed of weekly edits | Dashboard routes to: Edit box, Add-ons, Skip, Change day, Address, Payment, Pause/Cancel, Referral credits. citeturn2search9turn1search18turn7search2 |

---

## OSS donor harvesting plan

### Ranked donor list and “superpowers”

The donor list is chosen to match your stack (Next.js App Router + Supabase + Stripe) and to accelerate delivery scheduling, internal admin tools, analytics, and notification workflows. Preference is given to donors that are (a) widely adopted, (b) permissively licensed, and (c) conceptually aligned with subscription commerce.

| Rank | OSS donor | License (as stated) | Why it’s a donor | Superpowers to harvest (patterns) |
|---:|---|---|---|---|
| 1 | **entity["organization","stripe-samples","stripe sample repos"]** subscription-use-cases | MIT | Canonical “leave no plumbing behind” subscription flows | Checkout/Billing subscription patterns; webhook handling patterns; coupon support patterns citeturn4search0 |
| 2 | **entity["company","Vercel","cloud platform company"]** nextjs-subscription-payments (sunset) | Repo states replacement | Clean reference for Supabase+Stripe sync architecture | Auth + billing + webhook sync architecture; customer portal usage; DB schema concepts citeturn4search1 |
| 3 | Stripe checkout-single-subscription | Repo states | Fast path for “one subscription SKU” checkout | Very direct Checkout session patterns; localization allowances citeturn4search6 |
| 4 | **entity["organization","Medusa","open-source commerce platform"]** | MIT | Headless commerce primitives (products, carts, orders) | Commerce module boundaries + extensibility + admin patterns citeturn4search8 |
| 5 | **entity["organization","Saleor","headless commerce platform"]** | BSD-3-Clause | Strong API-first commerce model; promotion engine concept | Promotions/vouchers; multi-channel pricing; webhook/app extensibility citeturn5search2 |
| 6 | **entity["organization","Vendure","headless commerce platform"]** | GPLv3 / commercial | TypeScript/NestJS commerce framework | Plugins; admin dashboard concept; order model patterns citeturn4search2 |
| 7 | **entity["company","Cal.com","scheduling software company"]** | AGPLv3 + open-core | Scheduling as a domain: slots, conflicts, availability | Availability modeling; booking flows; reschedule/cancel semantics citeturn5search1 |
| 8 | **entity["organization","shadcn-ui","open-source ui components"]** | MIT | High-quality accessible components + patterns | Forms/modals/steppers/toasts patterns; composable UI system citeturn6search2 |
| 9 | **entity["organization","Radix UI","open-source ui components"]** | MIT | Accessible primitives for consistent behavior | A11y-safe dialogs/menus/tooltips; consistent API patterns citeturn6search1 |
| 10 | **entity["organization","refinedev","refine framework"]** | MIT | Internal tools/admin framework | Auth/RBAC/provider patterns; CRUD scaffolding patterns citeturn6search6 |
| 11 | **entity["organization","marmelab","react-admin project org"]** | MIT | Mature admin panel patterns | Resource-driven admin UX; data provider abstraction, audit/log patterns citeturn5search0turn5search5 |
| 12 | **entity["organization","PostHog","open-source product analytics"]** | Repo notes OSS + EE | Ownership-grade analytics + experimentation | Event schema conventions; feature flags; experiments; session replay patterns citeturn5search3 |
| 13 | **entity["organization","taskforcesh","bullmq project org"]** BullMQ | MIT | Durable background jobs and schedules | Delayed/repeatable jobs; retry semantics; job lifecycle observability citeturn10search6turn10search5 |
| 14 | **entity["organization","resend","react-email org"]** React Email | MIT | Transactional email templating patterns | Email component primitives; client compatibility; template reuse patterns citeturn10search7 |

### Superpower clusters

Each cluster is a “harvest bucket” that maps directly to one or more machines later.

1) **Subscription billing and sync**: Stripe sample repos + Next.js subscription starter patterns. citeturn4search0turn4search1turn7search0  
2) **Commerce primitives**: catalog/cart/order boundaries from headless commerce donors. citeturn4search8turn5search2turn4search2  
3) **Scheduling and cutoffs**: availability modeling, cancellation/reschedule semantics. citeturn5search1turn2search2turn11search1  
4) **Accessible UI system**: composable components and primitives to ship faster without UX regressions. citeturn6search2turn6search1turn8search11  
5) **Admin/internal tooling**: resource-centric CRUD and operational workflows. citeturn5search0turn6search6  
6) **Analytics + experiments**: events, replay, feature flags, A/B test scaffolding. citeturn5search3  
7) **Background automation + communications**: jobs/schedules for reminders and operations; email templating for transactional messaging. citeturn10search6turn10search7turn8search1  

### Donor matrix

| Donor → / Cluster ↓ | Billing sync | Commerce primitives | Scheduling | UI system | Admin tooling | Analytics | Jobs + comms |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| stripe-samples subscription-use-cases | X |  |  |  |  |  |  |
| Vercel nextjs-subscription-payments | X |  |  | X |  |  |  |
| Stripe checkout-single-subscription | X |  |  |  |  |  |  |
| Medusa |  | X |  |  | X |  |  |
| Saleor |  | X |  |  | X |  |  |
| Vendure |  | X |  |  | X |  |  |
| Cal.com |  |  | X |  |  |  |  |
| shadcn/ui |  |  |  | X |  |  |  |
| Radix UI |  |  |  | X |  |  |  |
| refine |  |  |  |  | X |  |  |
| react-admin |  |  |  |  | X |  |  |
| PostHog |  |  |  |  |  | X |  |
| BullMQ |  |  |  |  |  |  | X |
| React Email |  |  |  |  |  |  | X |

### Clean-room metacode catalog

Each donor below includes **2–5 pseudo-functions**. These are implementation idioms only (not copied code), intended to guide clean-room engineering.

- stripe-samples / subscription-use-cases citeturn4search0  
  - `create_subscription_checkout_session(userId, priceId, successUrl, cancelUrl) -> {sessionId, url}`  
  - `handle_stripe_webhook(rawBody, signature) -> StripeEvent`  
  - `upsert_stripe_customer_and_subscription(event) -> {customerId, subscriptionId, status}`  
  - `apply_coupon_to_subscription(subscriptionId, couponId) -> {subscription}`  

- Vercel nextjs-subscription-payments (architecture reference; repo notes sunset/replacement) citeturn4search1  
  - `sync_stripe_products_to_db() -> {products[], prices[]}`  
  - `sync_subscription_status_to_db(customerId) -> {activePlan, periodEnd}`  
  - `create_customer_portal_session(customerId, returnUrl) -> {url}`  

- Stripe checkout-single-subscription citeturn4search6  
  - `redirect_to_checkout(sessionId) -> void`  
  - `make_plan_page_with_single_price(priceId) -> PricingPageModel`  

- Medusa citeturn4search8  
  - `create_cart(userId) -> {cartId}`  
  - `add_line_item(cartId, variantId, qty, meta) -> {cart}`  
  - `calculate_totals(cartId, regionId, promoCode?) -> {subtotal, discounts, tax, shipping, total}`  
  - `finalize_order(cartId, paymentInfo) -> {orderId}`  

- Saleor citeturn5search2  
  - `create_checkout(lines, channel, email) -> {checkoutId}`  
  - `apply_voucher(checkoutId, code) -> {discount}`  
  - `complete_checkout(checkoutId, payment) -> {orderId}`  

- Vendure citeturn4search2  
  - `admin_update_product(productId, patch) -> {product}`  
  - `transition_order_state(orderId, nextState) -> {order}`  
  - `extend_via_plugin(hookName, handler) -> {registered}`  

- Cal.com citeturn5search1  
  - `compute_available_slots(ruleSet, dateRange, timezone) -> Slots[]`  
  - `reserve_slot(slotId, actorId, ttl) -> {reservationId}`  
  - `confirm_booking(reservationId, payload) -> {bookingId}`  

- shadcn/ui citeturn6search2  
  - `Stepper({steps, currentStep}) -> UI`  
  - `ToastQueue.push({type, title, description}) -> void`  
  - `FormField.bind(name, validator) -> {value, error, onChange}`  

- Radix UI citeturn6search1turn6search7  
  - `Dialog.open(id) / Dialog.close(id)`  
  - `DropdownMenu.attach(trigger, items) -> InteractionModel`  
  - `FocusManager.trapWithin(modalId) -> AccessibilityInvariant`  

- refine citeturn6search6  
  - `useCrudList(resource, filters, sort) -> {data, isLoading}`  
  - `useCrudForm(resource, id?) -> {fields, submit}`  
  - `authProvider.canAccess(role, resource, action) -> boolean`  

- react-admin citeturn5search0turn5search5  
  - `dataProvider.getList(resource, params) -> {data, total}`  
  - `dataProvider.update(resource, {id, data}) -> {data}`  
  - `AdminResource.define(name, {list, edit, create}) -> AdminSurface`  

- PostHog citeturn5search3  
  - `capture(eventName, props) -> void`  
  - `feature_flag(flagKey, userId) -> boolean`  
  - `experiment_variant(experimentKey, userId) -> "control" | "treatment"`  

- BullMQ citeturn10search6turn10search5  
  - `enqueue(jobName, payload, {delay?, repeat?, attempts?}) -> {jobId}`  
  - `worker_process(queueName, handler) -> void`  
  - `on_job_failed(jobId) -> {retryScheduled|deadLettered}`  

- React Email citeturn10search7  
  - `render_email_template(templateName, variables) -> {html, subject}`  
  - `preview_email(templateName, variables) -> PreviewArtifact`  
  - `send_transactional_email(to, html, meta) -> {messageId}`  

---

## Complete Machine Inventory, wiring diagram, and Harvest Matrix

### Totals

- **TOTAL MACHINE COUNT:** 18  
- **Estimated TOTAL FUNCTION COUNT:** 128 operations (sum of “operations” across machines; excludes pure UI render functions)

Machines are grouped by owner:
- **System-owned:** stateful backend processes (billing sync, scheduling, order lifecycle)  
- **UX-owned:** deterministic client flows with strict constraints  
- **Shared:** both surfaces and backend invariants

### Machine list overview

| Machine | Owner | Primary responsibility |
|---|---|---|
| Identity & Session | Shared | Auth sessions and identity linking (Supabase) citeturn8search6turn8search7 |
| Profile & RBAC | System | Roles (retail/wholesale/admin), access control via policies citeturn7search5 |
| Catalog & Menu | System | Empanada SKUs, availability, tags, pricing visibility |
| Plan Builder | UX | Choose cadence + plan size + delivery day, produce a PlanDraft |
| Box Composer | UX | Slot-filling selection, swaps, “chef picks,” validation |
| Pricing & Promotions | System | Subscribe-and-save rules, coupons, credits, tax/shipping model |
| Cart & Quote | Shared | Line items, totals, shipping/tax computation |
| Delivery Scheduler | System | Slot availability, cutoff rules, reservation/confirmation |
| Subscription Orchestrator | System | Active lifecycle, skip/pause/cancel/reactivate |
| Order Lifecycle | System | Order states, fulfillment, delivery confirmation loop |
| Inventory & Capacity | System | Sold-out logic, production caps, substitution constraints |
| Stripe Checkout | System | Checkout session creation + customer portal sessions citeturn7search2turn4search0 |
| Stripe Webhook Sync | System | Event verification + DB sync with subscription/invoice state citeturn7search0turn7search4 |
| Notifications | System | Email/SMS triggers, delivery status callbacks citeturn8search4turn8search1 |
| Referral & Credits | System | Referral codes, wallet/credit balance, redemption |
| Support & Issue Mgmt | Shared | Refund/credit workflows for perishable goods citeturn3search21turn7search1 |
| Admin Ops Console | UX | Back-office CRUD + operational views (orders, runs, inventory) citeturn5search5turn6search6 |
| Analytics & Experiments | Shared | Event schema, flags, A/B tests, session replay citeturn5search3 |

### Wiring diagram (dependency graph)

```mermaid
graph TD
  A[Identity & Session] --> B[Profile & RBAC]
  B --> C[Catalog & Menu]
  C --> D[Plan Builder]
  D --> E[Box Composer]
  E --> F[Pricing & Promotions]
  E --> G[Delivery Scheduler]
  F --> H[Cart & Quote]
  G --> H
  H --> I[Stripe Checkout]
  I --> J[Stripe Webhook Sync]
  J --> K[Subscription Orchestrator]
  K --> L[Order Lifecycle]
  C --> M[Inventory & Capacity]
  M --> E
  M --> L
  L --> N[Notifications]
  K --> N
  O[Referral & Credits] --> F
  O --> H
  P[Support & Issue Mgmt] --> L
  P --> N
  Q[Admin Ops Console] --> C
  Q --> M
  Q --> L
  R[Analytics & Experiments] --> D
  R --> E
  R --> H
  R --> K
  R --> L
```

### Signal contracts (conceptual)

Signals are event-shaped “contracts” between machines. These are conceptual schemas (not copied from any donor).

| Signal | Producer → Consumer | Required fields | Invariants |
|---|---|---|---|
| `PlanDraftCreated` | Plan Builder → Box Composer / Pricing | `userId, cadence, planSize, deliveryDay, timezone, createdAt` | PlanSize ∈ allowed set; cadence drives schedule template |
| `BoxSelectionUpdated` | Box Composer → Cart & Quote / Inventory | `userId, draftId, items[{skuId, qty}], tags, updatedAt` | Sum(qty)=planSize; all items allowed by inventory rules |
| `DeliverySlotReserved` | Delivery Scheduler → Cart & Quote | `reservationId, userId, slotId, expiresAt` | Reservation TTL enforced; only one active reservation per draft |
| `CheckoutSessionCreated` | Stripe Checkout → UX | `userId, sessionId, checkoutUrl, expiresAt` | Session must map to single draft/order intent |
| `StripeEventIngested` | Stripe Webhook Sync → Subscription Orchestrator | `eventId, type, customerId, subscriptionId, invoiceId?, occurredAt` | Verified signature; idempotent event processing citeturn7search0 |
| `SubscriptionStateChanged` | Subscription Orchestrator → Order Lifecycle / Notifications | `userId, status, effectiveAt, reason?` | Status transitions are finite-state; no illegal jumps |
| `InvoicePaymentFailed` | Stripe Webhook Sync → Notifications / Support | `userId, invoiceId, nextAttemptAt?, actionRequired?` | Must generate customer-facing repair path citeturn7search0turn7search10 |
| `DeliverySkipped` | Subscription Orchestrator → Order Lifecycle | `userId, deliveryDate, skippedAt` | Only allowed before cutoff |
| `IssueReported` | UX → Support | `orderId, userId, category, photos?, note, createdAt` | Must produce a deterministic SLA state (triage) |
| `CreditIssued` | Support/Referral → Pricing & Promotions | `userId, amount, currency, reason, expiresAt?` | Credit cannot exceed configured caps; must audit |

### Machine-by-machine specification

Below, each machine includes: mandate, prohibitions, states, operations (functions) with inputs/outputs, owner, failure modes, recovery, and tests.

#### Identity & Session machine

**Owner:** Shared  
**Mandate:** establish authenticated sessions and user identity for customer and admin use-cases using SSR-safe patterns. citeturn8search7turn8search6  
**Prohibitions:** do not expose service role keys to client; do not allow session state divergence between server and client.

**States:** `anonymous`, `authenticating`, `authenticated`, `session_expired`  
**Operations:**  
- `start_login(provider|email) -> redirect|challenge`  
- `complete_login(callbackPayload) -> {userId, session}`  
- `get_session(context) -> {session|null}`  
- `logout(userId) -> {ok}`  

**Failure modes:** OAuth callback errors; cookie mismatch; SSR/client inconsistency.  
**Recovery:** retry login; refresh session; force re-auth.  
**Tests:** SSR session propagation tests; cookie tamper tests. citeturn8search7turn8search9  

#### Profile & RBAC machine

**Owner:** System  
**Mandate:** map users to roles (retail/wholesale/admin) and enforce data access with row-level security policies. citeturn7search5  
**Prohibitions:** no direct client access to admin data; no “security by UI.”

**States:** `role_unset`, `role_set`, `role_changed`  
**Operations:**  
- `set_role(userId, role) -> {profile}`  
- `can_access(userId, resource, action) -> boolean`  
- `audit_access(userId, resource, action, decision) -> {auditId}`  

**Failure modes:** misconfigured policy blocks legitimate access; policy too broad leaks data.  
**Recovery:** policy rollback + migration; admin break-glass (server-only).  
**Tests:** RLS policy unit tests; “anon key cannot read” checks; role escalation attempts. citeturn7search5  

#### Catalog & Menu machine

**Owner:** System  
**Mandate:** maintain empanada SKUs, variants (flavor/size), tags, allergens, nutrition facts, inventory flags, and publishable menu windows.  
**Prohibitions:** no selling unavailable SKUs; no missing allergen disclosure for any published SKU (business requirement).

**States:** `draft_menu`, `published_menu`, `archived_menu`  
**Operations:**  
- `list_menu(windowId, filters) -> {items[]}`  
- `get_product(skuId) -> {product}`  
- `set_availability(skuId, windowId, availableQty) -> {ok}`  
- `publish_menu(windowId) -> {ok}`  
- `unpublish_menu(windowId) -> {ok}`  

**Failure modes:** stale inventory; inconsistent menu windows.  
**Recovery:** force re-sync inventory; freeze publishing.  
**Tests:** menu window invariants; filter correctness; allergen field presence.

#### Plan Builder machine

**Owner:** UX  
**Mandate:** convert user intent into a PlanDraft with unambiguous cadence, plan size, and delivery preference, mirroring competitor “plan-first” flows. citeturn9search5turn11search0  
**Prohibitions:** do not force account creation too early; do not hide shipping/tax assumptions.

**States:** `idle`, `editing`, `validated`, `locked_for_checkout`  
**Operations:**  
- `select_cadence(cadence) -> PlanDraft`  
- `select_plan_size(size) -> PlanDraft`  
- `select_delivery_day(day) -> PlanDraft`  
- `validate_plan(draft) -> {valid, errors[]}`  
- `lock_plan(draftId) -> {lockedAt}`  

**Failure modes:** invalid combo (e.g., delivery day not supported).  
**Recovery:** show alternatives with reasoning; keep state.  
**Tests:** “no dead ends”; mobile step completion; a11y focus order. citeturn8search11turn8search0  

#### Box Composer machine

**Owner:** UX  
**Mandate:** implement slot-filling selection (“You have X slots”), swaps, auto-fill, and constraint validation. This is an adaptation of plan-based weekly selection and preference-driven prefill patterns. citeturn2search7turn9search2  
**Prohibitions:** do not allow checkout when slots incomplete; do not allow allergen exclusions to be violated without explicit override.

**States:** `empty`, `partially_filled`, `filled_valid`, `filled_invalid`  
**Operations:**  
- `autofill(draftId, preferenceProfile) -> {items[]}`  
- `add_item(draftId, skuId, qty=1) -> {items[]}`  
- `remove_item(draftId, skuId, qty=1) -> {items[]}`  
- `swap_item(draftId, fromSkuId, toSkuId) -> {items[]}`  
- `validate_box(draftId) -> {valid, warnings[], errors[]}`  

**Failure modes:** item sold out mid-edit; conflicting allergens; slot mismatch.  
**Recovery:** propose next-best substitutions; preserve user choices when possible.  
**Tests:** slot arithmetic, sold-out race tests, constraint tests.

#### Pricing & Promotions machine

**Owner:** System  
**Mandate:** apply subscription discount, coupons, referral credits, and present totals transparently (either all-in or itemized). This aligns with competitor transparency and discount framing (“Subscribe + Save”). citeturn11search0turn1search7turn9search6  
**Prohibitions:** no hidden fees after plan selection; no discount misrepresentation.

**States:** `base_pricing`, `discount_applied`, `coupon_applied`, `credit_applied`  
**Operations:**  
- `compute_base_price(items, region) -> Money`  
- `apply_subscription_discount(userId, draftId) -> Money`  
- `apply_coupon(draftId, code) -> {discount}`  
- `apply_credit(userId, amount) -> {remaining}`  
- `compute_tax_and_shipping(draftId, address) -> {tax, shipping}`  

**Failure modes:** coupon invalid/expired; tax calculation missing address; credit overspend.  
**Recovery:** revert to base; request required address fields.  
**Tests:** price snapshot tests; “tax/shipping included” vs “separate fee” mode tests.

#### Cart & Quote machine

**Owner:** Shared  
**Mandate:** deterministic cart totals, scheduled delivery selection, and summary reassurance UI.  
**Prohibitions:** do not allow totals to diverge between client/server; no checkout without delivery reservation.

**States:** `empty`, `has_items`, `reserved_slot`, `ready_for_checkout`  
**Operations:**  
- `build_quote(draftId) -> {quote}`  
- `reserve_delivery_slot(draftId, slotId) -> {reservationId}`  
- `confirm_quote(draftId) -> {finalQuote}`  

**Failure modes:** reservation expired; sudden delivery capacity loss.  
**Recovery:** prompt to reselect slot; hold items while rebooking.  
**Tests:** quote recomputation; cross-tab cart coherence tests.

#### Delivery Scheduler machine

**Owner:** System  
**Mandate:** model delivery slots, enforce cutoff deadlines, handle reschedules, and reconcile against production runs. Competitors explicitly tie modifications to deadlines and frequently show schedules weeks ahead. citeturn11search1turn0search18turn2search2turn3search14  
**Prohibitions:** no edits after cutoff; no overbooking.

**States:** `slot_open`, `slot_reserved`, `slot_confirmed`, `slot_closed`  
**Operations:**  
- `list_available_slots(dateRange, postalCode) -> Slot[]`  
- `enforce_cutoff(draftId, now) -> {allowedActions[]}`  
- `reserve(slotId, userId, ttl) -> {reservationId}`  
- `confirm(reservationId) -> {confirmedSlotId}`  
- `reschedule(orderOrDeliveryId, newSlotId) -> {ok}`  

**Failure modes:** cutoff miscalculation; time zone mismatch; slot double-book.  
**Recovery:** server is source-of-truth; invalidate conflicting reservations.  
**Tests:** cutoff boundary tests; timezone tests; concurrency tests.

#### Subscription Orchestrator machine

**Owner:** System  
**Mandate:** manage subscription lifecycle: active, skip, pause, cancel, reactivate; coordinate “weekly loop” and ensure actions respect cutoff. citeturn11search0turn3search32turn2search9turn2search7  
**Prohibitions:** cannot charge when user has skipped properly; cannot reactivate without payment method validity.

**States:** `draft`, `active`, `paused`, `canceled`, `past_due`, `incomplete` (maps to Stripe/Billing realities) citeturn7search4turn7search0  
**Operations:**  
- `create_subscription(userId, plan, stripeCustomerId?) -> {subscriptionId}`  
- `activate_from_checkout(userId, stripeSubscriptionId) -> {active}`  
- `skip_delivery(userId, deliveryDate) -> {skipped}`  
- `pause(userId, weeks|untilDate) -> {paused}`  
- `cancel(userId, when="now"|"period_end") -> {canceled}`  
- `reactivate(userId) -> {active|requires_payment}`  

**Failure modes:** webhook lag causes UI mismatch; missed cutoffs cause “charged but intended to skip.”  
**Recovery:** show cutoff times clearly; provide dispute/credit escalation flow; reconcile from webhook truth. citeturn7search0turn11search1turn2search10  
**Tests:** state machine transition tests; idempotency tests; cutoff enforcement.

#### Order Lifecycle machine

**Owner:** System  
**Mandate:** manage orders from “created → paid → in production → out for delivery → delivered,” and attach issue reporting and make-good flows.  
**Prohibitions:** no state regression without audit; do not mark delivered without proof.

**States:** `created`, `paid`, `scheduled`, `in_production`, `packed`, `out_for_delivery`, `delivered`, `failed_delivery`, `refunded_or_credited`  
**Operations:**  
- `create_order_from_subscription(deliveryId) -> {orderId}`  
- `mark_paid(orderId, invoiceId) -> {ok}`  
- `advance_state(orderId, next) -> {order}`  
- `record_delivery_proof(orderId, proof) -> {ok}`  
- `close_order(orderId) -> {ok}`  

**Failure modes:** delivery failure; payment mismatch; double-fulfillment.  
**Recovery:** retry delivery, issue credit, or refund depending on policy. citeturn3search21turn7search1  
**Tests:** state transition invariants; double charge/duplicate order tests.

#### Inventory & Capacity machine

**Owner:** System  
**Mandate:** enforce SKU limits by menu window, enforce production caps per delivery day, and support substitution rules.  
**Prohibitions:** no overselling; no substitution without rule; no “silent replacement.”

**States:** `available`, `low_stock`, `sold_out`, `held_for_reservation`  
**Operations:**  
- `check_availability(skuId, windowId) -> {availableQty}`  
- `hold_items(draftId, ttl) -> {holdId}`  
- `release_hold(holdId) -> {ok}`  
- `finalize_decrement(orderId) -> {ok}`  
- `suggest_substitutions(skuId, constraints) -> {alternatives[]}`  

**Failure modes:** race between users; hold leak; miscount through cancellations.  
**Recovery:** strict reconciliation; expire holds; audit deltas.  
**Tests:** concurrency; inventory accounting tests.

#### Stripe Checkout machine

**Owner:** System  
**Mandate:** create checkout sessions and (optionally) customer portal sessions for billing self-service. Stripe’s portal supports payment method updates, cancellations, and other self-serve behaviors, with documented limitations. citeturn7search2turn7search3  
**Prohibitions:** do not treat Checkout as source of truth; do not store card data.

**States:** `no_customer`, `customer_created`, `checkout_session_live`, `portal_session_live`  
**Operations:**  
- `create_checkout_session(userId, quoteId) -> {sessionId, url}`  
- `create_customer_portal_session(customerId, returnUrl) -> {url}`  
- `attach_customer_id(userId, customerId) -> {ok}`  

**Failure modes:** session expired; price mismatch; portal limitations block needed behavior.  
**Recovery:** regenerate session; fallback to custom subscription dashboard for unsupported cases. citeturn7search2turn7search7  
**Tests:** session security; price integrity tests; returnUrl validation.

#### Stripe Webhook Sync machine

**Owner:** System  
**Mandate:** verify webhook signatures, process events idempotently, and sync subscription/payment state. Stripe explicitly notes that subscription activity is asynchronous and recommends using webhooks for state management. citeturn7search0turn7search4  
**Prohibitions:** no event processing without signature verification; no non-idempotent writes.

**States:** `idle`, `receiving`, `verified`, `applied`, `dead_lettered`  
**Operations:**  
- `verify_signature(rawBody, signature) -> {verified}`  
- `parse_event(rawBody) -> {event}`  
- `dedupe(eventId) -> {isNew}`  
- `apply_event(event) -> {syncResult}`  
- `dead_letter(event, reason) -> {recordId}`  

**Failure modes:** signature mismatch; out-of-order events; processing failures.  
**Recovery:** retry with backoff; reconcile from Stripe API; dead-letter for manual review. citeturn7search0turn7search10  
**Tests:** signature verification tests; idempotency; replay tests.

#### Notifications machine

**Owner:** System  
**Mandate:** send transactional email and SMS for: cutoff reminders, order confirmation, out-for-delivery, payment failure, pause/cancel confirmations. Resend templates reduce repeated HTML payloads; Twilio message status callbacks support delivery observability. citeturn8search1turn8search4  
**Prohibitions:** no sending without user consent flags; no spam loops.

**States:** `queued`, `sent`, `delivered|undelivered`, `failed`  
**Operations:**  
- `send_email(templateId, to, variables) -> {messageId}`  
- `send_sms(to, body, statusCallbackUrl) -> {sid}`  
- `handle_sms_status_callback(payload) -> {status}`  
- `schedule_cutoff_reminders(userId, deliveryDate) -> {jobs[]}`  

**Failure modes:** provider failure; SMS undelivered; template variables missing.  
**Recovery:** retry; fallback channel; fail-safe: email-only or in-app fallback.  
**Tests:** template variable coverage tests; Twilio callback signature validation guidance (use SDKs). citeturn8search4turn8search12turn8search1  

#### Referral & Credits machine

**Owner:** System  
**Mandate:** manage referral codes, credit issuance, redemption, expirations, and audit. Inspired Go and Fresh Prep show referral/credit patterns; Hungryroot demonstrates wallet-like credit concepts. citeturn9search11turn9search14turn9search1  
**Prohibitions:** no negative balances; no double redemption.

**States:** `no_credit`, `credit_available`, `credit_redeemed`, `credit_expired`  
**Operations:**  
- `generate_referral_code(userId) -> {code}`  
- `apply_referral(code, newUserId) -> {creditId}`  
- `redeem_credit(userId, amount, quoteId) -> {remaining}`  
- `expire_credits(now) -> {count}`  

**Failure modes:** abuse; self-referral; double apply.  
**Recovery:** fraud rules; audit trail; reversible adjustments.  
**Tests:** abuse scenarios; ledger reconciliation tests.

#### Support & Issue Management machine

**Owner:** Shared  
**Mandate:** provide deterministic handling for issues on perishable deliveries: create ticket, request photos, decide credit/refund, notify. Daily Harvest explicitly communicates that perishable goods generally can’t be returned and issues are handled by case review with possible credit/refund. citeturn3search21turn3search25  
**Prohibitions:** no silent denials; no “contact support” dead ends without status tracking.

**States:** `ticket_open`, `awaiting_customer`, `triaged`, `resolved_credit`, `resolved_refund`, `rejected`  
**Operations:**  
- `open_ticket(orderId, category, note, photos?) -> {ticketId}`  
- `request_more_info(ticketId) -> {messageSent}`  
- `issue_credit(ticketId, amount) -> {creditId}`  
- `issue_refund(ticketId, amount) -> {refundId}`  
- `close_ticket(ticketId) -> {ok}`  

**Failure modes:** missing proof; disputed charges; late reports.  
**Recovery:** clear SLA rules; escalations; audit.  
**Tests:** deterministic decision rules; evidence storage tests.

#### Admin Ops Console machine

**Owner:** UX  
**Mandate:** operational CRUD and workflow surfaces for catalog, menu windows, inventory caps, delivery runs, and customer support queue. Borrow admin patterns from react-admin/refine. citeturn5search5turn6search6  
**Prohibitions:** do not expose PII without role; no destructive actions without confirmation.

**States:** `viewer`, `editor`, `approver`  
**Operations:**  
- `admin_list_orders(filters) -> {rows}`  
- `admin_edit_menu(windowId) -> {ok}`  
- `admin_adjust_inventory(skuId, qty) -> {ok}`  
- `admin_issue_credit(userId, amount) -> {ok}`  
- `admin_export_delivery_manifest(runId) -> {file}`  

**Failure modes:** accidental edits; unauthorized access.  
**Recovery:** audit logs; soft deletes; approval gating.  
**Tests:** RBAC enforcement; destructive-action confirmation tests.

#### Analytics & Experiments machine

**Owner:** Shared  
**Mandate:** consistent event taxonomy, funnels, retention metrics, feature flags and A/B tests. PostHog provides OSS patterns for analytics, feature flags, experiments, and replay. citeturn5search3  
**Prohibitions:** no PII in analytics events; no unreviewed event schema drift.

**States:** `disabled`, `enabled`, `sampled`, `blocklisted`  
**Operations:**  
- `capture(eventName, props) -> {ok}`  
- `define_funnel(steps) -> {funnelId}`  
- `assign_variant(experimentKey, userId) -> {variant}`  
- `toggle_flag(flagKey, cohort) -> {ok}`  

**Failure modes:** event spam; schema drift; privacy concerns.  
**Recovery:** schema registry; sampling; kill switch.  
**Tests:** event contract tests; “PII forbidden” linting.

### Harvest Matrix

The matrix ties machines to the best competitive UX patterns, donor clusters, and metacode anchors (pseudo-functions), plus tests/gates.

| Machine | Competitor patterns to borrow | OSS cluster(s) | Metacode anchors | Tests / gates |
|---|---|---|---|---|
| Plan Builder | Plan-first selection; transparent pricing early; avoid commitment anxiety citeturn11search0turn9search5 | UI system | `Stepper()`, `FormField.bind()` | Mobile completion <60s; no dead ends; WCAG focus order citeturn8search11turn8search0 |
| Box Composer | Slot-filling; prefill/cart defaults; weekly edits citeturn2search7turn9search2 | UI system + commerce | `autofill()`, `swap_item()` | Slot invariant enforced; sold-out race tests |
| Delivery Scheduler | Weekly cutoff + schedule weeks ahead; reminders citeturn11search1turn0search18turn2search2turn3search0 | Scheduling + jobs | `compute_available_slots()`, `enqueue(reminder)` | Cutoff boundary tests; timezone correctness |
| Subscription Orchestrator | Skip/pause/cancel; multi-week planning; transparency citeturn11search0turn2search9turn3search32 | Billing sync | `activate_from_checkout()`, `sync_subscription_status_to_db()` | State machine cert; idempotent replays citeturn7search0 |
| Stripe Webhook Sync | Webhooks as source-of-truth; handle payment failures citeturn7search0turn7search10 | Billing sync | `handle_stripe_webhook()`, `dedupe(eventId)` | Signature verification gate; replay gate citeturn7search0 |
| Pricing & Promotions | “Subscribe + Save”; clear shipping/tax; credits wallet citeturn1search7turn9search11turn9search6 | Commerce + billing | `apply_coupon()`, `redeem_credit()` | Price snapshot tests; no surprise fees |
| Admin Ops Console | CRUD for products/orders; operational dashboards | Admin tooling | `dataProvider.getList()`, `useCrudList()` | RBAC gate; destructive action confirmations citeturn7search5 |
| Analytics & Experiments | Funnel visibility; pricing experimentability | Analytics | `capture()`, `experiment_variant()` | PII lint gate; event schema gate |

---

## Titan UX Harvest deliverable: organs, pseudo-wireframes, interaction metacode

### Parallel 11-step UX analysis summary

(Displayed without step numbers to match formatting constraints.)

| UX harvest stage | Output for Real Empanada |
|---|---|
| Donor inventory | Competitor patterns (Canada-heavy), OSS UI donors (shadcn/ui, Radix) citeturn6search2turn6search1turn11search0 |
| Pattern clustering | Plan-first onboarding; slot-filling selection; calendar/cutoff UX; trust/reassurance; subscriber controls |
| UX organs | Plan Builder, Box Composer, Delivery Calendar, Cart Reassurance, Subscriber Dashboard, Preferences, Referral, Admin |
| Mandates/prohibitions | Mobile-first; fast completion; no dark patterns; self-serve cancel; accessible UI (WCAG target) citeturn8search11turn8search2 |
| State & operations | Deterministic UI states for each organ (idle/loading/error/validated) |
| Signals & failures | Retryable vs fatal errors; sold-out while editing; cutoff passed; payment action required citeturn7search0 |
| Wiring & evidence | Flow traces for onboarding→checkout; weekly loop; admin overrides |
| Test charters | Lighthouse + a11y audits; mobile device matrix; E2E subscription flows |
| Evolution surface | Allow A/B tests via flags; maintain backwards compatibility for subscription states citeturn5search3turn7search4 |
| Ratification | Freeze UX invariants: “skip/pause visible,” “cutoff always shown,” “pricing always explicit” |
| Clean-room metacode | Interaction pseudocode for all organs (below) |

### UX organs and pseudo-wireframes

These are text-only, clean-room wireframes designed to translate into Next.js App Router routes/components.

#### Onboarding and Plan Builder

**Pattern sources:** plan-first framing + “no commitment” and “skip/cancel” clarity. citeturn9search5turn11search0turn2search2

**Pseudo-wireframe:**

```
[Header] Real Empanada  | How it works | Menu | Pricing | Login

[Hero]
  Title: Empanadas on autopilot.
  Subtitle: Pick a plan. Fill your box. We deliver on your schedule.
  CTA: Build My Plan

[Plan Builder - Stepper]
  Step 1: Choose plan size (12 | 24 | 36 empanadas)
  Step 2: Choose frequency (Weekly | Biweekly | Monthly)
  Step 3: Choose delivery day (list allowed days)
  Step 4: Confirm pricing (subtotal + delivery + tax OR all-in)
  Microcopy: Edit/skip/pause anytime before [Cutoff time/date].
  Primary: Continue to Fill My Box
```

**Interaction metacode:**
- `onSelectPlanSize(size) -> setDraft.planSize=size; recalcPricingPreview()`  
- `onSelectCadence(cadence) -> setDraft.cadence=cadence; computeNextDeliveries()`  
- `onSelectDeliveryDay(day) -> validateSlotAvailability(day)`  
- `onContinue() -> if validatePlan() then route("/build-box") else showErrors()`  

#### Slot-filling Box Composer

**Pattern sources:** slot filling + pre-fill based on preferences. citeturn2search7turn9search2turn9search9

**Pseudo-wireframe:**

```
[Progress] Plan: 24 empanadas | Next delivery: Thu Mar 5 | Cutoff: Wed 11:59pm

[Left panel] Filters
  Spice: mild / medium / spicy
  Diet: vegetarian / dairy-free ...
  Proteins: beef/chicken/cheese...
  Exclude allergens: (checkbox list)

[Main grid] Empanada cards
  Card: Name, tags, spice icon, allergens, “Add” button

[Right panel] Your Box (24 slots)
  Slots filled: 18/24
  Quick actions: Auto-fill the rest | Clear box
  Each line: Item + qty controls + “swap”
  Warning area: Sold out / allergen conflict / cutoff warnings
  CTA: Review & Checkout
```

**Interaction metacode:**
- `onAddSku(skuId) -> if slotsRemaining>0 and inventoryOk then addItem else toast("Sold out / no slots")`
- `onSwap(fromSku,toSku) -> transactionalSwap(); preserve constraints`
- `onAutoFill() -> chooseDiversePack(preferences, inventory, remainingSlots)`
- `onProceedCheckout() -> if filled && valid then route("/cart") else highlightMissingSlots`

#### Delivery calendar and cutoff UX

**Pattern sources:** explicit cutoffs and multi-week schedule control. citeturn11search1turn0search18turn2search2turn3search14

**Pseudo-wireframe:**

```
[Subscriber Dashboard > Schedule]
  Next delivery: Thu Mar 5
  Status: Editable until Wed 11:59pm

  Calendar list (next 8 deliveries):
    Mar 5    [Edit box] [Skip toggle]
    Mar 19   [Edit box] [Skip toggle]
    Apr 2    [Edit box] [Skip toggle]
    ...

  If cutoff passed:
    Banner: "This delivery is locked (cutoff passed)."
    Show: "Make changes for the next delivery instead."
```

**Interaction metacode:**
- `lockState = now > cutoffFor(deliveryDate)`
- `onToggleSkip(date) -> if !lockState then setSkip(date,true) else showLockedReason()`

#### Cart reassurance and checkout

**Pattern sources:** pricing transparency and clear commitments. citeturn11search0turn9search6turn7search2

**Pseudo-wireframe:**

```
[Cart]
  Box summary (items + quantities)
  Delivery: Thu Mar 5 (change)
  Cutoff: Wed 11:59pm (learn more)
  Pricing:
    Subtotal
    Subscription discount
    Delivery fee (or "included")
    Tax (or "included")
    Total today
  Trust strip:
    Cancel anytime | Skip anytime before cutoff | Support link
  CTA: Checkout with Stripe
```

#### Subscriber dashboard, preferences, referral, admin

- Dashboard: “Next delivery” hub + edit/skip/add-ons/pause/cancel entry points. citeturn7search2turn2search9  
- Preferences: “Often/Sometimes/Never” style preference inputs are a strong signal from Hungryroot’s food profile system. citeturn9search9turn9search3  
- Referral/credits: wallet view + credit application patterns. citeturn9search11turn9search14  
- Admin: resource-based admin patterns from react-admin/refine (menus, orders, inventory, deliveries). citeturn5search5turn6search6  

### Accessibility and mobile-first constraints

Target conformance should be WCAG 2.2 AA as the practical modern baseline. WCAG 2.2 adds criteria relevant to commerce flows such as target size, focus visibility, and accessible authentication. citeturn8search11turn8search0turn8search2  

Non-negotiable constraints:
- No hidden focus states; focus must not be obscured in modals/steppers. citeturn8search0  
- Tap targets meet “Target Size (Minimum)” expectations. citeturn8search0  
- Authentication flows must support accessible authentication requirements. citeturn8search0turn8search11  

---

## Unified deterministic workflows and platform blueprint

### Deterministic workflows

Each workflow is written as a deterministic sequence of state transitions and signals.

#### Guest → subscription creation

1) Guest visits Plan Builder  
2) Creates `PlanDraftCreated` (cadence, plan size, delivery day)  
3) Completes box composition → `BoxSelectionUpdated`  
4) Reserves delivery slot → `DeliverySlotReserved`  
5) Confirms quote → cart ready  
6) Creates Stripe Checkout session → redirect  
7) Stripe returns `checkout.session.completed` (via webhook ingestion) → `StripeEventIngested` citeturn7search0turn7search4  
8) Webhook sync upserts customer/subscription  
9) Subscription Orchestrator transitions to `active` → `SubscriptionStateChanged`  
10) Notifications sends confirmation (email + optional SMS) citeturn8search1turn8search4  

#### Weekly loop

1) T-48h reminder: “Edit your box before cutoff”  
2) User edits box or skips  
3) Cutoff passes → delivery becomes locked  
4) Billing occurs (Stripe invoices) and `invoice.paid` triggers provisioning/activation for that delivery citeturn7search0turn7search4  
5) Order created and progresses through operations states  
6) Delivery confirmation recorded  
7) Post-delivery feedback prompt (optional)

#### Pause/cancel/reactivate

- Pause: user selects “pause N weeks” → subscription enters `paused` (your internal state) and future deliveries halted until resume date.  
- Cancel: user selects “cancel now” or “cancel at period end,” preserving access until end if applicable. Stripe documents cancellation behavior and webhook events. citeturn7search1turn7search0  
- Reactivate: if canceled, you cannot “reactivate” a canceled Stripe subscription directly; you create a new subscription or use portal flows. citeturn7search1turn7search2  

#### Address/payment changes

- Address change: update customer profile + delivery constraints; rescore slot availability; warn if new address not serviceable.  
- Payment change: route to Stripe customer portal session when possible. Stripe portal supports payment method updates and subscription cancellation/changes with limitations. citeturn7search2turn7search3  

#### Out-of-stock substitution flow

1) Inventory signals sold-out on SKU in a locked delivery window  
2) If delivery is editable: user is prompted to swap (recommended alternatives)  
3) If locked: apply substitution only if user consent exists; otherwise issue credit and remove item (avoid silent replacement as a trust failure)  
4) Notify user with clear explanation and options

#### Failed payment retry

Use Stripe webhook events to detect and act:
- Listen for `invoice.payment_failed` and related invoice/subscription events. citeturn7search0turn7search10  
- Notify user with a repair link (portal payment method update), plus internal retry schedule guidance. citeturn7search2turn7search11  

#### Refund/credit rules

- Publish “perishable goods” policy: no physical returns; case-by-case credit/refund. Daily Harvest provides a clear pattern for this sort of policy. citeturn3search21  
- In Stripe, cancellation timing and proration/refund behavior must be explicitly chosen; Stripe documents proration behavior and cancellation options. citeturn7search1turn7search7  

### Data model + Stripe + Supabase blueprint

#### Core Supabase entities/tables (conceptual)

- `profiles` (userId, role, phone, preferencesVersion…)  
- `roles` (name, permissions json)  
- `products` (skuId, name, description, tags, allergens, nutrition, active)  
- `menu_windows` (windowId, startAt, endAt, status)  
- `menu_items` (windowId, skuId, availableQty, soldOutAt?)  
- `plan_drafts` (draftId, userId, cadence, planSize, deliveryDay, timezone, status)  
- `box_selections` (draftId, skuId, qty, notes)  
- `delivery_slots` (slotId, date, window, capacity, remaining, postalZones)  
- `delivery_reservations` (reservationId, slotId, draftId, expiresAt, status)  
- `subscriptions` (subscriptionId, userId, stripeCustomerId, stripeSubscriptionId, status, cadence, planSize, nextDeliveryAt, cutoffAt)  
- `deliveries` (deliveryId, subscriptionId, deliveryDate, status, skippedAt?, lockedAt?)  
- `orders` (orderId, deliveryId, quoteSnapshot, status, paidAt, deliveredAt)  
- `payments` (orderId, stripeInvoiceId, amount, status)  
- `credits_ledger` (entryId, userId, amount, reason, expiresAt, createdAt)  
- `referrals` (code, ownerUserId, redeemedBy?, redeemedAt?)  
- `notification_jobs` (jobId, userId, type, channel, scheduledAt, status)  
- `support_tickets` (ticketId, orderId, category, status, resolution)  
- `audit_events` (eventId, actorId, action, target, payloadHash, createdAt)

#### Stripe object mapping

- Stripe **Products/Prices**: represent plan sizes and cadence options (e.g., 12-empanada weekly, 24-empanada biweekly).  
- Stripe **Subscriptions**: represent recurring billing source-of-truth; your DB mirrors status and next delivery.  
- Stripe **Invoices** drive payment state; treat `invoice.paid` / `invoice.payment_failed` as authoritative triggers. citeturn7search0turn7search4  
- Stripe **Customer Portal**: optional to offload payment method management and cancellation flows, but portal limitations must be acknowledged. citeturn7search2turn7search3  

#### Notification triggers (Resend + Twilio)

- Email templates: use template IDs + variables (Resend pattern) to avoid shipping HTML with each send. citeturn8search1turn8search5  
- SMS: use status callbacks to track delivery/undelivered outcomes at least at the message state level. citeturn8search4turn8search12  

Suggested triggers:
- `PlanCreated` → welcome email  
- `CutoffT-48h`, `CutoffT-24h` → edit reminder email/SMS  
- `OrderConfirmed` → receipt email  
- `OutForDelivery` → SMS  
- `PaymentFailed` → email + SMS with “update payment” portal link citeturn7search0turn7search2  

#### RBAC/security model

- Enforce table access via RLS policies; Supabase documents that policies behave like implicit WHERE clauses and that tables are inaccessible via anon key until policies exist. citeturn7search5  
- Roles (typical): `customer`, `wholesale`, `admin`, `ops` (split ops/support optionally).  
- Sensitive fields (phone, address, payment ids): restrict to owning user + admin.

---

## Metrics, experiments, and build roadmap

### Metrics

Borrowing the instrumentation mindset from analytics platforms like PostHog (events + funnels + experiments), the measurement plan should be defined before build so machine signals map cleanly to product KPIs. citeturn5search3  

**Funnel metrics**
- `visit → start_plan_builder → plan_validated → box_filled → checkout_started → checkout_completed → subscription_active`  
- Conversion rates at each step + median time-to-complete plan builder.

**Retention and churn**
- Active subscribers by cohort  
- Skip rate per delivery cycle (healthy skip ≠ churn; but rising skip without recovery = churn signal)  
- Pause rate and reactivation rate  
- Payment failure rate and recovery time (`invoice.payment_failed → payment method updated → invoice.paid`) citeturn7search0turn7search10  

**Operational**
- Sold-out rate per SKU per window  
- Substitution rate  
- Support tickets per 100 orders (and reason distribution)

### A/B experiments with success criteria

1) **Plan builder default cadence**  
   - Control: weekly default  
   - Treatment: biweekly default (or last-used)  
   - Success: +X% checkout completion without increasing early churn.

2) **Slot-filling UI variant**  
   - Control: list-based cart  
   - Treatment: explicit “slots remaining” with completion progress  
   - Success: reduced time-to-fill; improved completion.

3) **Cutoff messaging style**  
   - Control: small text  
   - Treatment: persistent banner + countdown  
   - Success: fewer “charged but intended to skip” tickets.

4) **Cancel deflection**  
   - Control: plain cancel  
   - Treatment: offer pause + optional coupon (portal-supported pattern)  
   - Success: reduced cancellations, stable CSAT. citeturn7search6turn7search2  

### Build roadmap with sprint timelines and machine phases

This roadmap assumes **2–6 week sprints** and maps exactly which machines are built when. OSS accelerators are called out explicitly.

#### MVP: subscription-capable commerce core (2 sprints / 4 weeks)

- Build: Identity & Session, Profile & RBAC, Catalog & Menu, Plan Builder, Box Composer, Cart & Quote, Delivery Scheduler (basic), Stripe Checkout, Stripe Webhook Sync (minimal), Subscription Orchestrator (minimal), Notifications (email-only).  
- OSS acceleration: stripe-samples subscription-use-cases + checkout-single-subscription patterns; Nextjs subscription starter architecture; shadcn/ui + Radix primitives for core screens. citeturn4search0turn4search6turn4search1turn6search2turn6search1  

#### V1: retention loop + support readiness (2 sprints / 4 weeks)

- Add: Subscriber Dashboard, skip/unskip calendar (multi-week), pause/cancel flows, Support & Issue Mgmt, Inventory & Capacity holds, Notifications (SMS + delivery callbacks), Referral & Credits, Analytics events.  
- OSS acceleration: Cal.com scheduling semantics; BullMQ for reminder scheduling; PostHog instrumentation. citeturn5search1turn10search6turn5search3  

#### V2: operational excellence + experiments (up to 3 sprints / 6 weeks)

- Add: Admin Ops Console full build (menus, production runs, manifests), robust substitution engine, advanced promos, A/B experiments, deeper analytics, and automation.  
- OSS acceleration: react-admin/refine admin patterns; PostHog experiments; extended Stripe portal configuration + cancellation reasons. citeturn5search5turn6search6turn7search7turn7search6turn5search3  

```mermaid
gantt
  title Real Empanada Subscription Roadmap (Feb–Apr 2026)
  dateFormat  YYYY-MM-DD
  axisFormat  %b %d

  section Sprint 1 (MVP core)
  Auth + RBAC + Catalog + Plan Builder     :a1, 2026-02-24, 14d
  Stripe Checkout + Webhook Sync (min)     :a2, 2026-02-24, 14d

  section Sprint 2 (MVP completion)
  Box Composer + Cart + Delivery Scheduler :b1, 2026-03-10, 14d
  Subscription Orchestrator (min) + Email  :b2, 2026-03-10, 14d

  section Sprint 3 (V1 retention)
  Dashboard + Skip/Pause/Cancel + Cutoffs  :c1, 2026-03-24, 14d
  Inventory holds + Support tickets         :c2, 2026-03-24, 14d

  section Sprint 4 (V1 scale)
  SMS + callbacks + Referral/Credits       :d1, 2026-04-07, 14d
  Analytics events + funnels                :d2, 2026-04-07, 14d

  section Sprint 5–6 (V2)
  Admin Ops Console + manifests             :e1, 2026-04-21, 21d
  Experiments + optimization pass           :e2, 2026-04-21, 21d
```

