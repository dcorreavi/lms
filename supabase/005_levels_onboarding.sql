-- Four CEFR levels, onboarding choices, free trial lessons and trial access.
-- Run after 002–004 in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
--
-- What changes:
--   • Levels become A1, A2, B1, B2 (60 lessons each). Every level can be taken teacher-led or self-study.
--   • A lesson can be marked "free": anyone who chose self-study at that level can open it (the trial).
--   • A student's access is either a "trial" (they chose a level and track themselves)
--     or "active" (Daniel gave it, after payment). Students can only ever create a trial.
--   • The profile remembers the level and track the student picked during onboarding.

-- ---------- Levels: A1, A2, B1, B2 ----------
alter table public.levels add column if not exists code text;

insert into public.levels (id, code, title_en, title_ru, teacher_led, self_study) values
  (1, 'A1', 'First steps',            'Первые шаги',              true, true),
  (2, 'A2', 'Everyday conversations', 'Разговор на каждый день',  true, true),
  (3, 'B1', 'Confident conversation', 'Уверенный разговор',       true, true),
  (4, 'B2', 'Fluent Spanish',         'Свободный испанский',      true, true)
on conflict (id) do update set code = excluded.code, title_en = excluded.title_en, title_ru = excluded.title_ru,
  teacher_led = excluded.teacher_led, self_study = excluded.self_study;

-- ---------- Free trial lessons ----------
alter table public.lessons add column if not exists is_free boolean not null default false;
-- The sample lesson (A2, unit 1, lesson 1) is the free first lesson of A2.
update public.lessons set is_free = true where id = '00000000-0000-4000-8000-000000002011';

-- ---------- Trial vs active access ----------
do $$ begin create type public.access_status as enum ('trial', 'active');
exception when duplicate_object then null; end $$;
alter table public.enrollments add column if not exists status public.access_status not null default 'active';

-- Students may give themselves a trial (and change its level or track); only Daniel makes it active.
drop policy if exists "Students start a trial" on public.enrollments;
create policy "Students start a trial" on public.enrollments for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'trial');
drop policy if exists "Students change their trial" on public.enrollments;
create policy "Students change their trial" on public.enrollments for update to authenticated
  using (user_id = (select auth.uid()) and status = 'trial')
  with check (user_id = (select auth.uid()) and status = 'trial');
drop policy if exists "Students remove their trial" on public.enrollments;
create policy "Students remove their trial" on public.enrollments for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'trial');

-- ---------- What a student can open ----------
-- Daniel: everything. Active students: every published lesson of their level.
-- Trial students on the self-study track: only the published free lesson(s) of their level.
-- (Teacher-led trials see no lessons: they book the consultation first.)
create or replace function public.can_open_lesson(p_lesson uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (
    select 1
    from public.lessons l
    join public.units u on u.id = l.unit_id
    join public.enrollments e on e.level_id = u.level_id and e.user_id = auth.uid()
    where l.id = p_lesson and l.published
      and (e.status = 'active' or (e.track = 'self_study' and l.is_free))
  )
$$;

-- Lesson titles of the student's level stay visible (so a trial student sees what they'd unlock),
-- but activities only open for lessons they can actually take.
drop policy if exists "Students read lessons of their level" on public.lessons;
create policy "Students read lessons of their level" on public.lessons for select to authenticated
  using (public.is_admin() or (published and public.can_see_level((select u.level_id from public.units u where u.id = unit_id))));

drop policy if exists "Students read activities of their lessons" on public.activities;
create policy "Students read activities of their lessons" on public.activities for select to authenticated
  using (public.can_open_lesson(lesson_id));

-- Progress can only be saved for activities the student can open.
drop policy if exists "Students save their progress" on public.progress;
create policy "Students save their progress" on public.progress for insert to authenticated
  with check (user_id = (select auth.uid())
    and public.can_open_lesson((select a.lesson_id from public.activities a where a.id = activity_id)));

-- ---------- Onboarding answers on the profile ----------
alter table public.profiles add column if not exists self_level text
  check (self_level is null or self_level in ('A1', 'A2', 'B1', 'B2'));
alter table public.profiles add column if not exists chosen_track public.study_track;
alter table public.profiles add column if not exists onboarded_at timestamptz;
alter table public.profiles add column if not exists city text
  check (city is null or city in ('Madrid', 'Bilbao', 'Medellín', 'Buenos Aires', 'Mexico DF'));
alter table public.profiles add column if not exists l1 text
  check (l1 is null or l1 in ('en', 'ru'));
grant update (self_level, chosen_track, onboarded_at, city, l1) on public.profiles to authenticated;
