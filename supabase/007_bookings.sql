-- Bookings: free consultations (public site) and paid sessions (student area), straight into Daniel's Google Calendar.
-- Run after 006 in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
--
-- How it works:
--   • The "booking" Edge Function does all the work: it reads Daniel's free/busy times from Google Calendar,
--     saves the booking here, creates the Google Calendar event with a Meet link and sends the emails (Brevo).
--   • Nobody can create or change a booking from the browser directly. Students and Daniel can READ bookings
--     (students only their own); every change goes through the function, so the calendar event,
--     the credit and the row always match.
--   • Paid sessions: booking takes one credit from the student's oldest pack that has some left
--     (purchases.sessions_used goes up by one). Cancelling in time gives it back.
--   • The database itself refuses two confirmed bookings at overlapping times.

do $$ begin create type public.booking_kind as enum ('consultation', 'speaking', 'one_to_one');
exception when duplicate_object then null; end $$;
do $$ begin create type public.booking_status as enum ('confirmed', 'cancelled');
exception when duplicate_object then null; end $$;

-- ---------- Settings (one row, edited in the editor) ----------
create table if not exists public.booking_settings (
  id                  boolean primary key default true check (id),
  time_zone           text not null default 'Europe/Madrid',            -- Daniel's time zone: working hours are in this zone
  -- Weekly working hours. Keys are ISO weekdays (1 = Monday … 7 = Sunday), values are lists of [from, to].
  hours               jsonb not null default '{"1":[["09:00","13:00"],["16:00","20:00"]],"2":[["09:00","13:00"],["16:00","20:00"]],"3":[["09:00","13:00"],["16:00","20:00"]],"4":[["09:00","13:00"],["16:00","20:00"]],"5":[["09:00","13:00"],["16:00","20:00"]]}',
  consult_hours       jsonb,                                            -- hours for free consultations; empty = same as "hours"
  step_min            smallint not null default 30 check (step_min in (15, 20, 30, 60)),   -- start times every … minutes
  buffer_min          smallint not null default 5 check (buffer_min between 0 and 60),     -- free minutes kept around every call
  notice_hours        smallint not null default 12 check (notice_hours between 0 and 168), -- minimum notice
  days_ahead_consult  smallint not null default 21 check (days_ahead_consult between 1 and 60),
  days_ahead_paid     smallint not null default 28 check (days_ahead_paid between 1 and 60),
  consults_per_day    smallint not null default 3 check (consults_per_day between 0 and 20),
  cancel_hours        smallint not null default 24 check (cancel_hours between 0 and 168), -- paid sessions: free cancel/move until … hours before
  busy_calendars      text[] not null default '{primary}',              -- Google calendars whose events count as busy
  event_calendar      text not null default 'primary',                  -- the calendar new bookings go into
  notify_email        text,                                             -- where "New booking" emails go; empty = the admin's sign-in email
  google_email        text,                                             -- filled in by "Connect Google Calendar"
  google_connected_at timestamptz,
  updated_at          timestamptz not null default now()
);
insert into public.booking_settings (id) values (true) on conflict (id) do nothing;

alter table public.booking_settings enable row level security;
revoke all on public.booking_settings from anon;
drop policy if exists "Daniel reads booking settings" on public.booking_settings;
create policy "Daniel reads booking settings" on public.booking_settings for select to authenticated using (public.is_admin());
drop policy if exists "Daniel edits booking settings" on public.booking_settings;
create policy "Daniel edits booking settings" on public.booking_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
-- The Google connection fields are only written by the google-connect function.
revoke update on public.booking_settings from authenticated;
grant update (time_zone, hours, consult_hours, step_min, buffer_min, notice_hours, days_ahead_consult, days_ahead_paid,
              consults_per_day, cancel_hours, busy_calendars, event_calendar, notify_email, updated_at)
  on public.booking_settings to authenticated;

-- ---------- The Google key (locked: only the Edge Functions can read it) ----------
create table if not exists public.google_connection (
  id             boolean primary key default true check (id),
  refresh_token  text not null,
  email          text,
  connected_at   timestamptz not null default now()
);
alter table public.google_connection enable row level security;   -- no rules at all = no browser access
revoke all on public.google_connection from anon, authenticated;

-- ---------- Bookings ----------
create table if not exists public.bookings (
  id                 uuid primary key default gen_random_uuid(),
  kind               public.booking_kind not null,
  status             public.booking_status not null default 'confirmed',
  starts_at          timestamptz not null,
  ends_at            timestamptz not null,
  user_id            uuid references auth.users (id) on delete set null,      -- empty for free consultations
  purchase_id        uuid references public.purchases (id) on delete set null, -- the pack the credit came from
  name               text not null,
  email              text not null,
  note               text,
  lang               text not null default 'en' check (lang in ('en', 'ru')),
  time_zone          text,                                    -- the student's, for the dates in emails
  google_event_id    text,
  meet_url           text,
  cta                text,                                    -- which button on the site (hero, footer…), for the ads
  utm                jsonb,
  sequence           smallint not null default 0,             -- goes up on each reschedule (for calendar files)
  reminder_sent_at   timestamptz,
  cancelled_at       timestamptz,
  cancelled_by       text check (cancelled_by in ('student', 'daniel', 'system')),
  late_cancel        boolean not null default false,          -- cancelled after the free-cancel time: the credit stays used
  created_at         timestamptz not null default now(),
  check (ends_at > starts_at),
  constraint bookings_no_overlap exclude using gist (tstzrange(starts_at, ends_at) with &&) where (status = 'confirmed')
);
create index if not exists bookings_user_idx  on public.bookings (user_id, starts_at desc);
create index if not exists bookings_start_idx on public.bookings (starts_at) where status = 'confirmed';

alter table public.bookings enable row level security;
revoke all on public.bookings from anon;
revoke insert, update, delete on public.bookings from authenticated;
drop policy if exists "Students read their bookings" on public.bookings;
create policy "Students read their bookings" on public.bookings for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- ---------- What the booking function calls (server only) ----------

-- Save a new booking, taking one credit for paid sessions. All or nothing.
create or replace function public.reserve_booking(
  p_kind public.booking_kind, p_start timestamptz, p_end timestamptz, p_user uuid,
  p_name text, p_email text, p_note text, p_lang text, p_tz text, p_cta text, p_utm jsonb
) returns public.bookings
language plpgsql security definer set search_path = '' as $$
declare
  s   public.booking_settings;
  pid uuid;
  b   public.bookings;
begin
  select * into s from public.booking_settings where id;
  if p_kind = 'consultation' then
    if exists (select 1 from public.bookings x where x.kind = 'consultation' and x.status = 'confirmed'
               and lower(x.email) = lower(p_email) and x.ends_at > now()) then
      raise exception 'already_booked';
    end if;
    if (select count(*) from public.bookings x where x.kind = 'consultation' and x.status = 'confirmed'
        and (x.starts_at at time zone s.time_zone)::date = (p_start at time zone s.time_zone)::date) >= s.consults_per_day then
      raise exception 'day_full';
    end if;
  else
    select p.id into pid from public.purchases p
      where p.user_id = p_user and p.kind::text = p_kind::text and p.sessions_used < p.quantity
      order by p.created_at limit 1 for update;
    if pid is null then raise exception 'no_credit'; end if;
    update public.purchases set sessions_used = sessions_used + 1 where id = pid;
  end if;

  begin
    insert into public.bookings (kind, starts_at, ends_at, user_id, purchase_id, name, email, note, lang, time_zone, cta, utm)
    values (p_kind, p_start, p_end, case when p_kind = 'consultation' then null else p_user end, pid,
            left(p_name, 100), lower(left(p_email, 200)), nullif(left(coalesce(p_note, ''), 1000), ''),
            case when p_lang = 'ru' then 'ru' else 'en' end, left(p_tz, 64), left(p_cta, 40), p_utm)
    returning * into b;
  exception when exclusion_violation then
    raise exception 'taken';
  end;
  return b;
end;
$$;

-- Cancel a booking. p_return_credit: give the pack credit back (on time, or Daniel cancelled).
create or replace function public.release_booking(p_id uuid, p_by text, p_return_credit boolean)
returns public.bookings
language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  update public.bookings
     set status = 'cancelled', cancelled_at = now(), cancelled_by = p_by,
         late_cancel = (purchase_id is not null and not p_return_credit)
   where id = p_id and status = 'confirmed'
  returning * into b;
  if b.id is null then raise exception 'not_found'; end if;
  if b.purchase_id is not null and p_return_credit then
    update public.purchases set sessions_used = greatest(sessions_used - 1, 0) where id = b.purchase_id;
  end if;
  return b;
end;
$$;

-- Move a booking to a new time.
create or replace function public.move_booking(p_id uuid, p_start timestamptz, p_end timestamptz)
returns public.bookings
language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  begin
    update public.bookings
       set starts_at = p_start, ends_at = p_end, sequence = sequence + 1, reminder_sent_at = null
     where id = p_id and status = 'confirmed'
    returning * into b;
  exception when exclusion_violation then
    raise exception 'taken';
  end;
  if b.id is null then raise exception 'not_found'; end if;
  return b;
end;
$$;

revoke all on function public.reserve_booking(public.booking_kind, timestamptz, timestamptz, uuid, text, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.release_booking(uuid, text, boolean) from public, anon, authenticated;
revoke all on function public.move_booking(uuid, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.reserve_booking(public.booking_kind, timestamptz, timestamptz, uuid, text, text, text, text, text, text, jsonb) to service_role;
grant execute on function public.release_booking(uuid, text, boolean) to service_role;
grant execute on function public.move_booking(uuid, timestamptz, timestamptz) to service_role;

-- ---------- Reminder emails ----------
-- Every 15 minutes, Supabase asks the booking function to send reminders for sessions starting in about 3 hours.
-- (Asking it more often does no harm: each reminder is sent once.)
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
select cron.unschedule('booking-reminders') where exists (select 1 from cron.job where jobname = 'booking-reminders');
select cron.schedule('booking-reminders', '*/15 * * * *', $cron$
  select net.http_post(
    url     := 'https://nsmbeynoqtmtbfwowzyp.supabase.co/functions/v1/booking',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body    := '{"action": "remind"}'::jsonb
  );
$cron$);
