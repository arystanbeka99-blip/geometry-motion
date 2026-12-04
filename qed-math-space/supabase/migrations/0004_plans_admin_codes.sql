-- Тарифы на сервере: срок действия, владелец платформы, выпуск кодов активации.

-- владельцы платформы (по почте: аккаунт может появиться позже)
create table if not exists qed.admins (email text primary key);
alter table qed.admins enable row level security;
insert into qed.admins(email) values ('akow7959@gmail.com') on conflict do nothing;

create or replace function qed.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from qed.admins a where lower(a.email) = lower(coalesce((select auth.jwt() ->> 'email'),'-')))
$$;

-- действующий тариф: после окончания срока — бесплатный
create or replace function qed.effective_plan(uid uuid) returns text language sql stable security definer set search_path = '' as $$
  select case when p.plan in ('pro','premium') and (p.plan_until is null or p.plan_until > now()) then p.plan else 'free' end
  from public.profiles p where p.id = uid
$$;

-- владелец получает «Премиум» без срока сразу при создании профиля
create or replace function qed.owner_plan() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists(select 1 from qed.admins a where lower(a.email) = lower(coalesce(new.email,'-'))) then
    update public.profiles set plan = 'premium', plan_until = null, role = 'teacher' where id = new.id;
  end if;
  return null;
end $$;
drop trigger if exists owner_plan on public.profiles;
create trigger owner_plan after insert on public.profiles for each row execute function qed.owner_plan();
update public.profiles p set plan = 'premium', plan_until = null
  where exists(select 1 from qed.admins a where lower(a.email) = lower(p.email));

-- лимит бесплатного тарифа: 3 ученика + 1 тестовый; учитывается срок подписки
create or replace function qed.student_limit() returns trigger language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if qed.effective_plan(new.teacher_id) = 'free' then
    if new.is_test then
      select count(*) into n from public.students where teacher_id = new.teacher_id and is_test and id <> new.id;
      if n >= 1 then raise exception 'FREE_LIMIT: тестовый ученик может быть только один'; end if;
    else
      select count(*) into n from public.students where teacher_id = new.teacher_id and not is_test and id <> new.id;
      if n >= 3 then raise exception 'FREE_LIMIT: на бесплатном тарифе — до 3 учеников'; end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists student_limit on public.students;
create trigger student_limit before insert or update of is_test on public.students for each row execute function qed.student_limit();

-- библиотека (рабочие тетради и тренажёры) — только «Премиум», проверка на сервере
create or replace function qed.store_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind = 'library' and jsonb_typeof(new.data) = 'array' and jsonb_array_length(new.data) > 0
     and (tg_op = 'INSERT' or new.data is distinct from old.data)
     and qed.effective_plan(new.teacher_id) <> 'premium' then
    raise exception 'PREMIUM_ONLY: библиотека доступна на тарифе «Премиум»';
  end if;
  return new;
end $$;
drop trigger if exists store_guard on public.teacher_store;
create trigger store_guard before insert or update on public.teacher_store for each row execute function qed.store_guard();

-- коды: кто купил (заметка) и последние символы для списка
alter table qed.activation_codes add column if not exists note text;
alter table qed.activation_codes add column if not exists tail text;
alter table qed.activation_codes add column if not exists created_by uuid;

-- активация: только учитель; срок продлевается, тариф не понижается
create or replace function public.redeem_code(code text) returns text language plpgsql security definer set search_path = '' as $$
declare c qed.activation_codes%rowtype; me public.profiles%rowtype; uid uuid := (select auth.uid()); np text; base timestamptz;
begin
  if uid is null then raise exception 'NOT_AUTH'; end if;
  select * into me from public.profiles where id = uid;
  if me.role not in ('teacher','admin') then raise exception 'ONLY_TEACHER: код активирует только учитель'; end if;
  select * into c from qed.activation_codes
   where code_hash = encode(extensions.digest('qed:' || upper(trim(code)), 'sha256'), 'hex') for update;
  if not found then raise exception 'BAD_CODE'; end if;
  if c.used_by is not null then
    if c.used_by = uid then return qed.effective_plan(uid); end if;
    raise exception 'CODE_USED';
  end if;
  update qed.activation_codes set used_by = uid, used_at = now() where code_hash = c.code_hash;
  np := case when qed.effective_plan(uid) = 'premium' then 'premium' else c.plan end;
  if me.plan_until is null and qed.effective_plan(uid) <> 'free' then return np; end if; -- бессрочный
  base := greatest(now(), coalesce(me.plan_until, now()));
  update public.profiles set plan = np, plan_until = base + make_interval(months => c.months) where id = uid;
  return np;
end $$;

-- выпуск кода владельцем платформы: код показывается один раз, хранится только его хэш
create or replace function public.admin_create_code(p_plan text, p_months int, p_note text default '') returns text
language plpgsql security definer set search_path = '' as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea := extensions.gen_random_bytes(8); s text := ''; i int;
begin
  if not qed.is_admin() then raise exception 'NOT_ADMIN'; end if;
  if p_plan not in ('pro','premium') or p_months not between 1 and 36 then raise exception 'BAD_ARGS'; end if;
  for i in 0..7 loop s := s || substr(a, 1 + get_byte(b, i) % 32, 1); end loop;
  s := 'QED-' || substr(s,1,4) || '-' || substr(s,5,4);
  insert into qed.activation_codes(code_hash, plan, months, note, tail, created_by)
  values (encode(extensions.digest('qed:' || s, 'sha256'), 'hex'), p_plan, p_months, left(coalesce(p_note,''),120), right(s,4), (select auth.uid()));
  return s;
end $$;

-- список кодов для владельца
create or replace function public.admin_list_codes() returns table(tail text, plan text, months int, note text, created_at timestamptz, used_at timestamptz, used_email text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not qed.is_admin() then raise exception 'NOT_ADMIN'; end if;
  return query select c.tail, c.plan, c.months, c.note, c.created_at, c.used_at, p.email
    from qed.activation_codes c left join public.profiles p on p.id = c.used_by
    where c.created_by is not null order by c.created_at desc limit 200;
end $$;

create or replace function public.am_i_admin() returns boolean language sql stable security definer set search_path = '' as $$ select qed.is_admin() $$;

revoke all on function public.admin_create_code(text,int,text) from public, anon;
revoke all on function public.admin_list_codes() from public, anon;
revoke all on function public.am_i_admin() from public, anon;
grant execute on function public.admin_create_code(text,int,text) to authenticated;
grant execute on function public.admin_list_codes() to authenticated;
grant execute on function public.am_i_admin() to authenticated;
revoke all on function public.redeem_code(text) from public, anon;
grant execute on function public.redeem_code(text) to authenticated;
revoke all on function qed.effective_plan(uuid), qed.is_admin() from public, anon;

-- старые коды без автора больше не действуют
delete from qed.activation_codes where created_by is null and used_by is null;
