// stripe-webhook: Stripe calls this after a payment. It is the ONLY place that unlocks levels or records packs.
// Runs on Supabase (Edge Functions). Secrets live in Supabase → Edge Functions → Secrets, never in this repo:
//   STRIPE_SECRET_KEY       sk_test_… while testing, sk_live_… once live
//   STRIPE_WEBHOOK_SECRET   whsec_… shown by Stripe when the webhook endpoint is created
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
// Events to send it (Stripe → Developers → Webhooks): checkout.session.completed, checkout.session.async_payment_succeeded
import Stripe from 'npm:stripe@23';
import { createClient } from 'npm:@supabase/supabase-js@2';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', { httpClient: Stripe.createFetchHttpClient() });
const crypto = Stripe.createSubtleCryptoProvider();
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method', { status: 405 });

  // Check the message really comes from Stripe (signed with the webhook secret).
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      await req.text(), req.headers.get('stripe-signature') ?? '',
      Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '', undefined, crypto);
  } catch (_) {
    return new Response('bad signature', { status: 400 });
  }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const s = event.data.object as Stripe.Checkout.Session;
    // Card payments are 'paid' at once. Slower methods (bank debits) arrive later as async_payment_succeeded.
    if (s.payment_status !== 'paid') return new Response('waiting for payment', { status: 200 });
    const m = s.metadata ?? {};
    if (!m.user_id || !m.item) return new Response('not ours', { status: 200 }); // e.g. a Payment Link made in the dashboard
    const { error } = await admin.rpc('record_stripe_purchase', {
      p_user: m.user_id,
      p_item: m.item,
      p_levels: m.levels ? m.levels.split(',') : [],
      p_amount: s.amount_total,
      p_currency: s.currency,
      p_session: s.id,
      p_payment_intent: typeof s.payment_intent === 'string' ? s.payment_intent : s.payment_intent?.id ?? null,
    });
    // A failure answers 500, so Stripe tries again later (for up to 3 days).
    if (error) { console.error('record_stripe_purchase', error); return new Response('db error', { status: 500 }); }
  }
  return new Response('ok', { status: 200 });
});
