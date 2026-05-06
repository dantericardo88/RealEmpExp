-- ──────────────────────────────────────────────────────────────────────
-- Add 'mains' to products.category. Real Empanada's lunch menu items
-- (chicharron cones, chorizo cones, the chicharron+empanada combo,
-- yuca fries, future breakfast sandwiches) all live under this single
-- catch-all so the category list stays short. The other categories
-- (empanada, salsa, paleta) remain product-type-specific.
--
-- Older values ('extras', 'antojitos') stay allowed for backward
-- compat / rollback safety; the loader rewrites the four current
-- rows from 'extras' → 'mains' on the next run.
-- ──────────────────────────────────────────────────────────────────────

alter table public.products drop constraint if exists products_category_check;

alter table public.products
  add constraint products_category_check
  check (category in ('empanada', 'extras', 'salsa', 'paleta', 'antojitos', 'mains'));
