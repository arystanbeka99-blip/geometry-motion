const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const AT = (id, f) => VO[id][0] + VO[id][1] * f;
const lvl = (w, t) => { const e = ENVS[w] || ''; const i = Math.floor(t * 30); return i >= 0 && i < e.length ? +e[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const CH = '#ffd84a', CW = '#f4f1e6', CB = '#7fd3ff', CP = '#ff8fb8', CG = '#9dff8a', DK = '#1d2a24';
const CX = 540;

// ===================== мел =====================
function chalk(str, x, y, size, col = CH, o = {}) { ctx.save(); ctx.font = `${o.weight || 800} ${size}px "DejaVu Sans",${SANS}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = col; ctx.shadowBlur = 6; ctx.fillStyle = col; ctx.fillText(str, x, y); ctx.restore(); }
function chalkIn(str, x, y, size, col, k, o = {}) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k * 1.5); ctx.translate(x, y); const e = o.noPop ? 1 : easeOutBack(clamp(k)); ctx.scale(e, e); chalk(str, 0, 0, size, col, o); ctx.restore(); }
// рукописная линия, рисуется постепенно и чуть дрожит
function cline(x1, y1, x2, y2, k, col = CH, w = 6) { if (k <= 0) return; const kk = clamp(k); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 4;
  ctx.beginPath(); const n = 12; for (let i = 0; i <= n; i++) { const u = i / n * kk; const j = Math.sin(i * 2.7 + x1 * .01) * .7; const x = lerp(x1, x2, u) + j, y = lerp(y1, y2, u) - j; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
function crect(x, y, w, h, k, col = CH, lw = 6) { const p = clamp(k) * 4; cline(x, y, x + w, y, p, col, lw); cline(x + w, y, x + w, y + h, p - 1, col, lw); cline(x + w, y + h, x, y + h, p - 2, col, lw); cline(x, y + h, x, y, p - 3, col, lw); }
function ccircle(x, y, r, k, col = CP, lw = 6) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.shadowColor = col; ctx.shadowBlur = 4; ctx.beginPath(); ctx.ellipse(x, y, r * 1.1, r, -.1, -1.8, -1.8 + 6.4 * clamp(k)); ctx.stroke(); ctx.restore(); }
function wow(x, y, k, str, col = '#ff4f5e', s = 1) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .65) / .35); const e = easeOutBack(clamp(k * 2.4)) * s; ctx.scale(e, e); ctx.rotate(-.1 + k * .2);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, rr = i % 2 ? 125 : 82; ctx.lineTo(Math.cos(a) * rr * 1.5, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#24204a'; ctx.stroke();
  text(str, 0, 22, 60, col, { stroke: '#24204a', strokeW: 9 }); ctx.restore(); }

// ===================== фон: класс и доска =====================
function drawWorld(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6e3c0'); g.addColorStop(.7, '#efd3a3'); g.addColorStop(1, '#e2bf86'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++) ctx.fillRect(0, 40 + i * 120, W, 3);
  // пол
  ctx.fillStyle = '#b9814a'; ctx.fillRect(0, 1450, W, H - 1450); ctx.strokeStyle = 'rgba(80,40,10,.35)'; ctx.lineWidth = 3; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(0, 1450 + i * 50); ctx.lineTo(W, 1450 + i * 50); ctx.stroke(); }
  // гирлянда из цифр
  ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 40); ctx.quadraticCurveTo(540, 110, 1080, 40); ctx.stroke();
  '12×14=168'.split('').forEach((c, i) => { const x = 80 + i * 115, y = 40 + 70 * (1 - Math.pow((x - 540) / 540, 2)) + Math.sin(t * 2 + i) * 4; ctx.fillStyle = ['#ff6f91', '#ffc75f', '#4fc3f7', '#9be15d', '#b388ff'][i % 5]; ctx.beginPath(); ctx.moveTo(x - 34, y); ctx.lineTo(x + 34, y); ctx.lineTo(x, y + 70); ctx.closePath(); ctx.fill(); text(c, x, y + 38, 30, '#fff'); });
}
const BX = 50, BY = 250, BW = 980, BH = 1060;
function drawBoardPanel(t) {
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rrect(BX - 14, BY + 6, BW + 28, BH + 40, 22); ctx.fill();
  ctx.fillStyle = '#8a5a2a'; rrect(BX - 26, BY - 26, BW + 52, BH + 52, 22); ctx.fill(); ctx.strokeStyle = '#5e3a18'; ctx.lineWidth = 6; ctx.stroke();
  const g = ctx.createRadialGradient(540, 700, 100, 540, 780, 800); g.addColorStop(0, '#2f4a3c'); g.addColorStop(1, '#1d2e26'); ctx.fillStyle = g; ctx.fillRect(BX, BY, BW, BH);
  ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.clip(); ctx.globalAlpha = .06; ctx.strokeStyle = '#fff'; ctx.lineWidth = 30; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(250 + i * 180, 500 + (i % 2) * 400, 200, 60, .4, 0, 7); ctx.stroke(); } ctx.restore();
  // полочка с мелом
  ctx.fillStyle = '#6e4420'; ctx.fillRect(BX - 30, BY + BH + 22, BW + 60, 22); ctx.fillStyle = '#fff'; ctx.fillRect(300, BY + BH + 12, 60, 12); ctx.fillStyle = CH; ctx.fillRect(380, BY + BH + 12, 50, 12); ctx.fillStyle = CP; ctx.fillRect(450, BY + BH + 12, 40, 12);
}
const NAMES = [['gal', 'Способ 1 · «Галилей»', CH], ['ein', 'Способ 2 · «Эйнштейн»', CB], ['leib', 'Способ 3 · «Лейбниц»', CP], ['liu', 'Способ 4 · «Лю Хуэй»', CG], ['eul', 'Способ 5 · «Эйлер»', '#ffb35c'], ['newt', 'Способ 6 · «Ньютон»', '#c9a7ff']];
const ORDER = ['intro', 'gal', 'ein', 'leib', 'liu', 'eul', 'newt', 'outro', 'end'];
const nextOf = k => S[ORDER[ORDER.indexOf(k) + 1]];
function header(t) {
  const items = [[0, S.gal, '12 × 14 = ?', '#fff'], ...NAMES.map(([k, s, c]) => [S[k], nextOf(k), s, c]), [S.outro, S.end + 1, 'Один ответ — 168!', CH]];
  for (const [a, b, s, c] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 170 - (1 - k) * 30); ctx.rotate(-.012);
    ctx.font = `900 54px ${SANS}`; let fs = 54; const w0 = ctx.measureText(s).width; if (w0 > 860) fs = 54 * 860 / w0; ctx.font = `900 ${fs}px ${SANS}`; const w = ctx.measureText(s).width + 90;
    rrect(-w / 2, -62, w, 106, 22); ctx.fillStyle = '#24372d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#8a5a2a'; ctx.stroke(); chalk(s, 0, 18, fs, c, { weight: 900 }); ctx.restore(); }
}

// ===================== значки «учёных» (без портретов) =====================
function icon(kind, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.strokeStyle = CW; ctx.stroke();
  ctx.strokeStyle = CH; ctx.fillStyle = CH;
  if (kind === 'gal') { ctx.save(); ctx.rotate(-.6); ctx.strokeRect(-40, -12, 70, 24); ctx.strokeRect(30, -16, 16, 32); ctx.restore(); ctx.beginPath(); ctx.moveTo(-5, 10); ctx.lineTo(-25, 50); ctx.moveTo(-5, 10); ctx.lineTo(15, 50); ctx.stroke(); ctx.beginPath(); ctx.arc(36, -40, 6, 0, 7); ctx.fill(); }
  if (kind === 'ein') { ctx.beginPath(); ctx.arc(0, -12, 30, Math.PI * .8, Math.PI * 2.2); ctx.stroke(); ctx.strokeRect(-14, 18, 28, 18); chalk('E=mc²', 0, 62, 20, CB); }
  if (kind === 'leib') { ctx.beginPath(); ctx.moveTo(-30, 40); ctx.quadraticCurveTo(10, -10, 40, -50); ctx.quadraticCurveTo(0, -20, -30, 40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-36, 48); ctx.lineTo(-30, 40); ctx.stroke(); }
  if (kind === 'liu') { ctx.strokeRect(-38, -30, 76, 60); ctx.beginPath(); ctx.ellipse(-38, 0, 8, 34, 0, 0, 7); ctx.ellipse(38, 0, 8, 34, 0, 0, 7); ctx.stroke(); chalk('算', 0, 14, 36, CG); }
  if (kind === 'eul') { chalk('e', 0, 22, 70, '#ffb35c', { weight: 400 }); }
  if (kind === 'newt') { ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(0, 8 + Math.abs(Math.sin(t * 3)) * 6, 30, 0, 7); ctx.fill(); ctx.strokeStyle = CG; ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(14, -40, 24, -36); ctx.stroke(); }
  ctx.restore(); }

// ===================== Сова-профессор =====================
function owl(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const hop = Math.abs(Math.sin(t * 2.6)) * 8; ctx.translate(0, -hop);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 7;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0, hop, 130, 22, 0, 0, 7); ctx.fill();
  // лапки
  ctx.fillStyle = '#f2a33a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 45, -6, 34, 14, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  // тело
  ctx.fillStyle = '#9a6a3c'; ctx.beginPath(); ctx.ellipse(0, -170, 125, 165, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e9cf9e'; ctx.beginPath(); ctx.ellipse(0, -130, 80, 110, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#b48a55'; ctx.lineWidth = 4; for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.arc(c * 34 + (r % 2) * 17, -190 + r * 40, 12, .2, Math.PI - .2); ctx.stroke(); }
  // крылья
  const flap = o.talk ? Math.sin(t * 9) * .35 : Math.sin(t * 2) * .05;
  ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 7; ctx.fillStyle = '#7d5230';
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 110, -210); ctx.rotate(sd * (.25 + flap) + (sd > 0 && o.point ? -1.1 : 0)); ctx.beginPath(); ctx.ellipse(sd * 20, 70, 38, 90, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // голова: уши-пёрышки, глаза-очки
  ctx.fillStyle = '#9a6a3c'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 60, -310); ctx.lineTo(sd * 100, -390); ctx.lineTo(sd * 110, -300); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  const blink = (t % 3.3) < .13 ? .12 : 1;
  for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 52, -265, 46, 0, 7); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#2a1a10'; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(sd * 52, -265, 40, 0, 7); ctx.clip(); if (blink > .5) { ctx.fillStyle = '#f2a33a'; ctx.beginPath(); ctx.arc(sd * 52 + 4, -262, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#1a1010'; ctx.beginPath(); ctx.arc(sd * 52 + 6, -260, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 52 + 12, -268, 6, 0, 7); ctx.fill(); } else { ctx.fillStyle = '#9a6a3c'; ctx.fillRect(sd * 52 - 46, -310, 92, 90); } ctx.restore(); }
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-8, -268); ctx.lineTo(8, -268); ctx.stroke();
  // клюв
  const op = o.talk ? clamp(o.talk * 1.4) * (.6 + .4 * Math.abs(Math.sin(t * 22))) : 0;
  ctx.fillStyle = '#f2a33a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-18, -222); ctx.lineTo(18, -222); ctx.lineTo(0, -192 - op * 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (op > .15) { ctx.fillStyle = '#7a2038'; ctx.beginPath(); ctx.moveTo(-12, -206); ctx.lineTo(12, -206); ctx.lineTo(0, -186 + op * 10); ctx.closePath(); ctx.fill(); }
  // академическая шапочка
  ctx.fillStyle = '#1d1d2e'; ctx.strokeStyle = '#1d1d2e'; ctx.beginPath(); ctx.moveTo(-110, -330); ctx.lineTo(0, -370); ctx.lineTo(110, -330); ctx.lineTo(0, -295); ctx.closePath(); ctx.fill(); ctx.fillRect(-55, -330, 110, 30);
  ctx.strokeStyle = CH; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -335); ctx.lineTo(90 + Math.sin(t * 3) * 6, -300); ctx.stroke(); ctx.fillStyle = CH; ctx.beginPath(); ctx.arc(92 + Math.sin(t * 3) * 6, -296, 8, 0, 7); ctx.fill();
  ctx.restore();
}

// ===================== сцены =====================
function title(k, t, kind) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k * 2); icon(kind, 150, 360, .8 * easeOutBack(clamp(k)), t); chalk('12 × 14', 620, 385, 64, CW); ctx.restore(); }
function scenes(t) {
  // ---------- интро
  const iA = win(t, .3, S.gal + .2);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    chalkIn('12 × 14 = ?', CX, 420, 110, CW, appear(t, 1.2));
    const list = [['gal', 'Галилей'], ['ein', 'Эйнштейн'], ['leib', 'Лейбниц'], ['liu', 'Лю Хуэй'], ['eul', 'Эйлер'], ['newt', 'Ньютон']];
    list.forEach(([k, n], i) => { const a = appear(t, 2.5 + i * .5); if (a <= 0) return; const x = 230 + (i % 3) * 310, y = 620 + Math.floor(i / 3) * 280; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); icon(k, 0, 0, 1, t); chalk(n, 0, 120, 38, CW); ctx.restore(); });
    const jk = appear(t, AT('s1', .3)); if (jk > 0) { ctx.save(); ctx.translate(CX, 1180); ctx.rotate(-.04); ctx.scale(jk, jk); rrect(-330, -55, 660, 90, 20); ctx.fillStyle = 'rgba(255,143,184,.15)'; ctx.fill(); ctx.strokeStyle = CP; ctx.lineWidth = 5; ctx.stroke(); chalk('имена — шутка из интернета 😉', 0, 6, 38, CP); ctx.restore(); }
    wow(780, 820, seg(t, AT('s1', .7), AT('s1', .7) + 1.6), 'СПОСОБЫ ✓', '#1fbf6a', .6);
    ctx.restore(); }
  // ---------- 1. Галилей: прямоугольник
  const gA = win(t, S.gal, S.ein + .2);
  if (gA > 0) { ctx.save(); ctx.globalAlpha *= gA; title(appear(t, S.gal + .2), t, 'gal');
    chalkIn('12 = 10 + 2', 330, 500, 52, CH, appear(t, AT('b2', .35))); chalkIn('14 = 10 + 4', 760, 500, 52, CB, appear(t, AT('b2', .7)));
    const x0 = 270, y0 = 610, w1 = 420, w2 = 160, h1 = 300, h2 = 150; const rk = seg(t, AT('s2', 0), AT('s2', .3));
    crect(x0, y0, w1 + w2, h1 + h2, rk, CW); const ck = seg(t, AT('s2', .3), AT('s2', .44)); cline(x0 + w1, y0, x0 + w1, y0 + h1 + h2, ck, CW); cline(x0, y0 + h1, x0 + w1 + w2, y0 + h1, ck, CW);
    if (rk > .2) { chalk('10', x0 + w1 / 2, y0 - 18, 40, CH); chalk('2', x0 + w1 + w2 / 2, y0 - 18, 40, CH); chalk('10', x0 - 50, y0 + h1 / 2 + 14, 40, CB); chalk('4', x0 - 40, y0 + h1 + h2 / 2 + 14, 40, CB); }
    const cells = [['100', x0 + w1 / 2, y0 + h1 / 2, .45], ['20', x0 + w1 + w2 / 2, y0 + h1 / 2, .52], ['40', x0 + w1 / 2, y0 + h1 + h2 / 2, .6], ['8', x0 + w1 + w2 / 2, y0 + h1 + h2 / 2, .66]];
    cells.forEach(([s, x, y, f]) => chalkIn(s, x, y + 22, 66, CW, appear(t, AT('s2', f))));
    chalkIn('100 + 20 + 40 + 8 = 168', CX, 1200, 60, CH, appear(t, AT('s2', .72)));
    ccircle(CX + 255, 1180, 58, seg(t, AT('s2', .8), AT('s2', .95)));
    ctx.restore(); }
  // ---------- 2. Эйнштейн
  const eA = win(t, S.ein, S.leib + .2);
  if (eA > 0) { ctx.save(); ctx.globalAlpha *= eA; title(appear(t, S.ein + .2), t, 'ein');
    chalkIn('от 11 до 19', 620, 470, 40, CB, appear(t, AT('b3', .5)));
    // числа с подсветкой цифр
    const nk = appear(t, S.ein + .5); if (nk > 0) { ctx.save(); ctx.globalAlpha *= clamp(nk); chalk('1', 420, 610, 110, CW); chalk('2', 490, 610, 110, CH); chalk('×', 570, 600, 80, CW); chalk('1', 650, 610, 110, CW); chalk('4', 720, 610, 110, CB); ctx.restore(); }
    const rows = [['1 × 1 = 1', 'сотни', .0, CW], ['2 + 4 = 6', 'десятки', .3, CP], ['2 × 4 = 8', 'единицы', .58, CG]];
    rows.forEach(([s, l, f, c], i) => { const k = appear(t, AT('s3', f)); chalkIn(s, 420, 750 + i * 110, 62, c, k); chalkIn('→ ' + l, 790, 750 + i * 110, 42, c, k); });
    const ak = appear(t, AT('s3', .85)); if (ak > 0) { ['1', '6', '8'].forEach((d, i) => { ctx.save(); ctx.translate(410 + i * 120, 1120); ctx.scale(ak, ak); rrect(-50, -70, 100, 100, 16); ctx.strokeStyle = [CW, CP, CG][i]; ctx.lineWidth = 5; ctx.stroke(); chalk(d, 0, 6, 80, [CW, CP, CG][i]); ctx.restore(); }); chalkIn('= 168', 830, 1135, 64, CH, ak); }
    const bk = win(t, V('b4'), S.leib + .2); if (bk > 0) { ctx.save(); ctx.globalAlpha *= bk; ctx.fillStyle = 'rgba(29,46,38,.92)'; ctx.fillRect(90, 690, 900, 380);
      chalkIn('(10 + 2)(10 + 4) =', CX, 790, 58, CW, appear(t, AT('b4', .05))); chalkIn('= 100 + 10·(2 + 4) + 2·4', CX, 900, 54, CH, appear(t, AT('b4', .4))); chalkIn('= 100 + 60 + 8 = 168', CX, 1010, 58, CG, appear(t, AT('b4', .7))); ctx.restore(); }
    ctx.restore(); }
  // ---------- 3. Лейбниц: решётка
  const lA = win(t, S.leib, S.liu + .2);
  if (lA > 0) { ctx.save(); ctx.globalAlpha *= lA; title(appear(t, S.leib + .2), t, 'leib');
    const cs = 220, x0 = 330, y0 = 560; const gk = seg(t, AT('b5', .2), AT('b5', .55));
    crect(x0, y0, 2 * cs, 2 * cs, gk, CW); cline(x0 + cs, y0, x0 + cs, y0 + 2 * cs, gk * 2 - .5, CW); cline(x0, y0 + cs, x0 + 2 * cs, y0 + cs, gk * 2 - 1, CW);
    const dk = seg(t, AT('b5', .5), AT('b5', .7)); for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) cline(x0 + (c + 1) * cs, y0 + r * cs, x0 + c * cs, y0 + (r + 1) * cs, dk, 'rgba(244,241,230,.7)', 4);
    chalkIn('1', x0 + cs / 2, y0 - 26, 60, CH, appear(t, AT('b5', .6))); chalkIn('2', x0 + 1.5 * cs, y0 - 26, 60, CH, appear(t, AT('b5', .62)));
    chalkIn('1', x0 + 2 * cs + 50, y0 + cs / 2 + 20, 60, CB, appear(t, AT('b5', .85))); chalkIn('4', x0 + 2 * cs + 50, y0 + 1.5 * cs + 20, 60, CB, appear(t, AT('b5', .87)));
    // полосы-диагонали
    const tri = (r, c, up) => { const x = x0 + c * cs, y = y0 + r * cs; return up ? [[x, y], [x + cs, y], [x, y + cs]] : [[x + cs, y], [x + cs, y + cs], [x, y + cs]]; };
    const band = (tris, col, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a * .35; ctx.fillStyle = col; for (const p of tris) { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); } ctx.restore(); };
    band([tri(1, 1, false)], CG, win(t, AT('s4', .45), AT('s4', .58), .15));
    band([tri(1, 1, true), tri(0, 1, false), tri(1, 0, false)], CP, win(t, AT('s4', .56), AT('s4', .73), .15));
    band([tri(0, 1, true), tri(1, 0, true), tri(0, 0, false)], CW, win(t, AT('s4', .72), AT('s4', .82), .15));
    const cells = [[0, 0, '0', '1', .23], [0, 1, '0', '2', .29], [1, 0, '0', '4', .34], [1, 1, '0', '8', .39]];
    cells.forEach(([r, c, tn, un, f]) => { const k = appear(t, AT('s4', f)); chalkIn(tn, x0 + c * cs + 60, y0 + r * cs + 85, 54, 'rgba(244,241,230,.75)', k); chalkIn(un, x0 + c * cs + 155, y0 + r * cs + 185, 64, CH, k); });
    // результат по диагоналям
    chalkIn('8', x0 + 1.5 * cs + 40, y0 + 2 * cs + 80, 70, CG, appear(t, AT('s4', .5)));
    chalkIn('6', x0 + .5 * cs + 40, y0 + 2 * cs + 80, 70, CP, appear(t, AT('s4', .65)));
    chalkIn('1', x0 - 60, y0 + 1.5 * cs + 40, 70, CW, appear(t, AT('s4', .76)));
    chalkIn('∴ 12 × 14 = 168', CX, 1230, 60, CH, appear(t, AT('s4', .85)));
    ctx.restore(); }
  // ---------- 4. Лю Хуэй: столбик
  const cA = win(t, S.liu, S.eul + .2);
  if (cA > 0) { ctx.save(); ctx.globalAlpha *= cA; title(appear(t, S.liu + .2), t, 'liu');
    const R = 700, dx = 72, row = (str, y, col, k, sh = 0) => { if (k <= 0) return; const ds = str.split(''); ds.forEach((d, i) => chalkIn(d, R - sh * dx - (ds.length - 1 - i) * dx, y, 90, col, k)); };
    row('12', 590, CW, appear(t, AT('b6', .3))); row('14', 700, CW, appear(t, AT('b6', .5))); chalkIn('×', R - 3 * dx, 690, 80, CW, appear(t, AT('b6', .5)));
    cline(R - 3.6 * dx, 730, R + 40, 730, seg(t, AT('b6', .7), AT('b6', .95)), CW);
    row('48', 840, CH, appear(t, AT('s5', .1)));
    row('12', 950, CB, appear(t, AT('s5', .3)), 1);
    const sk = seg(t, AT('s5', .45), AT('s5', .6)); if (sk > 0 && t < AT('s5', .78)) { ctx.save(); ctx.globalAlpha *= sk; chalk('← сдвиг', R + 150, 940, 40, CB); ctx.restore(); }
    chalkIn('·', R, 950, 90, 'rgba(127,211,255,.5)', appear(t, AT('s5', .5)));
    cline(R - 3.6 * dx, 990, R + 40, 990, seg(t, AT('s5', .72), AT('s5', .8)), CW);
    row('168', 1100, CG, appear(t, AT('s5', .78)));
    ccircle(R - dx, 1072, 130, seg(t, AT('s5', .88), AT('s5', 1)), CP);
    chalkIn('12·4 = 48', 260, 840, 44, CH, appear(t, AT('s5', .12))); chalkIn('12·1 = 12', 260, 950, 44, CB, appear(t, AT('s5', .32)));
    ctx.restore(); }
  // ---------- 5. Эйлер: палочки
  const uA = win(t, S.eul, S.newt + .2);
  if (uA > 0) { ctx.save(); ctx.globalAlpha *= uA; title(appear(t, S.eul + .2), t, 'eul');
    const O = { x: 600, y: 790 }, sc = 1;
    const P = (u, v) => ({ x: O.x + (u + v), y: O.y + (v - u) });
    const Au = [-130, 50, 90], Bv = [-130, 10, 45, 80, 115];
    Au.forEach((u, i) => { const k = seg(t, AT('b7', .3) + i * .4, AT('b7', .3) + i * .4 + .6); const a = P(u, -210), b = P(u, 175); cline(a.x, a.y, b.x, b.y, k, i ? CH : CW, 7); });
    Bv.forEach((v, i) => { const k = seg(t, AT('b7', .62) + i * .3, AT('b7', .62) + i * .3 + .5); const a = P(-205, v), b = P(150, v); cline(a.x, a.y, b.x, b.y, k, i ? CB : CW, 7); });
    const la = P(70, -230), lb = P(-225, 30);
    chalkIn('12', la.x - 30, la.y - 10, 50, CH, appear(t, AT('b7', .35))); chalkIn('14', lb.x - 40, lb.y + 30, 50, CB, appear(t, AT('b7', .7)));
    const dk = seg(t, AT('s6', .05), AT('s6', .35)); let idx = 0;
    for (const u of Au) for (const v of Bv) { const p = P(u, v); const k = clamp(dk * 15 - idx * .9); idx++; if (k > 0) { ctx.save(); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, 10 * easeOutBack(k), 0, 7); ctx.fill(); ctx.restore(); } }
    const gl = P(-130, -130), gt = P(70, -130), gb = P(-130, 62), gr = P(70, 62);
    ccircle(gl.x, gl.y, 42, seg(t, AT('s6', .36), AT('s6', .46)), CW);
    ccircle(gt.x, gt.y, 55, seg(t, AT('s6', .48), AT('s6', .56)), CP); ccircle(gb.x, gb.y, 95, seg(t, AT('s6', .52), AT('s6', .6)), CP);
    ccircle(gr.x, gr.y, 105, seg(t, AT('s6', .62), AT('s6', .74)), CG);
    chalkIn('2', gt.x + 85, gt.y + 15, 44, CP, appear(t, AT('s6', .54))); chalkIn('4', gb.x - 130, gb.y + 15, 44, CP, appear(t, AT('s6', .58)));
    chalkIn('1', gl.x, 1230, 80, CW, appear(t, AT('s6', .4))); chalkIn('2+4=6', (gt.x + gb.x) / 2, 1230, 60, CP, appear(t, AT('s6', .55))); chalkIn('8', gr.x + 30, 1230, 80, CG, appear(t, AT('s6', .66)));
    chalkIn('→ 168', 900, 1230, 60, CH, appear(t, AT('s6', .8)));
    ctx.restore(); }
  // ---------- 6. Ньютон: разность квадратов
  const nA = win(t, S.newt, S.outro + .2);
  if (nA > 0) { ctx.save(); ctx.globalAlpha *= nA; title(appear(t, S.newt + .2), t, 'newt');
    // числовая прямая
    const lk = seg(t, AT('b8', .4), AT('b8', .7)); cline(180, 560, lerp(180, 900, lk), 560, lk, CW, 5);
    [[12, CH], [13, CP], [14, CB]].forEach(([n, c], i) => { const k = appear(t, AT('b8', .55) + i * .3); if (k <= 0) return; const x = 340 + i * 200; ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 560, 12 * k, 0, 7); ctx.fill(); ctx.restore(); chalkIn(String(n), x, 640, 56, c, k); });
    const ak = seg(t, AT('b8', .8), AT('b8', 1)); if (ak > 0) { chalkIn('−1', 440, 520, 40, CH, ak); chalkIn('+1', 640, 520, 40, CB, ak); }
    chalkIn('12 × 14 = (13 − 1)(13 + 1)', CX, 790, 58, CW, appear(t, AT('s7', .02)));
    chalkIn('= 13² − 1²', CX, 910, 64, CP, appear(t, AT('s7', .42)));
    chalkIn('= 169 − 1', CX, 1030, 64, CH, appear(t, AT('s7', .62)));
    chalkIn('= 168', CX, 1160, 78, CG, appear(t, AT('s7', .85)));
    chalkIn('(a − b)(a + b) = a² − b²', CX, 1260, 40, 'rgba(244,241,230,.7)', appear(t, AT('s7', .45)));
    ctx.restore(); }
  // ---------- финал: все шесть
  const oA = win(t, S.outro, S.end + 2);
  if (oA > 0) { ctx.save(); ctx.globalAlpha *= oA;
    const cards = [['gal', 'Галилей', '100+20+40+8'], ['ein', 'Эйнштейн', '1 | 6 | 8'], ['leib', 'Лейбниц', 'решётка'], ['liu', 'Лю Хуэй', 'столбик'], ['eul', 'Эйлер', 'палочки'], ['newt', 'Ньютон', '13² − 1²']];
    cards.forEach(([k, n, s], i) => { const a = appear(t, S.outro + .2 + i * .2); if (a <= 0) return; const x = 300 + (i % 2) * 480, y = 380 + Math.floor(i / 2) * 230; ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
      rrect(-220, -90, 440, 190, 20); ctx.strokeStyle = 'rgba(244,241,230,.6)'; ctx.lineWidth = 4; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
      icon(k, -140, 0, .7, t); chalk(n, 60, -20, 38, CW); chalk(s, 60, 45, 34, CH); ctx.restore(); });
    chalkIn('= 168', CX, 1170, 110, CG, appear(t, S.outro + 2));
    chalkIn('Какой способ твой?', CX, 1270, 48, CP, appear(t, AT('b9', .55)));
    ctx.restore(); }
}

// ===================== актёры, субтитры, кадр =====================
function cast(t) {
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = ease(seg(t, .2, 1.2));
  drawBarsik(t, lvl('B', t), { x: lerp(-200, 220, k), y: 1700, s: .6, point: sp('B') && t > S.gal, dance: t > S.outro + 4 || t < 1.5 });
  const ok = ease(seg(t, V('s1') - 1.2, V('s1')));
  if (ok > 0) owl(lerp(1350, 850, ok), 1700, .72, t, { talk: lvl('S', t), point: sp('S') });
}
const TAGS = { B: ['БАРСИК', '#2b9be0'], S: ['СОВА-ПРОФЕССОР', '#8a5a2a'] };
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .2, .15); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1795);
    ctx.font = `900 44px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 980 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const [tag, tc] = TAGS[who]; ctx.font = `900 28px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 28, tw, 44, 22); ctx.fillStyle = tc; ctx.fill(); text(tag, 0, -52 - (lines.length - 1) * 28, 28, '#fff');
    lines.forEach((l, i) => text(l, 0, 20 + (i - (lines.length - 1) / 2) * 54, 44, '#fff', { stroke: '#24204a', strokeW: 12 }));
    ctx.restore(); break;
  }
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawWorld(t); drawBoardPanel(t);
  ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.clip(); scenes(t); ctx.restore();
  header(t); cast(t); subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .5), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
