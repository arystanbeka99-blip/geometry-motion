-- Оплата пакетом занятий: режим 'pack', размер пакета и решение учителя о напоминании
alter table public.students
  add column if not exists pack_n smallint check (pack_n between 1 and 60),
  add column if not exists pack_ask integer,
  add column if not exists pack_skip integer;
alter table public.students drop constraint students_pay_mode_check;
alter table public.students add constraint students_pay_mode_check check (pay_mode in ('lesson','month','pack'));
