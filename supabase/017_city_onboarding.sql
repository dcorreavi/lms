-- Students can pick their city during onboarding.
-- Run after 005_levels_onboarding.sql. Safe to run again.
--
-- Madrid and Bilbao are open; Medellín, Buenos Aires and Mexico DF are "coming soon"
-- but students there can still pick their city and start online.

alter table public.profiles add column if not exists city text
  check (city is null or city in ('Madrid', 'Bilbao', 'Medellín', 'Buenos Aires', 'Mexico DF'));

grant update (city) on public.profiles to authenticated;
