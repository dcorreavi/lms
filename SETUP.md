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
