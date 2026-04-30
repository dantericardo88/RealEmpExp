-- ──────────────────────────────────────────────────────────────────────
-- Make Stripe webhook side-effects idempotent.
--
-- Stripe delivers webhooks at-least-once; if our handler 5xx's or times
-- out, Stripe retries. Without uniqueness on Stripe's own IDs, a retry
-- produces duplicate orders and duplicate payment rows — the customer
-- isn't double-charged (Stripe wouldn't re-charge) but our books are.
--
-- We key on:
--   * payments.stripe_session_id — pickup orders (mode=payment)
--   * payments.stripe_invoice_id — subscription cycle (invoice.paid)
--
-- Both are partial-unique (NULL allowed for legacy rows and for the
-- first-invoice path which UPDATEs an existing pending payment rather
-- than INSERTing a new one).
--
-- The webhook handler also does a pre-check SELECT before INSERTing,
-- so the unique index is defense-in-depth, not the primary guard.
-- ──────────────────────────────────────────────────────────────────────

alter table public.payments
  add column if not exists stripe_session_id text;

create unique index if not exists payments_stripe_session_id_unique
  on public.payments (stripe_session_id)
  where stripe_session_id is not null;

create unique index if not exists payments_stripe_invoice_id_unique
  on public.payments (stripe_invoice_id)
  where stripe_invoice_id is not null;
