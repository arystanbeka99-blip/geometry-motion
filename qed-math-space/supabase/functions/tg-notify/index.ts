// Автоматические уведомления в Telegram. Запускается расписанием каждые 10 минут.
// Каждое уведомление отправляется один раз (журнал tg_sent). С 00:00 до 09:00 (Казахстан, UTC+5) — тишина.
import { createClient } from 'jsr:@supabase/supabase-js@2';
const TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const SB = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const TZ = 5 * 3600e3;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const loc = (t: string | number) => new Date(new Date(t).getTime() + TZ);
const hm = (t: string) => { const d = loc(t); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
const dm = (t: string | number) => { const d = loc(t); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };
const money = (n: number) => `${Math.round(n || 0).toLocaleString('ru-RU')} ₸`;
const name = (s: any) => [s.first_name, s.last_name].filter(Boolean).join(' ') || 'ученик';

Deno.serve(async () => {
  const now = Date.now();
  const L = loc(now), hour = L.getUTCHours();
  if (hour < 9) return new Response(JSON.stringify({ quiet: true }));
  const today = L.getUTCDate(), tomorrow = loc(now + 864e5).getUTCDate(), dayKey = L.toISOString().slice(0, 10);
  const since2d = new Date(now - 2 * 864e5).toISOString();
  const { data: links } = await SB.from('telegram_links').select('user_id, chat_id');
  if (!links?.length) return new Response(JSON.stringify({ sent: 0 }));
  const { data: profs } = await SB.from('profiles').select('id, role, email, phone, first_name').in('id', links.map(l => l.user_id));
  let sent = 0;
  for (const ln of links) {
    const p = profs?.find(x => x.id === ln.user_id); if (!p) continue;
    const msgs: [string, string][] = [];
    if (p.role === 'teacher' || p.role === 'admin') {
      const [{ data: st }, { data: hw }, { data: ld }, { data: rr }, { data: ev }] = await Promise.all([
        SB.from('students').select('*').eq('teacher_id', p.id),
        SB.from('homework').select('id, student_id, title, submitted_at').eq('teacher_id', p.id).eq('status', 'submitted').gt('submitted_at', since2d),
        SB.from('leads').select('*').eq('teacher_id', p.id).eq('status', 'new').gt('created_at', since2d),
        SB.from('reschedule_requests').select('*').eq('teacher_id', p.id).eq('status', 'pending').gt('created_at', since2d),
        SB.from('events').select('*').eq('teacher_id', p.id).in('type', ['lesson', 'trial']).gt('start_at', new Date(now).toISOString()).lt('start_at', new Date(now + 65 * 6e4).toISOString())]);
      const sn = (id: string) => name(st?.find(s => s.id === id) || {});
      hw?.forEach(h => msgs.push([`hs:${h.id}:${h.submitted_at}`, `📥 <b>${esc(sn(h.student_id))}</b> сдал(а) ДЗ «${esc(h.title)}» — ждёт проверки`]));
      ld?.forEach(l => msgs.push([`ld:${l.id}`, `✨ <b>Новая заявка</b>: ${esc(l.name)}${l.grade ? ', ' + esc(l.grade) : ''}\n${esc(l.service)}${l.start_at ? ` · ${dm(l.start_at)}, ${hm(l.start_at)}` : ''}\n📞 +${esc(l.phone)}`]));
      rr?.forEach(r => msgs.push([`rq:${r.id}`, `⇄ <b>Запрос на перенос</b>: ${esc(sn(r.student_id))}\n${r.old_start ? dm(r.old_start) + ', ' + hm(r.old_start) : ''} → ${dm(r.new_start)}, ${hm(r.new_start)}${r.reason ? '\nПричина: ' + esc(r.reason) : ''}`]));
      ev?.forEach(e => msgs.push([`ls:${e.id}:${e.start_at}`, `🎥 В ${hm(e.start_at)} урок: <b>${esc(e.type === 'trial' ? e.title : sn(e.student_id))}</b>${e.topic ? ' · ' + esc(e.topic) : ''}`]));
      st?.filter(s => s.pay_day === today && !s.is_test).forEach(s => msgs.push([`pd:${s.id}:${dayKey}`, `💳 Сегодня день оплаты: <b>${esc(name(s))}</b>${s.price ? ' · ' + money(s.price) : ''}`]));
    } else {
      // ученик — по своей почте, родитель — по почте или подтверждённому телефону
      let q = SB.from('students').select('*');
      if (p.role === 'student') q = q.ilike('email', p.email || '-');
      else q = p.phone ? q.or(`parent_email.ilike.${p.email || '-'},parent_phone.eq.${p.phone}`) : q.ilike('parent_email', p.email || '-');
      const { data: st } = await q;
      for (const s of st || []) {
        const kid = p.role === 'parent' ? `${esc(s.first_name || 'Ребёнок')}: ` : '';
        const [{ data: hw }, { data: ev }] = await Promise.all([
          SB.from('homework').select('id, title, deadline, status, grade, comment, created_at, checked_at, returned_at').eq('student_id', s.id),
          SB.from('events').select('*').eq('student_id', s.id).gt('start_at', new Date(now - 3 * 864e5).toISOString()).lt('start_at', new Date(now + 2 * 864e5).toISOString())]);
        hw?.forEach(h => {
          if (h.created_at > since2d) msgs.push([`ha:${h.id}`, `📝 ${kid}новое домашнее задание «${esc(h.title)}»${h.deadline ? `, сдать до ${dm(h.deadline)}` : ''}`]);
          if (h.status === 'checked' && h.checked_at && h.checked_at > since2d) msgs.push([`hc:${h.id}:${h.checked_at}`, `⭐ ${kid}оценка <b>${esc(h.grade || '')}</b> за «${esc(h.title)}»${h.comment ? '\n💬 ' + esc(h.comment) : ''}`]);
          if (h.status === 'assigned' && h.returned_at && h.returned_at > since2d) msgs.push([`hr:${h.id}:${h.returned_at}`, `↩ ${kid}ДЗ «${esc(h.title)}» возвращено на доработку${h.comment ? '\n💬 ' + esc(h.comment) : ''}`]);
          if (h.status === 'assigned' && h.deadline) {
            const dl = new Date(h.deadline).getTime();
            if (p.role === 'student' && dl > now && dl - now < 864e5 && hour >= 15) msgs.push([`hd:${h.id}`, `⏳ Завтра срок сдачи ДЗ «${esc(h.title)}»`]);
            if (p.role === 'parent' && dl < now && now - dl < 2 * 864e5) msgs.push([`hl:${h.id}`, `⚠️ ${kid}не сдал(а) ДЗ «${esc(h.title)}» в срок`]);
          }
        });
        ev?.forEach(e => {
          const st0 = new Date(e.start_at).getTime();
          if (p.role === 'parent' && e.attendance === 'absent' && e.attendance_at && e.attendance_at > since2d) msgs.push([`ab:${e.id}`, `🚫 <b>${esc(s.first_name || 'Ребёнок')} пропустил(а) занятие</b> ${dm(e.start_at)}, ${hm(e.start_at)}${e.topic ? ' · ' + esc(e.topic) : ''}`]);
          if (e.type === 'lesson' && e.attendance !== 'cancelled' && st0 > now && st0 - now < 65 * 6e4) msgs.push([`ls:${e.id}:${e.start_at}`, `🎥 ${kid}в ${hm(e.start_at)} занятие${e.topic ? ' · ' + esc(e.topic) : ''}${p.role === 'student' && (e.zoom_url || s.zoom_url) ? `\nZoom: ${esc(e.zoom_url || s.zoom_url)}` : ''}`]);
        });
        if (p.role === 'parent' && s.pay_day) {
          const amt = s.price ? money(s.price) : '';
          if (s.pay_day === tomorrow && hour >= 18) msgs.push([`pt:${s.id}:${dayKey}`, `💳 Завтра день оплаты занятий (${esc(s.first_name || '')})${amt ? ': ' + amt : ''}`]);
          if (s.pay_day === today) msgs.push([`pd:${s.id}:${dayKey}`, `💳 Сегодня день оплаты занятий (${esc(s.first_name || '')})${amt ? ': ' + amt : ''}`]);
        }
      }
    }
    for (const [key, text] of msgs) {
      const { data: ins } = await SB.from('tg_sent').upsert({ user_id: p.id, key }, { onConflict: 'user_id,key', ignoreDuplicates: true }).select('key');
      if (!ins?.length) continue; // уже отправляли
      const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: ln.chat_id, text: text + '\n\n<i>QED Math Space</i>', parse_mode: 'HTML', disable_web_page_preview: true }) }).then(r => r.json()).catch(() => null);
      if (r?.ok) sent++;
      else if (r?.error_code === 403) { await SB.from('telegram_links').delete().eq('chat_id', ln.chat_id); break; } // человек заблокировал бота
    }
  }
  return new Response(JSON.stringify({ sent }), { headers: { 'Content-Type': 'application/json' } });
});
