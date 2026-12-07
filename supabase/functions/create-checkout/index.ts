// create-checkout: a signed-in student asks to buy something; this returns a Stripe payment page link.
// Runs on Supabase (Edge Functions). Secrets live in Supabase → Edge Functions → Secrets, never in this repo:
//   STRIPE_SECRET_KEY   sk_test_… while testing, sk_live_… once live
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
//
// The browser only says WHAT to buy (e.g. "speaking_8"). The price comes from Stripe (by lookup key),
// and the payment is only trusted once Stripe confirms it to the stripe-webhook function.
import Stripe from 'npm:stripe@23';
import { createClient } from 'npm:@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', { httpClient: Stripe.createFetchHttpClient() });
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

// Pages allowed to start a payment and to be sent back to afterwards.
const ORIGINS = ['https://app.espanolsimple.online', 'https://app.learnspanishwithdaniel.xyz', 'http://localhost:8766'];
const ITEMS = ['self_study_1', 'self_study_2', 'self_study_3', 'self_study_4', 'speaking_4', 'speaking_8', 'speaking_16', 'one_to_one_4', 'one_to_one_8', 'one_to_one_16'];
const SELF_STUDY_LEVELS = ['A1', 'A2', 'B1', 'B2'];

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

  // Who is buying: the signed-in student's session token.
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return reply(401, { error: 'signin' });

  let body: { item?: string; levels?: unknown; start_level?: string; lang?: string; back?: string } = {};
  try { body = await req.json(); } catch (_) { /* empty body */ }
  const item = String(body.item ?? '');
  if (!ITEMS.includes(item)) return reply(400, { error: 'item' });

  // Self-study: which levels. The pack only sets how many (1, 2 or 4); the student picks which ones,
  // in any combination (e.g. A1 + A2 or A2 + B2). The page sends them as "levels".
  let levels: string[] = [];
  if (item.startsWith('self_study_')) {
    const n = Number(item.slice(-1));
    if (Array.isArray(body.levels)) {
      const picked = [...new Set(body.levels.map(String))];
      levels = SELF_STUDY_LEVELS.filter((c) => picked.includes(c));   // keeps them in course order
      if (levels.length !== picked.length || levels.length !== n) return reply(400, { error: 'levels' });
    } else {
      // Older pages sent only a starting level: "2 levels" from B1 means B1 + B2, pack 3 means every level left.
      const from = SELF_STUDY_LEVELS.indexOf(String(body.start_level ?? ''));
      if (from < 0) return reply(400, { error: 'levels' });
      levels = n === 3 ? SELF_STUDY_LEVELS.slice(from) : SELF_STUDY_LEVELS.slice(from, from + n);
      if (n === 3 ? levels.length < 3 : levels.length !== n) return reply(400, { error: 'levels' });
    }
    // Don't sell a level the student already has.
    const { data: owned } = await admin.from('enrollments').select('level_id').eq('user_id', user.id).eq('status', 'active');
    const ownedIds = (owned ?? []).map((e) => e.level_id);
    const { data: lv } = await admin.from('levels').select('id, code');
    const ownedCodes = (lv ?? []).filter((l) => ownedIds.includes(l.id)).map((l) => l.code);
    if (levels.some((c) => ownedCodes.includes(c))) return reply(400, { error: 'owned' });
  }

  const prices = await stripe.prices.list({ lookup_keys: [item], active: true, limit: 1 });
  const price = prices.data[0];
  if (!price) return reply(500, { error: 'price' });

  // Where to send the student back: a page of the student area on an allowed site.
  const back = /^\/(home|lesson)\/(\?[\w=&%-]*)?$/.test(String(body.back ?? '')) ? String(body.back) : '/home/';
  const metadata = { user_id: user.id, item, levels: levels.join(',') };

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{ price: price.id, quantity: 1 }],
    client_reference_id: user.id,
    customer_email: user.email ?? undefined,
    customer_creation: 'always',
    locale: body.lang === 'ru' ? 'ru' : 'en',
    metadata,
    payment_intent_data: {
      metadata,
      description: levels.length ? `Self-study course: ${levels.join(' + ')}` : undefined,
    },
    success_url: `${origin}/home/?paid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${back}`,
  });
  return reply(200, { url: session.url });
});
