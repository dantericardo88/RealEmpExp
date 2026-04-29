-- ============================================================
-- Real Empanada — Seed Data
--
-- Populates the database with operational data that does NOT
-- live in scripts/products.csv:
--   • Delivery zones
--   • A published menu window
--   • Promo codes
--
-- Products and menu_items are loaded from scripts/products.csv
-- via `npm run load-products:clear` AFTER `supabase db reset`.
-- ============================================================

-- ── Delivery Zones ───────────────────────────────────────────

insert into delivery_zones (id, name, postal_code_prefixes, delivery_fee_cents) values
  ('00000000-0000-0000-0000-000000000001', 'Toronto Core', array['M5', 'M4', 'M6'], 0),
  ('00000000-0000-0000-0000-000000000002', 'GTA East', array['M1', 'M2', 'M3'], 500),
  ('00000000-0000-0000-0000-000000000003', 'GTA West', array['M8', 'M9', 'L4', 'L5'], 500),
  ('00000000-0000-0000-0000-000000000004', 'Hamilton/Burlington', array['L7', 'L8', 'L9'], 799);

-- ── Menu Window (this week) ──────────────────────────────────

insert into menu_windows (id, name, description, start_date, end_date, cutoff_at, status) values
  ('00000000-0000-0000-0000-100000000001', 'Week of March 17, 2026', 'Spring menu featuring new seasonal flavors', '2026-03-16', '2026-03-22', '2026-03-18 23:59:00-05', 'published');

-- ── Promotions ───────────────────────────────────────────────

insert into promotions (code, name, description, discount_type, discount_value, starts_at) values
  ('WELCOME20', 'Welcome 20% Off', '20% off your first delivery', 'percentage', 20, now()),
  ('FREEDELIVERY', 'Free Delivery', 'Free delivery on your next order', 'free_delivery', 0, now());
