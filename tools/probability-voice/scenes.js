const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const lvl = (w, t) => { const e = ENVS[w] || ''; const i = Math.floor(t * 30); return i >= 0 && i < e.length ? +e[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const INKC = '#1f2a4d', VBLUE = '#3f7cff', FORG = '#ff8a3d';

// ===================== мягкий пастельный фон =====================
function drawSoft(t) {
  ctx.fillStyle = '#fbf6ee'; ctx.fillRect(0, 0, W, H);
  const blobs = [[120, 260, 220, '#ffe6b8'], [960, 360, 200, '#d7e9ff'], [100, 1500, 260, '#e3f6dd'], [990, 1560, 240, '#f2e2ff'], [540, 1880, 420, '#ffe3e3']];
  for (const [x, y, r, c] of blobs) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + Math.sin(t * .5 + x) * 10, y + Math.cos(t * .4 + y) * 10, r, 0, 7); ctx.fill(); }
  // листики
  for (const [x, y, a, s] of [[60, 1250, -.6, 1], [1030, 1300, .7, .9], [80, 430, .4, .7], [1010, 700, -.5, .7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.sin(t + x) * .08); ctx.scale(s, s);
    ctx.fillStyle = '#7cc47a'; ctx.beginPath(); ctx.ellipse(0, -40, 26, 60, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#5aa35a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -95); ctx.stroke(); ctx.restore(); }
  // звёздочки-конфетти
  const r = rng(3); for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H, c = ['#ffcf3a', '#7fb8ff', '#ff9fb8', '#a8e6a1'][i % 4]; ctx.save(); ctx.translate(x, y); ctx.rotate(t * .5 + i); ctx.fillStyle = c; ctx.globalAlpha = .5 + .3 * Math.sin(t * 2 + i); star5(0, 0, 9); ctx.restore(); }
}
function star5(x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
const BX = 50, BY = 270, BW = 980, BH = 1020;
function drawCard() { ctx.fillStyle = 'rgba(31,42,77,.08)'; rrect(BX + 6, BY + 12, BW, BH, 48); ctx.fill(); ctx.fillStyle = '#ffffff'; rrect(BX, BY, BW, BH, 48); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#e6ddf7'; ctx.stroke(); }
function header(t) {
  const items = [[0, S.form, 'Вероятность и частота'], [S.form, S.scale, 'Формула Веры'], [S.scale, S.die, 'От 0 до 1'], [S.die, S.cmp, 'Опыт Феди'], [S.cmp, S.lln, 'В чём разница?'], [S.lln, S.sheet, 'Закон больших чисел'], [S.sheet, S.end + 1, 'Запомни!']];
  for (const [a, b, s] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 140 - (1 - k) * 30);
    ctx.font = `900 60px ${SANS}`; const w = ctx.measureText(s).width + 80;
    ctx.fillStyle = '#1f2a4d'; rrect(-w / 2, -62, w, 104, 52); ctx.fill(); text(s, 0, 12, 60, '#fff'); ctx.restore(); }
}

// ===================== милые герои-«капельки» =====================
function blob(x, y, s, t, o) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sq = 1 + (o.bounce || 0) * .04;
  // ножки
  ctx.fillStyle = o.dark; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 42, 112, 30, 18, 0, 0, 7); ctx.fill(); }
  // тело
  ctx.save(); ctx.scale(1 / sq, sq);
  const g = ctx.createRadialGradient(-40, -70, 20, 0, 0, 150); g.addColorStop(0, o.light); g.addColorStop(.6, o.base); g.addColorStop(1, o.dark);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -125); ctx.bezierCurveTo(105, -125, 120, 10, 105, 60); ctx.bezierCurveTo(90, 120, -90, 120, -105, 60); ctx.bezierCurveTo(-120, 10, -105, -125, 0, -125); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-50, -80, 26, 14, -.6, 0, 7); ctx.fill();
  ctx.restore();
  // ручки
  const wave = o.wave ? Math.sin(t * 9) * .5 : 0;
  ctx.fillStyle = o.base; ctx.save(); ctx.translate(-100, 20); ctx.rotate(.5 + (o.armsUp ? -1.8 : 0)); ctx.beginPath(); ctx.ellipse(0, 25, 18, 34, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(100, 20); ctx.rotate(-.5 - (o.armsUp ? -1.8 : 0) * -1 - wave - (o.holding ? .6 : 0)); ctx.beginPath(); ctx.ellipse(0, 25, 18, 34, 0, 0, 7); ctx.fill(); ctx.restore();
  // лицо
  const blink = (t % (o.bp || 3.3)) < .12 ? .12 : 1;
  for (const sd of [-1, 1]) { ctx.fillStyle = '#1b1530'; ctx.beginPath(); ctx.ellipse(sd * 36, -30, 18, 22 * blink, 0, 0, 7); ctx.fill();
    if (blink > .5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 36 + 6, -38, 7, 0, 7); ctx.arc(sd * 36 - 6, -22, 3.5, 0, 7); ctx.fill(); } }
  ctx.fillStyle = 'rgba(255,110,140,.45)'; ctx.beginPath(); ctx.ellipse(-68, 2, 16, 10, 0, 0, 7); ctx.ellipse(68, 2, 16, 10, 0, 0, 7); ctx.fill();
  const op = o.talk || 0; ctx.fillStyle = '#7a2b3f';
  if (op > .12) { ctx.beginPath(); ctx.ellipse(0, 18, 16, 6 + op * 16, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.ellipse(0, 22 + op * 8, 9, 4, 0, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, 8, 16, .2, Math.PI - .2); ctx.fill(); }
  if (o.extra) o.extra();
  ctx.restore();
}
function vera(x, y, s, t, o = {}) {
  blob(x, y, s, t, { ...o, base: '#5b8dff', light: '#a9c8ff', dark: '#2f5fd6', bp: 3.7, extra: () => {
    // очки
    ctx.strokeStyle = '#1b1530'; ctx.lineWidth = 6; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 36, -30, 30, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-8, -32); ctx.lineTo(8, -32); ctx.stroke();
    // хохолок
    ctx.fillStyle = '#2f5fd6'; ctx.beginPath(); ctx.ellipse(10, -132, 18, 30, .5, 0, 7); ctx.fill();
    // хрустальный шар «P»
    if (!o.noBall) { ctx.save(); ctx.translate(135, 40 - Math.sin(t * 2) * 6); const g = ctx.createRadialGradient(-12, -14, 4, 0, 0, 44); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#c8b6ff'); g.addColorStop(1, '#7b5cff');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fill(); ctx.fillStyle = '#e0b24a'; rrect(-30, 36, 60, 16, 6); ctx.fill(); text('P', 0, 15, 40, '#fff', { stroke: '#5b3fd6', strokeW: 6 }); ctx.restore(); }
  } });
}
function fedya(x, y, s, t, o = {}) {
  blob(x, y, s, t, { ...o, base: '#ff8a3d', light: '#ffc79a', dark: '#e0601a', bp: 2.9, extra: () => {
    // кепка
    ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(0, -95, 78, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.beginPath(); ctx.ellipse(-70, -92, 52, 14, -.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; star5(10, -128, 14);
    // блокнот с «f»
    if (!o.noBook) { ctx.save(); ctx.translate(-140, 50); ctx.rotate(-.15); ctx.fillStyle = '#fff'; rrect(-40, -50, 80, 100, 8); ctx.fill(); ctx.strokeStyle = '#1b1530'; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = '#9ec5ff'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-28, -10 + i * 20); ctx.lineTo(28, -10 + i * 20); ctx.stroke(); }
      text('f', 0, -18, 34, '#e0601a', { font: SERIF, weight: 'italic 700' }); ctx.restore(); }
  } });
}

// ===================== предметы =====================
function ball(x, y, r, col, k = 1, glow = 0) { if (k <= 0) return; const rr = r * easeOutBack(clamp(k));
  if (glow) { ctx.fillStyle = `rgba(255,80,80,${.25 * glow})`; ctx.beginPath(); ctx.arc(x, y, rr * 1.6, 0, 7); ctx.fill(); }
  const g = ctx.createRadialGradient(x - rr * .35, y - rr * .4, rr * .1, x, y, rr); g.addColorStop(0, '#fff'); g.addColorStop(.25, col === 'r' ? '#ff7b7b' : '#6fa0ff'); g.addColorStop(1, col === 'r' ? '#c81e2c' : '#1f4fc8');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill(); }
function dieFace(x, y, s, n, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; rrect(-56, -50, 120, 120, 26); ctx.fill();
  const g = ctx.createLinearGradient(-60, -60, 60, 60); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e6e9f5'); ctx.fillStyle = g; rrect(-60, -60, 120, 120, 26); ctx.fill(); ctx.strokeStyle = '#c9cfe6'; ctx.lineWidth = 4; ctx.stroke();
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
  ctx.fillStyle = n === 6 ? '#ff5a3d' : '#1f2a4d'; for (const [a, b] of P) { ctx.beginPath(); ctx.arc(a * 30, b * 30, 11, 0, 7); ctx.fill(); }
  ctx.restore();
}
function frac(n, d, x, y, size, col = INKC) { const w = Math.max(formulaWidth(String(n), size), formulaWidth(String(d), size)) + 24;
  drawFormula(String(n), x, y - size * .2, size, { color: col }); ctx.fillStyle = col; rrect(x - w / 2, y, w, size * .09, 4); ctx.fill(); drawFormula(String(d), x, y + size * .95, size, { color: col }); return w; }
function pill(str, x, y, size, bg, k, col = '#fff') { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e);
  const w = formulaWidth(str, size) + size * 1.2; rrect(-w / 2, -size * .95, w, size * 1.45, size * .72); ctx.fillStyle = bg; ctx.fill(); drawFormula(str, 0, size * .28, size, { color: col }); ctx.restore(); }

// ===================== сцены =====================
const DICE = [3, 6, 1, 4, 2, 5, 6, 3, 1, 2, 4, 5, 6, 2, 3, 1, 5, 6, 4, 2];   // ровно четыре шестёрки
const CURVE = [[1, 1], [2, .5], [3, .67], [5, .6], [7, .71], [10, .7], [15, .6], [20, .55], [30, .43], [45, .51], [60, .57], [80, .55], [100, .53], [150, .47], [220, .52], [300, .487], [450, .508], [600, .497], [800, .505], [1000, .502]];
function curveAt(n) { for (let i = 1; i < CURVE.length; i++) if (n <= CURVE[i][0]) { const [a, va] = CURVE[i - 1], [b, vb] = CURVE[i]; const k = (Math.log(n) - Math.log(a)) / (Math.log(b) - Math.log(a)); return lerp(va, vb, k); } return .502; }

function scenes(t) {
  // --- интро: два героя на карточке
  const iA = win(t, .3, S.form);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    const k1 = appear(t, .6, .6), k2 = appear(t, V('f1'), .6);
    if (k1 > 0) { vera(320, 720, 1.25 * k1, t, { talk: lvl('V', t), wave: t < V('v1') + 2 }); pill('P — прогноз', 320, 1000, 44, VBLUE, appear(t, 3)); text('ДО события', 320, 1080, 38, VBLUE); }
    if (k2 > 0) { fedya(760, 720, 1.25 * k2, t, { talk: lvl('F', t), wave: t > V('f1') && t < V('f1') + 2 }); pill('f — факты', 760, 1000, 44, FORG, appear(t, V('f1') + 1.5)); text('ПОСЛЕ события', 760, 1080, 38, FORG); }
    pill('случайность — не хаос!', 540, 1200, 40, '#7b5cff', appear(t, 5.2));
    ctx.restore(); }
  // --- формула и шары
  const fA = win(t, S.form, S.scale);
  if (fA > 0) { ctx.save(); ctx.globalAlpha *= fA;
    const fk = appear(t, V('v2') + .5); if (fk > 0) { ctx.save(); ctx.translate(540, 450); ctx.scale(fk, fk);
      rrect(-430, -110, 860, 220, 36); ctx.fillStyle = '#eef3ff'; ctx.fill(); drawFormula('P(A) =', -260, 20, 66, { color: VBLUE });
      text('благоприятные', 110, -18, 44, '#ff5a6b'); ctx.fillStyle = INKC; ctx.fillRect(-70, 2, 370, 7); text('все исходы', 110, 70, 44, INKC); ctx.restore(); }
    // коробка с шарами
    const bk = appear(t, V('v3') + .3);
    if (bk > 0) { ctx.save(); ctx.translate(540, 830); ctx.scale(bk, bk);
      ctx.fillStyle = '#cfe0ff'; rrect(-330, -40, 660, 230, 28); ctx.fill(); ctx.fillStyle = '#b4cdfa'; ctx.beginPath(); ctx.moveTo(-330, -40); ctx.lineTo(-260, -110); ctx.lineTo(260, -110); ctx.lineTo(330, -40); ctx.closePath(); ctx.fill(); ctx.restore(); }
    const cols = ['b', 'r', 'b', 'b', 'b', 'r', 'b', 'b', 'b', 'b'];
    cols.forEach((c, i) => { const x = 540 - 240 + (i % 5) * 120, y = 790 + Math.floor(i / 5) * 105, at = V('v3') + 1 + i * .25;
      const hl = c === 'r' && t > V('v3') + 5.2; ball(x, y - (hl ? Math.abs(Math.sin(t * 6)) * 14 : 0), 46, c, seg(t, at, at + .4), hl ? 1 : 0); });
    if (t > V('v3') + 3.6) { text('всего: 10', 330, 1080, 42, INKC); text('красных: 2', 760, 1080, 42, '#e0303e'); }
    const rk = appear(t, V('v3') + 6.5); if (rk > 0) { ctx.save(); ctx.translate(540, 1185); ctx.scale(rk, rk); drawFormula('P(красный) =', -250, 18, 50, { color: INKC }); frac(2, 10, -20, 0, 50); drawFormula('= 0,2 = 20%', 200, 18, 50, { color: '#e0303e' }); ctx.restore(); }
    ctx.restore(); }
  // --- шкала от 0 до 1
  const sA = win(t, S.scale, S.die);
  if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA;
    const X0 = 140, X1 = 940, Y = 800, lk = ease(seg(t, S.scale + .2, S.scale + 1.2));
    const g = ctx.createLinearGradient(X0, 0, X1, 0); g.addColorStop(0, '#ff8f8f'); g.addColorStop(.5, '#ffe08a'); g.addColorStop(1, '#8fe3a0');
    ctx.fillStyle = g; rrect(X0, Y - 22, (X1 - X0) * lk, 44, 22); ctx.fill();
    for (const [v, lab] of [[0, '0'], [.5, '0,5'], [1, '1']]) if (lk > v) text(lab, lerp(X0, X1, v), Y + 90, 52, INKC);
    // иконки
    const i0 = appear(t, V('v4') + 3.2), i5 = appear(t, V('v4') + 8), i1 = appear(t, V('v4') + 5.6);
    if (i0 > 0) { ctx.save(); ctx.translate(X0 + 10, Y - 170); ctx.scale(i0, i0); ctx.fillStyle = '#5fb86a'; rrect(-18, -70, 36, 120, 18); ctx.fill(); rrect(-60, -30, 30, 50, 15); ctx.fill(); ctx.fillStyle = '#9ad7ff'; star5(40, -60, 22); text('невозможно', 0, 120 + 30, 30, '#e05050'); ctx.restore(); }
    if (i5 > 0) { ctx.save(); ctx.translate(540, Y - 170); ctx.scale(i5, i5); ctx.rotate(Math.sin(t * 6) * .3); ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); ctx.strokeStyle = '#e0a21a'; ctx.lineWidth = 8; ctx.stroke(); text('½', 0, 22, 60, '#a06a00'); ctx.restore(); text('монетка', 540, Y - 60, 30, '#a06a00'); }
    if (i1 > 0) { ctx.save(); ctx.translate(X1 - 20, Y - 170); ctx.scale(i1, i1); ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffb020'; ctx.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 58, Math.sin(a) * 58); ctx.lineTo(Math.cos(a) * 78, Math.sin(a) * 78); ctx.stroke(); } text('точно', 0, 150, 30, '#2f9e4f'); ctx.restore(); }
    // бегущий маркер
    const mk = seg(t, V('v4') + 1, V('v4') + 9.5); if (mk > 0) { const v = mk < .35 ? 0 : mk < .7 ? 1 : .5; const x = lerp(X0, X1, v); vera(x, Y - 340 + 120, .0001, t); ctx.fillStyle = '#7b5cff'; ctx.beginPath(); ctx.moveTo(x, Y - 30); ctx.lineTo(x - 18, Y - 60); ctx.lineTo(x + 18, Y - 60); ctx.closePath(); ctx.fill(); }
    pill('0 ≤ P ≤ 1   (0% … 100%)', 540, 1150, 48, '#7b5cff', appear(t, V('v4') + 1));
    if (t > S.scale && t < V('v4')) { ctx.save(); ctx.translate(540, 520); ctx.scale(appear(t, V('f2')), appear(t, V('f2'))); text('P > 1 ?', 0, 0, 90, '#e05050'); ctx.restore(); }
    ctx.restore(); }
  // --- кубик Феди
  const dA = win(t, S.die, S.cmp);
  if (dA > 0) { ctx.save(); ctx.globalAlpha *= dA;
    const r0 = V('f3') + 2.2, per = .36, n = clamp(Math.floor((t - r0) / per) + 1, 0, 20);
    const cur = n > 0 ? DICE[n - 1] : 6, rolling = n < 20 && t > r0;
    dieFace(540, 480, 1.4, rolling ? 1 + Math.floor(t * 20) % 6 : cur, rolling ? Math.sin(t * 25) * .3 : 0);
    text(`бросок ${n} / 20`, 540, 640, 44, INKC);
    for (let i = 0; i < 20; i++) { const x = 170 + (i % 10) * 82, y = 760 + Math.floor(i / 10) * 100; if (i >= n) { ctx.strokeStyle = '#e1e5f2'; ctx.lineWidth = 3; rrect(x - 34, y - 34, 68, 68, 14); ctx.stroke(); continue; }
      const six = DICE[i] === 6; ctx.fillStyle = six ? '#ff5a3d' : '#eef1fb'; rrect(x - 34, y - 34, 68, 68, 14); ctx.fill(); text(String(DICE[i]), x, y + 16, 44, six ? '#fff' : INKC); }
    const sixes = DICE.slice(0, n).filter(v => v === 6).length;
    pill(`шестёрок: ${sixes}`, 540, 1000, 44, '#ff5a3d', seg(t, r0, r0 + .3));
    const rk = appear(t, V('f4') + 1.8); if (rk > 0) { ctx.save(); ctx.translate(540, 1170); ctx.scale(rk, rk); drawFormula('f(6) =', -230, 18, 54, { color: FORG }); frac(4, 20, -40, 0, 54); drawFormula('= 0,2 = 20%', 190, 18, 54, { color: '#e0303e' }); ctx.restore(); }
    ctx.restore(); }
  // --- сравнение
  const cA = win(t, S.cmp, S.lln);
  if (cA > 0) { ctx.save(); ctx.globalAlpha *= cA;
    const col = (x, k, c, bg, title, lines, icon) => { if (k <= 0) return; ctx.save(); ctx.translate(x, 760); const e = easeOutBack(clamp(k)); ctx.scale(e, e);
      rrect(-215, -400, 430, 800, 40); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = c; ctx.stroke(); text(title, 0, -330, 50, c); icon(); lines.forEach((l, i) => text(l, 0, 150 + i * 60, 36, INKC)); ctx.restore(); };
    col(290, appear(t, V('v5') + .2), VBLUE, '#eef3ff', 'ВЕРОЯТНОСТЬ', ['ДО опыта', 'по формуле', 'теория'], () => {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-40, -120, 60, 0, 7); ctx.arc(30, -140, 75, 0, 7); ctx.arc(90, -110, 50, 0, 7); ctx.fill(); ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(70, -200, 40, 0, 7); ctx.fill();
      text('прогноз погоды', 0, 20, 34, VBLUE); text('завтра 70% ☂'.replace(' ☂', ''), 0, 70, 34, '#7b5cff'); });
    col(790, appear(t, V('f5') + .2), FORG, '#fff3ea', 'ЧАСТОТА', ['ПОСЛЕ опыта', 'по фактам', 'практика'], () => {
      ctx.fillStyle = '#fff'; rrect(-90, -230, 180, 200, 14); ctx.fill(); ctx.strokeStyle = '#1b1530'; ctx.lineWidth = 4; ctx.stroke();
      ctx.font = `700 26px ${SANS}`; ctx.fillStyle = INKC; ['пн ☀', 'вт ☁', 'ср ☀', 'чт ☀'].forEach((s, i) => ctx.fillText(s.slice(0, 2), -70, -185 + i * 42));
      for (let i = 0; i < 4; i++) { ctx.fillStyle = [ '#ffcf3a', '#a0b4d0', '#ffcf3a', '#ffcf3a'][i]; ctx.beginPath(); ctx.arc(40, -195 + i * 42, 14, 0, 7); ctx.fill(); }
      text('дневник погоды', 0, 20, 34, FORG); text('было 3 из 4', 0, 70, 34, '#e0601a'); });
    ctx.restore(); }
  // --- закон больших чисел
  const lA = win(t, S.lln, S.sheet);
  if (lA > 0) { ctx.save(); ctx.globalAlpha *= lA;
    const X0 = 170, X1 = 960, Y0 = 1020, Y1 = 420, px = n => X0 + Math.log10(n) / 3 * (X1 - X0), py = v => lerp(Y0, Y1, v);
    ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X0, Y1 - 20); ctx.lineTo(X0, Y0); ctx.lineTo(X1 + 20, Y0); ctx.stroke();
    for (const [v, l] of [[0, '0'], [.5, '0,5'], [1, '1']]) text(l, X0 - 50, py(v) + 14, 36, INKC);
    for (const [n, l] of [[1, '1'], [10, '10'], [100, '100'], [1000, '1000']]) text(l, px(n), Y0 + 50, 34, INKC);
    // вероятность — пунктир
    const pk = seg(t, S.lln + .3, S.lln + 1.2); ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = VBLUE; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X0, py(.5)); ctx.lineTo(lerp(X0, X1, pk), py(.5)); ctx.stroke(); ctx.restore();
    if (pk >= 1) pill('P = 0,5', X1 - 80, py(.5) - 60, 36, VBLUE, 1);
    // частота — кривая растёт по мере бросков
    const g1 = V('f6') + .3, g2 = V('f6') + 2.3, g3 = V('f6') + 4.5;
    let nMax = 1; if (t > g1) nMax = t < g2 ? lerp(1, 10, seg(t, g1, g1 + 1.4)) : t < g3 ? Math.pow(10, lerp(1, 2, seg(t, g2, g2 + 1.6))) : Math.pow(10, lerp(2, 3, seg(t, g3, g3 + 1.6)));
    if (t > g1) { ctx.save(); ctx.strokeStyle = FORG; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const n = Math.pow(nMax, i / 200); const x = px(n), y = py(curveAt(n)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
      const n = nMax, v = curveAt(n); ctx.fillStyle = FORG; ctx.beginPath(); ctx.arc(px(n), py(v), 14, 0, 7); ctx.fill();
      pill(`n = ${Math.round(n)}   f = ${v.toFixed(2).replace('.', ',')}`, 540, 1160, 42, FORG, 1); }
    for (const [n, at] of [[10, g1 + 1.4], [100, g2 + 1.6], [1000, g3 + 1.6]]) { const k = appear(t, at); if (k <= 0) continue; ctx.save(); ctx.globalAlpha *= clamp(k); ctx.fillStyle = '#fff'; ctx.strokeStyle = FORG; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px(n), py(curveAt(n)), 18, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    const ek = appear(t, V('v7') + .2); if (ek > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(ek, ek); ctx.rotate(-.04); rrect(-420, -60, 840, 110, 30); ctx.fillStyle = '#7b5cff'; ctx.fill(); text('случайность — закономерность!', 0, 16, 44, '#fff'); ctx.restore(); }
    ctx.restore(); }
  // --- шпаргалка
  const hA = win(t, S.sheet, S.end + 2);
  if (hA > 0) { ctx.save(); ctx.globalAlpha *= hA;
    const rows = [['P(A) = благоприятные / все', VBLUE, '#eef3ff'], ['f = случаи события / наблюдения', FORG, '#fff3ea'], ['и P, и f — от 0 до 1 (0%…100%)', '#7b5cff', '#f2ecff'], ['больше опытов → f ближе к P', '#2f9e4f', '#eafaee']];
    rows.forEach(([s, c, bg], i) => { const k = appear(t, S.sheet + .3 + i * .45); if (k <= 0) return; ctx.save(); ctx.translate(540, 430 + i * 165); ctx.scale(k, k);
      rrect(-450, -66, 900, 120, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = c; ctx.stroke();
      ctx.font = `900 40px ${SANS}`; const fs = Math.min(40, 40 * 840 / ctx.measureText(s).width); drawFormula(s, 0, 14, fs, { color: INKC }); ctx.restore(); });
    vera(330, 1150, .55, t, { talk: 0, noBall: false, wave: true }); fedya(750, 1150, .55, t, { talk: lvl('F', t), wave: true });
    ctx.restore(); }
}

// ===================== актёры внизу, субтитры, кадр =====================
function cast(t) {
  if (t < S.form - .3 || (t > S.sheet - .3)) return;
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = seg(t, S.form - .3, S.form + .5);
  vera(lerp(-200, 230, ease(k)), 1470 - (sp('V') ? Math.abs(Math.sin(t * 8)) * 16 : 0), .75, t, { talk: lvl('V', t), bounce: sp('V') ? Math.sin(t * 16) : 0 });
  fedya(lerp(1300, 850, ease(k)), 1470 - (sp('F') ? Math.abs(Math.sin(t * 8)) * 16 : 0), .75, t, { talk: lvl('F', t), bounce: sp('F') ? Math.sin(t * 16) : 0, wave: sp('F') });
}
const TAGS = { V: ['ВЕРА-ПРОГНОЗ', VBLUE], F: ['ФЕДЯ-ФАКТ', FORG] };
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .2, .15); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1770);
    ctx.font = `900 48px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 960 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const [tag, tc] = TAGS[who]; ctx.font = `900 28px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 30, tw, 44, 22); ctx.fillStyle = tc; ctx.fill(); text(tag, 0, -52 - (lines.length - 1) * 30, 28, '#fff');
    lines.forEach((l, i) => text(l, 0, 20 + (i - (lines.length - 1) / 2) * 58, 48, '#1f2a4d', { stroke: '#fff', strokeW: 12 }));
    ctx.restore(); break;
  }
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawSoft(t); drawCard();
  ctx.save(); rrect(BX, BY, BW, BH, 48); ctx.clip(); scenes(t); ctx.restore();
  header(t); cast(t); subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .4), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
