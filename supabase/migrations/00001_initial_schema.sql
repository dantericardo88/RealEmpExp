-- ============================================================
-- Real Empanada — Complete Database Schema
-- All 17 tracks from the Interoperability PRD
-- ============================================================

-- ── Enums ────────────────────────────────────────────────────

create type user_role as enum ('customer', 'admin', 'ops', 'support');
create type subscription_status as enum ('pending', 'active', 'paused', 'cancelled', 'expired');
create type order_status as enum ('pending', 'prepared', 'out_for_delivery', 'delivered', 'failed', 'skipped');
create type delivery_day as enum ('monday', 'tuesday', 'wednesday', 'thursday', 'friday');
create type plan_cadence as enum ('weekly', 'biweekly', 'monthly');
create type payment_status as enum ('pending', 'succeeded', 'failed', 'refunded', 'requires_action');
create type credit_reason_code as enum ('referral', 'promo', 'goodwill', 'failed_delivery', 'proration', 'substitution_fallback', 'admin_override');
create type ticket_status as enum ('new', 'triaged', 'assigned', 'in_progress', 'resolved', 'closed');
create type notification_channel as enum ('email', 'sms', 'push');
create type notification_status as enum ('queued', 'sent', 'delivered', 'failed', 'suppressed');
create type substitution_decision as enum ('auto_applied', 'user_accepted', 'user_rejected', 'removal_fallback');
create type audit_severity as enum ('info', 'warning', 'critical');
create type menu_window_status as enum ('draft', 'published', 'locked', 'archived');
create type spice_level as enum ('mild', 'medium', 'hot', 'extra_hot');
create type protein_type as enum ('beef', 'chicken', 'pork', 'vegetarian', 'vegan', 'mixed');
create type discount_type as enum ('percentage', 'fixed_amount', 'free_delivery');
create type ticket_priority as enum ('low', 'medium', 'high', 'urgent');
create type reservation_status as enum ('held', 'confirmed', 'released');

-- ── Track 1: Profiles (extends Supabase auth.users) ─────────

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  avatar_url text,
  role user_role not null default 'customer',
  stripe_customer_id text unique,
  timezone text not null default 'America/Toronto',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- ── Track 2: Products / Catalog ──────────────────────────────

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  short_description text not null default '',
  protein_type protein_type not null,
  spice_level spice_level not null default 'mild',
  is_vegetarian boolean not null default false,
  is_vegan boolean not null default false,
  is_kid_friendly boolean not null default false,
  allergens text[] not null default '{}',
  tags text[] not null default '{}',
  calories_per_serving int not null default 0,
  protein_grams numeric(5,1) not null default 0,
  carbs_grams numeric(5,1) not null default 0,
  fat_grams numeric(5,1) not null default 0,
  image_url text,
  price_cents int not null default 0,
  is_active boolean not null default true,
  is_archived boolean not null default false,
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table products enable row level security;
create policy "Products are viewable by everyone" on products for select using (true);
create policy "Only admins can modify products" on products for all using (
  exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'ops'))
);

-- ── Track 3: Menu Windows & Items ────────────────────────────

create table menu_windows (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  start_date date not null,
  end_date date not null,
  cutoff_at timestamptz not null,
  status menu_window_status not null default 'draft',
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_window_id uuid not null references menu_windows(id) on delete cascade,
  product_id uuid not null references products(id),
  display_order int not null default 0,
  is_sold_out boolean not null default false,
  is_low_stock boolean not null default false,
  available_quantity int,
  substitution_eligible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(menu_window_id, product_id)
);

alter table menu_windows enable row level security;
alter table menu_items enable row level security;
create policy "Menu windows viewable by all" on menu_windows for select using (true);
create policy "Menu items viewable by all" on menu_items for select using (true);

-- ── Track 4: Plan Drafts ─────────────────────────────────────

create table plan_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  plan_size int not null check (plan_size in (12, 24, 36)),
  cadence plan_cadence not null,
  delivery_day delivery_day not null,
  price_per_delivery_cents int not null default 0,
  price_per_item_cents int not null default 0,
  is_validated boolean not null default false,
  is_frozen boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table plan_drafts enable row level security;
create policy "Users can view own drafts" on plan_drafts for select using (auth.uid() = user_id);
create policy "Users can manage own drafts" on plan_drafts for all using (auth.uid() = user_id);

-- ── Track 5: Box Selections ──────────────────────────────────

create table box_selections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  menu_window_id uuid not null references menu_windows(id),
  subscription_id uuid,
  plan_draft_id uuid references plan_drafts(id),
  is_complete boolean not null default false,
  is_committed boolean not null default false,
  auto_filled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table box_slots (
  id uuid primary key default gen_random_uuid(),
  box_selection_id uuid not null references box_selections(id) on delete cascade,
  slot_index int not null,
  product_id uuid not null references products(id),
  quantity int not null default 1,
  is_auto_filled boolean not null default false,
  added_at timestamptz not null default now(),
  unique(box_selection_id, slot_index)
);

alter table box_selections enable row level security;
alter table box_slots enable row level security;
create policy "Users can view own boxes" on box_selections for select using (auth.uid() = user_id);
create policy "Users can manage own boxes" on box_selections for all using (auth.uid() = user_id);
create policy "Users can view own slots" on box_slots for select using (
  exists (select 1 from box_selections where id = box_slots.box_selection_id and user_id = auth.uid())
);

-- ── Track 6: Delivery Slots & Zones ─────────────────────────

create table delivery_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  postal_code_prefixes text[] not null default '{}',
  is_active boolean not null default true,
  delivery_fee_cents int not null default 0,
  created_at timestamptz not null default now()
);

create table delivery_slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  day_of_week delivery_day not null,
  zone_id uuid not null references delivery_zones(id),
  capacity int not null default 50,
  reserved_count int not null default 0,
  is_published boolean not null default false,
  is_locked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(date, zone_id)
);

create table slot_reservations (
  id uuid primary key default gen_random_uuid(),
  delivery_slot_id uuid not null references delivery_slots(id),
  user_id uuid not null references profiles(id),
  subscription_id uuid,
  plan_draft_id uuid references plan_drafts(id),
  status reservation_status not null default 'held',
  held_at timestamptz not null default now(),
  expires_at timestamptz not null,
  confirmed_at timestamptz
);

alter table delivery_zones enable row level security;
alter table delivery_slots enable row level security;
alter table slot_reservations enable row level security;
create policy "Zones viewable" on delivery_zones for select using (true);
create policy "Slots viewable" on delivery_slots for select using (true);
create policy "Users can view own reservations" on slot_reservations for select using (auth.uid() = user_id);

-- ── Track 7: Subscriptions ───────────────────────────────────

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  plan_size int not null check (plan_size in (12, 24, 36)),
  cadence plan_cadence not null,
  delivery_day delivery_day not null,
  status subscription_status not null default 'pending',
  stripe_subscription_id text unique,
  stripe_price_id text,
  next_delivery_at timestamptz,
  cutoff_at timestamptz,
  paused_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add FK from box_selections now that subscriptions exists
alter table box_selections add constraint box_selections_subscription_fk
  foreign key (subscription_id) references subscriptions(id);
alter table slot_reservations add constraint slot_reservations_subscription_fk
  foreign key (subscription_id) references subscriptions(id);

alter table subscriptions enable row level security;
create policy "Users can view own subscriptions" on subscriptions for select using (auth.uid() = user_id);

-- ── Track 8: Orders / Deliveries ─────────────────────────────

create table orders (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references subscriptions(id),
  user_id uuid not null references profiles(id),
  delivery_slot_id uuid references delivery_slots(id),
  box_selection_id uuid references box_selections(id),
  status order_status not null default 'pending',
  delivery_date date not null,
  total_cents int not null default 0,
  is_locked boolean not null default false,
  locked_at timestamptz,
  skipped_at timestamptz,
  skip_reason text,
  delivered_at timestamptz,
  failed_at timestamptz,
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table orders enable row level security;
create policy "Users can view own orders" on orders for select using (auth.uid() = user_id);

-- ── Track 9: Payments ────────────────────────────────────────

create table payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  order_id uuid references orders(id),
  subscription_id uuid references subscriptions(id),
  stripe_invoice_id text,
  stripe_payment_intent_id text,
  amount_cents int not null,
  currency text not null default 'cad',
  status payment_status not null default 'pending',
  retry_count int not null default 0,
  next_retry_at timestamptz,
  paid_at timestamptz,
  failed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table payments enable row level security;
create policy "Users can view own payments" on payments for select using (auth.uid() = user_id);

-- ── Track 10: Credits Ledger ─────────────────────────────────

create table credits_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  amount_cents int not null,
  balance_after_cents int not null,
  reason_code credit_reason_code not null,
  description text not null,
  reference_type text,
  reference_id uuid,
  expires_at timestamptz,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table credits_ledger enable row level security;
create policy "Users can view own credits" on credits_ledger for select using (auth.uid() = user_id);

-- ── Track 11: Notification Jobs ──────────────────────────────

create table notification_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  channel notification_channel not null default 'email',
  template_key text not null,
  subject text,
  payload jsonb not null default '{}',
  status notification_status not null default 'queued',
  scheduled_at timestamptz not null default now(),
  sent_at timestamptz,
  retry_count int not null default 0,
  correlation_id uuid,
  created_at timestamptz not null default now()
);

-- ── Track 12: User Preferences ───────────────────────────────

create table user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references profiles(id) on delete cascade,
  spice_preference spice_level,
  protein_preferences protein_type[] not null default '{}',
  allergen_exclusions text[] not null default '{}',
  dietary_tags text[] not null default '{}',
  is_kid_friendly_mode boolean not null default false,
  auto_fill_enabled boolean not null default true,
  default_address_line1 text,
  default_address_line2 text,
  default_city text,
  default_province text,
  default_postal_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table user_preferences enable row level security;
create policy "Users can view own prefs" on user_preferences for select using (auth.uid() = user_id);
create policy "Users can manage own prefs" on user_preferences for all using (auth.uid() = user_id);

-- ── Track 13: Referrals & Promotions ─────────────────────────

create table referral_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  referrer_user_id uuid not null references profiles(id),
  credit_amount_cents int not null default 1000,
  referee_credit_amount_cents int not null default 1000,
  max_uses int,
  use_count int not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table promotions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  discount_type discount_type not null,
  discount_value numeric(10,2) not null,
  min_order_cents int,
  max_uses int,
  use_count int not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

alter table referral_codes enable row level security;
alter table promotions enable row level security;
create policy "Referral codes viewable" on referral_codes for select using (true);
create policy "Promotions viewable" on promotions for select using (is_active = true);

-- ── Track 14: Support Tickets ────────────────────────────────

create table support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  order_id uuid references orders(id),
  subject text not null,
  description text not null,
  category text not null default 'general',
  status ticket_status not null default 'new',
  priority ticket_priority not null default 'medium',
  assigned_to uuid references profiles(id),
  resolution_notes text,
  resolved_at timestamptz,
  media_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table support_tickets enable row level security;
create policy "Users can view own tickets" on support_tickets for select using (auth.uid() = user_id);
create policy "Users can create tickets" on support_tickets for insert with check (auth.uid() = user_id);

-- ── Track 15: Audit Events ───────────────────────────────────

create table audit_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  producer_track text not null,
  aggregate_type text not null,
  aggregate_id uuid not null,
  actor_id uuid,
  actor_role user_role,
  correlation_id uuid not null,
  causation_id uuid,
  occurred_at timestamptz not null default now(),
  schema_version int not null default 1,
  idempotency_key uuid not null,
  severity audit_severity not null default 'info',
  payload jsonb not null default '{}',
  payload_hash text,
  before_state jsonb,
  after_state jsonb
);

create index idx_audit_events_type on audit_events(event_type);
create index idx_audit_events_aggregate on audit_events(aggregate_type, aggregate_id);
create index idx_audit_events_actor on audit_events(actor_id);
create index idx_audit_events_correlation on audit_events(correlation_id);
create index idx_audit_events_occurred on audit_events(occurred_at desc);
create unique index idx_audit_events_idempotency on audit_events(idempotency_key);

-- ── Track 17: Substitution Records ──────────────────────────

create table substitution_records (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id),
  box_selection_id uuid references box_selections(id),
  original_product_id uuid not null references products(id),
  substitute_product_id uuid references products(id),
  decision substitution_decision not null,
  reason text not null,
  consent_basis text,
  credit_issued_cents int,
  user_id uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

alter table substitution_records enable row level security;
create policy "Users can view own subs" on substitution_records for select using (auth.uid() = user_id);

-- ── Functions ────────────────────────────────────────────────

-- Auto-create profile on auth signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');

  insert into user_preferences (user_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at before update on profiles for each row execute procedure update_updated_at();
create trigger products_updated_at before update on products for each row execute procedure update_updated_at();
create trigger menu_windows_updated_at before update on menu_windows for each row execute procedure update_updated_at();
create trigger menu_items_updated_at before update on menu_items for each row execute procedure update_updated_at();
create trigger plan_drafts_updated_at before update on plan_drafts for each row execute procedure update_updated_at();
create trigger box_selections_updated_at before update on box_selections for each row execute procedure update_updated_at();
create trigger delivery_slots_updated_at before update on delivery_slots for each row execute procedure update_updated_at();
create trigger subscriptions_updated_at before update on subscriptions for each row execute procedure update_updated_at();
create trigger orders_updated_at before update on orders for each row execute procedure update_updated_at();
create trigger payments_updated_at before update on payments for each row execute procedure update_updated_at();
create trigger user_preferences_updated_at before update on user_preferences for each row execute procedure update_updated_at();
create trigger support_tickets_updated_at before update on support_tickets for each row execute procedure update_updated_at();
