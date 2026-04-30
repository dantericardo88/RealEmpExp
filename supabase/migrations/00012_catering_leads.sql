-- ──────────────────────────────────────────────────────────────────────
-- Catering leads — quote requests from /catering.
--
-- Anonymous prospects can submit a quote request without signing up: they
-- pick empanadas, fill in contact info, and submit. Richard follows up
-- offline (phone/email) to confirm pricing and event details.
--
-- This is a sales lead, not an order. No payment, no fulfillment yet.
-- The status field tracks the funnel:
--   new       — just submitted, no follow-up yet
--   contacted — Richard reached out
--   quoted    — formal quote sent
--   won       — booked
--   lost      — declined / went cold
--
-- INSERT is performed by the createCateringLead server action via the
-- Supabase service-role client, which bypasses RLS — so we don't need
-- a public INSERT policy. Public anon access to this table is blocked
-- by RLS; only admins can read or update.
-- ──────────────────────────────────────────────────────────────────────

create table public.catering_leads (
  id              uuid primary key default gen_random_uuid(),
  customer_name   text not null,
  email           text not null,
  phone           text not null,

  -- Snapshot of what the customer requested. Shape:
  --   [{ product_id: uuid, name: text, quantity: int, unit_price_cents: int }, ...]
  -- Stored as JSON so we have a record even if the products table changes.
  items           jsonb not null,

  total_quantity  integer not null check (total_quantity > 0),
  estimate_cents  integer not null check (estimate_cents >= 0),

  -- All optional. Customer may not have firm details when they request
  -- a quote, so don't force them to lie.
  event_date      date,
  location        text,
  occasion        text,
  dietary_notes   text,
  message         text,

  status          text not null default 'new'
                  check (status in ('new', 'contacted', 'quoted', 'won', 'lost')),

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Most common admin queries: "show me new leads" and "find by email"
create index catering_leads_status_created_at_idx
  on public.catering_leads (status, created_at desc);
create index catering_leads_email_idx
  on public.catering_leads (email);

alter table public.catering_leads enable row level security;

create policy "Admins can view all catering leads"
  on public.catering_leads for select
  using (public.is_admin());

create policy "Admins can update catering leads"
  on public.catering_leads for update
  using (public.is_admin())
  with check (public.is_admin());

-- Auto-bump updated_at on every UPDATE so admins can sort by recency.
create or replace function public.touch_catering_leads_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger catering_leads_touch_updated_at
  before update on public.catering_leads
  for each row execute function public.touch_catering_leads_updated_at();
