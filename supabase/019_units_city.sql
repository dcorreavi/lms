-- The city split: each unit can belong to a city's course.
-- Run after 017_city_onboarding.sql. Safe to run again.
--
--   city empty (null) → the Madrid course, which is every unit made so far. Nothing changes for them.
--   city = 'Bilbao'   → the Bilbao course.
--
-- The student home shows a student the units of the city they picked, but only once that city has at least
-- one published lesson at their level. Until then they keep seeing the Madrid course, as before.
-- Daniel sets a unit's city in the editor (admin), on the unit's page.

alter table public.units add column if not exists city text;

alter table public.units drop constraint if exists units_city_check;
alter table public.units add constraint units_city_check
  check (city is null or city in ('Madrid', 'Bilbao', 'Medellín', 'Buenos Aires', 'Mexico DF'));

create index if not exists units_city_idx on public.units (level_id, city, position);
