-- Применено 04.12.2026: Telegram-бот (коды входа/привязки, журнал отправленных уведомлений, расписание рассылки)
create table if not exists public.tg_codes (code text primary key, purpose text not null check (purpose in ('link','login')),
  user_id uuid references public.profiles(id) on delete cascade, chat_id bigint, email text, done boolean not null default false,
  used boolean not null default false, attempts int not null default 0, created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '15 minutes');
alter table public.tg_codes enable row level security;
create table if not exists public.tg_sent (user_id uuid not null references public.profiles(id) on delete cascade, key text not null,
  sent_at timestamptz not null default now(), primary key (user_id, key));
alter table public.tg_sent enable row level security;
create unique index if not exists profiles_phone_uniq on public.profiles(phone) where phone is not null;
create extension if not exists pg_net; create extension if not exists pg_cron;
select cron.schedule('qed-tg-notify','*/10 * * * *', $$select net.http_post(url:='https://bjzoowjsnjaflxevowcx.supabase.co/functions/v1/tg-notify', headers:='{"Content-Type":"application/json"}'::jsonb, body:='{}'::jsonb, timeout_milliseconds:=55000)$$);
select cron.schedule('qed-tg-cleanup','15 21 * * *', $$delete from public.tg_codes where expires_at < now() - interval '1 day'; delete from public.tg_sent where sent_at < now() - interval '60 days'$$);
