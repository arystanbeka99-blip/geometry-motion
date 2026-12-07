const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const lvl = (w, t) => { const e = ENVS[w] || ''; const i = Math.floor(t * 30); return i >= 0 && i < e.length ? +e[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const DK = '#24204a', VIO = '#8a4dff', ORA = '#ff8a1f', GRN = '#1fbf6a', RED = '#ff4f5e', SKY = '#2f9bff';
const P2 = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

// ===================== яркий фон: радуга и холмы =====================
function drawWorld(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6ec8ff'); g.addColorStop(.55, '#c4ecff'); g.addColorStop(1, '#fff2c9'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .55; ['#ff5c5c', '#ffa23a', '#ffe14d', '#5fd36b', '#4aa8ff', '#9b6bff'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 28; ctx.beginPath(); ctx.arc(540, 1700, 1000 - i * 28, Math.PI, 0); ctx.stroke(); }); ctx.restore();
  ctx.fillStyle = '#ffe36b'; ctx.beginPath(); ctx.arc(940, 150, 70, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffe36b'; ctx.lineWidth = 8; for (let i = 0; i < 10; i++) { const a = i * .628 + t * .5; ctx.beginPath(); ctx.moveTo(940 + Math.cos(a) * 88, 150 + Math.sin(a) * 88); ctx.lineTo(940 + Math.cos(a) * 112, 150 + Math.sin(a) * 112); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { const x = ((i * 380 + t * 22) % 1500) - 250, y = 110 + i * 40; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.arc(x + 42, y - 14, 48, 0, 7); ctx.arc(x + 90, y, 34, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#8bdc6a'; ctx.beginPath(); ctx.ellipse(200, 1560, 700, 240, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#6fcf55'; ctx.beginPath(); ctx.ellipse(900, 1600, 620, 230, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#5cbf47'; ctx.fillRect(0, 1560, W, H - 1560);
  for (const [x, c] of [[90, '#ff6fa0'], [1000, '#ffcf3a'], [160, '#9b6bff']]) { ctx.fillStyle = '#4a9e3a'; ctx.fillRect(x - 3, 1540, 6, 40); ctx.fillStyle = c; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.256) * 12, 1536 + Math.sin(k * 1.256) * 12, 9, 0, 7); ctx.fill(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, 1536, 6, 0, 7); ctx.fill(); }
}
const BX = 50, BY = 260, BW = 980, BH = 1030;
function drawBoardPanel() { ctx.fillStyle = 'rgba(36,32,74,.12)'; rrect(BX + 8, BY + 12, BW, BH, 44); ctx.fill(); ctx.fillStyle = '#fffdf7'; rrect(BX, BY, BW, BH, 44); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = DK; ctx.stroke(); }
function header(t) {
  const items = [[0, S.img, 'Множество значений функции'], [S.img, S.solve, 'Запомни образы'], [S.solve, S.trap, 'Решаем по 4 шагам'], [S.trap, S.sheet, 'Ловушка: горка вниз'], [S.sheet, S.end + 1, 'Проверь себя']];
  for (const [a, b, s] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 140 - (1 - k) * 30); ctx.rotate(-.015);
    ctx.font = `900 58px ${SANS}`; let fs = 58; const w0 = ctx.measureText(s).width; if (w0 > 900) fs = 58 * 900 / w0; ctx.font = `900 ${fs}px ${SANS}`; const w = ctx.measureText(s).width + 90;
    rrect(-w / 2, -62, w, 106, 53); ctx.fillStyle = ORA; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = DK; ctx.stroke(); text(s, 0, 12, fs, '#fff'); ctx.restore(); }
}

// ===================== машинка-функция =====================
function machine(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // воронка
  ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = DK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-70, -190); ctx.lineTo(70, -190); ctx.lineTo(30, -130); ctx.lineTo(-30, -130); ctx.closePath(); ctx.fill(); ctx.stroke();
  text('x', 0, -150, 40, DK);
  // корпус
  ctx.fillStyle = SKY; rrect(-130, -130, 260, 230, 34); ctx.fill(); ctx.stroke();
  // экран-лицо
  ctx.fillStyle = '#12304a'; rrect(-100, -105, 200, 110, 20); ctx.fill();
  if (o.formula) { ctx.save(); ctx.shadowColor = '#7dffb0'; ctx.shadowBlur = 10; drawFormula(o.formula, 0, -38, 30, { color: '#7dffb0' }); ctx.restore(); }
  else { const blink = (t % 2.6) < .12 ? .2 : 1; ctx.fillStyle = '#7dffb0'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 40, -62, 14, 16 * blink, 0, 0, 7); ctx.fill(); }
    const op = o.talk || 0; if (op > .12) { ctx.beginPath(); ctx.ellipse(0, -22, 26, 4 + op * 12, 0, 0, 7); ctx.fill(); } else { ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -34, 22, .3, Math.PI - .3); ctx.stroke(); } }
  // шестерёнки
  for (const [gx, gy, r, dir] of [[-70, 55, 26, 1], [-20, 62, 18, -1.4]]) { ctx.save(); ctx.translate(gx, gy); ctx.rotate(t * 3 * dir * (o.busy ? 3 : 1)); ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r : r * 1.25; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.fillStyle = SKY; ctx.beginPath(); ctx.arc(0, 0, r * .35, 0, 7); ctx.fill(); ctx.restore(); }
  // жёлоб выхода
  ctx.fillStyle = '#ff8a1f'; ctx.strokeStyle = DK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(130, 30); ctx.lineTo(210, 70); ctx.lineTo(210, 100); ctx.lineTo(130, 80); ctx.closePath(); ctx.fill(); ctx.stroke(); text('y', 180, 140, 40, DK);
  // антенна и лампа
  ctx.strokeStyle = DK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(90, -130); ctx.lineTo(110, -175); ctx.stroke(); ctx.fillStyle = (o.busy && Math.sin(t * 20) > 0) ? RED : '#ff9fb8'; ctx.beginPath(); ctx.arc(110, -180, 14, 0, 7); ctx.fill();
  // ножки
  ctx.fillStyle = DK; rrect(-100, 100, 40, 30, 8); ctx.fill(); rrect(60, 100, 40, 30, 8); ctx.fill();
  ctx.restore();
}
// человечек-икс («Иксик»)
function iksik(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
  const step = o.walk ? Math.sin(t * 14) : 0;
  ctx.strokeStyle = DK; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(-14 + step * 10, 44); ctx.moveTo(8, 10); ctx.lineTo(14 - step * 10, 44); ctx.stroke();
  ctx.fillStyle = VIO; ctx.beginPath(); ctx.arc(0, -18, 34, 0, 7); ctx.fill(); ctx.strokeStyle = DK; ctx.lineWidth = 5; ctx.stroke();
  text('x', 0, -2, 40, '#fff');
  ctx.fillStyle = '#fff'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 12, -32, 7, 0, 7); ctx.fill(); } ctx.fillStyle = DK; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 12 + 2, -31, 3.5, 0, 7); ctx.fill(); }
  ctx.restore();
}
function yball(x, y, r, t, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); const g = ctx.createRadialGradient(-r * .3, -r * .3, 2, 0, 0, r); g.addColorStop(0, '#ffd29a'); g.addColorStop(1, ORA); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = DK; ctx.stroke(); text('y', 0, r * .38, r * 1.1, '#fff'); ctx.restore(); }
function card(str, x, y, size, bg, k, col = DK, border = DK) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(-.01);
  let s = size; const w0 = formulaWidth(str, s); if (w0 > 880) s = s * 880 / w0; const w = formulaWidth(str, s) + 60; rrect(-w / 2, -s * 1.0, w, s * 1.55, 26); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = border; ctx.stroke(); drawFormula(str, 0, s * .32, s, { color: col }); ctx.restore(); }
function stepBadge(n, x, y, k, col) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(easeOutBack(clamp(k)), easeOutBack(clamp(k))); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = DK; ctx.stroke(); text(String(n), 0, 14, 40, '#fff'); ctx.restore(); }
function wow(x, y, k, str, col = RED, s = 1) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .65) / .35); const e = easeOutBack(clamp(k * 2.4)) * s; ctx.scale(e, e); ctx.rotate(-.1 + k * .2);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, rr = i % 2 ? 125 : 82; ctx.lineTo(Math.cos(a) * rr * 1.4, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = DK; ctx.stroke();
  text(str, 0, 24, 62, col, { stroke: DK, strokeW: 9 }); ctx.restore(); }

// ===================== координатная плоскость =====================
function plane(O, ux, uy, xr, yr, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k;
  ctx.strokeStyle = 'rgba(47,155,255,.18)'; ctx.lineWidth = 2;
  for (let x = xr[0]; x <= xr[1]; x++) { ctx.beginPath(); ctx.moveTo(O.x + x * ux, O.y - yr[0] * uy); ctx.lineTo(O.x + x * ux, O.y - yr[1] * uy); ctx.stroke(); }
  for (let y = yr[0]; y <= yr[1]; y += .5) { ctx.beginPath(); ctx.moveTo(O.x + xr[0] * ux, O.y - y * uy); ctx.lineTo(O.x + xr[1] * ux, O.y - y * uy); ctx.stroke(); }
  ctx.strokeStyle = DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(O.x + xr[0] * ux - 20, O.y); ctx.lineTo(O.x + xr[1] * ux + 30, O.y); ctx.moveTo(O.x, O.y - yr[0] * uy + 20); ctx.lineTo(O.x, O.y - yr[1] * uy - 30); ctx.stroke();
  text('x', O.x + xr[1] * ux + 34, O.y + 44, 38, DK); text('y', O.x + 30, O.y - yr[1] * uy - 20, 38, DK);
  for (let x = xr[0]; x <= xr[1]; x++) if (x) text(String(x).replace('-', '−'), O.x + x * ux, O.y + 40, 30, DK, { weight: 700 });
  ctx.restore();
}

function scenes(t) {
  // --- интро
  const iA = win(t, .3, S.img);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    machine(540, 600, 1.2 * appear(t, .8), t, { formula: 'y = (x + 2) : 4' });
    card('E(y) = [ ? ; ? ]', 540, 930, 70, '#fff6c9', appear(t, 3));
    const icons = ['машинка', 'дорожка', 'горка', 'термометр']; icons.forEach((s, i) => { const k = appear(t, 5 + i * .5); if (k <= 0) return; ctx.save(); ctx.translate(180 + i * 240, 1150); ctx.scale(k, k); rrect(-105, -45, 210, 80, 40); ctx.fillStyle = [SKY, VIO, GRN, RED][i]; ctx.fill(); text(s, 0, 10, 32, '#fff'); ctx.restore(); });
    ctx.restore(); }
  // --- образы
  const gA = win(t, S.img, S.solve);
  if (gA > 0) { ctx.save(); ctx.globalAlpha *= gA;
    // машинка
    const mk = appear(t, V('b2') + .5); if (mk > 0) { machine(250, 520, .8 * mk, t, { talk: lvl('R', t), busy: t > V('r1') + 2 && t < VE('r1') });
      const fly = seg(t, V('r1') + 2, V('r1') + 3.2); if (fly > 0 && fly < 1) { if (fly < .5) iksik(250, lerp(280, 380, fly * 2), .7, t); else yball(lerp(330, 430, (fly - .5) * 2), lerp(580, 620, (fly - .5) * 2), 28, t); }
      if (t > V('r1') + 3.2) yball(430, 620, 28, t); text('функция', 250, 700, 40, SKY); }
    // дорожка
    const dk = seg(t, V('b3') + .3, V('b3') + 1.3); if (dk > 0) { ctx.save(); ctx.globalAlpha *= dk; const x0 = 600, x1 = 960, y0 = 470;
      ctx.strokeStyle = VIO; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke(); text('−3', x0, y0 + 60, 34, DK); text('2', x1, y0 + 60, 34, DK);
      const wx = lerp(x0, x1, .5 + .5 * Math.sin(t * 1.6)); iksik(wx, y0 - 52, .7, t, { walk: true }); text('отрезок = дорожка', 780, 380, 34, VIO); ctx.restore(); }
    // горка
    const hk = seg(t, V('b3') + 5, V('b3') + 6); if (hk > 0) { ctx.save(); ctx.globalAlpha *= hk; const A = { x: 160, y: 1060 }, B = { x: 520, y: 790 };
      ctx.strokeStyle = GRN; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(A.x, A.y, 16, 0, 7); ctx.arc(B.x, B.y, 16, 0, 7); ctx.fill(); text('min', A.x, A.y + 56, 34, RED); text('max', B.x, B.y - 30, 34, RED);
      const p = .5 + .5 * Math.sin(t * 1.4); const P = P2(A, B, p); iksik(P.x, P.y - 50, .6, t, { rot: -.64 }); text('прямая = горка', 340, 1150, 34, GRN); ctx.restore(); }
    // термометр
    const tk = seg(t, V('b4') + .3, V('b4') + 1.3); if (tk > 0) { ctx.save(); ctx.globalAlpha *= tk; const x = 800, y0 = 1100, y1 = 720;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = DK; ctx.lineWidth = 6; rrect(x - 30, y1 - 20, 60, y0 - y1 + 20, 30); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y0 + 30, 48, 0, 7); ctx.fill(); ctx.stroke();
      const lv = .3 + .5 * (.5 + .5 * Math.sin(t * 1.2)); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y0 + 30, 36, 0, 7); ctx.fill(); rrect(x - 16, lerp(y0, y1, lv), 32, y0 - lerp(y0, y1, lv) + 10, 12); ctx.fill();
      text('больше ↑', x + 140, y1 + 30, 34, RED); text('меньше ↓', x + 140, y0, 34, SKY); text('[меньшее; большее]', 780, 1220, 34, DK); ctx.restore(); }
    ctx.restore(); }
  // --- решаем
  const sA = win(t, S.solve, S.trap);
  if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA;
    const O = { x: 560, y: 1020 }, ux = 120, uy = 300, f = x => (x + 2) / 4;
    card('y = (x + 2) : 4,   −3 ≤ x ≤ 2', 540, 340, 46, '#fff6c9', appear(t, V('b5') + .3));
    plane(O, ux, uy, [-4, 3], [-.5, 1.5], seg(t, V('b5') + 1, V('b5') + 2));
    const PX = x => ({ x: O.x + x * ux, y: O.y - f(x) * uy });
    // линия-горка
    const lk = seg(t, V('b5') + 2, V('b5') + 3.2); if (lk > 0) { ctx.save(); ctx.strokeStyle = 'rgba(31,191,106,.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(PX(-4).x, PX(-4).y); ctx.lineTo(lerp(PX(-4).x, PX(3).x, lk), lerp(PX(-4).y, PX(3).y, lk)); ctx.stroke(); ctx.restore(); }
    // дорожка
    const dk = seg(t, V('b6') + .5, V('b6') + 1.5); if (dk > 0) { ctx.save(); ctx.strokeStyle = VIO; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(O.x - 3 * ux, O.y); ctx.lineTo(lerp(O.x - 3 * ux, O.x + 2 * ux, dk), O.y); ctx.stroke(); ctx.restore(); stepBadge(1, 120, 470, appear(t, V('b6')), VIO); }
    // шаг 2: машинка считает
    if (t > V('r2') - .2) { stepBadge(2, 120, 560, appear(t, V('r2')), SKY);
      const e1 = seg(t, V('r2') + 2, V('r2') + 4.5), e2 = seg(t, V('r2') + 6, V('r2') + 8.5);
      if (e1 > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); const P = PX(-3); ctx.beginPath(); ctx.moveTo(P.x, O.y); ctx.lineTo(P.x, lerp(O.y, P.y, e1)); ctx.stroke(); if (e1 >= 1) { ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(O.x, P.y); ctx.stroke(); } ctx.restore(); if (e1 >= 1) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(P.x, P.y, 13, 0, 7); ctx.fill(); } }
      if (e2 > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); const P = PX(2); ctx.beginPath(); ctx.moveTo(P.x, O.y); ctx.lineTo(P.x, lerp(O.y, P.y, e2)); ctx.stroke(); if (e2 >= 1) { ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(O.x, P.y); ctx.stroke(); } ctx.restore(); if (e2 >= 1) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(P.x, P.y, 13, 0, 7); ctx.fill(); } }
      card('x = −3:  (−3 + 2) : 4 = −0,25', 600, 470, 36, '#eef5ff', appear(t, V('r2') + 3.5), DK, SKY);
      card('x = 2:  (2 + 2) : 4 = 1', 600, 560, 36, '#eef5ff', appear(t, V('r2') + 7.5), DK, SKY); }
    if (t > V('b7') - .2) { stepBadge(3, 120, 650, appear(t, V('b7')), GRN); card('−0,25 < 1', 600, 650, 40, '#eafaee', appear(t, V('b7') + 1.5), DK, GRN); }
    // шаг 4: оранжевый отрезок на оси y
    const yk = seg(t, V('b8') + 1.5, V('b8') + 2.6); if (yk > 0) { ctx.save(); ctx.strokeStyle = ORA; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(O.x, O.y + .25 * uy); ctx.lineTo(O.x, lerp(O.y + .25 * uy, O.y - uy, yk)); ctx.stroke(); ctx.restore();
      text('−0,25', O.x - 80, O.y + .25 * uy + 12, 30, ORA); text('1', O.x - 40, O.y - uy + 12, 34, ORA); }
    if (t > V('b8') - .2) { stepBadge(4, 120, 1210, appear(t, V('b8')), ORA); card('E(y) = [−0,25; 1]', 560, 1210, 54, '#fff1e2', appear(t, V('b8') + 3), DK, ORA); }
    // живая точка: x гуляет, y бегает
    if (t > V('b9')) { const xx = -.5 + 2.5 * Math.sin((t - V('b9')) * 1.4); const P = PX(xx);
      ctx.save(); ctx.strokeStyle = 'rgba(36,32,74,.5)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(P.x, O.y); ctx.lineTo(P.x, P.y); ctx.lineTo(O.x, P.y); ctx.stroke(); ctx.restore();
      iksik(P.x, O.y - 44, .55, t, { walk: true }); yball(O.x, P.y, 22, t); ctx.fillStyle = GRN; ctx.beginPath(); ctx.arc(P.x, P.y, 11, 0, 7); ctx.fill(); }
    wow(820, 800, seg(t, V('b8') + 3, V('b8') + 4.4), 'ГОТОВО!', GRN, .7);
    ctx.restore(); }
  // --- ловушка: горка вниз
  const tA = win(t, S.trap, S.sheet);
  if (tA > 0) { ctx.save(); ctx.globalAlpha *= tA;
    const O = { x: 400, y: 1060 }, ux = 130, uy = 170, f = x => (5 - x) / 2;
    card('y = (5 − x) : 2,   −1 ≤ x ≤ 3', 540, 340, 46, '#ffe9e9', appear(t, V('b10') + .3), DK, RED);
    plane(O, ux, uy, [-2, 4], [0, 4], seg(t, V('b10') + 1, V('b10') + 2));
    const PX = x => ({ x: O.x + x * ux, y: O.y - f(x) * uy });
    const lk = seg(t, V('b10') + 4, V('b10') + 5.5); if (lk > 0) { ctx.save(); ctx.strokeStyle = GRN; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(PX(-1).x, PX(-1).y); ctx.lineTo(lerp(PX(-1).x, PX(3).x, lk), lerp(PX(-1).y, PX(3).y, lk)); ctx.stroke(); ctx.restore();
      if (lk >= 1) { const p = (t * .5) % 1; iksik(lerp(PX(-1).x, PX(3).x, p), lerp(PX(-1).y, PX(3).y, p) - 46, .55, t, { rot: .35 }); text('горка ВНИЗ ↘', 760, 560, 40, RED); } }
    ctx.save(); ctx.strokeStyle = VIO; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(O.x - ux, O.y); ctx.lineTo(O.x + 3 * ux, O.y); ctx.stroke(); ctx.restore();
    if (t > V('r3') + .5) { for (const [x, at] of [[-1, V('r3') + .5], [3, V('r3') + 1.8]]) { const k = appear(t, at); if (k <= 0) continue; const P = PX(x); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(P.x, P.y, 14 * k, 0, 7); ctx.fill(); text(x === -1 ? 'y = 3' : 'y = 1', P.x + (x === -1 ? -10 : 60), P.y - 26, 36, RED); } }
    const wk = appear(t, V('b11') + 1); if (wk > 0) { card('E(y) = [3; 1]', 330, 470, 46, '#ffe9e9', wk, RED, RED); if (t > V('b11') + 2.5) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(190, 445); ctx.lineTo(470, 495); ctx.stroke(); ctx.restore(); } }
    card('E(y) = [1; 3]   ✓', 760, 470, 46, '#eafaee', appear(t, V('b11') + 4.5), DK, GRN);
    const yk = seg(t, V('b11') + 5, V('b11') + 6); if (yk > 0) { ctx.save(); ctx.strokeStyle = ORA; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(O.x, O.y - uy); ctx.lineTo(O.x, lerp(O.y - uy, O.y - 3 * uy, yk)); ctx.stroke(); ctx.restore(); }
    wow(760, 700, seg(t, V('b11') + .2, V('b11') + 1.6), 'ЛОВУШКА!', RED, .7);
    ctx.restore(); }
  // --- проверь себя
  const cA = win(t, S.sheet, S.end + 2);
  if (cA > 0) { ctx.save(); ctx.globalAlpha *= cA;
    const rows = [['оба конца отрезка нашёл', V('b12') + 1.5], ['подставил каждый в формулу', V('b12') + 2.3], ['слева — МЕНЬШЕЕ число', V('b12') + 3.3], ['скобки [ ; ] на месте', V('b12') + 4.8]];
    rows.forEach(([s, at], i) => { const k = appear(t, S.sheet + .3 + i * .3); if (k <= 0) return; const y = 430 + i * 170;
      ctx.save(); ctx.translate(540, y); ctx.scale(k, k); rrect(-440, -62, 880, 124, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = [VIO, SKY, ORA, GRN][i]; ctx.stroke();
      ctx.strokeStyle = DK; ctx.lineWidth = 5; ctx.strokeRect(-400, -26, 52, 52); const ck = seg(t, at, at + .3); if (ck > 0) { ctx.strokeStyle = GRN; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-392, 0); ctx.lineTo(-378, 18 * ck); ctx.lineTo(-350, -26 * ck); ctx.stroke(); }
      text(s, 40, 14, 42, DK); ctx.restore(); });
    card('E(y) = [меньшее; большее]', 540, 1150, 50, '#fff6c9', appear(t, S.sheet + 1.8));
    ctx.restore(); }
}

// ===================== актёры, субтитры, кадр =====================
function cast(t) {
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = ease(seg(t, .2, 1.2));
  drawBarsik(t, lvl('B', t), { x: lerp(-200, 230, k), y: 1700, s: .62, point: sp('B') && t > S.img, dance: t > S.sheet + 6 || t < 1.5 });
  const rk = ease(seg(t, S.img, S.img + 1));
  if (rk > 0) machine(lerp(1300, 850, rk), 1480 - (sp('R') ? Math.abs(Math.sin(t * 10)) * 14 : 0), .75, t, { talk: lvl('R', t), busy: sp('R') });
}
const TAGS = { B: ['БАРСИК', '#2b9be0'], R: ['МАШИНКА-ФУНКЦИЯ', ORA] };
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .2, .15); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1785);
    ctx.font = `900 46px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 980 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const [tag, tc] = TAGS[who]; ctx.font = `900 28px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 28, tw, 44, 22); ctx.fillStyle = tc; ctx.fill(); text(tag, 0, -52 - (lines.length - 1) * 28, 28, '#fff');
    lines.forEach((l, i) => text(l, 0, 20 + (i - (lines.length - 1) / 2) * 56, 46, '#fff', { stroke: DK, strokeW: 12 }));
    ctx.restore(); break;
  }
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawWorld(t); drawBoardPanel();
  ctx.save(); rrect(BX, BY, BW, BH, 44); ctx.clip(); scenes(t); ctx.restore();
  header(t); cast(t); subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .5), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
