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

# Bookings: Google Calendar + Google Meet (replaces Calendly)

Students book straight into your Google Calendar: free consultations on the website (`learnspanishwithdaniel.xyz/book/`), paid sessions in the student area (**Live classes**). Each booking gets a Google Meet link, and both of you get an email (through Brevo). Everything here is free: the Calendar API, Meet (one-to-one calls up to 24 hours), Supabase and Brevo's free plan.

**Keep secret:** the Google *client secret* and the Brevo *API key*. Paste them only into Supabase's Secrets page.

## 1. Google Cloud: a small "calendar connector" (about 10 minutes)

Use a **new, separate project**, so the students' "Continue with Google" screen stays exactly as it is.

1. Go to **console.cloud.google.com**, signed in with the Google account whose calendar you teach from.
2. Project picker at the top → **New project** → name it `Calendar connector` → **Create**, then select it.
3. Search for **Google Calendar API** → **Enable**.
4. Search for **Google Auth Platform** → **Get started**:
   - App name: `Español con Daniel bookings` · Support email: yours
   - Audience: **External**
   - Contact email: yours → agree → **Create**
5. **Audience** → **Publish app** → Confirm. (If it stays in "Testing", Google disconnects it every 7 days.)
6. **Data access** → **Add or remove scopes** → tick these two (use the filter box), then **Update** → **Save**:
   - `.../auth/calendar.freebusy` (see when you're busy, not what the events are)
   - `.../auth/calendar.events` (create, move and delete the lesson events)
7. **Clients** → **Create client**:
   - Application type: **Web application** · Name: `Booking engine`
   - **Authorized redirect URIs** → **Add URI**: `https://nsmbeynoqtmtbfwowzyp.supabase.co/functions/v1/google-connect`
   - **Create**. Copy the **Client ID** and the **Client secret**.
8. In Supabase: **Edge Functions → Secrets** → add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` with those values → **Save**.

> Google won't review this app, and it doesn't need to: only you ever connect to it.

## 2. Brevo: an API key for the booking emails

1. Brevo → **SMTP & API** → **API keys** tab → **Generate a new API key** → name it `Booking emails` → copy it.
2. Supabase → **Edge Functions → Secrets** → add `BREVO_API_KEY` with that value → **Save**.

Emails go out from `hola@learnspanishwithdaniel.xyz` (the sender you already set up for sign-in emails). If you'd like another verified sender, add a secret `BOOKING_FROM_EMAIL` with it.

## 3. The bookings table

1. Supabase → **Integrations** → find **Cron** → **Enable** (it sends the reminder emails). If the SQL below says `pg_cron` is missing, this step is the fix.
2. **SQL Editor** → **New query** → paste all of `supabase/007_bookings.sql` → **Run**.

## 4. Let Claude install the two programs

Claude deploys `booking` and `google-connect` (the same way as the Stripe ones).

## 5. Connect your calendar

1. Open the editor → **Bookings** tab → **Connect Google Calendar**.
2. Choose your Google account. Google says **"Google hasn't verified this app"**: that's expected for your own private app. Click **Advanced** → **Go to Español con Daniel bookings (unsafe)**.
3. Tick **both** boxes (free/busy and events) → **Continue**. You come back to the editor with "Google Calendar connected ✓".
4. Press **Test**. It makes a test event in your calendar with a Meet link and deletes it straight away. You should see "Works ✓".

## 6. Your rules

In the same tab, under **Rules**: your time zone, working hours for each day, buffer, minimum notice, how far ahead people can book, consultations per day and the free-cancel time. Save.

**Days off and other plans:** anything **busy** in your Google Calendar blocks those times. All-day events count only if they're set to **Busy** (or use **Out of office**).

**Cancelling a booking:** use **Cancel** in the editor's Bookings tab, not delete in Google Calendar. Then the student gets an email and their credit back.

## How it works for students

- **Free consultation:** every booking button on the website, the placement game and the speaking check opens `learnspanishwithdaniel.xyz/book/`. The email has a link to reschedule or cancel.
- **Paid sessions:** in the student area, **Live classes** shows the free times for the packs they have. Booking uses one credit; cancelling in time (by default 24 hours before) gives it back. After that, moving isn't possible and a cancellation counts as used.
- **Reminders:** about 3 hours before each session, by email.
- **Tracking (VK Ads / Google Analytics):** website `consultation_booked` (plus `consultation_moved`, `consultation_cancelled`); student area `lms_session_booked`, `lms_session_moved`, `lms_session_cancelled`, `lms_session_join`. Create the ones you want as goals in VK Ads.

---

# Speaking practice ("Say it")

Self-study students say the lesson's sentences out loud; a small Supabase program (`transcribe`) sends each recording to OpenAI's speech-to-text and returns what it heard. Each sentence can be recorded 3 times per student (150 recordings a day at most). It costs about $0.003 per minute of speech.

**Keep secret:** the OpenAI API key (`sk-…`). Paste it only into Supabase's Secrets page, never into the chat or a file here.

1. Supabase → **SQL Editor** → **New query** → paste all of `supabase/010_speaking_practice.sql` → **Run**. Then, in a new query, `supabase/011_sample_lesson_say.sql` (the sample lesson's "Say it" activity).
2. Supabase → **Edge Functions → Secrets** → add `OPENAI_API_KEY` with your OpenAI key → **Save**.
3. Claude deploys `transcribe` (`supabase functions deploy transcribe`), after `supabase login` if needed.

---

# Speaking club (weekly group call on Jitsi)

Needs the "Bookings" steps above first (Google Calendar connected, Brevo key).

1. Supabase → **SQL Editor** → **New query** → paste all of `supabase/008_speaking_club.sql` → **Run**.
2. Claude deploys the updated `booking` function.
3. Editor → **Bookings** → **Speaking club** → **Club rules**. Check them and save. Defaults:
   - every Thursday at 19:00 Madrid time, 60 minutes;
   - the page closes at 10 sign-ups, and you can add people up to 12;
   - 4 weeks open, sign-ups close 2 hours before.

**On the night:**
1. Open the Jitsi link of that date. It's in your Google Calendar and in the editor.
2. Sign in on Jitsi (Google is fine) so you're the host.
3. Open breakout rooms from the participants panel.

**Days off:** press **Cancel date** in the editor. Everyone who signed up gets an email, and the page stops offering that date.
