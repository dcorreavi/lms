-- Courses: levels → units → lessons → activities, plus who studies what (enrolments) and their progress.
-- Run once in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
--
-- The PPP idea: every activity has a stage — present, practice or produce.
--   Teacher-led students do all three stages live with Daniel (50-minute lessons).
--   Self-study students do present + practice on their own, then book a 25-minute
--   speaking session that covers only the produce activities.
-- Level 1 (complete beginners) is teacher-led only.

-- ---------- Types ----------
do $$ begin create type public.ppp_stage as enum ('present', 'practice', 'produce');
exception when duplicate_object then null; end $$;
do $$ begin create type public.activity_type as enum ('explain', 'video', 'choice', 'gap', 'match', 'speak', 'roleplay');
exception when duplicate_object then null; end $$;
do $$ begin create type public.study_track as enum ('teacher_led', 'self_study');
exception when duplicate_object then null; end $$;

-- ---------- Who is the teacher ----------
alter table public.profiles add column if not exists is_admin boolean not null default false;
-- Students can't make themselves admin: setup.sql only lets them update full_name, lang and last_seen_at.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false)
$$;

drop policy if exists "Daniel reads all profiles" on public.profiles;
create policy "Daniel reads all profiles" on public.profiles
  for select to authenticated using (public.is_admin());

-- ---------- Course structure ----------
create table if not exists public.levels (
  id           smallint primary key,                 -- 1, 2, 3
  title_en     text not null,
  title_ru     text not null,
  teacher_led  boolean not null default true,        -- can be taken with live 50-min lessons
  self_study   boolean not null default true         -- can be taken as self-study + 25-min speaking sessions
);

create table if not exists public.units (
  id        uuid primary key default gen_random_uuid(),
  level_id  smallint not null references public.levels (id) on delete cascade,
  position  integer not null default 0,
  title_en  text not null default '',
  title_ru  text not null default ''
);

create table if not exists public.lessons (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references public.units (id) on delete cascade,
  position    integer not null default 0,
  title_en    text not null default '',
  title_ru    text not null default '',
  goal_en     text not null default '',             -- "By the end you can…"
  goal_ru     text not null default '',
  published   boolean not null default false,        -- students only see published lessons
  updated_at  timestamptz not null default now()
);

-- content holds the activity itself; its shape depends on type (see the editor, admin/index.html):
--   explain  {body:{en,ru}, examples:[{es,en,ru}]}
--   video    {url, instructions:{en,ru}}
--   choice   {instructions:{en,ru}, questions:[{q, options:[..], answer:<index>}]}
--   gap      {instructions:{en,ru}, items:[{text:"Ayer [fui] al cine", hint}]}   ← the answer goes in [brackets]
--   match    {instructions:{en,ru}, pairs:[{left, right}]}
--   speak    {prompt, tips:{en,ru}, useful:[..]}
--   roleplay {situation:{en,ru}, student_role:{en,ru}, teacher_role:{en,ru}, useful:[..]}
create table if not exists public.activities (
  id          uuid primary key default gen_random_uuid(),
  lesson_id   uuid not null references public.lessons (id) on delete cascade,
  position    integer not null default 0,
  stage       public.ppp_stage not null,
  type        public.activity_type not null,
  title       text not null default '',
  minutes     smallint,
  content     jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

create index if not exists units_level_idx on public.units (level_id, position);
create index if not exists lessons_unit_idx on public.lessons (unit_id, position);
create index if not exists activities_lesson_idx on public.activities (lesson_id, position);

-- ---------- Who studies what ----------
create table if not exists public.enrollments (
  user_id     uuid not null references auth.users (id) on delete cascade,
  level_id    smallint not null references public.levels (id) on delete cascade,
  track       public.study_track not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, level_id)
);

-- A level that is teacher-led only (Level 1) can't be given as self-study, and the other way round.
create or replace function public.check_enrollment_track() returns trigger
language plpgsql set search_path = '' as $$
declare l public.levels;
begin
  select * into l from public.levels where id = new.level_id;
  if new.track = 'self_study' and not l.self_study then
    raise exception 'Level % is teacher-led only', new.level_id;
  end if;
  if new.track = 'teacher_led' and not l.teacher_led then
    raise exception 'Level % is self-study only', new.level_id;
  end if;
  return new;
end;
$$;
drop trigger if exists enrollment_track_check on public.enrollments;
create trigger enrollment_track_check before insert or update on public.enrollments
  for each row execute function public.check_enrollment_track();

create table if not exists public.progress (
  user_id       uuid not null references auth.users (id) on delete cascade,
  activity_id   uuid not null references public.activities (id) on delete cascade,
  completed_at  timestamptz not null default now(),
  score         numeric,                              -- e.g. 0.8 = 80% correct
  answer        jsonb,
  primary key (user_id, activity_id)
);

-- ---------- Who can see what ----------
create or replace function public.can_see_level(l smallint) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin()
      or exists (select 1 from public.enrollments e where e.user_id = auth.uid() and e.level_id = l)
$$;

alter table public.levels      enable row level security;
alter table public.units       enable row level security;
alter table public.lessons     enable row level security;
alter table public.activities  enable row level security;
alter table public.enrollments enable row level security;
alter table public.progress    enable row level security;

-- Nothing here is for visitors who aren't signed in.
revoke all on public.levels, public.units, public.lessons, public.activities, public.enrollments, public.progress from anon;

-- Levels and unit titles: every signed-in student can see the map of the course.
drop policy if exists "Everyone signed in reads levels" on public.levels;
create policy "Everyone signed in reads levels" on public.levels for select to authenticated using (true);
drop policy if exists "Everyone signed in reads units" on public.units;
create policy "Everyone signed in reads units" on public.units for select to authenticated using (true);

-- Lessons and activities: only published ones, only in a level the student is enrolled in.
drop policy if exists "Students read lessons of their level" on public.lessons;
create policy "Students read lessons of their level" on public.lessons for select to authenticated
  using (public.is_admin() or (published and public.can_see_level((select u.level_id from public.units u where u.id = unit_id))));

drop policy if exists "Students read activities of their lessons" on public.activities;
create policy "Students read activities of their lessons" on public.activities for select to authenticated
  using (public.is_admin() or exists (
    select 1 from public.lessons l join public.units u on u.id = l.unit_id
    where l.id = lesson_id and l.published and public.can_see_level(u.level_id)));

-- Enrolments: students see their own; only Daniel gives access.
drop policy if exists "Students read their enrolments" on public.enrollments;
create policy "Students read their enrolments" on public.enrollments for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- Progress: students keep their own; Daniel can read everyone's.
drop policy if exists "Students read their progress" on public.progress;
create policy "Students read their progress" on public.progress for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());
drop policy if exists "Students save their progress" on public.progress;
create policy "Students save their progress" on public.progress for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "Students update their progress" on public.progress;
create policy "Students update their progress" on public.progress for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Daniel edits everything in the course.
do $$
declare t text;
begin
  foreach t in array array['levels', 'units', 'lessons', 'activities', 'enrollments'] loop
    execute format('drop policy if exists "Daniel edits %1$s" on public.%1$I', t);
    execute format('create policy "Daniel edits %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- ---------- The three levels (from the landing page) ----------
insert into public.levels (id, title_en, title_ru, teacher_led, self_study) values
  (1, 'From zero to conversation', 'С нуля до разговора', true, false),
  (2, 'Confident conversation',    'Уверенный разговор',  true, true),
  (3, 'Fluent Spanish',            'Свободный испанский', true, true)
on conflict (id) do nothing;
