-- Payments: what each student bought, and how many sessions or lessons they have left.
-- Run after 005 in Supabase: SQL Editor → New query → paste all of this → Run. Running it again is safe.
--
-- How it works:
--   • A student pays on Stripe's page. Stripe then tells our Supabase function "stripe-webhook",
--     which calls record_stripe_purchase() below. Only that function (with the server's key) can call it.
--   • Self-study: the paid levels become 'active' straight away.
--   • Speaking sessions / one-to-one lessons: the pack is recorded with its size.
--     Daniel presses "−1" in the editor after each session, which counts up sessions_used.
--   • Daniel can also add a pack by hand in the editor (for students who paid on WhatsApp).
--   • Students can read their own purchases; they can never create or change one.

do $$ begin create type public.purchase_kind as enum ('self_study', 'speaking', 'one_to_one');
exception when duplicate_object then null; end $$;

create table if not exists public.purchases (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid not null references auth.users (id) on delete cascade,
  kind                   public.purchase_kind not null,
  item                   text not null,                     -- e.g. 'speaking_8', 'self_study_2' (Stripe price lookup key)
  quantity               smallint not null check (quantity > 0),  -- sessions/lessons in the pack, or number of levels
  levels                 text[],                            -- self-study only, e.g. {A2,B1}
  sessions_used          smallint not null default 0,
  amount_cents           integer,                           -- what the student paid, in cents
  currency               text,
  source                 text not null default 'stripe' check (source in ('stripe', 'manual')),
  stripe_session_id      text unique,                       -- the Stripe Checkout Session (cs_…)
  stripe_payment_intent  text,                              -- the Stripe payment (pi_…), to find it in the Stripe dashboard
  note                   text,
  created_at             timestamptz not null default now(),
  check (sessions_used >= 0 and sessions_used <= quantity)
);
create index if not exists purchases_user_idx on public.purchases (user_id, created_at desc);

alter table public.purchases enable row level security;
revoke all on public.purchases from anon;

drop policy if exists "Students read their purchases" on public.purchases;
create policy "Students read their purchases" on public.purchases for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "Daniel edits purchases" on public.purchases;
create policy "Daniel edits purchases" on public.purchases for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Called by the stripe-webhook function after Stripe confirms a payment.
-- Safe to call twice for the same payment (Stripe sometimes sends an event more than once).
create or replace function public.record_stripe_purchase(
  p_user uuid, p_item text, p_levels text[], p_amount integer, p_currency text,
  p_session text, p_payment_intent text
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  k public.purchase_kind;
  q smallint;
begin
  k := case
         when p_item like 'self_study_%' then 'self_study'
         when p_item like 'speaking_%'   then 'speaking'
         when p_item like 'one_to_one_%' then 'one_to_one'
       end;
  if k is null then raise exception 'Unknown item %', p_item; end if;
  q := (regexp_match(p_item, '(\d+)$'))[1]::smallint;

  insert into public.purchases (user_id, kind, item, quantity, levels, amount_cents, currency, stripe_session_id, stripe_payment_intent)
  values (p_user, k, p_item, q, case when k = 'self_study' then p_levels end, p_amount, p_currency, p_session, p_payment_intent)
  on conflict (stripe_session_id) do nothing;

  -- Self-study: unlock every paid level. A level the student already has as active (e.g. teacher-led) stays as it is.
  if k = 'self_study' then
    insert into public.enrollments (user_id, level_id, track, status)
    select p_user, l.id, 'self_study', 'active'
    from public.levels l where l.code = any (p_levels) and l.self_study
    on conflict (user_id, level_id) do update
      set status = 'active',
          track  = case when public.enrollments.status = 'active' then public.enrollments.track else 'self_study'::public.study_track end;
  end if;
end;
$$;
revoke all on function public.record_stripe_purchase(uuid, text, text[], integer, text, text, text) from public, anon, authenticated;
grant execute on function public.record_stripe_purchase(uuid, text, text[], integer, text, text, text) to service_role;
