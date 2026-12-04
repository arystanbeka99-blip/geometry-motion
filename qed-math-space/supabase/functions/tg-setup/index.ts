// Настройка Telegram-бота: проверяет токен и подключает адрес для входящих сообщений (webhook).
// Повторный вызов безопасен — он только заново ставит тот же адрес.
const TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const URL_ = Deno.env.get('SUPABASE_URL') ?? '';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Content-Type': 'application/json' };
async function secret() { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('qed-tg:' + TOKEN)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 48); }
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (!TOKEN) return new Response(JSON.stringify({ ok: false, error: 'TELEGRAM_BOT_TOKEN не задан в Edge Functions → Secrets' }), { headers: cors, status: 500 });
  const api = (m: string, body?: unknown) => fetch(`https://api.telegram.org/bot${TOKEN}/${m}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) }).then(r => r.json());
  const me = await api('getMe');
  if (!me.ok) return new Response(JSON.stringify({ ok: false, error: 'Telegram не принял токен', detail: me.description }), { headers: cors, status: 400 });
  const hook = await api('setWebhook', { url: `${URL_}/functions/v1/tg-webhook`, secret_token: await secret(), allowed_updates: ['message'], drop_pending_updates: true });
  await api('setMyCommands', { commands: [{ command: 'start', description: 'Начать' }, { command: 'phone', description: 'Подтвердить номер телефона' }, { command: 'stop', description: 'Отключить уведомления' }] });
  await api('setMyDescription', { description: 'Бот платформы QED Math Space: уведомления о занятиях, домашних заданиях, пропусках и днях оплаты, а также вход для родителей по номеру телефона.' });
  return new Response(JSON.stringify({ ok: true, bot: me.result.username, webhook: hook.ok }), { headers: cors });
});
