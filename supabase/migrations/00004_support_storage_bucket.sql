-- ── Support Attachments Storage Bucket ────────────────────────
-- Private bucket for support ticket photo attachments.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'support-attachments',
  'support-attachments',
  false,
  5242880,  -- 5MB
  array['image/png', 'image/jpeg', 'image/webp', 'image/heic']
)
on conflict (id) do nothing;

-- Authenticated users can upload to their own folder: {user_id}/...
create policy "Users can upload support attachments"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'support-attachments'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can view their own attachments
create policy "Users can view own support attachments"
on storage.objects for select
to authenticated
using (
  bucket_id = 'support-attachments'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Admins/support staff can view all attachments (service role bypasses RLS)
