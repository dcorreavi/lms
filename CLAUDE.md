# Student area (LMS) for Español Simple

The logged-in part of the business: leads and students sign in, then (later) do self-study lessons, book live classes and read feedback. It will be served at https://app.espanolsimple.online. The public site lives in `~/dev/learnspanishwithdaniel`.

## About me (the owner)

I'm not a programmer. Explain changes in plain language, and tell me in a sentence or two what changed and how to see it. Before anything big or hard to undo, tell me the plan and wait for my OK.

## What's here

- `index.html`: sign-in. It offers Google, or an email that carries a one-time link plus a code. The first sign-in creates the account.
- `home/index.html`: the student's home after signing in. It redirects to sign-in when nobody is logged in.
- `map/unit-maps.js` and `map/units/`: the painted unit maps for cities other than Madrid. Each city + level + unit gets one illustrated picture (1536 × 1152, no text in the picture) and the positions of its six lesson stops; the student home draws the route, the stops and the student's progress on top. How to add one is at the top of `map/unit-maps.js`. (Madrid has its own course map in `map/`.)
- `config.js`: the Supabase project URL and publishable key (both public), plus shared links.
- `supabase/setup.sql`: the database tables and rules. Students can only read and edit their own row.
- `SETUP.md`: the steps the owner does in Supabase, Brevo and Google Cloud.
- `supabase/functions/booking`: the booking engine for both sites. It reads Daniel's free/busy times from Google Calendar, saves bookings (`supabase/007_bookings.sql`), creates the calendar event with a Google Meet link and sends the emails through Brevo. `google-connect` is the one-time "Connect Google Calendar" step in the editor. Students book paid sessions in **Live classes** (`home/?view=live`); the free consultation is booked on the main site's `/book/` page, which calls the same function. The weekly **speaking club** (a Jitsi Meet group call with breakout rooms) uses the same function (`club_*` actions, `supabase/012_speaking_club.sql`); what its public page sends and gets back is in `supabase/functions/booking/CLUB_API.md`.

The design to follow is the "Prototipo LMS – Perfil Estudiante" canvas (https://claude.ai/artifact/U98hd5fVnCjmikJSB21HY1): Inter body text, Space Grotesk headings, background #F6F6F3, white cards with #E4E4DF borders, accent #2F55D4, and a sidebar with Home / Self-study / Live classes / Feedback.

Pages are self-contained HTML files with inline CSS and JS, with no build step, the same as the public site. supabase-js loads from jsDelivr.

## Accounts and data

- **Supabase** (free plan) handles accounts and the database. Never put a secret or `service_role` key in this repo. Anything that needs one belongs in a Supabase Edge Function or a Cloudflare Worker.
- Sign-in emails go out through **Brevo** SMTP, set in Supabase.
- Every new table needs row-level security turned on, with rules written in `supabase/setup.sql` (or a new numbered SQL file).

## Language

English and Russian, the same as the public site: each string is written as `T('English','Russian')`. The choice is saved in `localStorage` (`lang`). This domain can't read the main site's saved choice, so links from the main site add `?lang=en` or `?lang=ru`. Russian copy uses «ты», matching the site.

## Lesson content

- Activity types and their content shapes: `supabase/002_courses.sql` and `supabase/008_present_activity_types.sql`; the editor's `TYPES` (`admin/index.html`) and `body()` in `lesson/index.html` render them.
- Present activities (picture cards, dialogue, discover the rule) are written with the `present-activities` skill (`~/.claude/skills/present-activities/`): lesson file → pictures and audio → an SQL file to run in Supabase.
- Lesson stages: present → practice → rehearse ("Say it": the student says the sentences out loud) → produce. Self-study does all but produce alone; "Say it" recordings go to the Supabase function `transcribe` (OpenAI speech-to-text, 3 tries a sentence, logged in `speech_attempts`).
- Lesson pictures (.webp) and audio (.mp3) live in `media/lessons/<level>-u<unit>-l<lesson>/` and are linked as `/media/lessons/…`. Keep them small (pictures ≈40–60 KB, audio ≈30–70 KB).

## Preview

Use the `static` launch config, which serves this folder at http://localhost:8766. Without Supabase keys, sign-in shows a "setup isn't finished" note and `home/` shows a sample student.
