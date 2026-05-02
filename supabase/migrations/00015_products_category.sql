-- ──────────────────────────────────────────────────────────────────────
-- Add a category column to products.
--
-- Until now the category lived only in products.csv and the static
-- catalog fallback in src/app/(marketing)/menu/page.tsx — the DB row
-- had no idea whether a product was an empanada, salsa, paleta, or
-- extra. The /menu page papered over this by hardcoding
-- `category: "empanada"` on every DB row, which silently dropped
-- everything that wasn't empanada from the live menu.
--
-- Categories live as a constrained text column (not a true enum) so
-- adding a new one later doesn't require a migration — just an update
-- to the check constraint.
--
-- Default 'empanada' is safe: every existing row is currently an
-- empanada implicitly (because that's all menu_items contains).
-- The CSV loader will overwrite category for non-empanada slugs on
-- the next run.
-- ──────────────────────────────────────────────────────────────────────

alter table public.products
  add column if not exists category text not null default 'empanada'
    check (category in ('empanada', 'extras', 'salsa', 'paleta'));

create index if not exists products_category_idx on public.products (category);
