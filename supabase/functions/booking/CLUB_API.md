# Speaking club: what the club page sends and gets back

The page is `learnspanishwithdaniel.xyz/speaking-club/` (site repo, `speaking-club/index.html`, built from Daniel's design). This is everything it needs from the backend.

**Where:** `POST https://nsmbeynoqtmtbfwowzyp.supabase.co/functions/v1/booking`
**Headers:** `Content-Type: application/json`, `apikey: <the public sb_publishable_… key>`
The page must be served from `https://learnspanishwithdaniel.xyz` (or `http://localhost:8765` while previewing). Other sites are refused.

Errors come back as a non-200 status with `{ "error": "<code>" }`.

## 1. The coming dates

```json
{ "action": "club_sessions" }
```
→
```json
{
  "active": true, "duration": 60, "capacity": 12, "online_limit": 10, "time_zone": "Europe/Madrid",
  "sessions": [
    { "starts_at": "2026-12-03T18:00:00.000Z", "ends_at": "2026-12-03T19:00:00.000Z", "status": "open", "spots_left": 7,
      "title_en": "Work", "title_ru": "Работа", "about_en": "Talk about your job…", "about_ru": "Рассказать о своей работе…", "level": "B1+" },
    { "starts_at": "2026-12-10T18:00:00.000Z", "ends_at": "…", "status": "full", "spots_left": 0 }
  ]
}
```
- `status` is one of:
  - `open`: you can sign up;
  - `full`: 10 people have signed up online;
  - `closed`: sign-ups close 2 h before the start;
  - `cancelled`: Daniel cancelled that date.
- Show the times in the visitor's time zone (`Intl.DateTimeFormat` with their zone), like `/book/` does.
- With `active: false`, `sessions` is empty: show "The club is taking a break" or similar.
- `title_*`, `about_*` and `level` are set by Daniel in the editor for each date and may be empty: then the page shows a general title and hides the level.
- No names are ever returned to the public page.

## 2. Sign up

```json
{ "action": "club_join", "start": "2026-12-03T18:00:00.000Z",
  "name": "Anna", "email": "anna@example.com", "level": "B1", "note": "optional",
  "lang": "ru", "tz": "Europe/Moscow", "cta": "hero", "utm": { "utm_source": "vk" }, "website": "" }
```
- `start` must be one of the `starts_at` values above.
- `level` (A1, A2, B1, B2 or C1) and `note` are optional. The level helps Daniel plan the breakout rooms.
- `website` is the hidden anti-robot field and must stay empty.
- Signed-in students can also send their sign-in token as `Authorization: Bearer …`; then name and email may be left out.

→ `{ "signup": { "id", "name", "starts_at", "ends_at", "meet_url" }, "spots_left": 6 }`
`meet_url` is the date's Jitsi room. The confirmation email also carries it, plus an .ics file and a cancel link.

| Error | Meaning | What to show |
|---|---|---|
| `full` | 10 online sign-ups already | "This date is full, pick another" (reload the dates) |
| `already_joined` | this email is already in | "You're already signed up, check your email" |
| `closed` | too late (or club switched off) | reload the dates |
| `session_cancelled` | Daniel cancelled it | reload the dates |
| `name` / `email` | missing or wrong | point at the field |
| `start` | not one of the coming dates | reload the dates |

## 3. Cancel a place (link in the emails)

The emails link to `https://learnspanishwithdaniel.xyz/speaking-club/?s=<id>&t=<code>&lang=ru|en`, so the page must handle those parameters.

```json
{ "action": "club_get", "id": "<s>", "token": "<t>" }
```
→ `{ "signup": { "id", "name", "status", "starts_at", "ends_at", "meet_url", "cancel_reason" } }`
`status` is `confirmed` or `cancelled`. If Daniel cancelled the whole date, it's `cancelled` and `cancel_reason` may say why.

```json
{ "action": "club_cancel", "id": "<s>", "token": "<t>" }
```
→ `{ "signup": { … "status": "cancelled" } }`. Errors: `cancelled` (already), `past` (it has started), `not_found`.

## Tracking (for the page)

Suggested events, sent both as gtag events and as VK goals (pixel 3812030), the same way `/book/` sends `consultation_booked`:
- `club_signup` (with `position` = the cta);
- `club_cancelled`.
Daniel then adds them in VK Ads.

## Already handled by the backend

- **Places:** the page closes at 10 sign-ups; Daniel can add people up to 12 in the editor (both numbers are settings).
- **One place per email per date.**
- **Jitsi room:** each date gets its own private room, unless Daniel sets one fixed link.
- **Daniel's calendar:** the date goes into his Google Calendar at the first sign-up, and one-to-one bookings can't take that time.
- **Emails, in the person's language:**
  - confirmation;
  - reminder about 3 h before;
  - "you cancelled";
  - "Daniel removed you";
  - "this date is cancelled";
  - Daniel gets a note when someone joins or leaves.
- **Editor → Bookings → Speaking club:** the dates, who's coming, add or remove people, cancel or reopen a date, all the rules.
