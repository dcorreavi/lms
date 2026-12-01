# Setting up sign-in

These are the steps only you can do, because they happen in your own accounts. Each part takes 5–15 minutes. When a step says "send to Claude", paste it into the chat.

**Keep secret:** your Supabase database password, the Google *client secret* and the Brevo *SMTP key*. Paste them only where these steps say, never into the chat or into a file here.

**Fine to share:** the Supabase project URL and publishable key. They're meant to be public.

---

## 1. Create the Supabase project

1. Go to **supabase.com** and sign up. "Continue with GitHub" is easiest.
2. Click **New project**.
   - Name: `espanol-con-daniel`
   - Database password: click **Generate a password** and save it in your password manager.
   - Region: **Central EU (Frankfurt)**, which is close to most of your students.
   - Plan: **Free**.
3. Wait about a minute while it's set up.

## 2. Send Claude the two public keys

1. In the project, click **Project Settings** (the gear at the bottom left) → **API Keys**.
2. Copy the **Publishable key** (it starts with `sb_publishable_`).
3. Go to **Project Settings → Data API** and copy the **Project URL** (`https://….supabase.co`).
4. **Send both to Claude.** Claude will put them in `config.js`.

## 3. Create the student list

1. In the left menu, open **SQL Editor** → **New query**.
2. Open the file `supabase/setup.sql` from this folder, copy all of it, paste it in and click **Run**. It should say "Success. No rows returned".
3. From now on, everyone who signs up appears in **Table Editor → profiles**.

## 4. Tell Supabase which pages may sign people in

Go to **Authentication → URL Configuration**.

- **Site URL:** `https://app.learnspanishwithdaniel.xyz`
- **Redirect URLs**: add both:
  - `http://localhost:8766/**` (for previewing on your Mac)
  - `https://app.learnspanishwithdaniel.xyz/**`

## 5. Send the sign-in emails through Brevo

Out of the box, Supabase only sends emails to your own address and only a few per hour. Your Brevo account fixes that, and its free plan sends 300 emails a day.

**In Brevo:**
1. **Senders, Domains & Dedicated IPs → Domains**: check that `learnspanishwithdaniel.xyz` is verified. If it isn't, Brevo shows you the DNS records to add.
2. **Senders**: add `hola@learnspanishwithdaniel.xyz` (or whatever address you'd like) with the name **Español con Daniel**.
3. **SMTP & API → SMTP** tab: note the **SMTP server** (`smtp-relay.brevo.com`), **port** (`587`) and **login**. Click **Generate a new SMTP key** and copy it.

**In Supabase:** go to **Authentication → Emails → SMTP Settings** and switch on **Enable custom SMTP**.
- Sender email: `hola@learnspanishwithdaniel.xyz` · Sender name: `Español con Daniel`
- Host: `smtp-relay.brevo.com` · Port: `587`
- Username: your Brevo SMTP login · Password: the SMTP key
- Save.

Then go to **Authentication → Rate Limits** and set **emails per hour** to `100`.

## 6. Make the emails look right (and include the code)

Some students open email in the Mail.ru or Yandex app, where sign-in links can open in the wrong browser. So each email also carries a code they can type instead.

Go to **Authentication → Emails → Templates**. Edit **both** "Confirm signup" and "Magic Link":

**Subject:**
```
Your sign-in to Español con Daniel · Вход в Español con Daniel
```

**Body** (switch the editor to **Source** first if it has that option):
```html
<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#17181C;max-width:480px">
  <p><b>Español con Daniel</b></p>
  <p>Tap the button to sign in to your student area, or type this code on the sign-in page:</p>
  <p>Нажми на кнопку, чтобы войти в кабинет ученика, или введи этот код на странице входа:</p>
  <p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
  <p><a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:12px 22px;background:#2F55D4;color:#ffffff;border-radius:8px;text-decoration:none;font-weight:bold">Sign in · Войти</a></p>
  <p style="color:#5C5E66;font-size:13px">The link and code work for one hour. If you didn't ask for this, just ignore this email.<br>
  Ссылка и код действуют час. Если ты не запрашивал вход, просто не обращай внимания на это письмо.</p>
</div>
```

## 7. Switch on "Continue with Google"

**In Supabase first:** go to **Authentication → Sign In / Providers → Google** and copy the **Callback URL** it shows (`https://….supabase.co/auth/v1/callback`). Leave this tab open.

**In Google Cloud** (console.cloud.google.com, signed in with your Google account):
1. At the top, click the project picker → **New project** → name it `Español con Daniel` → **Create**, then select it.
2. Search for **Google Auth Platform** and open it → **Get started**.
   - App name: `Español con Daniel` · Support email: yours
   - Audience: **External**
   - Contact email: yours → agree → **Create**
3. **Branding**: add your logo if you like. Under **Authorized domains**, add `learnspanishwithdaniel.xyz` and `supabase.co`. Save.
4. **Audience**: click **Publish app**. Otherwise only test users you list can sign in.
5. **Clients** → **Create client**:
   - Application type: **Web application** · Name: `Student area`
   - **Authorized JavaScript origins**: `https://app.learnspanishwithdaniel.xyz` and `http://localhost:8766`
   - **Authorized redirect URIs**: the Callback URL you copied from Supabase
   - **Create**. Copy the **Client ID** and **Client secret**.

**Back in Supabase**, in the Google provider: switch it on, paste the Client ID and Client secret, and click **Save**.

> Google's sign-in screen will say "continue to ….supabase.co". To show your own domain instead, Supabase charges extra for a custom domain. We can do that later if it bothers you.

## 8. Tell Claude you're done

Claude will then test both ways of signing in with you and put the student area online.

---

# Payments with Stripe

Students pay on Stripe's own page. Stripe then tells a small Supabase program (`stripe-webhook`), which unlocks self-study levels and records packs. Both programs live in `supabase/functions/`.

**Keep secret:** the Stripe secret key (`sk_…`) and the webhook signing secret (`whsec_…`). Paste them only into Supabase's Secrets page, never into the chat or a file here.

## 1. Add the purchases table

Supabase → **SQL Editor** → **New query** → paste all of `supabase/006_payments.sql` → **Run**.

## 2. Let Claude install the two programs

Claude starts `supabase login` in a terminal tab. Press Enter, sign in to Supabase in the browser and allow access. Claude then deploys `create-checkout` and `stripe-webhook`.

## 3. Give Supabase your Stripe secret key

1. In Stripe, pick the right account at the top left (the **sandbox** while testing, your real account once live).
2. **Developers → API keys** → **Secret key** → **Reveal** → copy it (`sk_test_…` while testing). For the live account, use a **restricted key** (`rk_live_…`) with only: Checkout Sessions *Write*, Prices *Read*, Products *Read*, Customers *Write*.
3. In Supabase: **Edge Functions → Secrets** → add a secret named `STRIPE_SECRET_KEY` with that value → **Save**.

## 4. Tell Stripe where to send payment confirmations (the webhook)

1. In Stripe: **Developers → Webhooks** → **Add destination**.
2. Events: tick `checkout.session.completed` and `checkout.session.async_payment_succeeded` → **Continue** → **Webhook endpoint** → **Continue**.
3. Endpoint URL: `https://nsmbeynoqtmtbfwowzyp.supabase.co/functions/v1/stripe-webhook` → **Create destination**.
4. On the new destination's page, **Signing secret** → **Reveal** → copy it (`whsec_…`).
5. In Supabase: **Edge Functions → Secrets** → add `STRIPE_WEBHOOK_SECRET` with that value → **Save**.

## Going live (real money)

Only once test payments work:
1. In Stripe, finish **Activate payments** for your real account (business details, bank account for payouts) and choose the payout schedule under **Settings → Payouts**.
2. Claude creates the same 9 products in the live account (same lookup keys: `self_study_1/2/3`, `speaking_4/8/16`, `one_to_one_4/8/16`).
3. Repeat steps 3 and 4 in the live account: replace `STRIPE_SECRET_KEY` with `sk_live_…` and `STRIPE_WEBHOOK_SECRET` with the live webhook's `whsec_…`.
4. Recommended Stripe settings: **Settings → Payment methods** (keep Link, Apple Pay and Google Pay on), **Settings → Adaptive Pricing** (shows prices in the student's currency), **Settings → Branding** (logo and colour, used on the payment page and invoices).

If prices change in `config.js`, the Stripe prices must change too: tell Claude.

## Invoices (companies, custom packs)

No code needed. In Stripe: **Invoices → Create invoice**, add the customer and the lines, send. The client pays on Stripe's invoice page. Packs bought this way don't appear in the editor by themselves: add them there with **Add (paid on WhatsApp)**.

---

# Speaking practice ("Say it")

Self-study students say the lesson's sentences out loud; a small Supabase program (`transcribe`) sends each recording to OpenAI's speech-to-text and returns what it heard. Each sentence can be recorded 3 times per student (150 recordings a day at most). It costs about $0.003 per minute of speech.

**Keep secret:** the OpenAI API key (`sk-…`). Paste it only into Supabase's Secrets page, never into the chat or a file here.

1. Supabase → **SQL Editor** → **New query** → paste all of `supabase/010_speaking_practice.sql` → **Run**. Then, in a new query, `supabase/011_sample_lesson_say.sql` (the sample lesson's "Say it" activity).
2. Supabase → **Edge Functions → Secrets** → add `OPENAI_API_KEY` with your OpenAI key → **Save**.
3. Claude deploys `transcribe` (`supabase functions deploy transcribe`), after `supabase login` if needed.
