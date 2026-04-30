-- ──────────────────────────────────────────────────────────────────────
-- Catering fulfillment stages — once paid, the lead becomes a real order
-- that moves through pending → prepared → delivered.
--
-- Three orthogonal axes on a catering lead:
--   * status          — sales funnel (new/contacted/quoted/won/lost)
--   * payment_status  — money state (unpaid/pending/paid/failed)
--   * fulfillment_status — kitchen + delivery (this migration)
--
-- The fulfillment column has a sane default of 'pending' so existing
-- leads (paid or not) get a valid value without backfill. Timestamps
-- track when each stage was reached, set by the server action when
-- the admin advances the stage.
-- ──────────────────────────────────────────────────────────────────────

alter table public.catering_leads
  add column if not exists fulfillment_status text not null default 'pending'
    check (fulfillment_status in ('pending', 'prepared', 'delivered')),
  add column if not exists prepared_at  timestamptz,
  add column if not exists delivered_at timestamptz;

create index if not exists catering_leads_fulfillment_status_idx
  on public.catering_leads (fulfillment_status);
