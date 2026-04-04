-- Add missing INSERT, UPDATE, DELETE RLS policies for box_slots
-- The initial schema only had a SELECT policy, causing write operations to fail

create policy "Users can insert own slots" on box_slots for insert with check (
  exists (select 1 from box_selections where id = box_slots.box_selection_id and user_id = auth.uid())
);

create policy "Users can update own slots" on box_slots for update using (
  exists (select 1 from box_selections where id = box_slots.box_selection_id and user_id = auth.uid())
);

create policy "Users can delete own slots" on box_slots for delete using (
  exists (select 1 from box_selections where id = box_slots.box_selection_id and user_id = auth.uid())
);
