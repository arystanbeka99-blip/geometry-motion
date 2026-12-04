-- Применено 04.12.2026: связь родителя с ребёнком по email (до запуска Telegram-бота)
alter table public.students add column if not exists parent_email text;
create index if not exists students_parent_email_idx on public.students(lower(parent_email));
create or replace function qed.my_email() returns text language sql stable security definer set search_path = '' as $$
  select nullif(lower(coalesce((select auth.jwt() ->> 'email'),'')),'') $$;
create or replace function qed.my_role() returns text language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid()) $$;
create or replace function qed.my_student_ids() returns setof uuid language sql stable security definer set search_path = '' as $$
  select s.id from public.students s
  where (qed.my_role() = 'student' and lower(s.email) = qed.my_email())
     or (qed.my_role() = 'parent' and ((s.parent_email is not null and lower(s.parent_email) = qed.my_email())
                                      or (s.parent_phone is not null and s.parent_phone = qed.my_phone()))) $$;
create or replace function qed.is_parent_of(sid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select qed.my_role() = 'parent' and exists(select 1 from public.students s where s.id = sid
     and ((s.parent_email is not null and lower(s.parent_email) = qed.my_email()) or (s.parent_phone is not null and s.parent_phone = qed.my_phone()))) $$;
grant execute on function qed.my_email(), qed.my_role() to authenticated;
