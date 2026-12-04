// Входящие сообщения Telegram-бота QED Math Space.
// Запросы принимаются только с секретным заголовком, который знает только Telegram (задаётся в tg-setup).
import { createClient } from 'jsr:@supabase/supabase-js@2';
const TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const SB = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const api = (m: string, body: unknown) => fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()).catch(() => null);
const say = (chat: number, text: string, extra: Record<string, unknown> = {}) => api('sendMessage', { chat_id: chat, text, parse_mode: 'HTML', ...extra });
const esc = (s: string) => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
const normPhone = (s: string) => { const d = String(s || '').replace(/\D/g, ''); return d.length >= 10 ? '7' + d.slice(-10) : ''; };
const askPhone = { reply_markup: { keyboard: [[{ text: '📱 Поделиться номером', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } };
const noKb = { reply_markup: { remove_keyboard: true } };
const roleName: Record<string, string> = { teacher: 'учитель', student: 'ученик', parent: 'родитель', admin: 'администратор' };
async function secret() { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('qed-tg:' + TOKEN)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 48); }
async function link(userId: string, chat: number) {
  await SB.from('telegram_links').delete().eq('chat_id', chat).neq('user_id', userId);
  await SB.from('telegram_links').upsert({ user_id: userId, chat_id: chat, linked_at: new Date().toISOString() });
}
async function profileByChat(chat: number) {
  const { data } = await SB.from('telegram_links').select('user_id').eq('chat_id', chat).maybeSingle();
  if (!data) return null;
  const { data: p } = await SB.from('profiles').select('id, role, first_name, phone').eq('id', data.user_id).maybeSingle();
  return p;
}
const now = () => new Date().toISOString();

Deno.serve(async (req) => {
  if (req.headers.get('x-telegram-bot-api-secret-token') !== await secret()) return new Response('forbidden', { status: 403 });
  const upd = await req.json().catch(() => ({}));
  const msg = upd.message;
  if (!msg || !msg.chat || msg.chat.type !== 'private') return new Response('ok');
  const chat: number = msg.chat.id;
  const text: string = (msg.text || '').trim();
  try {
    // ---------- номер телефона ----------
    if (msg.contact) {
      if (msg.contact.user_id !== msg.from?.id) { await say(chat, 'Отправьте, пожалуйста, <b>свой</b> номер кнопкой ниже.', askPhone); return new Response('ok'); }
      const phone = normPhone(msg.contact.phone_number);
      if (phone.length !== 11) { await say(chat, 'Не удалось распознать номер.', noKb); return new Response('ok'); }
      let { data: prof } = await SB.from('profiles').select('id, role, first_name').eq('phone', phone).maybeSingle();
      // вход на сайт по номеру
      const { data: code } = await SB.from('tg_codes').select('*').eq('purpose', 'login').eq('chat_id', chat).eq('done', false).gt('expires_at', now()).order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (code) {
        if (!prof) {
          const email = `p${phone}@phone.qedmath.kz`;
          const { data: u, error } = await SB.auth.admin.createUser({ email, email_confirm: true, user_metadata: { role: 'parent', first_name: msg.contact.first_name || '', last_name: msg.contact.last_name || '' } });
          if (error) throw error;
          await SB.from('profiles').update({ phone }).eq('id', u.user.id);
          prof = { id: u.user.id, role: 'parent', first_name: msg.contact.first_name || '' };
        }
        const { data: au } = await SB.auth.admin.getUserById(prof.id);
        const email = au?.user?.email;
        if (!email) throw new Error('no email');
        const { data: l, error } = await SB.auth.admin.generateLink({ type: 'magiclink', email });
        if (error) throw error;
        await link(prof.id, chat);
        await SB.from('tg_codes').update({ done: true, user_id: prof.id, email }).eq('code', code.code);
        await say(chat, `🔐 Ваш код для входа на сайт QED Math Space:\n\n<b>${l.properties.email_otp}</b>\n\nВведите его на сайте. Никому не сообщайте этот код — даже учителю.\n\nСюда же будут приходить уведомления.`, noKb);
        return new Response('ok');
      }
      // уже подключённый аккаунт подтверждает свой номер
      const me = await profileByChat(chat);
      if (me) {
        if (prof && prof.id !== me.id) { await say(chat, 'Этот номер уже привязан к другому аккаунту QED Math Space.', noKb); return new Response('ok'); }
        await SB.from('profiles').update({ phone }).eq('id', me.id);
        await say(chat, '✅ Номер подтверждён. Теперь можно входить на сайт по номеру телефона через Telegram.', noKb);
        return new Response('ok');
      }
      if (prof) { await link(prof.id, chat); await say(chat, `✅ Готово, ${esc(prof.first_name || '')}! Уведомления QED Math Space будут приходить сюда.`, noKb); return new Response('ok'); }
      await say(chat, 'Аккаунт с таким номером пока не найден. Откройте сайт платформы и нажмите «Войти по номеру через Telegram» — аккаунт родителя создастся сам.', noKb);
      return new Response('ok');
    }
    // ---------- команды ----------
    if (text.startsWith('/start')) {
      const arg = text.split(/\s+/)[1] || '';
      if (arg.startsWith('L_')) {
        const { data: c } = await SB.from('tg_codes').select('*').eq('code', arg.slice(2)).eq('purpose', 'link').eq('done', false).gt('expires_at', now()).maybeSingle();
        if (!c) { await say(chat, 'Ссылка устарела. Нажмите «Подключить Telegram» на сайте ещё раз.'); return new Response('ok'); }
        await link(c.user_id, chat);
        await SB.from('tg_codes').update({ done: true, chat_id: chat }).eq('code', c.code);
        const { data: p } = await SB.from('profiles').select('first_name, role, phone').eq('id', c.user_id).maybeSingle();
        await say(chat, `✅ Telegram подключён, ${esc(p?.first_name || '')} (${roleName[p?.role] || ''}).\nСюда будут приходить уведомления QED Math Space. С 00:00 до 09:00 — тишина.` + (p?.phone ? '' : '\n\nЧтобы входить по номеру телефона, нажмите кнопку ниже.'), p?.phone ? noKb : askPhone);
        return new Response('ok');
      }
      if (arg.startsWith('P_')) {
        const { data: c } = await SB.from('tg_codes').select('*').eq('code', arg.slice(2)).eq('purpose', 'login').eq('done', false).gt('expires_at', now()).maybeSingle();
        if (!c) { await say(chat, 'Ссылка для входа устарела. Нажмите «Войти по номеру» на сайте ещё раз.'); return new Response('ok'); }
        await SB.from('tg_codes').update({ chat_id: chat }).eq('code', c.code);
        await say(chat, '👋 Здравствуйте! Чтобы войти в <b>QED Math Space</b>, нажмите кнопку «📱 Поделиться номером» ниже — я пришлю код для входа.\n\n⚠️ Если эту ссылку вам прислал другой человек — ничего не нажимайте.', askPhone);
        return new Response('ok');
      }
      const me = await profileByChat(chat);
      await say(chat, me ? `👋 ${esc(me.first_name || '')}, уведомления QED Math Space подключены. /stop — отключить.` :
        '👋 Это бот платформы <b>QED Math Space</b>.\n\nРодителям: нажмите «📱 Поделиться номером» — если учитель указал ваш номер, сюда будут приходить пропуски, домашние задания и дни оплаты.\nУчителям и ученикам: на сайте откройте «Уведомления» → «Подключить Telegram».', me ? noKb : askPhone);
      return new Response('ok');
    }
    if (text === '/phone') { await say(chat, 'Нажмите кнопку, чтобы подтвердить номер:', askPhone); return new Response('ok'); }
    if (text === '/stop') { await SB.from('telegram_links').delete().eq('chat_id', chat); await say(chat, '🔕 Уведомления отключены. Чтобы включить снова — /start.', noKb); return new Response('ok'); }
    await say(chat, 'Я присылаю уведомления QED Math Space. Написать учителю можно в разделе «Сообщения» на сайте.');
  } catch (e) {
    console.error(e);
    await say(chat, 'Что-то пошло не так. Попробуйте ещё раз через минуту.');
  }
  return new Response('ok');
});
