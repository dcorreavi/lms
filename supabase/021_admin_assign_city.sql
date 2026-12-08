-- Daniel can set a student's city in the editor (Students tab), which decides which city's
-- curriculum that student sees (see 019_units_city.sql).
-- Run after 017_city_onboarding.sql. Safe to run again.
--
-- Until now the database only let a student write their own profiles row, so a city changed
-- in the editor would have been refused. This adds the teacher's side.
-- It does not let anyone make themselves admin: is_admin is not one of the columns the
-- teacher is allowed to write (only full_name, lang, last_seen_at, self_level, chosen_track,
-- onboarded_at, city and l1 are granted to signed-in users).

drop policy if exists "Daniel updates profiles" on public.profiles;
create policy "Daniel updates profiles" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
