-- ──────────────────────────────────────────────────────────────────────
-- Add missing INSERT/UPDATE RLS policies for user-driven writes.
--
-- The initial schema only created SELECT policies for several tables that
-- customers need to write to from server actions (which run under the
-- user's auth context, NOT the service role). Without these policies the
-- inserts fail with:
--   new row violates row-level security policy for table "<name>"
--
-- Tables that are written ONLY by the Stripe webhook / admin tasks
-- (e.g. payments, credits_ledger, audit_events) keep their read-only
-- customer policies — those writes go through the service-role client
-- which bypasses RLS.
-- ──────────────────────────────────────────────────────────────────────

-- subscriptions: customers create their own, and can update lifecycle fields
-- (pause/resume/cancel) via server actions.
create policy "Users can create own subscriptions"
  on subscriptions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own subscriptions"
  on subscriptions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- orders: customers can update their own orders (e.g. to skip a delivery).
-- Order rows are CREATED by the system / webhook, not by users directly.
create policy "Users can update own orders"
  on orders for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- slot_reservations: customers reserve delivery slots when building a box.
create policy "Users can create own reservations"
  on slot_reservations for insert
  with check (auth.uid() = user_id);

create policy "Users can update own reservations"
  on slot_reservations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
