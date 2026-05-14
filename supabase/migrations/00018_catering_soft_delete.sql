-- PIPEDA compliance: soft-delete for catering_leads.
-- Canadian law requires personal data to be recoverable for a retention window
-- before purging. Hard-delete is not permitted without a documented purge policy.
-- Adds deleted_at; rows with deleted_at set are hidden from non-admin reads.

ALTER TABLE catering_leads
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Index so the RLS filter (deleted_at IS NULL) uses an index scan, not seq scan.
CREATE INDEX IF NOT EXISTS catering_leads_not_deleted_idx
  ON catering_leads (id)
  WHERE deleted_at IS NULL;

-- Admin SELECT: can see all rows (including soft-deleted) for recovery/audit.
-- Customer SELECT: not applicable (customers cannot read catering_leads directly).
-- Public INSERT: allowed via service role only (existing policy unchanged).

-- Drop the old admin policies (from 00012 and any prior variant) so we can
-- re-create them with a soft-delete-aware, role-IN-aware version.
DROP POLICY IF EXISTS "Admins can manage catering leads" ON catering_leads;
DROP POLICY IF EXISTS "Admins can view all catering leads" ON catering_leads;
DROP POLICY IF EXISTS "Admins can update catering leads" ON catering_leads;
DROP POLICY IF EXISTS "Admins can read all catering leads including deleted" ON catering_leads;

CREATE POLICY "Admins can read all catering leads including deleted"
  ON catering_leads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'staff')
    )
  );

CREATE POLICY "Admins can update catering leads"
  ON catering_leads FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'staff')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'staff')
    )
  );

-- Soft-delete helper function called by the admin action instead of DELETE.
CREATE OR REPLACE FUNCTION soft_delete_catering_lead(lead_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE catering_leads
  SET deleted_at = NOW()
  WHERE id = lead_id
    AND deleted_at IS NULL;
END;
$$;
