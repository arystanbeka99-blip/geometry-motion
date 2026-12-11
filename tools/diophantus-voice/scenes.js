const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const AT = (id, f) => VO[id][0] + VO[id][1] * f;
const lvl = (w, t) => { const e = ENVS[w] || ''; const i = Math.floor(t * 30); return i >= 0 && i < e.length ? +e[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const DK = '#1f2547', VIO = '#8a4dff', ORA = '#ff8a1f', GRN = '#1fbf6a', RED = '#ff4f5e', SKY = '#2f8cff', GOLD = '#f2b705';
const BRICK = { '19': VIO, '23': SKY };

// ===================== формулы с «кирпичиками» 19 и 23 =====================
function tokens(str) { return str.split(/(\[19\]|\[23\])/).filter(s => s).map(s => s[0] === '[' ? { b: s.slice(1, -1) } : { s }); }
function eqWidth(str, size) { ctx.font = `900 ${size}px ${SANS}`; let w = 0; for (const tk of tokens(str)) w += tk.b ? ctx.measureText(tk.b).width + size * .5 + 6 : ctx.measureText(tk.s).width; return w; }
function eqRow(str, x, y, size, k = 1, o = {}) {
  if (k <= 0) return; let s = size; const max = o.max || 800; const w0 = eqWidth(str, s); if (w0 > max) s = s * max / w0; const w = eqWidth(str, s);
  ctx.save(); ctx.translate(x, y); const e = o.noPop ? 1 : easeOutBack(clamp(k)); ctx.scale(e, e); ctx.globalAlpha *= clamp(k * 2);
  if (o.bg) { rrect(-w / 2 - 30, -s * 1.0, w + 60, s * 1.5, 24); ctx.fillStyle = o.bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = o.border || DK; ctx.stroke(); }
  let cx = -w / 2; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  for (const tk of tokens(str)) { ctx.font = `900 ${s}px ${SANS}`;
    if (tk.b) { const tw = ctx.measureText(tk.b).width, bw = tw + s * .5; const wob = o.wobble ? Math.sin(o.t * 9 + cx) * 4 : 0;
      ctx.save(); ctx.translate(0, wob); rrect(cx + 3, -s * .82, bw, s * 1.08, s * .2); ctx.fillStyle = BRICK[tk.b]; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = DK; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 3 + bw * .5, -s * .82); ctx.lineTo(cx + 3 + bw * .5, -s * .28); ctx.moveTo(cx + 3, -s * .28); ctx.lineTo(cx + 3 + bw, -s * .28); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(tk.b, cx + 3 + s * .25, 0); ctx.restore(); cx += bw + 6; }
    else { ctx.fillStyle = o.color || DK; ctx.fillText(tk.s, cx, 0); cx += ctx.measureText(tk.s).width; } }
  ctx.restore();
}
function wow(x, y, k, str, col = RED, s = 1) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .65) / .35); const e = easeOutBack(clamp(k * 2.4)) * s; ctx.scale(e, e); ctx.rotate(-.1 + k * .2);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, rr = i % 2 ? 125 : 82; ctx.lineTo(Math.cos(a) * rr * 1.6, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = DK; ctx.stroke();
  text(str, 0, 22, 56, col, { stroke: DK, strokeW: 9 }); ctx.restore(); }
function badge(n, x, y, k, col) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = DK; ctx.stroke(); text(n, 0, 18, 50, '#fff'); ctx.restore(); }

// ===================== фон: античный храм =====================
function column(x, y0, y1, w) { ctx.fillStyle = '#f4efe4'; ctx.strokeStyle = '#c9bfa8'; ctx.lineWidth = 4; ctx.fillRect(x - w / 2, y0, w, y1 - y0); ctx.strokeRect(x - w / 2, y0, w, y1 - y0);
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + i * w / 4, y0 + 10); ctx.lineTo(x - w / 2 + i * w / 4, y1 - 10); ctx.stroke(); }
  ctx.fillStyle = '#ebe3d2'; ctx.fillRect(x - w * .75, y0 - 30, w * 1.5, 30); ctx.strokeRect(x - w * .75, y0 - 30, w * 1.5, 30); ctx.fillRect(x - w * .75, y1, w * 1.5, 30); ctx.strokeRect(x - w * .75, y1, w * 1.5, 30); }
function drawWorld(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5bb8ff'); g.addColorStop(.45, '#bfe6ff'); g.addColorStop(1, '#fff3d6'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(900, 110, 60, 0, 7); ctx.fill();
  for (let i = 0; i < 3; i++) { const x = ((i * 420 + t * 18) % 1500) - 250, y = 90 + i * 50; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.arc(x + 40, y - 14, 44, 0, 7); ctx.arc(x + 84, y, 30, 0, 7); ctx.fill(); }
  // море и холмы
  ctx.fillStyle = '#2f8cff'; ctx.fillRect(0, 1330, W, 90); ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 12; i++) { const x = (i * 110 + t * 30) % (W + 100) - 50; ctx.fillRect(x, 1350 + (i % 3) * 22, 40, 4); }
  // мраморный пол
  ctx.fillStyle = '#efe6d2'; ctx.fillRect(0, 1400, W, H - 1400); ctx.strokeStyle = '#d8ccb2'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(540 + (i - 4) * 60, 1400); ctx.lineTo(540 + (i - 4) * 300, H); ctx.stroke(); } for (const y of [1480, 1590, 1740]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  column(24, 300, 1370, 60); column(1056, 300, 1370, 60);
  // оливковые ветви
  for (const [x, y, d] of [[150, 1390, 1], [930, 1390, -1]]) { ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.strokeStyle = '#6b8e23'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -40, 90, -50); ctx.stroke();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#7fa83a' : '#5d8a2a'; ctx.beginPath(); ctx.ellipse(18 + i * 16, -18 - i * 7 + (i % 2 ? -10 : 10), 14, 6, -.6 + (i % 2) * 1.2, 0, 7); ctx.fill(); } ctx.restore(); }
}
const BX = 70, BY = 250, BW = 940, BH = 1060;
function drawBoardPanel() {
  ctx.fillStyle = 'rgba(0,0,0,.18)'; rrect(BX - 8, BY + 10, BW + 16, BH + 24, 30); ctx.fill();
  ctx.fillStyle = '#e9ecf2'; rrect(BX - 24, BY - 24, BW + 48, BH + 48, 30); ctx.fill(); ctx.fillStyle = '#262b36'; rrect(BX - 12, BY - 12, BW + 24, BH + 24, 20); ctx.fill();
  ctx.fillStyle = '#f7fbff'; ctx.fillRect(BX, BY, BW, BH);
  ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.clip(); ctx.strokeStyle = 'rgba(47,140,255,.22)'; ctx.lineWidth = 2;
  for (let x = BX + 40; x < BX + BW; x += 47) { ctx.beginPath(); ctx.moveTo(x, BY); ctx.lineTo(x, BY + BH); ctx.stroke(); } for (let y = BY + 20; y < BY + BH; y += 47) { ctx.beginPath(); ctx.moveTo(BX, y); ctx.lineTo(BX + BW, y); ctx.stroke(); }
  ctx.fillStyle = '#262b36'; ctx.fillRect(BX, BY, 44, BH); ctx.fillStyle = '#7d8799'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(BX + 22, BY + 40 + i * 52 + (i > 4 ? 300 : 0), 9, 0, 7); ctx.fill(); }
  ctx.restore();
}
function header(t) {
  const items = [[0, S.euclid, 'Диофантово уравнение'], [S.euclid, S.back, 'Шаг 1: алгоритм Евклида'], [S.back, S.mult, 'Шаг 2: раскручиваем назад'], [S.mult, S.all, 'Шаг 3: умножаем на 5'], [S.all, S.sheet, 'Шаг 4: все решения'], [S.sheet, S.end + 1, 'Запомни!']];
  for (const [a, b, s] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 150 - (1 - k) * 30); ctx.rotate(-.015);
    ctx.font = `900 54px ${SANS}`; let fs = 54; const w0 = ctx.measureText(s).width; if (w0 > 820) fs = 54 * 820 / w0; ctx.font = `900 ${fs}px ${SANS}`; const w = ctx.measureText(s).width + 90;
    rrect(-w / 2, -62, w, 106, 20); ctx.fillStyle = '#1f5fbf'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = GOLD; ctx.stroke();
    ctx.strokeStyle = 'rgba(242,183,5,.7)'; ctx.lineWidth = 3; for (let x = -w / 2 + 14; x < w / 2 - 20; x += 28) { ctx.beginPath(); ctx.moveTo(x, -48); ctx.lineTo(x + 10, -48); ctx.lineTo(x + 10, -40); ctx.lineTo(x + 18, -40); ctx.stroke(); }
    text(s, 0, 20, fs, '#fff'); ctx.restore(); }
}

// ===================== Диофант =====================
function diophant(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin(t * 2.2) * 5; ctx.translate(0, bob); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = DK; ctx.lineWidth = 7;
  ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(0, 0, 150, 24, 0, 0, 7); ctx.fill();
  // тога
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-120, 0); ctx.lineTo(-95, -330); ctx.quadraticCurveTo(0, -380, 95, -330); ctx.lineTo(120, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2f6fd6'; ctx.beginPath(); ctx.moveTo(-95, -330); ctx.quadraticCurveTo(10, -250, 70, 0); ctx.lineTo(120, 0); ctx.lineTo(95, -330); ctx.quadraticCurveTo(0, -380, -95, -330); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-90, -30); ctx.lineTo(90, -30); ctx.stroke(); ctx.strokeStyle = DK;
  // сандалии
  ctx.fillStyle = '#c98b4a'; for (const sd of [-1, 1]) { rrect(sd * 50 - 30, -8, 60, 20, 8); ctx.fill(); }
  // руки: левая держит свиток, правая жестикулирует
  const gest = o.talk ? Math.sin(t * 5) * .4 : 0;
  ctx.lineWidth = 7; ctx.fillStyle = '#f2c9a0';
  ctx.save(); ctx.translate(90, -300); ctx.rotate(-.6 + gest - (o.point ? 1.2 : 0)); ctx.fillStyle = '#fff'; rrect(-24, 0, 48, 120, 22); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, 135, 24, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(-90, -300); ctx.rotate(.5); ctx.fillStyle = '#fff'; rrect(-24, 0, 48, 110, 22); ctx.fill(); ctx.stroke(); ctx.restore();
  // свиток
  ctx.save(); ctx.translate(-150, -190); ctx.rotate(-.2); ctx.fillStyle = '#f5e2b0'; ctx.fillRect(-20, -60, 70, 120); ctx.strokeRect(-20, -60, 70, 120); ctx.fillStyle = '#d9b46a'; for (const yy of [-66, 60]) { ctx.beginPath(); ctx.ellipse(15, yy, 46, 12, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#8a6a2a'; ctx.font = `700 22px serif`; ctx.fillText('ΑΡΙΘ', -10, -10); ctx.fillText('x y', -2, 25); ctx.restore();
  // голова
  ctx.save(); ctx.translate(0, -440); ctx.rotate(Math.sin(t * 1.7) * .05);
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.ellipse(0, 0, 92, 100, 0, 0, 7); ctx.fill(); ctx.stroke();
  // волосы по бокам
  ctx.fillStyle = '#e8e8ee'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 86, 0, 30, 52, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  // лавровый венок
  for (let i = 0; i < 9; i++) { const a = Math.PI + .25 + i * .33; const px = Math.cos(a) * 92, py = Math.sin(a) * 92 - 6; ctx.fillStyle = i % 2 ? '#5d9a2a' : '#7fbf3a'; ctx.save(); ctx.translate(px, py); ctx.rotate(a + 1.57); ctx.beginPath(); ctx.ellipse(0, 0, 10, 22, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  // брови и глаза
  const blink = (t % 4.1) < .13 ? .12 : 1;
  ctx.fillStyle = '#e8e8ee'; ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 36, -34 - (o.talk ? Math.abs(Math.sin(t * 6)) * 4 : 0), 28, 10, sd * -.15, 0, 7); ctx.fill(); ctx.stroke(); }
  for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sd * 34, -6, 18, 20 * blink, 0, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); if (blink > .5) { ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.arc(sd * 34 - 4, -4, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 34 - 1, -8, 3.5, 0, 7); ctx.fill(); } }
  ctx.fillStyle = '#e8a880'; ctx.beginPath(); ctx.ellipse(0, 20, 16, 22, 0, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  // борода
  ctx.fillStyle = '#f1f1f6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-80, 20); ctx.quadraticCurveTo(-90, 130, -30, 170); ctx.quadraticCurveTo(0, 200, 30, 170); ctx.quadraticCurveTo(90, 130, 80, 20); ctx.quadraticCurveTo(40, 60, 0, 52); ctx.quadraticCurveTo(-40, 60, -80, 20); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#c9c9d6'; ctx.lineWidth = 3; for (const xx of [-40, -15, 15, 40]) { ctx.beginPath(); ctx.moveTo(xx, 80); ctx.quadraticCurveTo(xx * 1.1, 120, xx * .6, 150); ctx.stroke(); }
  // усы и рот
  const op = o.talk ? clamp(o.talk * 1.4) * (.6 + .4 * Math.abs(Math.sin(t * 22))) : 0;
  ctx.strokeStyle = DK; ctx.lineWidth = 5; if (op > .15) { ctx.fillStyle = '#7a2038'; ctx.beginPath(); ctx.ellipse(0, 66, 18, 4 + op * 14, 0, 0, 7); ctx.fill(); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(0, 56, 14, .3, Math.PI - .3); ctx.stroke(); }
  ctx.fillStyle = '#f1f1f6'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 24, 48, 28, 11, sd * .3, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}

// ===================== сцены =====================
const CX = 540;
function scenes(t) {
  // ---------- интро
  const iA = win(t, .3, S.euclid);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    eqRow('[19]x + [23]y = 5', CX, 420, 96, appear(t, 1.6), { wobble: true, t });
    // свиток «Арифметика»
    const sk = seg(t, AT('d1', .4), AT('d1', .55)); if (sk > 0 && t < V('b2') + .5) { ctx.save(); ctx.globalAlpha *= 1 - seg(t, V('b2'), V('b2') + .5); const w = 640 * ease(sk);
      ctx.fillStyle = '#f5e2b0'; ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 5; ctx.fillRect(CX - w / 2, 560, w, 330); ctx.strokeRect(CX - w / 2, 560, w, 330);
      ctx.fillStyle = '#d9b46a'; for (const xx of [CX - w / 2, CX + w / 2]) { ctx.beginPath(); ctx.ellipse(xx, 725, 22, 180, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      if (sk > .8) { text('«АРИФМЕТИКА»', CX, 650, 52, '#6a4a1a', { font: 'serif' }); text('Диофант Александрийский', CX, 720, 36, '#6a4a1a', { weight: 700, font: 'serif' }); text('≈ III век', CX, 780, 36, '#6a4a1a', { weight: 700, font: 'serif' }); text('ΑΡΙΘΜΗΤΙΚΑ', CX, 845, 34, '#a07a3a', { weight: 700, font: 'serif' }); }
      ctx.restore(); }
    // только целые
    if (t > V('b2')) { eqRow('x, y — ЦЕЛЫЕ числа', CX, 620, 56, appear(t, V('b2') + .3), { bg: '#eafaee', border: GRN });
      const fk = appear(t, V('b2') + 1.5); if (fk > 0) { ['½', '0,7', '−2⅓'].forEach((s, i) => { ctx.save(); ctx.translate(320 + i * 220, 770); ctx.scale(fk, fk); text(s, 0, 20, 64, '#9aa3b5'); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-50, -30); ctx.lineTo(50, 40); ctx.moveTo(50, -30); ctx.lineTo(-50, 40); ctx.stroke(); ctx.restore(); }); }
      ['−2', '0', '5', '25'].forEach((s, i) => { const k = appear(t, V('b2') + 2.5 + i * .2); if (k <= 0) return; ctx.save(); ctx.translate(240 + i * 200, 900); ctx.scale(k, k); rrect(-60, -50, 120, 90, 20); ctx.fillStyle = GRN; ctx.fill(); text(s, 0, 16, 48, '#fff'); ctx.restore(); }); }
    if (t > V('d2')) { eqRow('НОД([19]; [23]) = 1', CX, 1040, 58, appear(t, AT('d2', .1)), { bg: '#fff6c9', border: GOLD });
      eqRow('5 делится на 1  ✓', CX, 1160, 54, appear(t, AT('d2', .62)), { color: GRN });
      wow(800, 760, seg(t, AT('d2', .83), AT('d2', .83) + 1.6), 'РЕШЕНИЯ ЕСТЬ!', GRN, .6); }
    ctx.restore(); }
  // ---------- Евклид: квадраты
  const eA = win(t, S.euclid, S.back + .3);
  if (eA > 0) { ctx.save(); ctx.globalAlpha *= eA;
    const u = 32, X0 = CX - 23 * u / 2 + 10, Y0 = 330;
    const rk = appear(t, S.euclid + .4);
    if (rk > 0) { ctx.save(); ctx.globalAlpha *= clamp(rk); ctx.fillStyle = '#fff'; ctx.fillRect(X0, Y0, 23 * u, 19 * u); ctx.lineWidth = 6; ctx.strokeStyle = DK; ctx.strokeRect(X0, Y0, 23 * u, 19 * u);
      text('23', X0 + 23 * u / 2, Y0 - 14, 40, SKY); text('19', X0 - 34, Y0 + 19 * u / 2 + 14, 40, VIO); ctx.restore(); }
    const sq = (x, y, n, col, at, lab) => { const k = seg(t, at, at + .5); if (k <= 0) return; const e = easeOutBack(k); ctx.save(); ctx.translate(X0 + (x + n / 2) * u, Y0 + (y + n / 2) * u); ctx.scale(e, e);
      ctx.fillStyle = col; ctx.globalAlpha *= .85; ctx.fillRect(-n * u / 2 + 2, -n * u / 2 + 2, n * u - 4, n * u - 4); ctx.globalAlpha /= .85; ctx.lineWidth = 4; ctx.strokeStyle = DK; ctx.strokeRect(-n * u / 2 + 2, -n * u / 2 + 2, n * u - 4, n * u - 4);
      if (lab) text(lab, 0, n * u * .14, Math.min(120, n * u * .45), '#fff', { stroke: DK, strokeW: 6 }); ctx.restore(); };
    const s1 = AT('b3', .55); sq(0, 0, 19, VIO, s1, '19');
    for (let i = 0; i < 4; i++) sq(19, i * 4, 4, SKY, AT('b4', .32) + i * .35, '4');
    sq(19, 16, 3, ORA, AT('b4', .7), '3');
    for (let i = 0; i < 3; i++) sq(22, 16 + i, 1, GRN, AT('b4', .87) + i * .25, '');
    // ножницы по разрезам
    const rows = [['23 = 19·1 + 4', AT('b4', .02), SKY], ['19 = 4·4 + 3', AT('b4', .32), ORA], ['4 = 3·1 + 1', AT('b4', .7), GRN]];
    rows.forEach(([s, at, col], i) => { const k = appear(t, at); if (k <= 0) return; const y = 1000 + i * 92; ctx.save(); ctx.translate(CX, y); ctx.scale(k, k); text(s, 0, 0, 62, DK);
      ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, 14); ctx.lineTo(205, 14); ctx.stroke(); ctx.restore(); });
    const ck = seg(t, AT('b4', .9), AT('b4', .9) + .6); if (ck > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(CX + 178, 1184 - 20, 48, -1.6, -1.6 + 6.3 * ck); ctx.stroke(); ctx.restore(); }
    wow(760, 640, seg(t, AT('b4', .9), AT('b4', .9) + 1.6), 'СТОП: 1!', RED, .6);
    ctx.restore(); }
  // ---------- раскручиваем назад
  const bA = win(t, S.back, S.mult + .2);
  if (bA > 0) { ctx.save(); ctx.globalAlpha *= bA;
    eqRow('23 = 19 + 4     19 = 4·4 + 3     4 = 3 + 1', CX, 345, 40, appear(t, S.back + .3), { color: '#7d8799' });
    eqRow('4 = [23] − [19]', 350, 470, 50, appear(t, AT('d3', .4)));
    eqRow('3 = [19] − 4·4', 780, 470, 50, appear(t, AT('d3', .74)));
    // секрет: не перемножаем
    const sA = win(t, V('b5'), V('d4') + .1, .3); if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA; eqRow('[19]·[23] = 437', CX, 640, 64, appear(t, V('b5') + .3));
      const xk = seg(t, V('b5') + 1, V('b5') + 1.5); if (xk > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(CX - 250, 600); ctx.lineTo(lerp(CX - 250, CX + 250, xk), lerp(600, 640, xk)); ctx.stroke(); }
      text('кирпичики не трогаем!', CX, 760, 50, RED); ctx.restore(); }
    eqRow('1 = 4 − 3', CX, 640, 60, appear(t, AT('d4', .02) + .2), { noPop: false });
    eqRow('= 4 − ([19] − 4·4) = 5·4 − [19]', CX, 770, 58, appear(t, AT('d4', .15)), { wobble: true, t });
    eqRow('= 5·([23] − [19]) − [19] = 5·[23] − 6·[19]', CX, 900, 58, appear(t, AT('d4', .54)), { wobble: true, t });
    // результат
    eqRow('[19]·(−6) + [23]·5 = 1', CX, 1100, 70, appear(t, V('b6') + .4), { bg: '#eafaee', border: GRN });
    wow(780, 1000, seg(t, V('b6') + .5, V('b6') + 2), 'ЕСТЬ!', GRN, .6);
    ctx.restore(); }
  // ---------- умножаем на 5
  const mA = win(t, S.mult, S.all + .2);
  if (mA > 0) { ctx.save(); ctx.globalAlpha *= mA;
    eqRow('[19]·(−6) + [23]·5 = 1', CX, 420, 66, appear(t, S.mult + .2));
    const fk = seg(t, AT('b7', .3), AT('b7', .45));
    if (fk > 0) { ctx.save(); ctx.translate(CX, lerp(470, 560, ease(fk))); ctx.rotate(Math.sin(t * 6) * .08); ctx.fillStyle = ORA; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = DK; ctx.stroke(); text('×5', 0, 20, 58, '#fff'); ctx.restore(); }
    eqRow('[19]·(−30) + [23]·25 = 5', CX, 700, 66, appear(t, AT('b7', .45)), { bg: '#fff1e2', border: ORA });
    const xk = appear(t, AT('b7', .55)), yk = appear(t, AT('b7', .78));
    if (xk > 0) { ctx.save(); ctx.translate(310, 900); ctx.scale(xk, xk); rrect(-180, -70, 360, 130, 30); ctx.fillStyle = VIO; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = DK; ctx.stroke(); text('x₀ = −30', 0, 20, 58, '#fff'); ctx.restore(); }
    if (yk > 0) { ctx.save(); ctx.translate(770, 900); ctx.scale(yk, yk); rrect(-180, -70, 360, 130, 30); ctx.fillStyle = SKY; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = DK; ctx.stroke(); text('y₀ = 25', 0, 20, 58, '#fff'); ctx.restore(); }
    text('одно решение найдено!', CX, 1120, 48, GRN, {}); ctx.restore(); }
  // ---------- все решения: весы
  const aA = win(t, S.all, S.sheet + .2);
  if (aA > 0) { ctx.save(); ctx.globalAlpha *= aA;
    eqRow('x → x + 23,    y → y − 19', CX, 370, 54, appear(t, AT('d5', .14)), { bg: '#f3ecff', border: VIO });
    // весы
    const wk = seg(t, AT('d5', .3), AT('d5', .4)); if (wk > 0 && t < V('b8') + .3) { ctx.save(); ctx.globalAlpha *= wk * (1 - seg(t, V('b8'), V('b8') + .3));
      const tilt = Math.sin(t * 3) * .12 * (1 - seg(t, AT('d5', .85), AT('d5', .95))); const py = 720;
      ctx.fillStyle = '#c98b4a'; ctx.strokeStyle = DK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(CX, py); ctx.lineTo(CX - 60, py + 160); ctx.lineTo(CX + 60, py + 160); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(CX, py); ctx.rotate(tilt); ctx.fillStyle = '#8a5a2a'; rrect(-340, -16, 680, 32, 12); ctx.fill(); ctx.stroke();
      for (const [sd, str, at] of [[-1, '+[19]·[23]', AT('d5', .47)], [1, '−[23]·[19]', AT('d5', .7)]]) { ctx.save(); ctx.translate(sd * 220, -16); ctx.rotate(-tilt); eqRow(str, 0, -40, 54, appear(t, at), { bg: '#fff', border: sd < 0 ? GRN : RED }); ctx.restore(); }
      ctx.restore(); text('= 0', CX, py + 230, 70, GRN); ctx.restore(); }
    // ответ
    const ak = appear(t, V('b8') + .5);
    if (ak > 0) { ctx.save(); ctx.translate(CX, 620); ctx.scale(ak, ak); rrect(-420, -150, 840, 300, 34); ctx.fillStyle = '#fff6c9'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = GOLD; ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = DK; ctx.beginPath(); ctx.moveTo(-300, -100); ctx.quadraticCurveTo(-330, -100, -330, -60); ctx.lineTo(-330, -20); ctx.quadraticCurveTo(-330, 0, -350, 0); ctx.quadraticCurveTo(-330, 0, -330, 20); ctx.lineTo(-330, 60); ctx.quadraticCurveTo(-330, 100, -300, 100); ctx.stroke();
      text('x = −30 + 23t', 20, -22, 66, VIO); text('y = 25 − 19t', 20, 80, 66, SKY); ctx.restore();
      eqRow('t — любое целое число', CX, 840, 48, appear(t, V('b8') + 4), { color: DK }); }
    // проверка
    if (t > V('d6')) { const rows = [['t', 'x', 'y'], ['0', '−30', '25'], ['1', '−7', '6'], ['2', '16', '−13']];
      rows.forEach((r, i) => { const k = appear(t, V('d6') + .3 + i * .25); if (k <= 0) return; ctx.save(); ctx.translate(CX, 950 + i * 70); ctx.scale(k, k); const hl = i === 2;
        rrect(-330, -32, 660, 64, 14); ctx.fillStyle = i === 0 ? '#1f5fbf' : hl ? '#eafaee' : '#fff'; ctx.fill(); ctx.lineWidth = hl ? 5 : 3; ctx.strokeStyle = hl ? GRN : '#b8c2d6'; ctx.stroke();
        r.forEach((c, j) => text(c, -220 + j * 220, 16, 42, i === 0 ? '#fff' : DK)); ctx.restore(); });
      eqRow('[19]·(−7) + [23]·6 = −133 + 138 = 5 ✓', CX, 1235, 44, appear(t, AT('d6', .54)), { bg: '#eafaee', border: GRN }); }
    ctx.restore(); }
  // ---------- шпаргалка
  const cA = win(t, S.sheet, S.end + 2);
  if (cA > 0) { ctx.save(); ctx.globalAlpha *= cA;
    eqRow('[19]x + [23]y = 5', CX, 360, 60, appear(t, S.sheet + .2));
    const rows = [['НОД(a; b) делит c → решения есть', GOLD], ['Евклид: делим с остатком до 1', VIO], ['назад: выражаем 1 через a и b', SKY], ['умножаем на c → x₀, y₀', ORA], ['x = x₀ + bt,  y = y₀ − at', GRN]];
    rows.forEach(([s, col], i) => { const k = appear(t, S.sheet + .6 + i * .3); if (k <= 0) return; const y = 500 + i * 150; ctx.save(); ctx.translate(CX, y); ctx.scale(k, k);
      rrect(-420, -58, 840, 116, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); badge(String(i + 1), -360, 0, 1, col);
      ctx.font = `900 40px ${SANS}`; let fs = 40; const w = ctx.measureText(s).width; if (w > 640) fs = 40 * 640 / w; text(s, 40, 14, fs, DK); ctx.restore(); });
    ctx.restore(); }
}

// ===================== актёры, субтитры, кадр =====================
function cast(t) {
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = ease(seg(t, .2, 1.2));
  drawBarsik(t, lvl('B', t), { x: lerp(-200, 220, k), y: 1700, s: .6, point: sp('B') && t > S.euclid, dance: t > S.sheet + 6 || t < 1.5 });
  const dk = ease(seg(t, V('d1') - 1.2, V('d1')));
  if (dk > 0) diophant(lerp(1350, 840, dk), 1720, .62, t, { talk: lvl('D', t), point: sp('D') });
}
const TAGS = { B: ['БАРСИК', '#2b9be0'], D: ['ДИОФАНТ', '#1f5fbf'] };
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .2, .15); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1795);
    ctx.font = `900 44px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 980 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const [tag, tc] = TAGS[who]; ctx.font = `900 28px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 28, tw, 44, 22); ctx.fillStyle = tc; ctx.fill(); text(tag, 0, -52 - (lines.length - 1) * 28, 28, '#fff');
    lines.forEach((l, i) => text(l, 0, 20 + (i - (lines.length - 1) / 2) * 54, 44, '#fff', { stroke: DK, strokeW: 12 }));
    ctx.restore(); break;
  }
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawWorld(t); drawBoardPanel();
  ctx.save(); ctx.beginPath(); ctx.rect(BX + 44, BY, BW - 44, BH); ctx.clip(); ctx.translate(22, 0); scenes(t); ctx.restore();
  header(t); cast(t); subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .5), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
