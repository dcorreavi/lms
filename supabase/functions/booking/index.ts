// booking: the booking engine for both the public site (free consultation) and the student area (paid sessions).
// Runs on Supabase (Edge Functions). Secrets live in Supabase → Edge Functions → Secrets, never in this repo:
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET   the "Calendar connector" client in Google Cloud
//   BREVO_API_KEY                            Brevo → SMTP & API → API keys (sends the emails)
// The Google key itself is saved by the google-connect function ("Connect Google Calendar" in the editor).
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
//
// The browser sends { action, … } as JSON:
//   slots       → free start times for a kind of session (working hours minus Google Calendar busy times)
//   book        → books a time. Consultation: name + email (anyone). Paid: the signed-in student, uses 1 credit.
//   get         → one booking, for the "Reschedule / Cancel" links in emails
//   cancel      → cancels (student: credit back if in time; Daniel: always back)
//   reschedule  → moves to another free time (student: only until the free-cancel time)
//   test        → Daniel only: makes and deletes one test event, to check the Meet link works
//   remind      → sends reminder emails ~3 hours before (called every 15 minutes by Supabase's scheduler)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { accessToken, busyTimes, createEvent, deleteEvent, moveEvent, NotConnected, same, sign } from '../_shared/google.ts';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const BREVO_KEY = Deno.env.get('BREVO_API_KEY') ?? '';
const FROM = { name: 'Español con Daniel', email: Deno.env.get('BOOKING_FROM_EMAIL') || 'hola@espanolsimple.online' };
const SITE = 'https://espanolsimple.online';
const APP = 'https://app.espanolsimple.online';
// localhost ports: previewing the site on Daniel's Mac (8775 when 8765 is already in use).
const SITE_ORIGINS = ['https://espanolsimple.online', 'https://www.espanolsimple.online',
  'https://learnspanishwithdaniel.xyz', 'https://www.learnspanishwithdaniel.xyz',
  'http://localhost:8765', 'http://localhost:8775'];
const APP_ORIGINS = ['https://app.espanolsimple.online', 'https://app.learnspanishwithdaniel.xyz', 'http://localhost:8766'];
const ORIGINS = [...SITE_ORIGINS, ...APP_ORIGINS];

const DURATION = { consultation: 20, speaking: 25, one_to_one: 50 } as const;   // minutes
type Kind = keyof typeof DURATION;
const isKind = (k: unknown): k is Kind => typeof k === 'string' && k in DURATION;
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const REMIND_BEFORE = 3 * HOUR;

type Settings = {
  time_zone: string; hours: Record<string, [string, string][]>; consult_hours: Record<string, [string, string][]> | null;
  step_min: number; buffer_min: number; notice_hours: number; days_ahead_consult: number; days_ahead_paid: number;
  consults_per_day: number; cancel_hours: number; busy_calendars: string[]; event_calendar: string;
  notify_email: string | null; google_email: string | null;
};
type Booking = {
  id: string; kind: Kind; status: 'confirmed' | 'cancelled'; starts_at: string; ends_at: string; user_id: string | null;
  purchase_id: string | null; name: string; email: string; note: string | null; lang: 'en' | 'ru'; time_zone: string | null;
  google_event_id: string | null; meet_url: string | null; cta: string | null; utm: Record<string, string> | null;
  sequence: number; created_at: string; cancelled_by: string | null; late_cancel: boolean;
};

// ---------- Time zones (no libraries: the browser-standard Intl does the work) ----------
function parts(ms: number, tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(ms).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
}
const offset = (ms: number, tz: string) => { const p = parts(ms, tz); return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000; };
/** A wall-clock time in a time zone → the exact moment (handles summer/winter time). */
function zonedToUtc(y: number, m: number, d: number, h: number, mi: number, tz: string) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const o1 = offset(guess, tz);
  const o2 = offset(guess - o1, tz);
  return guess - (o1 === o2 ? o1 : o2);
}
const validTz = (tz: unknown): string | null => {
  if (typeof tz !== 'string' || !tz || tz.length > 64) return null;
  try { new Intl.DateTimeFormat('en', { timeZone: tz }); return tz; } catch (_) { return null; }
};
const minutes = (hm: string) => { const [h, m] = hm.split(':').map(Number); return h * 60 + (m || 0); };

// ---------- Free times ----------
async function settings(): Promise<Settings> {
  const { data, error } = await admin.from('booking_settings').select('*').eq('id', true).single();
  if (error || !data) throw new Error('settings: ' + error?.message);
  return data as Settings;
}

/** Every free start time (ms) for this kind of session: working hours, minus busy times (with the buffer),
 *  minus the minimum notice, within the booking window. Consultations also respect the daily cap. */
async function freeSlots(s: Settings, kind: Kind): Promise<number[]> {
  const tz = s.time_zone, now = Date.now();
  const ahead = kind === 'consultation' ? s.days_ahead_consult : s.days_ahead_paid;
  const earliest = now + s.notice_hours * HOUR, latest = now + ahead * DAY;
  const dur = DURATION[kind] * MIN, buf = s.buffer_min * MIN;

  const busy = await busyTimes(await accessToken(admin), s.busy_calendars?.length ? s.busy_calendars : ['primary'], now, latest + DAY);
  // Speaking-club evenings are busy too, even before anyone has signed up (so they're not in Google Calendar yet).
  busy.push(...await clubBusy());
  // Our own bookings too (in case the calendar event is still being created).
  const { data: rows } = await admin.from('bookings').select('kind, starts_at, ends_at').eq('status', 'confirmed')
    .gte('ends_at', new Date(now - DAY).toISOString()).lte('starts_at', new Date(latest + DAY).toISOString());
  const perDay = new Map<string, number>();
  for (const r of rows ?? []) {
    busy.push([Date.parse(r.starts_at), Date.parse(r.ends_at)]);
    if (r.kind === 'consultation') { const p = parts(Date.parse(r.starts_at), tz); const k = `${p.y}-${p.m}-${p.d}`; perDay.set(k, (perDay.get(k) ?? 0) + 1); }
  }

  const week = kind === 'consultation' && s.consult_hours && Object.keys(s.consult_hours).length ? s.consult_hours : s.hours;
  const today = parts(now, tz), out: number[] = [];
  for (let i = 0; i <= ahead; i++) {
    const day = new Date(Date.UTC(today.y, today.m - 1, today.d + i));
    const y = day.getUTCFullYear(), m = day.getUTCMonth() + 1, d = day.getUTCDate(), weekday = day.getUTCDay() || 7;
    if (kind === 'consultation' && (perDay.get(`${y}-${m}-${d}`) ?? 0) >= s.consults_per_day) continue;
    for (const [a, b] of week[String(weekday)] ?? []) {
      for (let t = minutes(a); t + DURATION[kind] <= minutes(b); t += s.step_min) {
        const st = zonedToUtc(y, m, d, Math.floor(t / 60), t % 60, tz), en = st + dur;
        if (st < earliest || st > latest) continue;
        if (busy.some(([bs, be]) => st < be + buf && en + buf > bs)) continue;
        out.push(st);
      }
    }
  }
  return [...new Set(out)].sort((x, y) => x - y);
}

// ---------- Who is asking ----------
async function signedIn(req: Request) {
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token || token.startsWith('sb_')) return null;   // the public key alone is nobody
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return null;
  const { data: p } = await admin.from('profiles').select('full_name, is_admin').eq('id', user.id).maybeSingle();
  return { user, name: (p?.full_name as string | null) ?? null, isAdmin: !!p?.is_admin };
}

const linkCode = (id: string) => sign('booking:' + id);

/** Loads a booking and says who may change it: the student (signed in, or with the code from the email) or Daniel. */
async function allowed(req: Request, body: Record<string, unknown>): Promise<{ b: Booking; by: 'student' | 'daniel' } | null> {
  const id = String(body.id ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data: b } = await admin.from('bookings').select('*').eq('id', id).maybeSingle();
  if (!b) return null;
  if (typeof body.token === 'string' && same(body.token, await linkCode(id))) return { b, by: 'student' };
  const me = await signedIn(req);
  if (me?.isAdmin) return { b, by: 'daniel' };
  if (me && b.user_id === me.user.id) return { b, by: 'student' };
  return null;
}

const view = (b: Booking, s: Settings) => ({
  id: b.id, kind: b.kind, status: b.status, starts_at: b.starts_at, ends_at: b.ends_at, meet_url: b.meet_url,
  name: b.name, lang: b.lang, late_cancel: b.late_cancel, cancel_hours: s.cancel_hours, duration: DURATION[b.kind],
});

// ---------- The requests ----------
Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const cors = {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'method' });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch (_) { /* empty body */ }
  const action = String(body.action ?? '');

  try {
    // Reminders: safe for anyone to trigger, each one goes out once and only when it's due.
    if (action === 'remind') return reply(200, await remind());
    if (!ORIGINS.includes(origin)) return reply(403, { error: 'origin' });
    const fromSite = SITE_ORIGINS.includes(origin);
    const s = await settings();

    if (action === 'slots') {
      if (!isKind(body.kind) || (fromSite && body.kind !== 'consultation')) return reply(400, { error: 'kind' });
      const slots = await freeSlots(s, body.kind);
      return reply(200, { slots: slots.map((t) => new Date(t).toISOString()), duration: DURATION[body.kind], cancel_hours: s.cancel_hours, teacher_time_zone: s.time_zone });
    }

    if (action === 'book') {
      const kind = body.kind;
      if (!isKind(kind)) return reply(400, { error: 'kind' });
      const startMs = Date.parse(String(body.start ?? ''));
      if (!Number.isFinite(startMs)) return reply(400, { error: 'start' });

      let name: string, email: string, userId: string | null = null;
      if (kind === 'consultation') {
        if (body.website) return reply(400, { error: 'spam' });   // hidden field only robots fill in
        name = String(body.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 100);
        email = String(body.email ?? '').trim().toLowerCase().slice(0, 200);
        if (!name) return reply(400, { error: 'name' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply(400, { error: 'email' });
      } else {
        if (fromSite) return reply(403, { error: 'origin' });
        const me = await signedIn(req);
        if (!me?.user.email) return reply(401, { error: 'signin' });
        userId = me.user.id;
        email = me.user.email.toLowerCase();
        name = me.name || String(me.user.user_metadata?.full_name ?? me.user.user_metadata?.name ?? '') || email.split('@')[0];
      }

      if (!(await freeSlots(s, kind)).includes(startMs)) return reply(409, { error: 'taken' });
      const utm: Record<string, string> = {};
      if (body.utm && typeof body.utm === 'object') {
        for (const [k, v] of Object.entries(body.utm as Record<string, unknown>)) if (/^utm_\w{1,20}$/.test(k) && typeof v === 'string') utm[k] = v.slice(0, 100);
      }
      const { data: b, error } = await admin.rpc('reserve_booking', {
        p_kind: kind, p_start: new Date(startMs).toISOString(), p_end: new Date(startMs + DURATION[kind] * MIN).toISOString(), p_user: userId,
        p_name: name, p_email: email, p_note: kind === 'consultation' ? String(body.note ?? '').trim() : null,
        p_lang: body.lang === 'ru' ? 'ru' : 'en', p_tz: validTz(body.tz) ?? s.time_zone,
        p_cta: typeof body.cta === 'string' ? body.cta : null, p_utm: Object.keys(utm).length ? utm : null,
      });
      if (error) throw new Error(error.message);
      const booking = b as Booking;

      let eventLink: string | null = null;
      try {
        const ev = await createEvent(await accessToken(admin), s.event_calendar || 'primary', {
          requestId: booking.id, bookingId: booking.id, startMs, endMs: startMs + DURATION[kind] * MIN,
          summary: `${SHORT[kind]} · ${name}`, description: eventDescription(booking),
          guest: { email, name },
        });
        booking.google_event_id = ev.id; booking.meet_url = ev.meet; eventLink = ev.link;
        await admin.from('bookings').update({ google_event_id: ev.id, meet_url: ev.meet }).eq('id', booking.id);
      } catch (err) {
        console.error('create event', String(err));
        await admin.rpc('release_booking', { p_id: booking.id, p_by: 'system', p_return_credit: true });
        return reply(err instanceof NotConnected ? 503 : 502, { error: err instanceof NotConnected ? 'not_connected' : 'calendar' });
      }
      await tell('booked', booking, s, { eventLink });
      return reply(200, { booking: view(booking, s) });
    }

    if (action === 'get' || action === 'cancel' || action === 'reschedule') {
      const a = await allowed(req, body);
      if (!a) return reply(404, { error: 'not_found' });
      const { b, by } = a;
      if (action === 'get') return reply(200, { booking: view(b, s), by });
      if (b.status !== 'confirmed') return reply(409, { error: 'cancelled', booking: view(b, s) });

      const startMs = Date.parse(b.starts_at), now = Date.now();
      if (by === 'student' && startMs <= now) return reply(409, { error: 'past' });
      const late = by === 'student' && b.kind !== 'consultation' && now > startMs - s.cancel_hours * HOUR;

      if (action === 'cancel') {
        if (late && body.accept_late !== true) return reply(409, { error: 'late', cancel_hours: s.cancel_hours });
        const { data: c, error } = await admin.rpc('release_booking', { p_id: b.id, p_by: by, p_return_credit: !late });
        if (error) throw new Error(error.message);
        if (b.google_event_id) {
          try { await deleteEvent(await accessToken(admin), s.event_calendar || 'primary', b.google_event_id); }
          catch (err) { console.error('delete event', String(err)); }
        }
        await tell('cancelled', c as Booking, s, {});
        return reply(200, { booking: view(c as Booking, s) });
      }

      // reschedule
      if (late) return reply(409, { error: 'late', cancel_hours: s.cancel_hours });
      const newStart = Date.parse(String(body.start ?? ''));
      if (!Number.isFinite(newStart)) return reply(400, { error: 'start' });
      if (!(await freeSlots(s, b.kind)).includes(newStart)) return reply(409, { error: 'taken' });
      const newEnd = newStart + DURATION[b.kind] * MIN;
      const { data: m, error } = await admin.rpc('move_booking', { p_id: b.id, p_start: new Date(newStart).toISOString(), p_end: new Date(newEnd).toISOString() });
      if (error) throw new Error(error.message);
      if (b.google_event_id) {
        try { await moveEvent(await accessToken(admin), s.event_calendar || 'primary', b.google_event_id, newStart, newEnd); }
        catch (err) {
          console.error('move event', String(err));
          await admin.rpc('move_booking', { p_id: b.id, p_start: b.starts_at, p_end: b.ends_at });   // put it back
          return reply(502, { error: 'calendar' });
        }
      }
      await tell('moved', m as Booking, s, { was: b.starts_at });
      return reply(200, { booking: view(m as Booking, s) });
    }

    if (action === 'test') {
      const me = await signedIn(req);
      if (!me?.isAdmin) return reply(403, { error: 'admin' });
      const token = await accessToken(admin);
      const at = Date.now() + 7 * DAY;
      const ev = await createEvent(token, s.event_calendar || 'primary', {
        requestId: crypto.randomUUID(), bookingId: 'test', startMs: at, endMs: at + 20 * MIN,
        summary: 'Booking test (deleted automatically)', description: 'Made and deleted by the editor\'s "Test" button.',
      });
      await deleteEvent(token, s.event_calendar || 'primary', ev.id);
      const slots = await freeSlots(s, 'consultation');
      return reply(200, { meet: ev.meet, account: s.google_email, consultation_slots: slots.length });
    }

    if (action.startsWith('club_')) return await club(action, req, body, reply, fromSite);

    return reply(400, { error: 'action' });
  } catch (err) {
    if (err instanceof NotConnected) return reply(503, { error: 'not_connected' });
    const msg = String((err as Error)?.message ?? err);
    for (const code of ['taken', 'no_credit', 'already_booked', 'day_full', 'not_found', 'already_joined', 'full', 'session_cancelled']) {
      if (msg.includes(code)) return reply(409, { error: code });
    }
    console.error(msg);
    return reply(500, { error: 'server' });
  }
});

// ---------- Reminders ----------
async function remind() {
  const clubSent = await remindClub();
  const now = Date.now();
  // Claim the due ones first, so two runs at once can't both send.
  const { data, error } = await admin.from('bookings').update({ reminder_sent_at: new Date().toISOString() })
    .eq('status', 'confirmed').is('reminder_sent_at', null)
    .gte('starts_at', new Date(now + 30 * MIN).toISOString()).lte('starts_at', new Date(now + REMIND_BEFORE).toISOString())
    .select();
  if (error) throw new Error(error.message);
  let sent = 0;
  const due = (data ?? []) as Booking[];
  if (!due.length) return { sent, club: clubSent };
  const s = await settings();
  for (const b of due) {
    // Booked less than 3 hours ahead: the confirmation was the reminder.
    if (Date.parse(b.created_at) > Date.parse(b.starts_at) - REMIND_BEFORE) continue;
    await tell('reminder', b, s, {});
    sent++;
  }
  return { sent, club: clubSent };
}

// ---------- Emails (Brevo) ----------
const SHORT: Record<Kind, string> = { consultation: 'Consultation', speaking: 'Speaking', one_to_one: 'Lesson' };
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

function kindName(kind: Kind, ru: boolean) {
  return {
    consultation: ru ? 'бесплатная консультация (20 мин)' : 'free consultation (20 min)',
    speaking: ru ? 'разговорная сессия (25 мин)' : 'speaking session (25 min)',
    one_to_one: ru ? 'индивидуальный урок (50 мин)' : 'one-to-one lesson (50 min)',
  }[kind];
}
/** "Tuesday 3 December, 18:00 (Moscow, GMT+3)" in the student's language and time zone. */
function when(ms: number, tz: string, ru: boolean) {
  const loc = ru ? 'ru-RU' : 'en-GB';
  const date = new Intl.DateTimeFormat(loc, { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }).format(ms);
  const time = new Intl.DateTimeFormat(loc, { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(ms);
  const gmt = new Intl.DateTimeFormat('en-GB', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(ms).find((p) => p.type === 'timeZoneName')?.value ?? '';
  const city = tz.split('/').pop()!.replace(/_/g, ' ');
  return `${date}, ${time} (${city}, ${gmt})`;
}
const shortDate = (ms: number, tz: string, ru: boolean) =>
  new Intl.DateTimeFormat(ru ? 'ru-RU' : 'en-GB', { timeZone: tz, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(ms);

const gcal = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function ics(b: Booking, method: 'PUBLISH' | 'CANCEL') {
  return icsFile({ uid: b.id, sequence: b.sequence, start: b.starts_at, end: b.ends_at, method,
    title: `Español con Daniel: ${kindName(b.kind, b.lang === 'ru')}`, url: b.meet_url, where: 'Google Meet' });
}
function icsFile(e: { uid: string; sequence: number; start: string; end: string; method: 'PUBLISH' | 'CANCEL'; title: string; url: string | null; where: string }) {
  const t = (v: string) => v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Espanol con Daniel//Booking//EN', `METHOD:${e.method}`, 'BEGIN:VEVENT',
    `UID:${e.uid}@espanolsimple.online`, `SEQUENCE:${e.sequence + (e.method === 'CANCEL' ? 1 : 0)}`, `DTSTAMP:${gcal(Date.now())}`,
    `DTSTART:${gcal(Date.parse(e.start))}`, `DTEND:${gcal(Date.parse(e.end))}`, `SUMMARY:${t(e.title)}`,
    ...(e.url ? [`LOCATION:${t(e.url)}`, `URL:${e.url}`, `DESCRIPTION:${t(e.where + ': ' + e.url)}`] : []),
    `STATUS:${e.method === 'CANCEL' ? 'CANCELLED' : 'CONFIRMED'}`, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

function eventDescription(b: Booking) {
  return [
    `${kindName(b.kind, false)} booked online.`,
    `Student: ${b.name} <${b.email}> · language: ${b.lang.toUpperCase()}`,
    b.note ? `Note: ${b.note}` : '',
    b.cta ? `Booked from: ${b.cta}${b.utm ? ' · ' + Object.entries(b.utm).map(([k, v]) => `${k}=${v}`).join(' ') : ''}` : '',
    '',
    `To cancel, use the editor (${APP}/admin/) so the student is told and gets the credit back.`,
  ].filter((x, i, a) => x || a[i - 1]).join('\n');
}

async function manageLink(b: Booking) {
  return b.kind === 'consultation'
    ? `${SITE}/book/?b=${b.id}&t=${await linkCode(b.id)}&lang=${b.lang}`
    : `${APP}/home/?booking=${b.id}&lang=${b.lang}`;
}

function page(inner: string) {
  return `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#17181C;max-width:520px">
<p style="margin:0 0 18px"><b>Español con Daniel</b></p>${inner}</div>`;
}
const button = (href: string, label: string) =>
  `<p><a href="${esc(href)}" style="display:inline-block;padding:12px 22px;background:#2F55D4;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:bold">${esc(label)}</a></p>`;
const box = (rows: string) => `<div style="margin:16px 0;padding:14px 16px;border:1px solid #E4E4DF;border-radius:10px;background:#F6F6F3">${rows}</div>`;

async function send(to: { email: string; name: string }, subject: string, html: string, file?: { name: string; text: string }) {
  if (!BREVO_KEY) { console.error('BREVO_API_KEY is missing: no email sent'); return; }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: FROM, to: [to], subject, htmlContent: html, tags: ['booking'],
      attachment: file ? [{ name: file.name, content: btoa(String.fromCharCode(...new TextEncoder().encode(file.text))) }] : undefined,
    }),
  });
  if (!res.ok) console.error('brevo', res.status, await res.text());
}

async function danielEmail(s: Settings) {
  if (s.notify_email) return s.notify_email;
  const { data } = await admin.from('profiles').select('email').eq('is_admin', true).order('created_at').limit(1).maybeSingle();
  return (data?.email as string | null) ?? s.google_email;
}

type What = 'booked' | 'moved' | 'cancelled' | 'reminder';

/** Emails the student (in their language and time zone) and, for changes he didn't make, Daniel. */
async function tell(what: What, b: Booking, s: Settings, extra: { eventLink?: string | null; was?: string }) {
  try {
    const ru = b.lang === 'ru', T = (en: string, r: string) => (ru ? r : en);
    const tz = validTz(b.time_zone) ?? s.time_zone, start = Date.parse(b.starts_at), end = Date.parse(b.ends_at);
    const name = kindName(b.kind, ru), first = esc(b.name.split(' ')[0]);
    const paid = b.kind !== 'consultation';
    const manage = await manageLink(b);
    const addLink = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
      action: 'TEMPLATE', text: `Español con Daniel: ${name}`, dates: `${gcal(start)}/${gcal(end)}`, details: b.meet_url ?? '', location: b.meet_url ?? '',
    });
    const details = box(`<b>${esc(when(start, tz, ru))}</b><br>${T('Google Meet video call', 'Видеозвонок в Google Meet')}${b.meet_url ? `: <a href="${esc(b.meet_url)}" style="color:#2F55D4">${esc(b.meet_url.replace('https://', ''))}</a>` : ''}`);
    const join = b.meet_url ? button(b.meet_url, T('Join on Google Meet', 'Войти в Google Meet')) +
      `<p style="color:#5C5E66;font-size:14px">${T('On a computer the link opens in your browser, nothing to install. On a phone, the Google Meet app works best.', 'На компьютере ссылка откроется в браузере — ничего устанавливать не нужно. На телефоне удобнее приложение Google Meet.')}</p>` : '';
    const cal = `<p style="font-size:14px"><a href="${esc(addLink)}" style="color:#2F55D4">${T('Add to Google Calendar', 'Добавить в Google Календарь')}</a> · ${T('or open the attached invite.ics', 'или открой приложенный файл invite.ics')}</p>`;
    const rule = paid
      ? T(`You can reschedule or cancel for free until ${s.cancel_hours} hours before. After that, the session counts as used.`, `Перенести или отменить можно бесплатно не позже чем за ${s.cancel_hours} ч. Позже сессия считается использованной.`)
      : T('You can reschedule or cancel any time before it starts.', 'Перенести или отменить можно в любой момент до начала.');
    const change = `<p style="font-size:14px;color:#5C5E66">${T('Need another time?', 'Нужно другое время?')} <a href="${esc(manage)}" style="color:#2F55D4">${T('Reschedule or cancel', 'Перенести или отменить')}</a>. ${esc(rule)}</p>`;
    const sign = `<p>${T('See you soon!', 'До встречи!')}<br>Daniel</p>`;
    const invite = { name: 'invite.ics', text: ics(b, 'PUBLISH') };

    let subject = '', html = '', file: { name: string; text: string } | undefined = invite;
    if (what === 'booked') {
      subject = T(`You're booked: ${name}, ${shortDate(start, tz, ru)}`, `Ты записан(а): ${name}, ${shortDate(start, tz, ru)}`);
      html = page(`<p>${T(`Hi ${first}! Your ${name} with Daniel is booked.`, `Привет, ${first}! Ты записан(а): ${name} с Даниэлем.`)}</p>${details}${join}${cal}${change}${sign}`);
    } else if (what === 'moved') {
      subject = T(`New time: ${name}, ${shortDate(start, tz, ru)}`, `Новое время: ${name}, ${shortDate(start, tz, ru)}`);
      html = page(`<p>${T(`Hi ${first}! Your ${name} has moved to a new time.`, `Привет, ${first}! Твоя запись перенесена на новое время.`)}</p>${details}${join}${cal}${change}${sign}`);
    } else if (what === 'reminder') {
      subject = T(`Starting soon: ${name} at ${shortDate(start, tz, ru)}`, `Скоро начало: ${name}, ${shortDate(start, tz, ru)}`);
      html = page(`<p>${T(`Hi ${first}! A quick reminder of your ${name} with Daniel.`, `Привет, ${first}! Напоминаю: скоро ${name} с Даниэлем.`)}</p>${details}${join}${change}${sign}`);
      file = undefined;
    } else {
      file = { name: 'invite.ics', text: ics(b, 'CANCEL') };
      const again = paid ? `${APP}/home/?lang=${b.lang}` : `${SITE}/book/?lang=${b.lang}`;
      const byDaniel = b.cancelled_by === 'daniel' || b.cancelled_by === 'system';
      const credit = !paid ? '' : b.late_cancel
        ? T(`It was cancelled less than ${s.cancel_hours} hours before, so the session counts as used.`, `Отмена была позже чем за ${s.cancel_hours} ч, поэтому сессия считается использованной.`)
        : T('The session is back in your pack.', 'Сессия вернулась в твой пакет.');
      subject = T(`Cancelled: ${name}, ${shortDate(start, tz, ru)}`, `Отменено: ${name}, ${shortDate(start, tz, ru)}`);
      html = page(`<p>${byDaniel
        ? T(`Hi ${first}! Daniel had to cancel your ${name} on ${esc(when(start, tz, ru))}. Sorry about that!`, `Привет, ${first}! Даниэлю пришлось отменить запись (${name}) на ${esc(when(start, tz, ru))}. Извини!`)
        : T(`Hi ${first}! Your ${name} on ${esc(when(start, tz, ru))} is cancelled.`, `Привет, ${first}! Запись (${name}) на ${esc(when(start, tz, ru))} отменена.`)} ${esc(credit)}</p>
        ${button(again, T('Book a new time', 'Выбрать новое время'))}${sign}`);
    }
    await send({ email: b.email, name: b.name }, subject, html, file);

    // Daniel: new bookings, moves and cancellations he didn't make himself. No reminders.
    if (what === 'reminder' || (what === 'cancelled' && b.cancelled_by === 'daniel')) return;
    const to = await danielEmail(s);
    if (!to) return;
    const dz = s.time_zone;
    const head = { booked: 'New booking', moved: 'Moved', cancelled: b.late_cancel ? 'Late cancellation' : 'Cancelled' }[what];
    const rows = [
      `<b>${esc(kindName(b.kind, false))}</b>`,
      `${esc(when(start, dz, false))}${extra.was ? ` <span style="color:#5C5E66">(was ${esc(when(Date.parse(extra.was), dz, false))})</span>` : ''}`,
      `${esc(b.name)} · <a href="mailto:${esc(b.email)}">${esc(b.email)}</a> · ${b.lang.toUpperCase()} · their time zone: ${esc(tz)}`,
      b.note ? `Note: ${esc(b.note)}` : '',
      b.cta || b.utm ? `From: ${esc(b.cta ?? '')} ${esc(b.utm ? Object.entries(b.utm).map(([k, v]) => `${k}=${v}`).join(' ') : '')}` : '',
      what === 'cancelled' && paid ? (b.late_cancel ? 'Cancelled late: the credit stays used.' : 'The credit went back to their pack.') : '',
      b.meet_url && what !== 'cancelled' ? `Meet: <a href="${esc(b.meet_url)}">${esc(b.meet_url)}</a>` : '',
      extra.eventLink ? `<a href="${esc(extra.eventLink)}">Open in Google Calendar</a>` : '',
    ].filter(Boolean).join('<br>');
    await send({ email: to, name: 'Daniel' }, `${head}: ${SHORT[b.kind]} · ${b.name} · ${shortDate(start, dz, false)}`,
      page(`<p>${head}.</p>${box(rows)}<p style="font-size:14px"><a href="${APP}/admin/">Open the editor</a></p>`));
  } catch (err) {
    console.error('email', String(err));   // an email problem never undoes the booking
  }
}

// =====================================================================================================
// Speaking club: a weekly group call on Jitsi Meet (Thursdays 19:00 Madrid time by default).
// Actions (the club page on the website calls these; Daniel's editor calls the club_admin_* ones):
//   club_sessions   → the coming dates with places left (no names). Daniel signed in: also the people.
//   club_join       → { start, name, email, level?, note?, lang, tz, cta?, utm?, website (hidden, empty) }
//   club_get        → { id, token } one sign-up, for the link in the email
//   club_cancel     → { id, token } frees the place
//   club_admin_add / club_admin_remove / club_admin_topic / club_admin_cancel_session / club_admin_reopen  (Daniel only)
// =====================================================================================================
type ClubSettings = {
  active: boolean; weekday: number; start_time: string; time_zone: string; duration_min: number;
  capacity: number; online_limit: number; weeks_ahead: number; close_hours: number; fixed_meet_url: string | null; default_level: string | null;
};
type ClubSession = {
  id: string; starts_at: string; ends_at: string; status: 'scheduled' | 'cancelled'; meet_url: string; google_event_id: string | null; cancel_reason: string | null;
  title_en: string | null; title_ru: string | null; about_en: string | null; about_ru: string | null; level: string | null;
};
type ClubSignup = {
  id: string; session_id: string; status: 'confirmed' | 'cancelled'; source: string; user_id: string | null; name: string; email: string;
  level: string | null; note: string | null; lang: 'en' | 'ru'; time_zone: string | null; cta: string | null; utm: Record<string, string> | null;
  cancelled_by: string | null; created_at: string;
};
type Reply = (status: number, body: unknown) => Response;

async function clubSettings(): Promise<ClubSettings> {
  const { data, error } = await admin.from('club_settings').select('*').eq('id', true).single();
  if (error || !data) throw new Error('club settings: ' + error?.message);
  return data as ClubSettings;
}

/** The next weeks_ahead club dates (start times in ms), from the weekday, time and time zone in the settings. */
function clubDates(c: ClubSettings, now = Date.now()): number[] {
  const today = parts(now, c.time_zone), [h, m] = c.start_time.split(':').map(Number), out: number[] = [];
  for (let i = 0; out.length < c.weeks_ahead && i < 7 * (c.weeks_ahead + 1); i++) {
    const day = new Date(Date.UTC(today.y, today.m - 1, today.d + i));
    if ((day.getUTCDay() || 7) !== c.weekday) continue;
    const st = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), h, m, c.time_zone);
    if (st > now) out.push(st);
  }
  return out;
}
const clubOpen = (c: ClubSettings, startMs: number) => Date.now() < startMs - c.close_hours * HOUR;

/** Club evenings count as busy for one-to-one bookings (unless the club is off or that evening is cancelled). */
async function clubBusy(): Promise<[number, number][]> {
  try {
    const c = await clubSettings();
    if (!c.active) return [];
    const dates = clubDates({ ...c, weeks_ahead: 10 });
    const { data } = await admin.from('club_sessions').select('starts_at').eq('status', 'cancelled')
      .in('starts_at', dates.map((t) => new Date(t).toISOString()));
    const off = new Set((data ?? []).map((r) => Date.parse(r.starts_at)));
    return dates.filter((t) => !off.has(t)).map((t) => [t, t + c.duration_min * MIN]);
  } catch (_) {
    return [];   // the club tables aren't set up yet (008 not run): nothing to block
  }
}

const clubCode = (id: string) => sign('club:' + id);
const clubLink = async (x: ClubSignup) => `${SITE}/speaking-club/?s=${x.id}&t=${await clubCode(x.id)}&lang=${x.lang}`;

/** Puts the session in Daniel's Google Calendar once (with the Jitsi link), the first time someone signs up. */
async function ensureClubEvent(sessionId: string) {
  const { data: ses } = await admin.from('club_sessions').update({ google_event_id: 'pending' })
    .eq('id', sessionId).eq('status', 'scheduled').is('google_event_id', null).select().maybeSingle();
  if (!ses) return;   // already there, being made, or cancelled
  try {
    const s = await settings();
    const ev = await createEvent(await accessToken(admin), s.event_calendar || 'primary', {
      requestId: ses.id, bookingId: 'club:' + ses.id, startMs: Date.parse(ses.starts_at), endMs: Date.parse(ses.ends_at),
      summary: 'Speaking club (Jitsi)', location: ses.meet_url,
      description: `Speaking club on Jitsi Meet: ${ses.meet_url}\nSign in on Jitsi as the host to open breakout rooms.\nWho's coming: ${APP}/admin/#bookings`,
    });
    await admin.from('club_sessions').update({ google_event_id: ev.id }).eq('id', ses.id);
  } catch (err) {
    console.error('club event', String(err));
    await admin.from('club_sessions').update({ google_event_id: null }).eq('id', ses.id);   // try again with the next sign-up
  }
}

async function club(action: string, req: Request, body: Record<string, unknown>, reply: Reply, fromSite: boolean): Promise<Response> {
  const c = await clubSettings();
  const dur = c.duration_min * MIN;
  const startOf = (v: unknown) => { const t = Date.parse(String(v ?? '')); return clubDates(c).includes(t) ? t : null; };

  if (action === 'club_sessions') {
    const me = await signedIn(req);
    const isAdmin = !!me?.isAdmin;
    const dates = clubDates(c);
    const iso = dates.map((t) => new Date(t).toISOString());
    const { data: rows } = await admin.from('club_sessions').select('*').in('starts_at', iso);
    const sessions = (rows ?? []) as ClubSession[];
    const ids = sessions.map((x) => x.id);
    const { data: ups } = ids.length
      ? await admin.from('club_signups').select('*').in('session_id', ids).eq('status', 'confirmed').order('created_at')
      : { data: [] };
    const signups = (ups ?? []) as ClubSignup[];
    return reply(200, {
      active: c.active, duration: c.duration_min, capacity: c.capacity, online_limit: c.online_limit, time_zone: c.time_zone,
      sessions: (c.active || isAdmin ? dates : []).map((t) => {
        const ses = sessions.find((x) => Date.parse(x.starts_at) === t);
        const people = ses ? signups.filter((x) => x.session_id === ses.id) : [];
        const taken = people.length, left = Math.max(0, c.online_limit - taken);
        const status = ses?.status === 'cancelled' ? 'cancelled' : !clubOpen(c, t) ? 'closed' : left ? 'open' : 'full';
        return {
          starts_at: new Date(t).toISOString(), ends_at: new Date(t + dur).toISOString(), status, spots_left: status === 'open' ? left : 0,
          title_en: ses?.title_en ?? null, title_ru: ses?.title_ru ?? null, about_en: ses?.about_en ?? null, about_ru: ses?.about_ru ?? null,
          level: ses?.level || c.default_level || null,
          ...(isAdmin ? {
            taken, session_id: ses?.id ?? null, meet_url: ses?.meet_url ?? null, cancel_reason: ses?.cancel_reason ?? null, own_level: ses?.level ?? null,
            people: people.map((x) => ({ id: x.id, name: x.name, email: x.email, level: x.level, note: x.note, lang: x.lang, source: x.source, cta: x.cta, utm: x.utm, created_at: x.created_at })),
          } : {}),
        };
      }),
    });
  }

  if (action === 'club_join' || action === 'club_admin_add') {
    const byDaniel = action === 'club_admin_add';
    const me = await signedIn(req);
    if (byDaniel && !me?.isAdmin) return reply(403, { error: 'admin' });
    if (!byDaniel && !c.active) return reply(409, { error: 'closed' });
    if (body.website) return reply(400, { error: 'spam' });
    const start = startOf(body.start);
    if (start === null) return reply(400, { error: 'start' });
    if (!byDaniel && !clubOpen(c, start)) return reply(409, { error: 'closed' });
    // Signed-in students (not Daniel adding someone) can leave out their name and email.
    const own = !byDaniel && me ? me : null;
    const name = String(body.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 100) || own?.name || String(own?.user.user_metadata?.full_name ?? '');
    const email = (String(body.email ?? '').trim() || own?.user.email || '').toLowerCase().slice(0, 200);
    if (!name) return reply(400, { error: 'name' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply(400, { error: 'email' });
    const utm: Record<string, string> = {};
    if (body.utm && typeof body.utm === 'object') {
      for (const [k, v] of Object.entries(body.utm as Record<string, unknown>)) if (/^utm_\w{1,20}$/.test(k) && typeof v === 'string') utm[k] = v.slice(0, 100);
    }
    const { data, error } = await admin.rpc('join_club', {
      p_start: new Date(start).toISOString(), p_end: new Date(start + dur).toISOString(), p_source: byDaniel ? 'daniel' : 'online',
      p_user: own && own.user.email?.toLowerCase() === email ? own.user.id : null,
      p_name: name, p_email: email, p_level: typeof body.level === 'string' ? body.level.toUpperCase() : null,
      p_note: String(body.note ?? '').trim(), p_lang: body.lang === 'ru' ? 'ru' : 'en', p_tz: validTz(body.tz) ?? c.time_zone,
      p_cta: typeof body.cta === 'string' ? body.cta : byDaniel ? 'editor' : null, p_utm: Object.keys(utm).length ? utm : null,
    });
    if (error) throw new Error(error.message);
    const row = (data as { signup_id: string; session_id: string; taken: number }[])[0];
    await ensureClubEvent(row.session_id);
    const [{ data: x }, { data: ses }] = await Promise.all([
      admin.from('club_signups').select('*').eq('id', row.signup_id).single(),
      admin.from('club_sessions').select('*').eq('id', row.session_id).single(),
    ]);
    await tellClub('joined', x as ClubSignup, ses as ClubSession, c, { taken: row.taken, byDaniel });
    return reply(200, {
      signup: { id: x.id, name: x.name, starts_at: ses.starts_at, ends_at: ses.ends_at, meet_url: ses.meet_url },
      spots_left: Math.max(0, c.online_limit - row.taken),
    });
  }

  if (action === 'club_get' || action === 'club_cancel' || action === 'club_admin_remove') {
    const id = String(body.id ?? '');
    if (!/^[0-9a-f-]{36}$/i.test(id)) return reply(404, { error: 'not_found' });
    let by: 'student' | 'daniel' | null = null;
    if (action !== 'club_admin_remove' && typeof body.token === 'string' && same(body.token, await clubCode(id))) by = 'student';
    else { const me = await signedIn(req); if (me?.isAdmin) by = 'daniel'; }
    if (!by || (action === 'club_admin_remove' && by !== 'daniel')) return reply(404, { error: 'not_found' });
    const { data: x } = await admin.from('club_signups').select('*').eq('id', id).maybeSingle();
    if (!x) return reply(404, { error: 'not_found' });
    const { data: ses } = await admin.from('club_sessions').select('*').eq('id', x.session_id).single();
    const viewOf = (y: ClubSignup) => ({ id: y.id, name: y.name, status: ses.status === 'cancelled' ? 'cancelled' : y.status, starts_at: ses.starts_at, ends_at: ses.ends_at,
      meet_url: y.status === 'confirmed' && ses.status === 'scheduled' ? ses.meet_url : null, cancel_reason: ses.cancel_reason });
    if (action === 'club_get') return reply(200, { signup: viewOf(x) });
    if (x.status !== 'confirmed') return reply(409, { error: 'cancelled' });
    if (by === 'student' && Date.parse(ses.starts_at) <= Date.now()) return reply(409, { error: 'past' });
    const { data: y, error } = await admin.rpc('leave_club', { p_signup: id, p_by: by });
    if (error) throw new Error(error.message);
    await tellClub(by === 'daniel' ? 'removed' : 'left', y as ClubSignup, ses as ClubSession, c, {});
    return reply(200, { signup: viewOf(y as ClubSignup) });
  }

  if (action === 'club_admin_topic') {
    const me = await signedIn(req);
    if (!me?.isAdmin) return reply(403, { error: 'admin' });
    const start = startOf(body.start);
    if (start === null) return reply(400, { error: 'start' });
    const txt = (k: string) => String(body[k] ?? '').replace(/\s+/g, ' ').trim();
    const { error } = await admin.rpc('set_club_topic', {
      p_start: new Date(start).toISOString(), p_end: new Date(start + dur).toISOString(),
      p_title_en: txt('title_en'), p_title_ru: txt('title_ru'), p_about_en: txt('about_en'), p_about_ru: txt('about_ru'), p_level: txt('level'),
    });
    if (error) throw new Error(error.message);
    return reply(200, { ok: true });
  }

  if (action === 'club_admin_cancel_session' || action === 'club_admin_reopen') {
    const me = await signedIn(req);
    if (!me?.isAdmin) return reply(403, { error: 'admin' });
    const start = startOf(body.start);
    if (start === null) return reply(400, { error: 'start' });
    const at = new Date(start).toISOString();
    if (action === 'club_admin_reopen') {
      const { error } = await admin.rpc('reopen_club_session', { p_start: at });
      if (error) throw new Error(error.message);
      const { data: ses } = await admin.from('club_sessions').select('id').eq('starts_at', at).maybeSingle();
      if (ses) await ensureClubEvent(ses.id);
      return reply(200, { ok: true });
    }
    const reason = String(body.reason ?? '').trim().slice(0, 300);
    const { data: people, error } = await admin.rpc('cancel_club_session', { p_start: at, p_end: new Date(start + dur).toISOString(), p_reason: reason || null });
    if (error) throw new Error(error.message);
    const { data: ses } = await admin.from('club_sessions').select('*').eq('starts_at', at).single();
    if (ses.google_event_id && ses.google_event_id !== 'pending') {
      try {
        const s = await settings();
        await deleteEvent(await accessToken(admin), s.event_calendar || 'primary', ses.google_event_id);
      } catch (err) { console.error('club delete event', String(err)); }
      await admin.from('club_sessions').update({ google_event_id: null }).eq('id', ses.id);
    }
    for (const x of (people ?? []) as ClubSignup[]) await tellClub('session_cancelled', x, ses as ClubSession, c, {});
    return reply(200, { told: (people ?? []).length });
  }

  return reply(400, { error: 'action' });
}

async function remindClub() {
  try {
    const now = Date.now();
    const { data: sessions } = await admin.from('club_sessions').select('*').eq('status', 'scheduled')
      .gte('starts_at', new Date(now + 30 * MIN).toISOString()).lte('starts_at', new Date(now + REMIND_BEFORE).toISOString());
    if (!sessions?.length) return 0;
    const { data: due } = await admin.from('club_signups').update({ reminder_sent_at: new Date().toISOString() })
      .in('session_id', sessions.map((x) => x.id)).eq('status', 'confirmed').is('reminder_sent_at', null).select();
    if (!due?.length) return 0;
    const c = await clubSettings();
    let sent = 0;
    for (const x of due as ClubSignup[]) {
      const ses = sessions.find((y) => y.id === x.session_id) as ClubSession;
      if (Date.parse(x.created_at) > Date.parse(ses.starts_at) - REMIND_BEFORE) continue;   // just signed up: the confirmation was enough
      await tellClub('reminder', x, ses, c, {});
      sent++;
    }
    return sent;
  } catch (err) {
    console.error('club reminders', String(err));
    return 0;
  }
}

type ClubWhat = 'joined' | 'reminder' | 'left' | 'removed' | 'session_cancelled';
async function tellClub(what: ClubWhat, x: ClubSignup, ses: ClubSession, c: ClubSettings, extra: { taken?: number; byDaniel?: boolean }) {
  try {
    const ru = x.lang === 'ru', T = (en: string, r: string) => (ru ? r : en);
    const tz = validTz(x.time_zone) ?? c.time_zone, start = Date.parse(ses.starts_at);
    const first = esc(x.name.split(' ')[0]), title = T('Speaking club', 'Разговорный клуб');
    const topic = (ru ? ses.title_ru || ses.title_en : ses.title_en || ses.title_ru) ?? '';
    const link = await clubLink(x);
    const details = box(`<b>${esc(when(start, tz, ru))}</b><br>${topic ? `${esc(topic)}<br>` : ''}${T(`${title} · ${c.duration_min} min · Jitsi Meet video call`, `${title} · ${c.duration_min} мин · видеозвонок в Jitsi Meet`)}${what !== 'left' && what !== 'removed' && what !== 'session_cancelled' ? `: <a href="${esc(ses.meet_url)}" style="color:#2F55D4">${esc(ses.meet_url.replace('https://', ''))}</a>` : ''}`);
    const join = button(ses.meet_url, T('Join the club on Jitsi', 'Войти в клуб в Jitsi')) +
      `<p style="color:#5C5E66;font-size:14px">${T('On a computer the link opens in your browser, nothing to install or sign up for. On a phone, install the free Jitsi Meet app first. We’ll practise in small groups, so have your camera and microphone ready.', 'На компьютере ссылка откроется в браузере — ничего устанавливать и регистрироваться не нужно. На телефоне сначала установи бесплатное приложение Jitsi Meet. Будем говорить в небольших группах, так что приготовь камеру и микрофон.')}</p>`;
    const change = `<p style="font-size:14px;color:#5C5E66">${T('Can’t make it?', 'Не получается прийти?')} <a href="${esc(link)}" style="color:#2F55D4">${T('Cancel your place', 'Отменить запись')}</a> ${T('so someone else can join.', '— тогда место достанется кому-то ещё.')}</p>`;
    const signoff = `<p>${T('See you there!', 'До встречи!')}<br>Daniel</p>`;
    const file = { name: 'speaking-club.ics', text: icsFile({ uid: 'club-' + x.id, sequence: 0, start: ses.starts_at, end: ses.ends_at,
      method: what === 'joined' || what === 'reminder' ? 'PUBLISH' : 'CANCEL', title: `Español con Daniel: ${title}`, url: ses.meet_url, where: 'Jitsi Meet' }) };
    const again = `${SITE}/speaking-club/?lang=${x.lang}`;
    const date = shortDate(start, tz, ru);

    const mail: Record<ClubWhat, [string, string]> = {
      joined: [T(`You’re in: speaking club, ${date}`, `Ты записан(а): разговорный клуб, ${date}`),
        `<p>${T(`Hi ${first}! Your place at the speaking club is saved.`, `Привет, ${first}! Место в разговорном клубе за тобой.`)}</p>${details}${join}${change}${signoff}`],
      reminder: [T(`Starting soon: speaking club at ${date}`, `Скоро начало: разговорный клуб, ${date}`),
        `<p>${T(`Hi ${first}! A quick reminder: the speaking club starts soon.`, `Привет, ${first}! Напоминаю: скоро начнётся разговорный клуб.`)}</p>${details}${join}${change}${signoff}`],
      left: [T(`Cancelled: speaking club, ${date}`, `Отменено: разговорный клуб, ${date}`),
        `<p>${T(`Hi ${first}! Your place at the speaking club on ${esc(when(start, tz, ru))} is cancelled.`, `Привет, ${first}! Запись в разговорный клуб на ${esc(when(start, tz, ru))} отменена.`)}</p>${button(again, T('Pick another date', 'Выбрать другую дату'))}${signoff}`],
      removed: [T(`Speaking club, ${date}: your place is cancelled`, `Разговорный клуб, ${date}: запись отменена`),
        `<p>${T(`Hi ${first}! Daniel has cancelled your place at the speaking club on ${esc(when(start, tz, ru))}. If you think that’s a mistake, just reply to this email.`, `Привет, ${first}! Даниэль отменил твою запись в разговорный клуб на ${esc(when(start, tz, ru))}. Если это ошибка, просто ответь на это письмо.`)}</p>${button(again, T('Pick another date', 'Выбрать другую дату'))}${signoff}`],
      session_cancelled: [T(`No speaking club on ${date}`, `Разговорного клуба ${date} не будет`),
        `<p>${T(`Hi ${first}! Sorry: the speaking club on ${esc(when(start, tz, ru))} is cancelled.`, `Привет, ${first}! Извини: разговорный клуб ${esc(when(start, tz, ru))} отменяется.`)}${ses.cancel_reason ? ' ' + esc(ses.cancel_reason) : ''}</p>${button(again, T('Sign up for another week', 'Записаться на другую неделю'))}${signoff}`],
    };
    const [subject, inner] = mail[what];
    await send({ email: x.email, name: x.name }, subject, page(inner), file);

    // Daniel: people joining (unless he added them) and leaving on their own.
    if (!((what === 'joined' && !extra.byDaniel) || what === 'left')) return;
    const to = await danielEmail(await settings());
    if (!to) return;
    const dz = c.time_zone;
    const { count } = await admin.from('club_signups').select('id', { count: 'exact', head: true }).eq('session_id', ses.id).eq('status', 'confirmed');
    const head = what === 'joined' ? 'Joined the speaking club' : 'Left the speaking club';
    const rows = [
      `<b>${esc(when(start, dz, false))}</b> · now <b>${count ?? extra.taken ?? '?'} of ${c.capacity}</b> (the page closes at ${c.online_limit})`,
      `${esc(x.name)} · <a href="mailto:${esc(x.email)}">${esc(x.email)}</a> · ${x.lang.toUpperCase()}${x.level ? ' · level ' + esc(x.level) : ''}`,
      x.note ? `Note: ${esc(x.note)}` : '',
      x.cta || x.utm ? `From: ${esc(x.cta ?? '')} ${esc(x.utm ? Object.entries(x.utm).map(([k, v]) => `${k}=${v}`).join(' ') : '')}` : '',
      `Jitsi: <a href="${esc(ses.meet_url)}">${esc(ses.meet_url)}</a>`,
    ].filter(Boolean).join('<br>');
    await send({ email: to, name: 'Daniel' }, `${head}: ${x.name} · ${shortDate(start, dz, false)}`,
      page(`<p>${head}.</p>${box(rows)}<p style="font-size:14px"><a href="${APP}/admin/#bookings">See who’s coming</a></p>`));
  } catch (err) {
    console.error('club email', String(err));
  }
}
