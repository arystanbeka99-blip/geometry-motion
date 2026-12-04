-- =====================================================================
-- QED Math Space — основная схема базы данных (Supabase / Postgres)
-- Применена к проекту bjzoowjsnjaflxevowcx (Франкфурт) 04.12.2026 как миграция «qed_core»
-- (точный применённый вариант: отдельные политики insert/update/delete, индексы, защита book_trial от гонок).
-- Принцип защиты (Row Level Security):
--   • учитель видит и меняет только свои данные и своих учеников;
--   • ученик видит только свои занятия, ДЗ, оплаты и переписку;
--   • родитель видит только своих детей (по подтверждённому телефону);
--   • роль, тариф и телефон пользователь сам изменить не может.
-- =====================================================================

create schema if not exists qed;

-- ---------- профили пользователей ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        text not null default 'teacher' check (role in ('teacher','student','parent','admin')),
  first_name  text not null default '',
  last_name   text not null default '',
  email       text,
  phone       text,               -- подтверждённый номер (ставит только сервер)
  avatar_url  text,
  color       text default 'mint',
  subject     text default 'Математика',
  zoom_url    text,
  plan        text not null default 'free' check (plan in ('free','pro','premium')),
  plan_until  timestamptz,
  created_at  timestamptz not null default now()
);

-- ---------- ученики учителя ----------
create table if not exists public.students (
  id            uuid primary key default gen_random_uuid(),
  teacher_id    uuid not null references public.profiles(id) on delete cascade,
  first_name    text not null default '',
  last_name     text not null default '',
  grade         text, goal text, notes text,
  email         text,             -- связь с кабинетом ученика
  phone         text,
  parent_name   text,
  parent_phone  text,             -- связь с кабинетом родителя
  zoom_url      text,
  price         integer,
  pay_mode      text not null default 'lesson' check (pay_mode in ('lesson','month')),
  pay_day       smallint check (pay_day between 1 and 31),
  schedule      text,
  is_test       boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists students_teacher_idx on public.students(teacher_id);
create index if not exists students_email_idx on public.students(lower(email));
create index if not exists students_parent_idx on public.students(parent_phone);

create table if not exists public.groups (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  name        text not null,
  student_ids uuid[] not null default '{}'
);

create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  student_id  uuid not null references public.students(id) on delete cascade,
  amount      integer not null check (amount > 0),
  paid_at     timestamptz not null default now(),
  note        text
);
create index if not exists payments_teacher_idx on public.payments(teacher_id, paid_at);

-- ---------- расписание ----------
create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  student_id  uuid references public.students(id) on delete cascade,
  type        text not null check (type in ('lesson','event','slot','trial')),
  start_at    timestamptz not null,
  dur_min     integer not null default 60 check (dur_min between 5 and 600),
  title       text, topic text, note text, zoom_url text,
  attendance  text check (attendance in ('present','absent','cancelled')),
  attendance_at timestamptz,
  repeat_id   uuid,
  lead_id     uuid,
  created_at  timestamptz not null default now()
);
create index if not exists events_teacher_idx on public.events(teacher_id, start_at);
create index if not exists events_student_idx on public.events(student_id, start_at);

create table if not exists public.reschedule_requests (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  student_id  uuid not null references public.students(id) on delete cascade,
  event_id    uuid references public.events(id) on delete set null,
  from_user   uuid references public.profiles(id) on delete set null,
  from_role   text check (from_role in ('student','parent')),
  from_name   text,
  old_start   timestamptz, new_start timestamptz not null,
  reason      text,
  status      text not null default 'pending' check (status in ('pending','approved','declined')),
  answer      text,
  created_at  timestamptz not null default now(),
  decided_at  timestamptz
);

-- ---------- домашние задания ----------
create table if not exists public.homework (
  id           uuid primary key default gen_random_uuid(),
  teacher_id   uuid not null references public.profiles(id) on delete cascade,
  student_id   uuid not null references public.students(id) on delete cascade,
  title        text not null,
  note         text,
  test         jsonb,            -- вопросы теста (ответы видит только учитель через отдельную копию)
  files        jsonb not null default '[]',
  deadline     timestamptz,
  status       text not null default 'assigned' check (status in ('assigned','submitted','checked')),
  result       jsonb,
  submission   jsonb,
  videos       jsonb not null default '[]',
  grade        text, comment text,
  created_at   timestamptz not null default now(),
  submitted_at timestamptz, checked_at timestamptz, returned_at timestamptz
);
create index if not exists homework_teacher_idx on public.homework(teacher_id, status);
create index if not exists homework_student_idx on public.homework(student_id);

-- ---------- сообщения (канал ученика и канал родителя) ----------
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  student_id  uuid not null references public.students(id) on delete cascade,
  channel     text not null check (channel in ('student','parent')),
  sender_id   uuid references public.profiles(id) on delete set null,
  sender_role text not null check (sender_role in ('teacher','student','parent')),
  body        text not null default '',
  video       jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists messages_thread_idx on public.messages(student_id, channel, created_at);

-- ---------- публичная страница и заявки ----------
create table if not exists public.teacher_pages (
  teacher_id  uuid primary key references public.profiles(id) on delete cascade,
  slug        text not null unique check (slug ~ '^[a-z0-9]{3,40}$'),
  published   boolean not null default true,
  data        jsonb not null default '{}',   -- фото, «о себе», услуги, график, скидка, Kaspi
  updated_at  timestamptz not null default now()
);

create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  name        text not null, phone text not null,
  grade       text, goal text,
  service     text, dur_min integer, price integer,
  start_at    timestamptz,
  prepay      integer not null default 0,
  paid        boolean not null default false,
  status      text not null default 'new' check (status in ('new','accepted','declined')),
  created_at  timestamptz not null default now()
);

-- ---------- личные материалы учителя (тесты, карточки, доски, библиотека…) ----------
create table if not exists public.teacher_store (
  teacher_id  uuid not null references public.profiles(id) on delete cascade,
  kind        text not null check (kind in ('tests','cards','boards','library','lessons','trash','settings','mathfort')),
  data        jsonb not null default '[]',
  updated_at  timestamptz not null default now(),
  primary key (teacher_id, kind)
);

-- ---------- Telegram и коды активации ----------
create table if not exists public.telegram_links (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  chat_id    bigint not null unique,
  linked_at  timestamptz not null default now(),
  quiet      boolean not null default true    -- тишина 00:00–09:00
);

create table if not exists qed.activation_codes (
  code_hash  text primary key,
  plan       text not null check (plan in ('pro','premium')),
  months     integer not null default 12,
  used_by    uuid references public.profiles(id),
  used_at    timestamptz,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Вспомогательные функции
-- =====================================================================
create or replace function qed.my_phone() returns text language sql stable security definer set search_path = '' as $$
  select phone from public.profiles where id = (select auth.uid())
$$;

-- ученики, с которыми связан текущий пользователь (как ученик — по email, как родитель — по телефону)
create or replace function qed.my_student_ids() returns setof uuid language sql stable security definer set search_path = '' as $$
  select s.id from public.students s
  where (lower(s.email) = lower((select auth.jwt() ->> 'email')) and coalesce((select auth.jwt() ->> 'email'),'') <> '')
     or (s.parent_phone is not null and s.parent_phone = qed.my_phone())
$$;

create or replace function qed.is_parent_of(sid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.students s where s.id = sid and s.parent_phone is not null and s.parent_phone = qed.my_phone())
$$;

-- запрет менять роль, тариф и телефон самостоятельно
create or replace function qed.guard_profile() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon') then
    if tg_op = 'INSERT' then
      new.plan := 'free'; new.plan_until := null; new.phone := null;
      if new.role not in ('teacher','student','parent') then new.role := 'teacher'; end if;
    else
      new.role := old.role; new.plan := old.plan; new.plan_until := old.plan_until; new.phone := old.phone;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before insert or update on public.profiles for each row execute function qed.guard_profile();

-- профиль создаётся автоматически при регистрации
create or replace function qed.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, first_name, last_name, role)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data ->> 'first_name',''),
          coalesce(new.raw_user_meta_data ->> 'last_name',''),
          case when new.raw_user_meta_data ->> 'role' in ('teacher','student','parent') then new.raw_user_meta_data ->> 'role' else 'teacher' end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function qed.handle_new_user();

-- лимит бесплатного тарифа: до 3 учеников (тестовый не считается)
create or replace function qed.student_limit() returns trigger language plpgsql security definer set search_path = '' as $$
declare p text; n int;
begin
  select plan into p from public.profiles where id = new.teacher_id;
  if coalesce(p,'free') = 'free' and not new.is_test then
    select count(*) into n from public.students where teacher_id = new.teacher_id and not is_test;
    if n >= 3 then raise exception 'FREE_LIMIT: на бесплатном тарифе — до 3 учеников'; end if;
  end if;
  return new;
end $$;
drop trigger if exists student_limit on public.students;
create trigger student_limit before insert on public.students for each row execute function qed.student_limit();

-- активация тарифа кодом
create or replace function public.redeem_code(code text) returns text language plpgsql security definer set search_path = '' as $$
declare c qed.activation_codes%rowtype; uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'NOT_AUTH'; end if;
  select * into c from qed.activation_codes
   where code_hash = encode(extensions.digest('qed:' || upper(trim(code)), 'sha256'), 'hex') for update;
  if not found then raise exception 'BAD_CODE'; end if;
  if c.used_by is not null and c.used_by <> uid then raise exception 'CODE_USED'; end if;
  update qed.activation_codes set used_by = uid, used_at = now() where code_hash = c.code_hash;
  update public.profiles set plan = c.plan, plan_until = now() + make_interval(months => c.months) where id = uid;
  return c.plan;
end $$;

-- ученик сдаёт ДЗ (меняет только свой ответ, не оценку)
create or replace function public.submit_homework(hw uuid, sub jsonb, res jsonb default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.homework h set submission = sub, result = coalesce(res, h.result), status = 'submitted', submitted_at = now()
   where h.id = hw and h.student_id in (select qed.my_student_ids()) and h.status = 'assigned'
     and not qed.is_parent_of(h.student_id);
  if not found then raise exception 'NOT_ALLOWED'; end if;
end $$;

-- запись на пробный урок со страницы учителя (без регистрации)
create or replace function public.book_trial(p_slug text, p_name text, p_phone text, p_grade text, p_goal text,
                                             p_service text, p_dur integer, p_start timestamptz) returns uuid
language plpgsql security definer set search_path = '' as $$
declare tp public.teacher_pages%rowtype; lid uuid; svc jsonb; price int; pre int := 0;
begin
  select * into tp from public.teacher_pages where slug = p_slug and published;
  if not found then raise exception 'NO_PAGE'; end if;
  if coalesce((tp.data ->> 'booking')::boolean, true) = false then raise exception 'BOOKING_OFF'; end if;
  if length(coalesce(p_name,'')) < 2 or p_phone !~ '^7[0-9]{10}$' then raise exception 'BAD_INPUT'; end if;
  if (select count(*) from public.leads where phone = p_phone and created_at > now() - interval '1 hour') >= 3 then raise exception 'TOO_MANY'; end if;
  select s into svc from jsonb_array_elements(tp.data -> 'services') s where s ->> 'name' = p_service limit 1;
  price := coalesce((svc ->> 'price')::int, 0);
  if coalesce((svc ->> 'trial')::boolean,false) and coalesce((tp.data #>> '{trial,on}')::boolean,false) then
    price := greatest(0, case when tp.data #>> '{trial,unit}' = '%' then round(price * (1 - (tp.data #>> '{trial,amount}')::numeric/100))::int
                              else price - coalesce((tp.data #>> '{trial,amount}')::int,0) end);
  end if;
  if coalesce((tp.data #>> '{prepay,on}')::boolean,false) then pre := least(coalesce((tp.data #>> '{prepay,amount}')::int,0), greatest(price,1)); end if;
  if p_start is not null then
    if p_start < now() + interval '2 hours' then raise exception 'TOO_SOON'; end if;
    if exists (select 1 from public.events e where e.teacher_id = tp.teacher_id and e.type <> 'slot'
               and coalesce(e.attendance,'') <> 'cancelled'
               and e.start_at < p_start + make_interval(mins => p_dur) and e.start_at + make_interval(mins => e.dur_min) > p_start) then
      raise exception 'SLOT_TAKEN';
    end if;
  end if;
  insert into public.leads (teacher_id,name,phone,grade,goal,service,dur_min,price,start_at,prepay)
  values (tp.teacher_id, left(p_name,80), p_phone, left(p_grade,40), left(p_goal,200), left(p_service,120), p_dur, price, p_start, pre)
  returning id into lid;
  if p_start is not null then
    insert into public.events (teacher_id,type,start_at,dur_min,title,topic,lead_id)
    values (tp.teacher_id,'trial',p_start,p_dur,'Пробный: '||left(p_name,80),left(p_service,120),lid);
  end if;
  return lid;
end $$;

-- занятость учителя для страницы записи (без имён учеников)
create or replace function public.busy_slots(p_slug text, p_from timestamptz, p_to timestamptz)
returns table(start_at timestamptz, dur_min integer) language sql stable security definer set search_path = '' as $$
  select e.start_at, e.dur_min from public.events e join public.teacher_pages tp on tp.teacher_id = e.teacher_id
  where tp.slug = p_slug and tp.published and e.type <> 'slot' and coalesce(e.attendance,'') <> 'cancelled'
    and e.start_at < p_to and e.start_at + make_interval(mins => e.dur_min) > p_from
$$;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles            enable row level security;
alter table public.students            enable row level security;
alter table public.groups              enable row level security;
alter table public.payments            enable row level security;
alter table public.events              enable row level security;
alter table public.reschedule_requests enable row level security;
alter table public.homework            enable row level security;
alter table public.messages            enable row level security;
alter table public.teacher_pages       enable row level security;
alter table public.leads               enable row level security;
alter table public.teacher_store       enable row level security;
alter table public.telegram_links      enable row level security;
alter table qed.activation_codes       enable row level security;

-- профили: свой профиль; учитель видит имена своих учеников-пользователей, ученик/родитель — имя своего учителя
create policy profiles_self_select on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_teacher_of_mine on public.profiles for select to authenticated
  using (id in (select teacher_id from public.students where id in (select qed.my_student_ids())));
create policy profiles_self_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ученики
create policy students_teacher_all on public.students for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy students_linked_select on public.students for select to authenticated
  using (id in (select qed.my_student_ids()));

create policy groups_teacher_all on public.groups for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));

-- оплаты
create policy payments_teacher_all on public.payments for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy payments_linked_select on public.payments for select to authenticated
  using (student_id in (select qed.my_student_ids()));

-- расписание
create policy events_teacher_all on public.events for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy events_linked_select on public.events for select to authenticated
  using (student_id in (select qed.my_student_ids()));

-- переносы
create policy rr_teacher_all on public.reschedule_requests for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy rr_linked_select on public.reschedule_requests for select to authenticated
  using (student_id in (select qed.my_student_ids()));
create policy rr_linked_insert on public.reschedule_requests for insert to authenticated
  with check (student_id in (select qed.my_student_ids()) and from_user = (select auth.uid()) and status = 'pending'
              and teacher_id = (select s.teacher_id from public.students s where s.id = student_id));

-- домашние задания (сдача — только через submit_homework)
create policy hw_teacher_all on public.homework for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy hw_linked_select on public.homework for select to authenticated
  using (student_id in (select qed.my_student_ids()));

-- сообщения: ученик пишет в свой канал, родитель — в родительский
create policy msg_teacher_all on public.messages for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()) and sender_role = 'teacher');
create policy msg_linked_select on public.messages for select to authenticated
  using (student_id in (select qed.my_student_ids())
         and ((channel = 'parent') = qed.is_parent_of(student_id)));
create policy msg_linked_insert on public.messages for insert to authenticated
  with check (student_id in (select qed.my_student_ids()) and sender_id = (select auth.uid())
              and teacher_id = (select s.teacher_id from public.students s where s.id = student_id)
              and ((channel = 'parent' and sender_role = 'parent' and qed.is_parent_of(student_id))
                or (channel = 'student' and sender_role = 'student' and not qed.is_parent_of(student_id))));

-- публичная страница: читать могут все, менять — только владелец
create policy pages_public_select on public.teacher_pages for select to anon, authenticated using (published);
create policy pages_owner_all on public.teacher_pages for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));

-- заявки: только учитель (создаются функцией book_trial)
create policy leads_teacher_all on public.leads for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));

-- личные материалы учителя
create policy store_owner_all on public.teacher_store for all to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));

-- Telegram: видно только своё (привязку делает сервер)
create policy tg_self_select on public.telegram_links for select to authenticated using (user_id = (select auth.uid()));
create policy tg_self_delete on public.telegram_links for delete to authenticated using (user_id = (select auth.uid()));
-- qed.activation_codes — без политик: недоступна клиентам вообще

-- права на функции
revoke all on function public.redeem_code(text) from public, anon;
grant execute on function public.redeem_code(text) to authenticated;
revoke all on function public.submit_homework(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.submit_homework(uuid, jsonb, jsonb) to authenticated;
grant execute on function public.book_trial(text,text,text,text,text,text,integer,timestamptz) to anon, authenticated;
grant execute on function public.busy_slots(text,timestamptz,timestamptz) to anon, authenticated;
grant usage on schema qed to authenticated;
grant execute on function qed.my_student_ids(), qed.is_parent_of(uuid), qed.my_phone() to authenticated;

-- =====================================================================
-- Хранилище файлов
--   files/<teacher_id>/...            — материалы учителя (PDF, видео, записи доски)
--   files/<teacher_id>/sub/<user_id>/ — ответы учеников (фото, PDF, кружочки)
--   public/<user_id>/...              — фото профиля и обложка страницы (открыто всем)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('files','files',false, 52428800), ('public','public',true, 5242880)
on conflict (id) do nothing;

create policy files_teacher_all on storage.objects for all to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy files_linked_read on storage.objects for select to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] in
         (select s.teacher_id::text from public.students s where s.id in (select qed.my_student_ids())));
create policy files_student_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and (storage.foldername(name))[2] = 'sub' and (storage.foldername(name))[3] = (select auth.uid())::text
              and (storage.foldername(name))[1] in (select s.teacher_id::text from public.students s where s.id in (select qed.my_student_ids())));
create policy public_owner_write on storage.objects for all to authenticated
  using (bucket_id = 'public' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'public' and (storage.foldername(name))[1] = (select auth.uid())::text);
