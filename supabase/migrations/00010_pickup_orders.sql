-- ──────────────────────────────────────────────────────────────────────
-- Pickup orders.
--
-- A pickup order is a one-shot purchase from /menu — the customer picks
-- empanadas + a pickup date/time, pays via Stripe Checkout (mode=payment,
-- not subscription), and walks in to collect the box on the chosen date.
--
-- Reuses the existing `orders` table by:
--   1. Relaxing `orders.subscription_id` to be nullable
--   2. Adding `order_type` so the app can distinguish pickup vs subscription
--   3. Adding `pickup_at` for the pickup slot
--   4. Adding `line_items` (jsonb) to snapshot the cart at order time
--      — pickup orders don't use box_slots; this captures what was bought
--
-- Existing subscription orders are unaffected: order_type defaults to
-- 'subscription' and they continue to use box_slots + delivery_date.
-- ──────────────────────────────────────────────────────────────────────

create type order_type as enum ('subscription', 'pickup');

alter table public.orders
  alter column subscription_id drop not null,
  add column order_type order_type not null default 'subscription',
  add column pickup_at  timestamptz,
  add column line_items jsonb not null default '[]'::jsonb;

-- An order is either a subscription or a pickup, not both. Subscription
-- orders need subscription_id; pickup orders need pickup_at.
alter table public.orders
  add constraint orders_type_invariants
  check (
    (order_type = 'subscription' and subscription_id is not null and pickup_at is null)
    or
    (order_type = 'pickup' and subscription_id is null and pickup_at is not null)
  );
