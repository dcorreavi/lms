// transcribe: a signed-in student sends a short recording of one sentence from a "Say it" activity;
// this returns what OpenAI's speech-to-text heard. The page compares it with the sentence.
// Runs on Supabase (Edge Functions). Secret in Supabase → Edge Functions → Secrets, never in this repo:
//   OPENAI_API_KEY
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
//
// Limits (against abuse and cost): 3 recordings per sentence per student, 150 per student per day, 2 MB / ~15 s each.
// Daniel (is_admin) has no limit. Every recording is logged in public.speech_attempts.
import { createClient } from 'npm:@supabase/supabase-js@2';

const MAX_TRIES = 3, MAX_PER_DAY = 150, MAX_BYTES = 2_000_000;
const MODEL = 'gpt-4o-mini-transcribe';
const URL_ = Deno.env.get('SUPABASE_URL')!;
const admin = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const ORIGINS = ['https://app.espanolsimple.online', 'https://app.learnspanishwithdaniel.xyz', 'http://localhost:8766'];

const cors = (origin: string) => ({
  'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Vary': 'Origin',
});

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') ?? '';
  const headers = { ...cors(origin), 'Content-Type': 'application/json' };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  if (!ORIGINS.includes(origin)) return reply(403, { error: 'origin' });

  // Who is speaking: the signed-in student's session token.
  const auth = req.headers.get('authorization') ?? '';
  const { data: { user } } = await admin.auth.getUser(auth.replace(/^Bearer\s+/i, ''));
  if (!user) return reply(401, { error: 'signin' });

  let form: FormData;
  try { form = await req.formData(); } catch (_) { return reply(400, { error: 'form' }); }
  const audio = form.get('audio'), activityId = String(form.get('activity_id') ?? ''), line = Number(form.get('line'));
  if (!(audio instanceof File) || !audio.size) return reply(400, { error: 'audio' });
  if (audio.size > MAX_BYTES) return reply(413, { error: 'too_long' });
  if (audio.size < 2000) return reply(400, { error: 'too_short' });   // a click, not speech: not counted
  if (!/^[0-9a-f-]{36}$/i.test(activityId) || !Number.isInteger(line) || line < 0) return reply(400, { error: 'activity' });

  // The student must be allowed to see this activity (the database's own rules decide, with their token),
  // and the line must be one the student says.
  const asUser = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data: act } = await asUser.from('activities').select('id,type,content').eq('id', activityId).maybeSingle();
  const ln = act?.type === 'say' ? act.content?.lines?.[line] : null;
  if (!ln || ln.who !== act!.content.student) return reply(404, { error: 'activity' });

  const { data: prof } = await admin.from('profiles').select('is_admin').eq('id', user.id).single();
  const isAdmin = !!prof?.is_admin;
  const { count: tries } = await admin.from('speech_attempts').select('id', { count: 'exact', head: true })
    .eq('user_id', user.id).eq('activity_id', activityId).eq('line', line);
  if (!isAdmin) {
    if ((tries ?? 0) >= MAX_TRIES) return reply(429, { error: 'limit', left: 0 });
    const since = new Date(Date.now() - 86_400_000).toISOString();
    const { count: today } = await admin.from('speech_attempts').select('id', { count: 'exact', head: true })
      .eq('user_id', user.id).gte('created_at', since);
    if ((today ?? 0) >= MAX_PER_DAY) return reply(429, { error: 'daily', left: Math.max(0, MAX_TRIES - (tries ?? 0)) });
  }

  // Count the try before calling OpenAI, so failed or repeated calls can't get around the limit.
  const { data: row, error } = await admin.from('speech_attempts')
    .insert({ user_id: user.id, activity_id: activityId, line }).select('id').single();
  if (error) return reply(500, { error: 'save' });
  const left = isAdmin ? MAX_TRIES : Math.max(0, MAX_TRIES - (tries ?? 0) - 1);

  const fd = new FormData();
  fd.append('file', audio, audio.name || 'speech.webm');
  fd.append('model', MODEL);
  fd.append('language', 'es');
  fd.append('response_format', 'json');
  // Literal transcript: we want to see the learner's real mistakes, so the expected sentence is NOT sent.
  fd.append('prompt', 'Transcripción literal de un estudiante de español. Escribe exactamente lo que dice, con sus errores.');
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST', headers: { Authorization: 'Bearer ' + Deno.env.get('OPENAI_API_KEY') }, body: fd });
  if (!r.ok) return reply(502, { error: 'transcribe', left });
  const text = String((await r.json()).text ?? '').trim();
  // Nothing heard: give the try back.
  if (!text) { await admin.from('speech_attempts').delete().eq('id', row.id); return reply(200, { text, left: isAdmin ? left : left + 1 }); }
  await admin.from('speech_attempts').update({ heard: text.slice(0, 500) }).eq('id', row.id);
  return reply(200, { text, left });
});
