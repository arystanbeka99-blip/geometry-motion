-- MathFort 9 только по подписке: банк заданий хранится на сервере и выдаётся
-- 1) учителю с действующей подпиской (PRO/Премиум) и владельцу,
-- 2) ученику/родителю, чей учитель оплатил подписку.
-- Данные банка загружаются отдельно (insert into qed.mf_bank ...), в репозиторий не кладутся.
create table if not exists qed.mf_bank(id int primary key default 1 check (id = 1), data jsonb not null, updated_at timestamptz default now());
alter table qed.mf_bank enable row level security; -- политик нет: читать можно только через функцию ниже
revoke all on qed.mf_bank from public, anon, authenticated;

create or replace function qed.mf_access() returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and (
    qed.is_admin()
    or qed.effective_plan((select auth.uid())) in ('pro','premium')
    or exists(select 1 from public.students s where s.id in (select qed.my_student_ids())
              and qed.effective_plan(s.teacher_id) in ('pro','premium'))
  )
$$;

create or replace function public.mf_access() returns boolean language sql stable security definer set search_path = '' as $$
  select qed.mf_access() $$;

create or replace function public.mf_bank() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not qed.mf_access() then raise exception 'NO_MF_ACCESS'; end if;
  return (select data from qed.mf_bank where id = 1);
end $$;

revoke all on function qed.mf_access(), public.mf_access(), public.mf_bank() from public, anon;
grant execute on function public.mf_access(), public.mf_bank() to authenticated;
