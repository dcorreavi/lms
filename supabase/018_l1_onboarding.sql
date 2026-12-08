-- Students choose their first language (L1) during onboarding.
-- Run after 005_levels_onboarding.sql. Safe to run again.
--
-- 'en' = English, 'ru' = Russian. It sets the platform language and decides which
-- "typical mistakes" note the lesson shows.

alter table public.profiles add column if not exists l1 text
  check (l1 is null or l1 in ('en', 'ru'));

grant update (l1) on public.profiles to authenticated;
