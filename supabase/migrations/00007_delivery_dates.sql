-- ──────────────────────────────────────────────────────────────────────
-- Add per-subscription delivery date tracking.
--
-- Today only Wednesday is a valid delivery day. The user picks WHICH
-- Wednesday they want for their first delivery; subsequent orders are
-- scheduled by advancing next_delivery_date by the cadence (7/14/28
-- days) every time an order is committed or a recurring invoice is paid.
-- ──────────────────────────────────────────────────────────────────────

alter table plan_drafts
  add column first_delivery_date date;

alter table subscriptions
  add column next_delivery_date date;
