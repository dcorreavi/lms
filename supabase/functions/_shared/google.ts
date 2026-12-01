// Talking to Daniel's Google Calendar. Used by the "booking" and "google-connect" functions.
// Secrets (Supabase → Edge Functions → Secrets): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
// The long-lived Google key (refresh token) is saved by google-connect in the locked table google_connection.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

export const CLIENT_ID = Deno.env.get('GOOGLE_CLIENT_ID') ?? '';
export const CLIENT_SECRET = Deno.env.get('GOOGLE_CLIENT_SECRET') ?? '';
export const REDIRECT_URI = `${Deno.env.get('SUPABASE_URL')}/functions/v1/google-connect`;
// Only what's needed: see when Daniel is busy (not what the events are), and create/move/delete the lesson events.
// "openid email" only tells us which Google account was connected.
export const SCOPES = 'openid email https://www.googleapis.com/auth/calendar.freebusy https://www.googleapis.com/auth/calendar.events';

const API = 'https://www.googleapis.com/calendar/v3';

export class NotConnected extends Error { constructor() { super('not_connected'); } }

let cached: { token: string; until: number } | null = null;

/** A short-lived Google access token, made from the saved refresh token. */
export async function accessToken(admin: SupabaseClient): Promise<string> {
  if (cached && cached.until > Date.now() + 60_000) return cached.token;
  const { data } = await admin.from('google_connection').select('refresh_token').maybeSingle();
  if (!data?.refresh_token || !CLIENT_ID) throw new NotConnected();
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, refresh_token: data.refresh_token, grant_type: 'refresh_token' }),
  });
  const j = await res.json();
  if (!res.ok || !j.access_token) {
    console.error('google token', res.status, j.error);
    throw new NotConnected();   // e.g. Daniel removed access in his Google account: press Connect again
  }
  cached = { token: j.access_token, until: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return cached.token;
}

async function call(token: string, method: string, path: string, body?: unknown) {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return null;
  const j = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`google ${method} ${path.split('?')[0]} ${res.status}: ${j?.error?.message ?? ''}`) as Error & { status: number };
    err.status = res.status;
    throw err;
  }
  return j;
}

/** Busy times [start, end] in milliseconds, from all the given calendars. */
export async function busyTimes(token: string, calendars: string[], fromMs: number, toMs: number): Promise<[number, number][]> {
  const j = await call(token, 'POST', '/freeBusy', {
    timeMin: new Date(fromMs).toISOString(), timeMax: new Date(toMs).toISOString(), timeZone: 'UTC',
    items: calendars.map((id) => ({ id })),
  });
  const out: [number, number][] = [];
  for (const [id, cal] of Object.entries<{ busy?: { start: string; end: string }[]; errors?: unknown[] }>(j.calendars ?? {})) {
    if (cal.errors?.length) console.error('freebusy', id, JSON.stringify(cal.errors));
    for (const b of cal.busy ?? []) out.push([Date.parse(b.start), Date.parse(b.end)]);
  }
  return out;
}

export type EventInput = {
  requestId: string; summary: string; description: string; startMs: number; endMs: number;
  guest?: { email: string; name: string }; bookingId: string;
  /** For events that use another video service (the speaking club on Jitsi): no Meet link, this address instead. */
  location?: string;
};

/** Creates the event with a Google Meet link. Google is told NOT to email the guest: our own emails do that. */
export async function createEvent(token: string, calendar: string, e: EventInput): Promise<{ id: string; meet: string | null; link: string | null }> {
  let ev = await call(token, 'POST', `/calendars/${encodeURIComponent(calendar)}/events?conferenceDataVersion=${e.location ? 0 : 1}&sendUpdates=none`, {
    summary: e.summary,
    description: e.description,
    start: { dateTime: new Date(e.startMs).toISOString() },
    end: { dateTime: new Date(e.endMs).toISOString() },
    attendees: e.guest ? [{ email: e.guest.email, displayName: e.guest.name }] : [],
    guestsCanInviteOthers: false,
    guestsCanSeeOtherGuests: false,
    extendedProperties: { private: { booking_id: e.bookingId } },
    ...(e.location
      ? { location: e.location }
      : { conferenceData: { createRequest: { requestId: e.requestId, conferenceSolutionKey: { type: 'hangoutsMeet' } } } }),
  });
  // Google usually adds the Meet link at once; if it's still being made, ask again a few times.
  for (let i = 0; i < 4 && !meetOf(ev) && ev.conferenceData?.createRequest?.status?.statusCode === 'pending'; i++) {
    await new Promise((r) => setTimeout(r, 700));
    ev = await call(token, 'GET', `/calendars/${encodeURIComponent(calendar)}/events/${encodeURIComponent(ev.id)}`);
  }
  return { id: ev.id, meet: meetOf(ev), link: ev.htmlLink ?? null };
}

function meetOf(ev: { hangoutLink?: string; conferenceData?: { entryPoints?: { entryPointType: string; uri: string }[] } }): string | null {
  return ev.hangoutLink ?? ev.conferenceData?.entryPoints?.find((p) => p.entryPointType === 'video')?.uri ?? null;
}

export async function moveEvent(token: string, calendar: string, id: string, startMs: number, endMs: number) {
  await call(token, 'PATCH', `/calendars/${encodeURIComponent(calendar)}/events/${encodeURIComponent(id)}?sendUpdates=none`, {
    start: { dateTime: new Date(startMs).toISOString() },
    end: { dateTime: new Date(endMs).toISOString() },
  });
}

export async function deleteEvent(token: string, calendar: string, id: string) {
  try {
    await call(token, 'DELETE', `/calendars/${encodeURIComponent(calendar)}/events/${encodeURIComponent(id)}?sendUpdates=none`);
  } catch (err) {
    const s = (err as { status?: number }).status;
    if (s !== 404 && s !== 410) throw err;   // already gone (e.g. Daniel deleted it in Google Calendar)
  }
}

// ---------- Signed values (the "state" of the Connect step, and the links in emails) ----------
const SIGN_KEY = Deno.env.get('BOOKING_LINK_SECRET') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function sign(text: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(SIGN_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)));
  return b64url(mac.slice(0, 18));
}

/** Compares two strings without leaking how much of them matched. */
export function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
