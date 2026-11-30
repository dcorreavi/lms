-- Student list for the student area.
-- Run once in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
--
-- Every account (email or Google) gets one row in "profiles" automatically.
-- Daniel sees everyone in Table Editor → profiles. Each student can only see and edit their own row.

create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  full_name     text,
  lang          text,                                  -- 'en' or 'ru', the language they use the site in
  created_at    timestamptz not null default now(),    -- when they signed up
  last_seen_at  timestamptz                            -- last time they opened the student area
);

alter table public.profiles enable row level security;

drop policy if exists "Students read their own profile" on public.profiles;
create policy "Students read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "Students update their own profile" on public.profiles;
create policy "Students update their own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Students may only change these columns, never their email or sign-up date.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, lang, last_seen_at) on public.profiles to authenticated;

-- Create the profile row when someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, lang)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'lang'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
