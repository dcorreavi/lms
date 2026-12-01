-- Three new Present activities: picture cards, dialogue, discover the rule.
-- Run in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
-- Run this file on its own, before any file that uses the new types (Postgres needs the new names saved first).

alter type public.activity_type add value if not exists 'pictures';
alter type public.activity_type add value if not exists 'dialogue';
alter type public.activity_type add value if not exists 'discover';

-- What their content looks like (activities.content). New language goes in [square brackets]: it is highlighted.
-- Pictures and audio are links, or paths in this site such as /media/lessons/a2-u1-l1/pic-1.webp.
--   pictures {instructions:{en,ru}, cards:[{img, audio, es, en, ru}], notes}
--            the student taps each picture to hear and read it, then a "which picture?" check (3+ cards).
--   dialogue {instructions:{en,ru}, img, gist_q:{en,ru}, gist_opts:{en:"a | b | c", ru:"…"}, gist_answer:<index>,
--             lines:[{who, es, en, ru, audio}], notice:{en,ru}, notes}
--            a question about the meaning first, then translations open, then the student taps the [words] they're told to find.
--   discover {instructions:{en,ru}, examples:["…[form]…"], questions:[{q_en, q_ru, options:[..], options_ru:[..], answer:<index>, why_en, why_ru}],
--             rule:{en,ru}, table:["header | col | col", "row | … | …"], table_note:{en,ru}, notes}
--            questions one at a time, each with its explanation, then the rule and the table.
-- notes (all three): teacher notes, shown only to Daniel.
