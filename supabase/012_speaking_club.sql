-- Speaking club: a weekly group call (Thursdays at 19:00 Madrid time by default) on Jitsi Meet, with breakout rooms.
-- Run after 007_bookings.sql in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
--
-- How it works:
--   • Each Thursday is a "session". It's saved here the first time someone signs up for it
--     (or when Daniel cancels it in advance), with its own Jitsi room link.
--   • People sign up on the website's club page (name + email). Online sign-ups stop at online_limit (10);
--     Daniel can add people himself in the editor up to capacity (12).
--   • One sign-up per email per Thursday. Cancelling frees the place.
--   • Like bookings, everything goes through the "booking" Edge Function; browsers can only read
--     (Daniel: everything; nobody else: nothing).

-- ---------- Settings (one row, edited in the editor) ----------
create table if not exists public.club_settings (
  id                 boolean primary key default true check (id),
  active             boolean not null default true,                 -- false = the page shows no upcoming dates
  weekday            smallint not null default 4 check (weekday between 1 and 7),   -- ISO weekday: 4 = Thursday
  start_time         text not null default '19:00' check (start_time ~ '^\d{2}:\d{2}$'),
  time_zone          text not null default 'Europe/Madrid',         -- 19:00 on Daniel's clock all year (CET in winter, CEST in summer)
  duration_min       smallint not null default 60 check (duration_min between 15 and 240),
  capacity           smallint not null default 12 check (capacity between 1 and 100),       -- the most people in one session
  online_limit       smallint not null default 10 check (online_limit between 0 and 100),   -- sign-ups on the page stop here
  weeks_ahead        smallint not null default 4 check (weeks_ahead between 1 and 12),      -- how many Thursdays are open
  close_hours        smallint not null default 2 check (close_hours between 0 and 72),      -- sign-ups close … hours before
  fixed_meet_url     text,                                          -- one link for every week; empty = a new Jitsi room each week
  default_level      text,                                          -- level shown for dates without their own (e.g. 'A2–B1'); empty = no level shown
  updated_at         timestamptz not null default now(),
  check (online_limit <= capacity)
);
alter table public.club_settings add column if not exists default_level text;
insert into public.club_settings (id) values (true) on conflict (id) do nothing;

alter table public.club_settings enable row level security;
revoke all on public.club_settings from anon;
drop policy if exists "Daniel reads club settings" on public.club_settings;
create policy "Daniel reads club settings" on public.club_settings for select to authenticated using (public.is_admin());
drop policy if exists "Daniel edits club settings" on public.club_settings;
create policy "Daniel edits club settings" on public.club_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Sessions (one per Thursday that has sign-ups or was cancelled) ----------
create table if not exists public.club_sessions (
  id               uuid primary key default gen_random_uuid(),
  starts_at        timestamptz not null unique,
  ends_at          timestamptz not null,
  status           text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  meet_url         text not null,
  google_event_id  text,                                     -- the event in Daniel's Google Calendar ('pending' while it's being made)
  cancel_reason    text,
  title_en         text,                                     -- the topic, e.g. 'Work: talking about your job' (empty = "Speaking club")
  title_ru         text,
  about_en         text,                                     -- one line about what you'll do
  about_ru         text,
  level            text,                                     -- e.g. 'B1+' (empty = the default level from the settings)
  created_at       timestamptz not null default now(),
  check (ends_at > starts_at)
);
alter table public.club_sessions add column if not exists title_en text;
alter table public.club_sessions add column if not exists title_ru text;
alter table public.club_sessions add column if not exists about_en text;
alter table public.club_sessions add column if not exists about_ru text;
alter table public.club_sessions add column if not exists level text;
alter table public.club_sessions enable row level security;
revoke all on public.club_sessions from anon;
revoke insert, update, delete on public.club_sessions from authenticated;
drop policy if exists "Daniel reads club sessions" on public.club_sessions;
create policy "Daniel reads club sessions" on public.club_sessions for select to authenticated using (public.is_admin());

-- ---------- Sign-ups ----------
create table if not exists public.club_signups (
  id                uuid primary key default gen_random_uuid(),
  session_id        uuid not null references public.club_sessions (id) on delete cascade,
  status            text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  source            text not null default 'online' check (source in ('online', 'daniel')),
  user_id           uuid references auth.users (id) on delete set null,   -- if they were signed in to the student area
  name              text not null,
  email             text not null,
  level             text check (level in ('A1', 'A2', 'B1', 'B2', 'C1')),  -- helps Daniel plan the breakout rooms
  note              text,
  lang              text not null default 'en' check (lang in ('en', 'ru')),
  time_zone         text,
  cta               text,
  utm               jsonb,
  reminder_sent_at  timestamptz,
  cancelled_at      timestamptz,
  cancelled_by      text check (cancelled_by in ('student', 'daniel')),
  created_at        timestamptz not null default now()
);
create unique index if not exists club_signups_one_per_email on public.club_signups (session_id, lower(email)) where status = 'confirmed';
create index if not exists club_signups_session_idx on public.club_signups (session_id) where status = 'confirmed';

alter table public.club_signups enable row level security;
revoke all on public.club_signups from anon;
revoke insert, update, delete on public.club_signups from authenticated;
drop policy if exists "Daniel reads club sign-ups" on public.club_signups;
create policy "Daniel reads club sign-ups" on public.club_signups for select to authenticated using (public.is_admin());

-- ---------- What the booking function calls (server only) ----------

-- The video link for a new date: Daniel's fixed link, or a new private Jitsi room.
create or replace function public.club_room_url(p_start timestamptz)
returns text
language sql security definer set search_path = '' as $$
  select coalesce(nullif(s.fixed_meet_url, ''),
         'https://meet.jit.si/EspanolConDaniel-Club-' || to_char(p_start at time zone s.time_zone, 'YYYYMMDD') || '-' || substr(md5(gen_random_uuid()::text), 1, 8))
  from public.club_settings s where s.id
$$;

-- Sign someone up for the session starting at p_start. Creates the session the first time.
-- Online sign-ups stop at online_limit; Daniel ('daniel') can go up to capacity. All or nothing.
-- Returns the sign-up and whether the session row was just made (then the function adds it to Google Calendar).
create or replace function public.join_club(
  p_start timestamptz, p_end timestamptz, p_source text, p_user uuid,
  p_name text, p_email text, p_level text, p_note text, p_lang text, p_tz text, p_cta text, p_utm jsonb
) returns table (signup_id uuid, session_id uuid, taken int, new_session boolean)
language plpgsql security definer set search_path = '' as $$
declare
  s     public.club_settings;
  ses   public.club_sessions;
  n     int;
  made  boolean := false;
  sid   uuid;
begin
  select * into s from public.club_settings where id;
  insert into public.club_sessions (starts_at, ends_at, meet_url)
  values (p_start, p_end, public.club_room_url(p_start))
  on conflict (starts_at) do nothing
  returning true into made;
  -- Lock the session so two people can't take the last place at the same moment.
  select * into ses from public.club_sessions c where c.starts_at = p_start for update;
  if ses.status = 'cancelled' then raise exception 'session_cancelled'; end if;

  select count(*) into n from public.club_signups x where x.session_id = ses.id and x.status = 'confirmed';
  if n >= s.capacity or (p_source <> 'daniel' and n >= s.online_limit) then raise exception 'full'; end if;
  if exists (select 1 from public.club_signups x where x.session_id = ses.id and x.status = 'confirmed' and lower(x.email) = lower(p_email)) then
    raise exception 'already_joined';
  end if;

  insert into public.club_signups (session_id, source, user_id, name, email, level, note, lang, time_zone, cta, utm)
  values (ses.id, case when p_source = 'daniel' then 'daniel' else 'online' end, p_user, left(p_name, 100), lower(left(p_email, 200)),
          case when p_level in ('A1', 'A2', 'B1', 'B2', 'C1') then p_level end, nullif(left(coalesce(p_note, ''), 1000), ''),
          case when p_lang = 'ru' then 'ru' else 'en' end, left(p_tz, 64), left(p_cta, 40), p_utm)
  returning id into sid;
  return query select sid, ses.id, n + 1, coalesce(made, false);
end;
$$;

-- Cancel one sign-up (frees the place).
create or replace function public.leave_club(p_signup uuid, p_by text)
returns public.club_signups
language plpgsql security definer set search_path = '' as $$
declare x public.club_signups;
begin
  update public.club_signups set status = 'cancelled', cancelled_at = now(), cancelled_by = p_by
   where id = p_signup and status = 'confirmed'
  returning * into x;
  if x.id is null then raise exception 'not_found'; end if;
  return x;
end;
$$;

-- Daniel cancels a whole Thursday (even one nobody has signed up for yet). Returns the people to tell.
create or replace function public.cancel_club_session(p_start timestamptz, p_end timestamptz, p_reason text)
returns setof public.club_signups
language plpgsql security definer set search_path = '' as $$
declare sid uuid;
begin
  insert into public.club_sessions (starts_at, ends_at, meet_url, status, cancel_reason)
  values (p_start, p_end, public.club_room_url(p_start), 'cancelled', left(p_reason, 300))
  on conflict (starts_at) do update set status = 'cancelled', cancel_reason = left(p_reason, 300);
  select id into sid from public.club_sessions where starts_at = p_start;
  return query
    update public.club_signups set status = 'cancelled', cancelled_at = now(), cancelled_by = 'daniel'
     where session_id = sid and status = 'confirmed'
    returning *;
end;
$$;

-- Daniel sets the topic, description and level of a date (before or after people sign up).
create or replace function public.set_club_topic(
  p_start timestamptz, p_end timestamptz, p_title_en text, p_title_ru text, p_about_en text, p_about_ru text, p_level text
) returns void
language sql security definer set search_path = '' as $$
  insert into public.club_sessions (starts_at, ends_at, meet_url, title_en, title_ru, about_en, about_ru, level)
  values (p_start, p_end, public.club_room_url(p_start), nullif(left(p_title_en, 120), ''), nullif(left(p_title_ru, 120), ''),
          nullif(left(p_about_en, 300), ''), nullif(left(p_about_ru, 300), ''), nullif(left(p_level, 20), ''))
  on conflict (starts_at) do update set
    title_en = excluded.title_en, title_ru = excluded.title_ru, about_en = excluded.about_en, about_ru = excluded.about_ru, level = excluded.level;
$$;

-- Daniel changes his mind: the Thursday is on again (people who were told it's cancelled have to sign up again).
create or replace function public.reopen_club_session(p_start timestamptz)
returns void
language sql security definer set search_path = '' as $$
  -- A date cancelled before anyone signed up may still carry an empty room link (from before 2 Dec 2026): give it a real room.
  update public.club_sessions
     set status = 'scheduled', cancel_reason = null,
         meet_url = case when meet_url ~ '^https://meet\.jit\.si/?$' then public.club_room_url(starts_at) else meet_url end
   where starts_at = p_start;
$$;

revoke all on function public.join_club(timestamptz, timestamptz, text, uuid, text, text, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.leave_club(uuid, text) from public, anon, authenticated;
revoke all on function public.cancel_club_session(timestamptz, timestamptz, text) from public, anon, authenticated;
revoke all on function public.reopen_club_session(timestamptz) from public, anon, authenticated;
revoke all on function public.club_room_url(timestamptz) from public, anon, authenticated;
revoke all on function public.set_club_topic(timestamptz, timestamptz, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.club_room_url(timestamptz) to service_role;
grant execute on function public.set_club_topic(timestamptz, timestamptz, text, text, text, text, text) to service_role;
grant execute on function public.join_club(timestamptz, timestamptz, text, uuid, text, text, text, text, text, text, text, jsonb) to service_role;
grant execute on function public.leave_club(uuid, text) to service_role;
grant execute on function public.cancel_club_session(timestamptz, timestamptz, text) to service_role;
grant execute on function public.reopen_club_session(timestamptz) to service_role;
