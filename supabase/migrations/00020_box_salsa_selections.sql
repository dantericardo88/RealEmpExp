-- ──────────────────────────────────────────────────────────────────────
-- Complimentary salsas for subscription boxes.
--
-- Customers building their subscription box at /box can now pick free
-- 1oz salsas at the same ratio as pickup orders: 1 free per 3 empanadas.
-- Selections live in a new jsonb column on box_selections so they ride
-- through the existing webhook copy-previous-box logic that already
-- carries empanada slots forward each cycle.
--
-- Shape of salsa_selections:
--   [
--     {"productId": "<uuid>", "quantity": <int>},
--     ...
--   ]
--
-- Empty array (default) means "no salsa preference" — matches the
-- pre-existing behavior where subscription boxes had no salsas at all.
-- Validation that the picked count <= floor(empanada_count / 3) lives
-- in the server action (commitBox), not as a check constraint, because
-- the empanada count is derived from box_slots and can't be referenced
-- in a CHECK on box_selections.
-- ──────────────────────────────────────────────────────────────────────

ALTER TABLE public.box_selections
  ADD COLUMN IF NOT EXISTS salsa_selections jsonb NOT NULL DEFAULT '[]'::jsonb;
