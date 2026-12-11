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
  const items = [[0, S.task, 'Олимпиада + Фалес'], [S.task, S.sym, 'Условие задачи'], [S.sym, S.par, 'Секрет 1: симметрия'], [S.par, S.mid, 'Секрет 2: параллелограмм'], [S.mid, S.sheet, 'Секрет 3: средняя линия'], [S.sheet, S.end + 1, 'Запомни!']];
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
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(-95, -330); ctx.quadraticCurveTo(10, -250, 70, 0); ctx.lineTo(120, 0); ctx.lineTo(95, -330); ctx.quadraticCurveTo(0, -380, -95, -330); ctx.closePath(); ctx.fill(); ctx.stroke();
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
  ctx.fillStyle = '#8a6a2a'; ctx.font = `700 22px serif`; ctx.fillText('ΘΑΛ', -10, -10); ctx.fillText('△', 0, 30); ctx.restore();
  // голова
  ctx.save(); ctx.translate(0, -440); ctx.rotate(Math.sin(t * 1.7) * .05);
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.ellipse(0, 0, 92, 100, 0, 0, 7); ctx.fill(); ctx.stroke();
  // волосы по бокам
  ctx.fillStyle = '#b9b9c6'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 86, 0, 30, 52, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  // лавровый венок
  for (let i = 0; i < 9; i++) { const a = Math.PI + .25 + i * .33; const px = Math.cos(a) * 92, py = Math.sin(a) * 92 - 6; ctx.fillStyle = i % 2 ? '#5d9a2a' : '#7fbf3a'; ctx.save(); ctx.translate(px, py); ctx.rotate(a + 1.57); ctx.beginPath(); ctx.ellipse(0, 0, 10, 22, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
  // брови и глаза
  const blink = (t % 4.1) < .13 ? .12 : 1;
  ctx.fillStyle = '#e8e8ee'; ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 36, -34 - (o.talk ? Math.abs(Math.sin(t * 6)) * 4 : 0), 28, 10, sd * -.15, 0, 7); ctx.fill(); ctx.stroke(); }
  for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sd * 34, -6, 18, 20 * blink, 0, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); if (blink > .5) { ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.arc(sd * 34 - 4, -4, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 34 - 1, -8, 3.5, 0, 7); ctx.fill(); } }
  ctx.fillStyle = '#e8a880'; ctx.beginPath(); ctx.ellipse(0, 20, 16, 22, 0, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  // борода
  ctx.fillStyle = '#f1f1f6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-80, 20); ctx.quadraticCurveTo(-80, 100, -25, 125); ctx.quadraticCurveTo(0, 140, 25, 125); ctx.quadraticCurveTo(80, 100, 80, 20); ctx.quadraticCurveTo(40, 60, 0, 52); ctx.quadraticCurveTo(-40, 60, -80, 20); ctx.fill(); ctx.stroke();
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
const P = { K: { x: 150, y: 880 }, A: { x: 350, y: 880 }, E: { x: 500, y: 880 }, F: { x: 700, y: 880 }, D: { x: 850, y: 880 }, B: { x: 500, y: 550 }, C: { x: 700, y: 550 } };
P.M = { x: (P.B.x + P.D.x) / 2, y: (P.B.y + P.D.y) / 2 };
const L2 = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
function ln(a, b, k, col, w = 6, dash) { if (k <= 0) return; const e = L2(a, b, clamp(k)); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(e.x, e.y); ctx.stroke(); ctx.restore(); }
function dot2(p, col, k = 1, r = 11) { if (k <= 0) return; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
function lab(s, p, dx, dy, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(p.x + dx, p.y + dy); ctx.scale(k, k); text(s, 0, 16, 46, col, { stroke: '#fff', strokeW: 10, font: '"Times New Roman","DejaVu Serif",serif', weight: 700 }); ctx.restore(); }
function ticks(a, b, n, col, k = 1) { if (k <= 0) return; const m = L2(a, b, .5), ang = Math.atan2(b.y - a.y, b.x - a.x); ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(ang); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.globalAlpha *= clamp(k);
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 10; ctx.beginPath(); ctx.moveTo(o, -14); ctx.lineTo(o, 14); ctx.stroke(); } ctx.restore(); }
function polyF(ps, col, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); ctx.restore(); }
function ccard(s, y, k, bg, bc, size = 46) { eqRow(s, CX + 20, y, size, k, { bg, border: bc }); }
function scenes(t) {
  // ---------- интро: пирамида и тень
  const iA = win(t, .3, S.task + .2);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    ccard('Всесибирская олимпиада 2025/26 · 9 класс', 360, appear(t, 1.8), '#fff6c9', GOLD, 40);
    const pk = seg(t, V('f1') + 1, V('f1') + 2);
    if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk; const gy = 900;
      ctx.strokeStyle = DK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(130, gy); ctx.lineTo(1000, gy); ctx.stroke();
      ctx.fillStyle = '#f2c46b'; ctx.beginPath(); ctx.moveTo(260, gy); ctx.lineTo(450, 560); ctx.lineTo(640, gy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a64a'; ctx.beginPath(); ctx.moveTo(450, 560); ctx.lineTo(640, gy); ctx.lineTo(520, gy); ctx.closePath(); ctx.fill();
      const sh = seg(t, AT('f1', .35), AT('f1', .6));
      ctx.fillStyle = 'rgba(31,37,71,.35)'; ctx.beginPath(); ctx.moveTo(450, gy); ctx.lineTo(lerp(450, 900, sh), gy); ctx.lineTo(450, gy - 6); ctx.fill(); ctx.strokeStyle = 'rgba(31,37,71,.6)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(450, gy + 8); ctx.lineTo(lerp(450, 900, sh), gy + 8); ctx.stroke();
      ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(760, gy); ctx.lineTo(760, gy - 100); ctx.stroke(); ctx.strokeStyle = 'rgba(31,37,71,.6)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(760, gy + 8); ctx.lineTo(lerp(760, 860, sh), gy + 8); ctx.stroke();
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(170, 520, 46, 0, 7); ctx.fill();
      if (sh >= 1) { ctx.strokeStyle = 'rgba(255,170,0,.7)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(170, 520); ctx.lineTo(900, gy); ctx.moveTo(170, 520); ctx.lineTo(860, gy); ctx.stroke(); ctx.setLineDash([]); }
      ccard('тень палки = палка  ⇒  тень пирамиды = её высота', 1020, appear(t, AT('f1', .62)), '#eef5ff', SKY, 34);
      ccard('Фалес Милетский · ≈ 624–546 до н. э.', 1150, appear(t, AT('f1', .1)), '#f3ecff', VIO, 36);
      ctx.restore(); }
    ctx.restore(); }
  if (t < S.task - .2 || t > S.sheet + .3) { if (t > S.sheet) sheet(t); return; }
  const gA = win(t, S.task - .2, S.sheet + .3);
  ctx.save(); ctx.globalAlpha *= gA;
  // заливки
  polyF([P.K, P.A, P.C, P.B], VIO, .14 * seg(t, AT('b4', .05), AT('b4', .2)) * (1 - seg(t, S.mid, S.mid + .6)));
  polyF([P.K, P.B, P.D], GRN, .14 * seg(t, AT('b5', .1), AT('b5', .3)) * (1 - seg(t, V('f6'), V('f6') + .6)));
  // ось симметрии
  const ax = seg(t, AT('f2', .1), AT('f2', .3)) * (1 - seg(t, S.par, S.par + .6)); if (ax > 0) { ctx.save(); ctx.globalAlpha *= ax; ln({ x: 600, y: 480 }, { x: 600, y: 960 }, 1, GOLD, 4, [14, 10]); ctx.restore(); }
  // продолжение AD влево и BK
  const ext = seg(t, AT('f3', .3), AT('f3', .55)); ln(P.A, P.K, ext, '#7d8799', 4, [12, 10]);
  ln(P.B, P.K, seg(t, AT('f3', .5), AT('f3', .85)), VIO, 6);
  // трапеция
  const tk = seg(t, AT('b2', .04), AT('b2', .35));
  const sides = [[P.A, P.B], [P.B, P.C], [P.C, P.D], [P.D, P.A]]; sides.forEach(([a, b], i) => ln(a, b, tk * 4 - i, DK, 7));
  // высоты
  ln(P.B, P.E, seg(t, AT('b2', .38), AT('b2', .5)), '#7d8799', 4, [12, 8]);
  const fh = seg(t, AT('f2', .38), AT('f2', .5)); ln(P.C, P.F, fh, '#7d8799', 4, [12, 8]);
  const rA = (p, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = '#7d8799'; ctx.lineWidth = 4; ctx.strokeRect(p.x, p.y - 26, 26, 26); ctx.restore(); };
  rA(P.E, seg(t, AT('b2', .5), AT('b2', .55))); rA(P.F, fh);
  // диагонали
  ln(P.B, P.D, seg(t, AT('b2', .64), AT('b2', .78)), SKY, 5);
  ln(P.A, P.C, seg(t, AT('b2', .83), AT('b2', .93)), ORA, 6);
  // равные боковые кусочки
  const pq = seg(t, AT('f2', .57), AT('f2', .7)) * (1 - seg(t, VE('b3'), VE('b3') + .5)); if (pq > 0) { ln(P.A, P.E, 1, GOLD, 12 * pq); ln(P.F, P.D, 1, GOLD, 12 * pq); }
  const ed = seg(t, V('b3') + .3, V('b3') + 1.3) * (1 - seg(t, S.par, S.par + .5)); if (ed > 0) ln(P.E, P.D, ed, GRN, 12);
  // KA = BC
  const kb = seg(t, AT('b4', .5), AT('b4', .65)); ticks(P.K, P.A, 2, VIO, kb); ticks(P.B, P.C, 2, VIO, kb);
  // KE = ED
  const me = seg(t, AT('f4', .75), AT('f4', .9)); ticks(P.K, P.E, 1, RED, me); ticks(P.E, P.D, 1, RED, me);
  const kd = seg(t, V('f4'), AT('f4', .3)) * (1 - seg(t, VE('f4'), VE('f4') + .5)); if (kd > 0) ln(P.K, P.D, kd, RED, 10);
  // BM = MD
  const mm = seg(t, AT('b5', .7), AT('b5', .85)); ticks(P.B, P.M, 2, GRN, mm); ticks(P.M, P.D, 2, GRN, mm);
  // EM: сначала «?», потом средняя линия
  const q = seg(t, AT('b2', .9), AT('b2', 1)); if (t < AT('f5', .3)) ln(P.E, P.M, q, RED, 5, [10, 10]);
  const em = seg(t, AT('f5', .3), AT('f5', .55)); if (em > 0) { const gl = .5 + .5 * Math.sin(t * 7); ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 20 * gl; ln(P.E, P.M, em, RED, 9); ctx.restore(); }
  // точки
  const ka = appear(t, AT('b2', .04));
  dot2(P.A, DK, ka, 8); dot2(P.B, DK, ka, 8); dot2(P.C, DK, ka, 8); dot2(P.D, DK, ka, 8);
  lab('A', P.A, -10, 46, DK, ka); lab('B', P.B, -30, -34, DK, ka); lab('C', P.C, 30, -34, DK, ka); lab('D', P.D, 20, 46, DK, ka);
  const ek = appear(t, AT('b2', .5)); dot2(P.E, RED, ek); lab('E', P.E, 0, 50, RED, ek);
  const mk = appear(t, AT('b2', .72)); dot2(P.M, GRN, mk); lab('M', P.M, 36, 10, GRN, mk);
  const fk = appear(t, AT('f2', .5)); dot2(P.F, '#7d8799', fk, 8); lab('F', P.F, 0, 50, '#7d8799', fk);
  const kk = appear(t, AT('f3', .88)); dot2(P.K, VIO, kk, 13); lab('K', P.K, 0, 50, VIO, kk);
  wow(760, 420, seg(t, AT('b6', .75), AT('b6', .75) + 1.6), 'Ч. Т. Д.!', GRN, .6);
  // карточки
  const cards = [
    ['Докажи:  EM ∥ AC', AT('b2', .9), S.sym, '#ffe9e9', RED, 52, 400],
    ['AE = FD = (AD − BC) : 2', AT('f2', .75), S.par, '#fff6c9', GOLD, 46, 1050],
    ['ED = (AD + BC) : 2', V('b3') + .5, S.par, '#eafaee', GRN, 46, 1170],
    ['BK ∥ AC', AT('f3', .5), S.mid, '#f3ecff', VIO, 46, 400],
    ['KACB — параллелограмм ⇒ KA = BC', AT('b4', .2), S.mid, '#f3ecff', VIO, 40, 1030],
    ['Евклид, «Начала», ≈ 300 до н. э.', AT('b4', .75), V('f4') + .3, '#fff6c9', GOLD, 36, 1140],
    ['KE = BC + (AD − BC) : 2 = KD : 2', AT('f4', .35), S.mid, '#ffe9e9', RED, 40, 1140],
    ['E — середина KD,  M — середина BD', AT('b5', .55), V('f5') + .2, '#eafaee', GRN, 40, 1050],
    ['EM — средняя линия ⇒ EM ∥ KB', AT('f5', .6), S.sheet, '#ffe9e9', RED, 44, 1050],
    ['EM ∥ KB ∥ AC  ⇒  EM ∥ AC  ✓', AT('b6', .2), S.sheet, '#eafaee', GRN, 44, 1170],
    ['Бонус:  EM = KB : 2 = AC : 2', AT('f6', .3), S.sheet, '#fff1e2', ORA, 44, 400]];
  for (const [s, a, b, bg, bc, size, y] of cards) { const k = win(t, a, b, .3); if (k <= 0) continue; ctx.save(); ctx.globalAlpha *= k; ccard(s, y, appear(t, a), bg, bc, size); ctx.restore(); }
  ctx.restore();
}
function sheet(t) {
  const cA = win(t, S.sheet, S.end + 2); if (cA <= 0) return; ctx.save(); ctx.globalAlpha *= cA;
  ccard('EM ∥ AC — за 3 хода', 380, appear(t, S.sheet + .2), '#fff6c9', GOLD, 52);
  const rows = [['симметрия: AE = (AD − BC) : 2', GOLD, 'Фалес'], ['достроить параллелограмм KACB', VIO, 'Евклид'], ['найти среднюю линию EM в △KBD', RED, 'Фалес']];
  rows.forEach(([s, col, who], i) => { const k = appear(t, S.sheet + .7 + i * .35); if (k <= 0) return; const y = 560 + i * 190; ctx.save(); ctx.translate(CX + 20, y); ctx.scale(k, k);
    rrect(-420, -70, 840, 140, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); badge(String(i + 1), -360, 0, 1, col);
    ctx.font = `900 40px ${SANS}`; let fs = 40; const w = ctx.measureText(s).width; if (w > 640) fs = 40 * 640 / w; text(s, 40, 0, fs, DK); text(who, 40, 46, 30, col); ctx.restore(); });
  ctx.restore();
}

// ===================== актёры, субтитры, кадр =====================
function cast(t) {
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = ease(seg(t, .2, 1.2));
  drawBarsik(t, lvl('B', t), { x: lerp(-200, 220, k), y: 1700, s: .6, point: sp('B') && t > S.task, dance: t > S.sheet + 6 || t < 1.5 });
  const dk = ease(seg(t, V('f1') - 1.2, V('f1')));
  if (dk > 0) diophant(lerp(1350, 840, dk), 1720, .62, t, { talk: lvl('F', t), point: sp('F') });
}
const TAGS = { B: ['БАРСИК', '#2b9be0'], F: ['ФАЛЕС', '#c0392b'] };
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
