// google-connect: the one-time "Connect Google Calendar" step, started from the editor (admin page).
//   1. The editor asks this function (POST, Daniel signed in) for Google's permission page and opens it.
//   2. Daniel approves on Google's own page. Google sends him back here (GET ?code=…).
//   3. This function swaps the code for a long-lived key and saves it in the locked table google_connection,
//      then sends Daniel back to the editor. Nothing secret ever passes through the browser.
// Secrets (Supabase → Edge Functions → Secrets): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
// In Google Cloud, the client's "Authorized redirect URI" must be exactly:
//   https://nsmbeynoqtmtbfwowzyp.supabase.co/functions/v1/google-connect
import { createClient } from 'npm:@supabase/supabase-js@2';
import { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI, SCOPES, sign, same } from '../_shared/google.ts';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const ORIGINS = ['https://app.espanolsimple.online', 'https://app.learnspanishwithdaniel.xyz', 'http://localhost:8766'];

const cors = (origin: string) => ({
  'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) });

  // Step 1: the editor asks where to send Daniel.
  if (req.method === 'POST') {
    const headers = { ...cors(origin), 'Content-Type': 'application/json' };
    const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
    if (!ORIGINS.includes(origin)) return reply(403, { error: 'origin' });
    if (!CLIENT_ID || !CLIENT_SECRET) return reply(500, { error: 'google_secrets_missing' });
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return reply(401, { error: 'signin' });
    const { data: me } = await admin.from('profiles').select('is_admin').eq('id', user.id).maybeSingle();
    if (!me?.is_admin) return reply(403, { error: 'admin' });

    const state = `${Date.now()}.${ORIGINS.indexOf(origin)}`;
    const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: CLIENT_ID, redirect_uri: REDIRECT_URI, response_type: 'code', scope: SCOPES,
      access_type: 'offline', prompt: 'consent', include_granted_scopes: 'false',
      state: `${state}.${await sign('google-connect:' + state)}`,
    });
    return reply(200, { url });
  }

  // Step 3: Google sends Daniel back here.
  if (req.method !== 'GET') return new Response('method', { status: 405 });
  const q = new URL(req.url).searchParams;
  const [ts, o, mac] = (q.get('state') ?? '').split('.');
  const back = ORIGINS[Number(o)] ?? ORIGINS[0];
  const done = (result: string) => Response.redirect(`${back}/admin/?google=${result}`, 302);
  if (!ts || !mac || !same(mac, await sign(`google-connect:${ts}.${o}`)) || Date.now() - Number(ts) > 15 * 60_000) return done('expired');
  if (q.get('error') || !q.get('code')) return done('cancelled');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code: q.get('code')!, grant_type: 'authorization_code', redirect_uri: REDIRECT_URI }),
  });
  const j = await res.json();
  if (!res.ok || !j.refresh_token) { console.error('google exchange', res.status, j.error); return done('failed'); }
  const granted = String(j.scope ?? '');
  if (!granted.includes('calendar.events') || !granted.includes('calendar.freebusy')) return done('scopes');

  // Which Google account was connected (from Google's own reply, straight from Google over HTTPS).
  let email: string | null = null;
  try { email = JSON.parse(atob(String(j.id_token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email ?? null; } catch (_) { /* not needed */ }

  const { error } = await admin.from('google_connection').upsert({ id: true, refresh_token: j.refresh_token, email, connected_at: new Date().toISOString() });
  if (error) { console.error('save', error.message); return done('failed'); }
  await admin.from('booking_settings').update({ google_email: email, google_connected_at: new Date().toISOString() }).eq('id', true);
  return done('ok');
});
