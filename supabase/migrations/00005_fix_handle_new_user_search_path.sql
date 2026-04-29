-- ──────────────────────────────────────────────────────────────────────
-- Fix: handle_new_user() trigger fires from auth schema with no
-- search_path, so unqualified `profiles` and `user_preferences` lookups
-- fail with "relation does not exist", surfacing as
-- "Database error saving new user" on /signup.
--
-- Pin the search_path and schema-qualify the table names.
-- ──────────────────────────────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');

  insert into public.user_preferences (user_id)
  values (new.id);

  return new;
end;
$$;
