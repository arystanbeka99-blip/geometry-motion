const PGREEN = '#22b573', IPURP = '#8a4dff', NPINK = '#ff4f8a';
function header(t) {
  const items = [[0, S.algo, 'Вероятность: друзья Веры'], [S.algo, S.or, 'Главный алгоритм'], [S.or, S.and, '«ИЛИ» → складываем'], [S.and, S.not, '«И» → умножаем'], [S.not, S.hack, '«Хотя бы один» → 1 −'], [S.hack, S.sheet, 'Лайфхак'], [S.sheet, S.end + 1, 'Шпаргалка']];
  for (const [a, b, s] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 140 - (1 - k) * 30);
    ctx.font = `900 58px ${SANS}`; const w = ctx.measureText(s).width + 80; const fs = w > 1020 ? 58 * 940 / (w - 80) : 58; ctx.font = `900 ${fs}px ${SANS}`; const w2 = ctx.measureText(s).width + 80;
    ctx.fillStyle = '#1f2a4d'; rrect(-w2 / 2, -62, w2, 104, 52); ctx.fill(); text(s, 0, 12, fs, '#fff'); ctx.restore(); }
}
// новые друзья Веры
function plusik(x, y, s, t, o = {}) { blob(x, y, s, t, { ...o, base: '#36c98a', light: '#a8f0cf', dark: '#159a5e', bp: 2.7, extra: () => {
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#159a5e'; ctx.lineWidth = 6; ctx.save(); ctx.translate(0, -150); ctx.rotate(Math.sin(t * 3) * .2); ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.stroke(); text('+', 0, 20, 64, '#159a5e'); ctx.restore();
  ctx.fillStyle = '#159a5e'; ctx.fillRect(-4, -118, 8, 20); } }); }
function chain(x, y, s, t, o = {}) { blob(x, y, s, t, { ...o, base: '#9b66ff', light: '#d4bcff', dark: '#6a33d6', bp: 3.5, extra: () => {
  ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 12; for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-60 + i * 55, 90); ctx.rotate(i % 2 ? .0 : 0); ctx.beginPath(); ctx.ellipse(0, 0, 32, 20, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#6a33d6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -150, 34, 0, 7); ctx.fill(); ctx.stroke(); text('×', 0, -128, 60, '#6a33d6'); } }); }
function naob(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y - 20 * s); ctx.rotate(o.flip || 0); ctx.translate(-x, -(y - 20 * s));
  blob(x, y, s, t, { ...o, base: '#ff6fa0', light: '#ffc2d8', dark: '#d6286a', bp: 3.1, extra: () => {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d6286a'; ctx.lineWidth = 6; rrect(-60, -185, 120, 60, 30); ctx.fill(); ctx.stroke(); text('1 −', 0, -140, 40, '#d6286a');
    ctx.strokeStyle = '#d6286a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -60, 150, -2.6, -2.0); ctx.stroke(); } });
  ctx.restore(); }
function pencil(x, y, col, k, hl) { if (k <= 0) return; ctx.save(); ctx.translate(x, y - (hl ? Math.abs(Math.sin(performance.now ? 0 : 0)) : 0)); ctx.scale(1, easeOutBack(clamp(k)));
  ctx.fillStyle = col; rrect(-18, -110, 36, 170, 6); ctx.fill(); ctx.fillStyle = '#f2d39a'; ctx.beginPath(); ctx.moveTo(-18, -110); ctx.lineTo(0, -150); ctx.lineTo(18, -110); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-6, -138); ctx.lineTo(0, -150); ctx.lineTo(6, -138); ctx.fill(); if (hl) { ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 6; rrect(-26, -160, 52, 230, 10); ctx.stroke(); } ctx.restore(); }
function coinIco(x, y, r, side, k = 1, spin = 0) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(easeOutBack(clamp(k)) * Math.cos(spin), easeOutBack(clamp(k)));
  ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = '#c98a10'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); text(side, 0, r * .35, r, '#a06a00'); ctx.restore(); }
function bigSign(s, x, y, col, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.fill(); text(s, 0, 30, 90, '#fff'); ctx.restore(); }

function scenes(t) {
  // --- интро: Вера и три друга
  const iA = win(t, .3, S.algo);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    vera(540, 560, .9 * appear(t, .5), t, { talk: lvl('V', t), wave: true });
    const fr = [[plusik, 230, '«ИЛИ» → +', PGREEN, 3.2], [chain, 540, '«И» → ×', IPURP, 4.4], [naob, 850, '«хотя бы» → 1 −', NPINK, 5.6]];
    fr.forEach(([fn, x, lab, c, at]) => { const k = appear(t, at); if (k <= 0) return; fn(x, 960, .7 * k, t, {}); pill(lab, x, 1180, 34, c, k); });
    ctx.restore(); }
  // --- алгоритм + карандаши
  const aA = win(t, S.algo, S.or);
  if (aA > 0) { ctx.save(); ctx.globalAlpha *= aA;
    const steps = [['1', 'все исходы  n', V('v2') + 1.6], ['2', 'благоприятные  m', V('v2') + 4.2], ['3', 'P = m / n', V('v2') + 6.4]];
    steps.forEach(([n, s, at], i) => { const k = appear(t, at); if (k <= 0) return; ctx.save(); ctx.translate(540, 400 + i * 100); ctx.scale(k, k);
      rrect(-380, -42, 760, 84, 42); ctx.fillStyle = ['#eef3ff', '#fff3ea', '#eafaee'][i]; ctx.fill(); ctx.fillStyle = VBLUE; ctx.beginPath(); ctx.arc(-330, 0, 30, 0, 7); ctx.fill(); text(n, -330, 14, 40, '#fff'); drawFormula(s, 30, 14, 42, { color: INKC }); ctx.restore(); });
    const cols = ['#e0303e', '#e0303e', '#e0303e', '#e0303e', '#e0303e', '#2f6fe0', '#2f6fe0', '#2f6fe0', '#22a35a', '#22a35a'];
    cols.forEach((c, i) => pencil(190 + i * 78, 880, c, seg(t, V('v3') + .8 + i * .15, V('v3') + 1.2 + i * .15), c === '#2f6fe0' && t > V('v3') + 4.6));
    if (t > V('v3') + 3) text('всего 10', 300, 1020, 40, INKC); if (t > V('v3') + 4.6) text('синих 3', 760, 1020, 40, '#2f6fe0');
    const rk = appear(t, V('v3') + 6.4); if (rk > 0) { ctx.save(); ctx.translate(540, 1150); ctx.scale(rk, rk); drawFormula('P =', -150, 18, 54, { color: VBLUE }); frac(3, 10, -40, 0, 54); drawFormula('= 0,3', 130, 18, 54, { color: '#e0303e' }); ctx.restore(); }
    pill('0 ≤ P ≤ 1  ✓', 840, 1150, 40, '#2f9e4f', appear(t, V('v4') + .6));
    ctx.restore(); }
  // --- ИЛИ
  const oA = win(t, S.or, S.and);
  if (oA > 0) { ctx.save(); ctx.globalAlpha *= oA;
    plusik(540, 560, 1.0 * appear(t, S.or + .2), t, { talk: lvl('P', t), armsUp: true });
    pill('слово «ИЛИ» → СКЛАДЫВАЕМ', 540, 790, 40, PGREEN, appear(t, V('p1') + 2));
    const dk = appear(t, V('p2') + .3);
    if (dk > 0) { dieFace(330, 960, .9 * dk, 1, Math.sin(t * 2) * .1); dieFace(750, 960, .9 * dk, 2, -Math.sin(t * 2) * .1); text('или', 540, 980, 46, PGREEN); bigSign('+', 540, 900, PGREEN, 0); }
    const rk = appear(t, V('p2') + 1.5); if (rk > 0) { ctx.save(); ctx.translate(540, 1160); ctx.scale(rk, rk); frac(1, 6, -240, 0, 54); bigSign('+', -120, 18, PGREEN, 1); frac(1, 6, 0, 0, 54); drawFormula('=', 90, 18, 54, { color: INKC }); frac(1, 3, 180, 0, 54); ctx.restore(); }
    ctx.restore(); }
  // --- И
  const nA = win(t, S.and, S.not);
  if (nA > 0) { ctx.save(); ctx.globalAlpha *= nA;
    chain(540, 560, 1.0 * appear(t, S.and + .2), t, { talk: lvl('I', t) });
    pill('слово «И» (независимые) → УМНОЖАЕМ', 540, 790, 36, IPURP, appear(t, V('i1') + 3));
    const dk = appear(t, V('i2') + .3);
    if (dk > 0) { coinIco(330, 960, 70, 'О', dk, t < V('i2') + 1.2 ? (t - V('i2')) * 12 : 0); dieFace(750, 960, .9 * dk, 4); text('и', 540, 980, 50, IPURP);
      ctx.strokeStyle = '#ffcf3a'; ctx.lineWidth = 10; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.ellipse(500 + i * 70, 920, 28, 16, 0, 0, 7); ctx.stroke(); } }
    const rk = appear(t, V('i2') + 2.4); if (rk > 0) { ctx.save(); ctx.translate(540, 1160); ctx.scale(rk, rk); frac(1, 2, -240, 0, 54); bigSign('×', -120, 18, IPURP, 1); frac(1, 6, 0, 0, 54); drawFormula('=', 90, 18, 54, { color: INKC }); frac(1, 12, 190, 0, 54); ctx.restore(); }
    ctx.restore(); }
  // --- ХОТЯ БЫ ОДИН
  const hA = win(t, S.not, S.hack);
  if (hA > 0) { ctx.save(); ctx.globalAlpha *= hA;
    const fl = ease(seg(t, V('n1') + 2.6, V('n1') + 3.6)) * Math.PI * 2;
    naob(540, 560, 1.0 * appear(t, S.not + .2), t, { talk: lvl('N', t), flip: fl });
    // карточка-перевёртыш
    const cf = seg(t, V('n2') + 3.4, V('n2') + 4.2), sx = Math.cos(cf * Math.PI);
    ctx.save(); ctx.translate(540, 830); ctx.scale(Math.abs(sx) * appear(t, V('n1') + 4.5), appear(t, V('n1') + 4.5));
    rrect(-330, -60, 660, 120, 30); ctx.fillStyle = sx > 0 ? '#ffe1ec' : '#eef3ff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NPINK; ctx.stroke();
    text(sx > 0 ? 'хотя бы одно попадание?' : 'ни одного = оба промаха', 0, 14, 40, sx > 0 ? NPINK : VBLUE); ctx.restore();
    // кольцо и мячи
    const bk = appear(t, V('n2') + .5);
    if (bk > 0) { ctx.save(); ctx.translate(170, 990); ctx.scale(bk * .8, bk * .8); ctx.strokeStyle = '#ff5a3d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 0, 60, 16, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = '#ccc'; ctx.lineWidth = 3; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 17, 6); ctx.lineTo(i * 10, 70); ctx.stroke(); } ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.arc(40, -80 + Math.abs(Math.sin(t * 4)) * 30, 30, 0, 7); ctx.fill(); ctx.restore(); }
    pill('попал 0,7 · промах 0,3', 640, 990, 36, '#ff8a3d', appear(t, V('n2') + 2));
    const rk = appear(t, V('n2') + 7.6); if (rk > 0) { ctx.save(); ctx.translate(540, 1150); ctx.scale(rk, rk); drawFormula('1 − 0,3 · 0,3 = 1 − 0,09 = 0,91', 0, 18, 50, { color: INKC }); ctx.restore(); }
    ctx.restore(); }
  // --- лайфхак: выписать исходы
  const kA = win(t, S.hack, S.sheet);
  if (kA > 0) { ctx.save(); ctx.globalAlpha *= kA;
    coinIco(390, 470, 70, 'О', appear(t, S.hack + .3), t * 4); coinIco(690, 470, 70, 'Р', appear(t, S.hack + .5), t * 4 + 1);
    text('орёл ровно 1 раз?', 540, 620, 48, INKC);
    const out = ['ОО', 'ОР', 'РО', 'РР'];
    out.forEach((o, i) => { const at = V('t1') + 4.4 + i * .7, k = appear(t, at); if (k <= 0) return; const x = 210 + i * 220, ok = (o === 'ОР' || o === 'РО') && t > V('t1') + 7.4;
      ctx.save(); ctx.translate(x, 800); ctx.scale(k * (ok ? 1.12 : 1), k * (ok ? 1.12 : 1)); ctx.fillStyle = ok ? '#eafaee' : '#f4f6fc'; ctx.strokeStyle = ok ? '#2f9e4f' : '#c9cfe6'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.fill(); ctx.stroke(); text(o, 0, 20, 60, ok ? '#2f9e4f' : INKC); ctx.restore(); });
    const rk = appear(t, V('t1') + 8.2); if (rk > 0) { ctx.save(); ctx.translate(540, 1030); ctx.scale(rk, rk); drawFormula('P =', -150, 18, 54, { color: VBLUE }); frac(2, 4, -40, 0, 54); drawFormula('=', 40, 18, 54, { color: INKC }); frac(1, 2, 110, 0, 54); ctx.restore(); }
    pill('не ленись выписывать исходы!', 540, 1185, 40, PGREEN, appear(t, V('t2')));
    ctx.restore(); }
  // --- шпаргалка
  const sA = win(t, S.sheet, S.end + 2);
  if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA;
    const rows = [[vera, 'P = m / n,   0 ≤ P ≤ 1', VBLUE, '#eef3ff'], [plusik, '«или» → P(A) + P(B)', PGREEN, '#eafaee'], [chain, '«и» → P(A) · P(B)', IPURP, '#f2ecff'], [naob, '«хотя бы один» → 1 − P(ни разу)', NPINK, '#ffe1ec']];
    rows.forEach(([fn, s, c, bg], i) => { const k = appear(t, S.sheet + .3 + i * .45); if (k <= 0) return; const y = 420 + i * 200;
      ctx.save(); ctx.translate(540, y); ctx.scale(k, k); rrect(-450, -80, 900, 160, 34); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = c; ctx.stroke();
      ctx.font = `900 40px ${SANS}`; const fs = Math.min(40, 40 * 640 / ctx.measureText(s).width); drawFormula(s, 90, 14, fs, { color: INKC }); ctx.restore(); fn(190, y + 30, .45 * k, t, {}); });
    ctx.restore(); }
}

function cast(t) {
  if (t < S.algo - .3 || t > S.sheet - .3) return;
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = ease(seg(t, S.algo - .3, S.algo + .5));
  vera(lerp(-200, 220, k), 1470 - (sp('V') ? Math.abs(Math.sin(t * 8)) * 16 : 0), .72, t, { talk: lvl('V', t), bounce: sp('V') ? Math.sin(t * 16) : 0 });
  const guest = t < S.or ? null : t < S.and ? plusik : t < S.not ? chain : t < S.hack ? naob : plusik;
  const gw = t < S.and ? 'P' : t < S.not ? 'I' : t < S.hack ? 'N' : 'P';
  const sec = [S.or, S.and, S.not, S.hack].filter(x => x <= t).pop() || 0, gk = ease(seg(t, sec, sec + .6));
  if (guest) guest(lerp(1300, 860, gk), 1470 - (sp(gw) ? Math.abs(Math.sin(t * 8)) * 16 : 0), .72, t, { talk: lvl(gw, t), bounce: sp(gw) ? Math.sin(t * 16) : 0 });
}
const TAGS = { V: ['ВЕРА-ПРОГНОЗ', VBLUE], P: ['ПЛЮСИК-ИЛИ', PGREEN], I: ['ЦЕПОЧКА-И', IPURP], N: ['НАОБОРОТИК', NPINK] };
