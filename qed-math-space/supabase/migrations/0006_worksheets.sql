-- Рабочие листы (конструктор) — только «Премиум»
alter table public.teacher_store drop constraint if exists teacher_store_kind_check;
alter table public.teacher_store add constraint teacher_store_kind_check
  check (kind in ('tests','cards','boards','library','lessons','trash','settings','mathfort','sheets'));
create or replace function qed.store_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind in ('library','sheets') and jsonb_typeof(new.data) = 'array' and jsonb_array_length(new.data) > 0
     and (tg_op = 'INSERT' or new.data is distinct from old.data)
     and qed.effective_plan(new.teacher_id) <> 'premium' then
    raise exception 'PREMIUM_ONLY: доступно на тарифе «Премиум»';
  end if;
  return new;
end $$;
