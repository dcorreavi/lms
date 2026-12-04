-- A1 can be taken as self-study too.
-- Run after 005_levels_onboarding.sql (and 014_a1_u0_l1.sql, which creates the first A1 lesson).
-- Safe to run again.
--
-- What changes:
--   • A1 stops being teacher-led only: students who pick A1 now get the same two formats as every other level.
--   • The first A1 lesson is the free trial lesson, so an A1 self-study student has something to open before paying.

update public.levels set self_study = true where code = 'A1';

update public.lessons set is_free = true
where id = '00000000-0000-4000-8000-000000001011';
