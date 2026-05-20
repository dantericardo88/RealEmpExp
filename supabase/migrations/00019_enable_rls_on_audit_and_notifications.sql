-- Migration 00019: Enable RLS on audit_events and notification_jobs
--
-- Context: The Supabase Security Advisor flagged these two tables as having
-- Row-Level Security disabled. Both are backend-only tables (audit log and
-- SMS/notification job queue), so locking them down to service_role + admins
-- has no impact on customer-facing functionality.
--
-- audit_events: An "Admins can view all audit events" SELECT policy already
-- exists but was not being enforced because RLS was off. Enabling RLS
-- activates it.
--
-- notification_jobs: No prior policies. We add an admin-only SELECT policy
-- for visibility from the admin dashboard. service_role (Twilio worker)
-- bypasses RLS so the outbound notification pipeline is unaffected.

-- 1. Enable RLS on audit_events
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

-- 2. Enable RLS on notification_jobs
ALTER TABLE public.notification_jobs ENABLE ROW LEVEL SECURITY;

-- 3. Add admin SELECT policy on notification_jobs
-- Wrapped in a DO block to make the migration idempotent (safe to re-run
-- and safe to apply against the old rollback project where state may differ).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'notification_jobs'
      AND policyname = 'Admins can view all notification jobs'
  ) THEN
    CREATE POLICY "Admins can view all notification jobs"
      ON public.notification_jobs
      FOR SELECT
      TO public
      USING (is_admin());
  END IF;
END $$;
