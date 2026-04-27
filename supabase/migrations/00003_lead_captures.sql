-- ── Lead Captures ────────────────────────────────────────────
-- Stores email addresses from lead magnet forms (flavor guide, etc.)
-- Accessed only via service role from server actions.

create table lead_captures (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'flavor_guide',
  captured_at timestamptz not null default now(),
  synced_at timestamptz  -- null until exported to email service
);

-- Prevent duplicate captures for same email+source
create unique index lead_captures_email_source_idx on lead_captures (email, source);

-- RLS enabled but no public policies — service role only
alter table lead_captures enable row level security;
