-- ──────────────────────────────────────────────────────────────────────
-- Catering quote → payment loop.
--
-- Extends catering_leads with the columns needed for the full lifecycle:
--   submitted → contacted → quoted (admin pushes link) → paid (customer)
--
-- Two parallel concerns:
--   1. The funnel `status` (new/contacted/quoted/won/lost) — tracks
--      the sales process. Already exists.
--   2. `payment_status` — orthogonal. A "won" deal might still be
--      unpaid; a "quoted" deal becomes "paid" once Stripe confirms.
--
-- Original `items` / `total_quantity` / `estimate_cents` stay as the
-- customer's submitted request. `revised_*` columns hold the admin's
-- finalized version after the call. Both are kept so we never lose
-- the original ask.
--
-- `stripe_session_id` mirrors the pickup-payment idempotency pattern
-- from migration 00011: partial-unique so a Stripe retry of the same
-- checkout.session.completed event can't double-process the payment.
-- ──────────────────────────────────────────────────────────────────────

alter table public.catering_leads
  add column if not exists admin_notes            text,
  add column if not exists revised_items          jsonb,
  add column if not exists revised_total_quantity integer
    check (revised_total_quantity is null or revised_total_quantity > 0),
  add column if not exists revised_estimate_cents integer
    check (revised_estimate_cents is null or revised_estimate_cents >= 0),
  add column if not exists quote_sent_at          timestamptz,
  add column if not exists payment_status         text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'failed')),
  add column if not exists stripe_session_id      text,
  add column if not exists paid_at                timestamptz;

create unique index if not exists catering_leads_stripe_session_id_unique
  on public.catering_leads (stripe_session_id)
  where stripe_session_id is not null;

create index if not exists catering_leads_payment_status_idx
  on public.catering_leads (payment_status);
