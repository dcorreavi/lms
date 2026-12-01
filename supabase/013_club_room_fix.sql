-- Speaking club fix (2 Dec 2026): cancelling a date nobody had signed up for gave it an empty Jitsi link
-- ("https://meet.jit.si/"), and reopening kept it. Now cancelled dates get a real room, and reopening repairs an empty one.
-- Run once in Supabase (SQL Editor → New query → paste → Run). 012_speaking_club.sql already has these versions.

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

-- Repair the dates that already have the empty link. (A date that also has a Google Calendar event keeps that old
-- event: press "Cancel date" and then "Reopen" in the editor once, and the event is made again with the new link.)
update public.club_sessions set meet_url = public.club_room_url(starts_at)
 where meet_url ~ '^https://meet\.jit\.si/?$';
