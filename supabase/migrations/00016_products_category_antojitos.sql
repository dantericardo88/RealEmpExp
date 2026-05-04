-- ──────────────────────────────────────────────────────────────────────
-- Add 'antojitos' to the products.category check constraint.
--
-- "Antojitos" (Spanish: "small cravings") is the Latin-restaurant term
-- for cones, fritters, and small-plate items like chicharron-cone /
-- chorizo-cone / yuca-fries. Replaces the generic 'extras' label which
-- felt off-brand next to the Spanish-language 'salsa' and 'paleta'.
--
-- 'extras' stays in the allowed-values list as a safety net — any rows
-- still tagged 'extras' (legacy / rollback) won't fail the check.
-- The CSV loader and admins should migrate everything to 'antojitos'
-- on the next data refresh.
-- ──────────────────────────────────────────────────────────────────────

alter table public.products
  drop constraint if exists products_category_check;

alter table public.products
  add constraint products_category_check
  check (category in ('empanada', 'extras', 'salsa', 'paleta', 'antojitos'));
