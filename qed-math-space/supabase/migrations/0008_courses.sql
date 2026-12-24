-- Курсы: видео с YouTube + задания, доступ по списку учеников, прогресс
alter table public.teacher_store drop constraint if exists teacher_store_kind_check;
alter table public.teacher_store add constraint teacher_store_kind_check
  check (kind in ('tests','cards','boards','library','lessons','trash','settings','mathfort','sheets','courses'));

create or replace function qed.store_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.kind in ('library','sheets') and jsonb_typeof(new.data) = 'array' and jsonb_array_length(new.data) > 0
     and (tg_op = 'INSERT' or new.data is distinct from old.data)
     and qed.effective_plan(new.teacher_id) <> 'premium' then
    raise exception 'PREMIUM_ONLY: доступно на тарифе «Премиум»';
  end if;
  -- бесплатно: один курс, до 3 уроков
  if new.kind = 'courses' and jsonb_typeof(new.data) = 'array'
     and (tg_op = 'INSERT' or new.data is distinct from old.data)
     and qed.effective_plan(new.teacher_id) <> 'premium'
     and (jsonb_array_length(new.data) > 1
       or exists(select 1 from jsonb_array_elements(new.data) c where jsonb_typeof(c->'lessons') = 'array' and jsonb_array_length(c->'lessons') > 3)) then
    -- уменьшать курсы после окончания подписки можно, увеличивать нельзя
    if tg_op = 'INSERT' or length(new.data::text) > length(old.data::text) then
      raise exception 'COURSE_LIMIT: без «Премиум» — один курс до 3 уроков';
    end if;
  end if;
  return new;
end $$;

create table public.course_progress(
  course_id text not null, lesson_id text not null,
  student_id uuid not null references public.students(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  data jsonb not null default '{}', updated_at timestamptz not null default now(),
  primary key(student_id, course_id, lesson_id));
create index course_progress_teacher on public.course_progress(teacher_id);
alter table public.course_progress enable row level security;
revoke all on public.course_progress from anon, authenticated;
grant select on public.course_progress to authenticated;
create policy cp_teacher_sel on public.course_progress for select to authenticated using (teacher_id = (select auth.uid()));

-- урок пройден: открыт, видео посмотрено, все тесты решены
create or replace function qed.lesson_done(l jsonb, p jsonb) returns boolean language sql immutable set search_path = '' as $$
  select coalesce((p->>'opened')::boolean, false)
    and (coalesce(l->>'yt','') = '' or coalesce((p->>'watched')::boolean, false))
    and not exists(select 1 from jsonb_array_elements(coalesce(l->'items','[]'::jsonb)) i
                   where i->>'kind' = 'test' and coalesce(p->'results','{}'::jsonb)->(i->>'id') is null)
$$;

-- курсы для ученика: без доступа видны только названия уроков, видео и задания не отдаются
create or replace function public.student_courses() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r record; l jsonb; p jsonb; ls jsonb; acc boolean; prev boolean; out_ jsonb := '[]'::jsonb;
begin
  if (select auth.uid()) is null or qed.my_role() is distinct from 'student' then return out_; end if;
  for r in select s.id sid, s.teacher_id tid, c.value c from public.students s
      join public.teacher_store t on t.teacher_id = s.teacher_id and t.kind = 'courses' and jsonb_typeof(t.data) = 'array'
      cross join lateral jsonb_array_elements(t.data) c
      where s.id in (select qed.my_student_ids()) and coalesce((c.value->>'published')::boolean, false) loop
    acc := coalesce(r.c->'access','[]'::jsonb) ? r.sid::text; prev := true; ls := '[]'::jsonb;
    for l in select value from jsonb_array_elements(coalesce(r.c->'lessons','[]'::jsonb)) loop
      p := null;
      if acc then
        select data into p from public.course_progress where student_id = r.sid and course_id = r.c->>'id' and lesson_id = l->>'id';
      end if;
      if acc and (prev or p is not null or not coalesce((r.c->>'seq')::boolean, true)) then
        ls := ls || jsonb_build_array(l || jsonb_build_object('open', true, 'p', coalesce(p,'{}'::jsonb), 'done', qed.lesson_done(l, p)));
      else
        ls := ls || jsonb_build_array(jsonb_build_object('id', l->'id', 'title', l->'title', 'open', false, 'done', false));
      end if;
      prev := prev and qed.lesson_done(l, p);
    end loop;
    out_ := out_ || jsonb_build_array(jsonb_build_object('id', r.c->'id', 'title', r.c->'title', 'desc', r.c->'desc', 'grade', r.c->'grade', 'price', r.c->'price',
      'color', r.c->'color', 'seq', coalesce((r.c->>'seq')::boolean, true), 'tid', r.tid, 'sid', r.sid, 'access', acc, 'lessons', ls));
  end loop;
  return out_;
end $$;

create or replace function public.save_course_progress(p_course text, p_lesson text, p_patch jsonb) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare v_s uuid; v_t uuid; v_l jsonb; o jsonb; seen_ text; res jsonb; k text; v jsonb; c_ int; t_ int; oc jsonb;
begin
  if (select auth.uid()) is null or qed.my_role() is distinct from 'student' then raise exception 'NO_ACCESS'; end if;
  if length(p_patch::text) > 4000 then raise exception 'TOO_BIG'; end if;
  -- урок берём из того же списка, что видит ученик: закрытый урок сохранить нельзя
  select (c->>'sid')::uuid, (c->>'tid')::uuid, l into v_s, v_t, v_l
    from jsonb_array_elements(public.student_courses()) c cross join lateral jsonb_array_elements(c->'lessons') l
    where c->>'id' = p_course and (c->>'access')::boolean and l->>'id' = p_lesson and (l->>'open')::boolean limit 1;
  if v_s is null then raise exception 'NO_ACCESS'; end if;
  insert into public.course_progress(course_id, lesson_id, student_id, teacher_id) values (p_course, p_lesson, v_s, v_t) on conflict do nothing;
  select data into o from public.course_progress where student_id = v_s and course_id = p_course and lesson_id = p_lesson for update;
  o := o || '{"opened":true}'::jsonb;
  -- просмотр: 50 отрезков видео, посмотренным считаем от 80%
  if p_patch->>'seen' ~ '^[01]{50}$' then
    select string_agg(case when substr(p_patch->>'seen', i, 1) = '1' or substr(coalesce(o->>'seen', repeat('0',50)), i, 1) = '1' then '1' else '0' end, '' order by i)
      into seen_ from generate_series(1,50) i;
    o := o || jsonb_build_object('seen', seen_, 'pct', 2 * length(replace(seen_,'0','')));
    if length(replace(seen_,'0','')) >= 40 then o := o || '{"watched":true}'::jsonb; end if;
  end if;
  if p_patch->'manual' = 'true'::jsonb and not coalesce((o->>'watched')::boolean, false) then o := o || '{"watched":true,"manual":true}'::jsonb; end if;
  -- результаты тестов: храним лучший и число попыток
  if jsonb_typeof(p_patch->'results') = 'object' then
    res := coalesce(o->'results','{}'::jsonb);
    for k, v in select key, value from jsonb_each(p_patch->'results') loop
      if exists(select 1 from jsonb_array_elements(coalesce(v_l->'items','[]'::jsonb)) i where i->>'id' = k and i->>'kind' = 'test')
         and v->>'correct' ~ '^\d{1,3}$' and v->>'total' ~ '^\d{1,3}$' then
        c_ := (v->>'correct')::int; t_ := (v->>'total')::int; oc := res->k;
        if c_ <= t_ then
          res := res || jsonb_build_object(k, jsonb_build_object('correct', greatest(c_, coalesce((oc->>'correct')::int, 0)), 'total', t_,
            'n', coalesce((oc->>'n')::int, 0) + 1, 'at', floor(extract(epoch from now()) * 1000)));
        end if;
      end if;
    end loop;
    o := o || jsonb_build_object('results', res);
  end if;
  update public.course_progress set data = o, updated_at = now() where student_id = v_s and course_id = p_course and lesson_id = p_lesson;
  return o;
end $$;
revoke all on function public.student_courses(), public.save_course_progress(text,text,jsonb), qed.lesson_done(jsonb,jsonb) from public, anon;
grant execute on function public.student_courses(), public.save_course_progress(text,text,jsonb) to authenticated;
