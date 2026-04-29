-- ──────────────────────────────────────────────────────────────────────
-- Admin RLS policies.
--
-- The original schema only created customer-scoped SELECT policies
-- (auth.uid() = user_id). When an admin opens /admin/orders or any
-- other admin console page, the page calls Supabase via the user's
-- auth context — so RLS filters out every row that doesn't belong to
-- THEM. Admins end up seeing only their own data.
--
-- Fix: add admin-aware policies that grant full SELECT/UPDATE on the
-- tables the admin console reads from, gated by a role check.
--
-- A small SECURITY DEFINER helper avoids re-checking the role table
-- via a subquery in every policy. It's stable + cheap.
-- ──────────────────────────────────────────────────────────────────────

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select coalesce(
    (select role = 'admin' from public.profiles where id = auth.uid()),
    false
  );
$$;

-- ── orders ─────────────────────────────────────────────────
create policy "Admins can view all orders"
  on orders for select
  using (public.is_admin());

create policy "Admins can update all orders"
  on orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- ── subscriptions ──────────────────────────────────────────
create policy "Admins can view all subscriptions"
  on subscriptions for select
  using (public.is_admin());

create policy "Admins can update all subscriptions"
  on subscriptions for update
  using (public.is_admin())
  with check (public.is_admin());

-- ── profiles ───────────────────────────────────────────────
-- Admin pages join orders → profiles to display customer name/email.
create policy "Admins can view all profiles"
  on profiles for select
  using (public.is_admin());

-- ── payments ───────────────────────────────────────────────
create policy "Admins can view all payments"
  on payments for select
  using (public.is_admin());

-- ── support_tickets ────────────────────────────────────────
create policy "Admins can view all tickets"
  on support_tickets for select
  using (public.is_admin());

create policy "Admins can update all tickets"
  on support_tickets for update
  using (public.is_admin())
  with check (public.is_admin());

-- ── plan_drafts (occasionally needed for support / debug) ──
create policy "Admins can view all plan drafts"
  on plan_drafts for select
  using (public.is_admin());

-- ── box_selections (admin needs to view what customer chose) ──
create policy "Admins can view all box selections"
  on box_selections for select
  using (public.is_admin());

-- ── audit_events (admin needs the event log) ───────────────
create policy "Admins can view all audit events"
  on audit_events for select
  using (public.is_admin());
