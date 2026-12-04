# Старая структура проекта «matplatform» (удалена 04.12.2026, таблицы были пустые: 0 записей, 0 пользователей)

Таблицы public: achievements, answers, assignments, attempts, course_translations, courses, daily_activity,
enrollments, exam_answers, exam_questions, exam_sections, exam_sessions, exam_translations, exams, group_members,
groups, import_batches, lesson_progress, lesson_translations, lessons, levels, module_translations, modules,
option_translations, options, payments, presence_pings, profiles, question_translations, questions,
staging_questions, streaks, user_achievements, xp_events; представления leaderboard, online_count, online_now.

Это была платформа онлайн-курсов (казахский/русский) с курсами, уроками YouTube, тестами, экзаменами ЕНТ,
XP-уровнями, достижениями, сериями и группами с кодом вступления. Полный список колонок — ниже.

```
achievements(code text, icon text, xp_bonus smallint, title_kk text, title_ru text, hint_kk text, hint_ru text)
answers(attempt_id uuid, question_id uuid, option_ids uuid[], is_correct boolean)
assignments(id uuid, group_id uuid, lesson_id uuid, due_at timestamptz, created_at timestamptz)
attempts(id uuid, user_id uuid, lesson_id uuid, score smallint, total smallint, started_at, finished_at)
course_translations(course_id uuid, locale enum, title text, description text)
courses(id uuid, slug text, author_id uuid, cover_url text, price_kzt int, is_published bool, audience enum, created_at)
daily_activity(user_id uuid, day date, minutes, lessons, questions, correct, exams smallint, xp int)
enrollments(id uuid, user_id uuid, course_id uuid, status enum, expires_at)
exam_answers(session_id uuid, question_id uuid, option_ids uuid[], earned smallint, answered_at)
exam_questions(section_id uuid, question_id uuid, position smallint)
exam_sections(id uuid, exam_id uuid, subject enum, position smallint, title_kk text, title_ru text)
exam_sessions(id uuid, user_id uuid, exam_id uuid, locale enum, started_at, expires_at, submitted_at, status enum, score, max_score, q_order uuid[])
exam_translations(exam_id uuid, locale enum, title text, intro text)
exams(id uuid, code text, author_id uuid, duration_min smallint, is_published bool, shuffle_questions bool, shuffle_options bool, created_at)
group_members(group_id uuid, user_id uuid, joined_at)
groups(id uuid, teacher_id uuid, name text, grade smallint, join_code text)
import_batches(id uuid, author_id uuid, source_name, source_url, subject enum, locale enum, status enum, raw_text, error, created_at)
lesson_progress(user_id uuid, lesson_id uuid, watched_sec int, completed_at)
lesson_translations(lesson_id uuid, locale enum, title text, body_md text)
lessons(id uuid, module_id uuid, position smallint, kind enum, duration_min smallint, is_free bool, xp_reward smallint, youtube_id text, video_start_sec int)
levels(level smallint, min_xp int, title_kk text, title_ru text)
module_translations(module_id uuid, locale enum, title text)
modules(id uuid, course_id uuid, position smallint)
option_translations(option_id uuid, locale enum, label_md text)
options(id uuid, question_id uuid, position smallint, is_correct bool)
payments(id uuid, user_id uuid, course_id uuid, amount_kzt int, status enum, receipt_url text, approved_by uuid, created_at)
presence_pings(user_id uuid, pinged_at, context text)
profiles(id uuid, full_name text, phone text, avatar_url text, role enum, ui_locale enum, grade smallint, school text, total_xp int, level smallint, created_at)
question_translations(question_id uuid, locale enum, stem_md text, solution_md text)
questions(id uuid, lesson_id uuid, position smallint, difficulty smallint, xp_reward smallint, multi_answer bool, subject enum, topic text, points smallint, source text)
staging_questions(id uuid, batch_id uuid, position smallint, payload jsonb, approved bool, note text)
streaks(user_id uuid, current_days smallint, best_days smallint, last_active date)
user_achievements(user_id uuid, code text, unlocked_at)
xp_events(id bigint, user_id uuid, amount smallint, reason text, ref_id uuid, created_at)
views: leaderboard, online_count, online_now
```

## Данные, которые были в старых таблицах (сохранены перед удалением)
- `levels` (5 строк): 1 Новичок/Бастауыш (0 XP), 2 Искатель/Ізденуші (200), 3 Абитуриент/Талапкер (600), 4 Мастер/Шебер (1200), 5 Чемпион (2500).
- `profiles` (2 строки) — два тестовых аккаунта «Akerke» от 21.08.2026: роль admin и роль student.
  Сами аккаунты входа (auth.users) не удаляются.
