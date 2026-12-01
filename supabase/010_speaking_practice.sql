-- "Say it": a speaking-practice stage between Practice and Produce.
-- Run in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
-- Run it on its own, before any file that adds "Say it" activities (Postgres needs the new names saved first).
--
-- How it works:
--   • Self-study: the student plays one person in a short dialogue. The other person's lines play, and the student
--     says theirs out loud. The recording goes to the Supabase function "transcribe" (OpenAI speech-to-text),
--     and the page shows which words came through.
--   • Each sentence can be recorded 3 times per student, ever (the function counts them here), plus at most
--     150 recordings per student per day. Daniel has no limit.
--   • Teacher-led: the same activity shows just the student's phrases, to practise together in the live lesson.

alter type public.ppp_stage add value if not exists 'rehearse' before 'produce';
alter type public.activity_type add value if not exists 'say';

-- Content of a "say" activity (activities.content):
--   {instructions:{en,ru}, student:"Lucía", lines:[{who, es, en, ru, audio}], notes}
--   The lines whose `who` is `student` are the ones the student says; the others play as audio.

create table if not exists public.speech_attempts (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users (id) on delete cascade,
  activity_id  uuid not null references public.activities (id) on delete cascade,
  line         smallint not null,                  -- index of the line in content.lines
  heard        text,                               -- what speech-to-text heard
  created_at   timestamptz not null default now()
);
create index if not exists speech_attempts_user_idx on public.speech_attempts (user_id, activity_id, line);

-- Students can see their own attempts (to know how many tries are left). Only the function records them.
alter table public.speech_attempts enable row level security;
revoke all on public.speech_attempts from anon;
drop policy if exists "Students read their speech attempts" on public.speech_attempts;
create policy "Students read their speech attempts" on public.speech_attempts for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
