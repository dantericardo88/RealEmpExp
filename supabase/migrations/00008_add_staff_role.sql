-- ──────────────────────────────────────────────────────────────────────
-- Add 'staff' to the user_role enum.
--
-- Existing roles:    customer, admin, ops, support
-- After this:        customer, admin, ops, support, staff
--
-- "staff" represents anyone working in the factory / kitchen who is
-- neither a customer nor a back-office admin. Future work-tracking
-- features (shift schedules, production logs, etc.) will gate on
-- role = 'staff'.
--
-- IF NOT EXISTS makes this safe to re-apply.
-- ──────────────────────────────────────────────────────────────────────

alter type user_role add value if not exists 'staff';
