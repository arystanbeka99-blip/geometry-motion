// Связь сайта с Telegram-ботом:
//  link / status / unlink — для вошедшего пользователя (подключить уведомления)
//  login  — вход по номеру телефона: ссылка на бота + номер ожидания
//  poll   — подтвердил ли человек номер в боте (тогда бот прислал ему код)
//  verify — человек вводит код из Telegram на сайте → сайт получает сессию
import { createClient } from 'jsr:@supabase/supabase-js@2';
const TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SB = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const rnd = () => [...crypto.getRandomValues(new Uint8Array(18))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'[b % 55]).join('');
let BOT = '';
async function bot() { if (BOT) return BOT; const r = await fetch(`https://api.telegram.org/bot${TOKEN}/getMe`).then(r => r.json()).catch(() => null); BOT = r?.result?.username || 'qedmath_akerke_bot'; return BOT; }
async function userFrom(req: Request) {
  const jwt = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!jwt) return null; const { data } = await SB.auth.getUser(jwt); return data?.user ?? null;
}
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action;
    if (action === 'link' || action === 'status' || action === 'unlink') {
      const u = await userFrom(req); if (!u) return out({ error: 'NOT_AUTH' }, 401);
      if (action === 'status') { const { data } = await SB.from('telegram_links').select('chat_id').eq('user_id', u.id).maybeSingle(); return out({ linked: !!data, bot: await bot() }); }
      if (action === 'unlink') { await SB.from('telegram_links').delete().eq('user_id', u.id); return out({ ok: true }); }
      const code = rnd();
      await SB.from('tg_codes').insert({ code, purpose: 'link', user_id: u.id });
      return out({ url: `https://t.me/${await bot()}?start=L_${code}` });
    }
    if (action === 'login') {
      const { count } = await SB.from('tg_codes').select('code', { count: 'exact', head: true }).eq('purpose', 'login').gt('expires_at', new Date().toISOString());
      if ((count ?? 0) > 300) return out({ error: 'BUSY' }, 429);
      const code = rnd();
      await SB.from('tg_codes').insert({ code, purpose: 'login' });
      return out({ code, url: `https://t.me/${await bot()}?start=P_${code}` });
    }
    const code = String(body.code || '');
    if (code.length < 10) return out({ error: 'BAD' }, 400);
    const { data: c } = await SB.from('tg_codes').select('*').eq('code', code).eq('purpose', 'login').maybeSingle();
    if (!c || new Date(c.expires_at) < new Date()) return out({ status: 'expired' });
    if (action === 'poll') return out({ status: c.used ? 'used' : c.done ? 'code' : c.chat_id ? 'phone' : 'wait' });
    if (action === 'verify') {
      if (!c.done || c.used) return out({ error: 'NOT_READY' }, 400);
      if (c.attempts >= 5) return out({ error: 'TOO_MANY' }, 429);
      await SB.from('tg_codes').update({ attempts: c.attempts + 1 }).eq('code', code);
      const anon = createClient(URL_, ANON, { auth: { persistSession: false } });
      const otp = String(body.otp || '').replace(/\D/g, '');
      let r = await anon.auth.verifyOtp({ email: c.email, token: otp, type: 'magiclink' });
      if (r.error) r = await anon.auth.verifyOtp({ email: c.email, token: otp, type: 'email' });
      if (r.error || !r.data.session) return out({ error: 'BAD_OTP' }, 400);
      await SB.from('tg_codes').update({ used: true }).eq('code', code);
      return out({ status: 'ok', access_token: r.data.session.access_token, refresh_token: r.data.session.refresh_token });
    }
    return out({ error: 'UNKNOWN' }, 400);
  } catch (e) { console.error(e); return out({ error: String((e as Error).message || e) }, 500); }
});
