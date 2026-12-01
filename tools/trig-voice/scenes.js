const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const lvl = (env, t) => { const i = Math.floor(t * 30); return i >= 0 && i < env.length ? +env[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const CH = 'rgba(255,255,255,.92)', CY = '#ffe066', CC = '#6fe3ff', CP = '#ff8fc8', CG = '#9dff8a';

// ===================== класс: фон в плоском стиле =====================
function drawRoom(t) {
  // стена
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2c2a6b'); g.addColorStop(.6, '#3d3a8c'); g.addColorStop(1, '#4a3f8f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // декоративные фигуры как на обложке
  ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(60 + j * 34, 1160 + i * 34, 7, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ff7f45'; ctx.beginPath(); ctx.arc(980 + Math.sin(t) * 6, 1190, 40, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(90, 1330); ctx.rotate(.3 + Math.sin(t * .8) * .1); ctx.fillStyle = '#6c5cff'; rrect(-36, -36, 72, 72, 18); ctx.fill(); ctx.restore();
  // пол
  ctx.fillStyle = '#c98b5a'; ctx.fillRect(0, 1560, W, H - 1560);
  ctx.fillStyle = '#b57848'; for (let i = 0; i < 8; i++) ctx.fillRect(0, 1580 + i * 46, W, 4);
  // окно со светом
  ctx.fillStyle = '#8fd0ff'; rrect(830, 1170, 200, 230, 14); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(960, 1220, 28, 0, 7); ctx.fill();
  ctx.fillStyle = '#5fc46a'; ctx.beginPath(); ctx.ellipse(880, 1400, 70, 40, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#f3ecff'; ctx.lineWidth = 10; ctx.strokeRect(830, 1170, 200, 230); ctx.beginPath(); ctx.moveTo(930, 1170); ctx.lineTo(930, 1400); ctx.stroke();
}
// доска
const BX = 60, BY = 250, BW = 960, BH = 880;
function drawChalkboard(t) {
  ctx.fillStyle = '#8a5a34'; rrect(BX - 22, BY - 22, BW + 44, BH + 44, 18); ctx.fill();
  const g = ctx.createLinearGradient(0, BY, 0, BY + BH); g.addColorStop(0, '#2f6b4f'); g.addColorStop(1, '#245a41');
  ctx.fillStyle = g; rrect(BX, BY, BW, BH, 8); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(200 + i * 170, 420 + (i % 2) * 300, 120, 40, .3, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#6b4426'; ctx.fillRect(BX + 40, BY + BH + 4, BW - 80, 18);
  ctx.fillStyle = '#fff'; ctx.fillRect(BX + 120, BY + BH - 2, 40, 10); ctx.fillStyle = CY; ctx.fillRect(BX + 180, BY + BH - 2, 30, 10);
}
// верхний баннер как в рилсе
function banner(t) {
  const items = [[0, S.circle, 'ТРИГОНОМЕТРИЯ', 'неравенства'], [S.circle, S.sin, 'ЕДИНИЧНАЯ', 'окружность'], [S.sin, S.cos, 'sin x > 1/2', 'урок 1'], [S.cos, S.tg, 'cos x ≥ 1/2', 'урок 2'], [S.tg, S.sheet, 'tg x > 1', 'урок 3'], [S.sheet, S.end + 1, 'ШПАРГАЛКА', 'запомни']];
  for (const [a, b, s1, s2] of items) {
    const k = win(t, a + .1, b, .35); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 120 - (1 - k) * 30);
    ctx.fillStyle = '#16153a'; rrect(-330, -78, 660, 140, 26); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ff7f45'; ctx.stroke();
    text(s2.toUpperCase(), 0, -32, 30, '#c9c3ff', { weight: 800 });
    drawFormula(s1, 0, 38, 60, { color: '#ff9a5c' });
    // полоска прогресса
    const p = seg(t, a, b); ctx.fillStyle = '#3a3870'; rrect(-260, 48, 520, 10, 5); ctx.fill(); ctx.fillStyle = '#ff7f45'; rrect(-260, 48, 520 * p, 10, 5); ctx.fill();
    ctx.restore();
  }
}

// ===================== персонажи (плоский стиль) =====================
const SKIN = '#f2c29b', SKIN2 = '#e0a77f';
function mouthFlat(x, y, w, open, col = '#7a2b2b') {
  if (open > .12) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, w, 4 + open * 14, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ff8f9a'; ctx.beginPath(); ctx.ellipse(x, y + open * 7, w * .6, 3 + open * 4, 0, 0, 7); ctx.fill(); }
  else { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - 6, w, .4, Math.PI - .4); ctx.stroke(); }
}
function teacher(t, x, y, o) {
  const talk = o.talk, b = Math.sin(t * 2) * 4;
  ctx.save(); ctx.translate(x, y + b);
  // ноги и туфли
  ctx.fillStyle = '#2a2550'; ctx.fillRect(-46, 120, 34, 150); ctx.fillRect(12, 120, 34, 150);
  ctx.fillStyle = '#1a1730'; rrect(-56, 262, 54, 22, 10); ctx.fill(); rrect(6, 262, 54, 22, 10); ctx.fill();
  // юбка/пиджак
  ctx.fillStyle = '#6c5cff'; ctx.beginPath(); ctx.moveTo(-88, -40); ctx.quadraticCurveTo(0, -70, 88, -40); ctx.lineTo(96, 140); ctx.lineTo(-96, 140); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-26, -58); ctx.lineTo(0, 10); ctx.lineTo(26, -58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff7f45'; ctx.beginPath(); ctx.arc(0, 30, 8, 0, 7); ctx.fill();
  // рука с указкой (правая, к доске)
  const ang = o.point ? -2.2 + Math.sin(t * 3) * .08 : -.4;
  ctx.save(); ctx.translate(80, -30); ctx.rotate(ang);
  ctx.fillStyle = '#5a4be0'; rrect(-16, 0, 32, 110, 16); ctx.fill(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, 118, 18, 0, 7); ctx.fill();
  if (o.point) { ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 118); ctx.lineTo(0, 300); ctx.stroke(); ctx.fillStyle = '#ff7f45'; ctx.beginPath(); ctx.arc(0, 302, 7, 0, 7); ctx.fill(); }
  ctx.restore();
  // левая рука
  ctx.save(); ctx.translate(-80, -30); ctx.rotate(.25 + (talk ? Math.sin(t * 5) * .15 : 0)); ctx.fillStyle = '#5a4be0'; rrect(-16, 0, 32, 110, 16); ctx.fill(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, 118, 18, 0, 7); ctx.fill(); ctx.restore();
  // шея и голова
  ctx.fillStyle = SKIN2; ctx.fillRect(-16, -90, 32, 36);
  ctx.fillStyle = '#2b1d1a'; ctx.beginPath(); ctx.arc(0, -168, 82, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(0, -250, 34, 0, 7); ctx.fill(); // пучок
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(0, -150, 72, 80, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b1d1a'; ctx.beginPath(); ctx.moveTo(-74, -160); ctx.quadraticCurveTo(-20, -250, 60, -205); ctx.quadraticCurveTo(10, -200, -74, -150); ctx.fill();
  // очки и глаза
  const blink = (t % 4.1) < .12 ? .15 : 1;
  for (const s of [-1, 1]) { ctx.fillStyle = '#1d1a2b'; ctx.beginPath(); ctx.ellipse(s * 28, -150, 7, 9 * blink, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1d1a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s * 28, -150, 22, 0, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-6, -152); ctx.lineTo(6, -152); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,120,.35)'; ctx.beginPath(); ctx.ellipse(-46, -118, 13, 8, 0, 0, 7); ctx.ellipse(46, -118, 13, 8, 0, 0, 7); ctx.fill();
  mouthFlat(0, -100, 18, talk);
  ctx.restore();
}
function boy(t, x, y, o) {
  const talk = o.talk, mood = o.mood;
  const b = Math.abs(Math.sin(t * (mood === 'happy' ? 6 : 2))) * (mood === 'happy' ? 14 : 3);
  ctx.save(); ctx.translate(x, y - b);
  // худи
  ctx.fillStyle = '#ff7f45'; ctx.beginPath(); ctx.moveTo(-95, 20); ctx.quadraticCurveTo(0, -40, 95, 20); ctx.lineTo(110, 200); ctx.lineTo(-110, 200); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8652c'; ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI); ctx.fill();
  // руки (паника — за голову, радость — вверх)
  const up = mood === 'panic' ? 1 : mood === 'happy' ? 2 : 0;
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 90, 40);
    ctx.rotate(up === 1 ? s * 2.7 : up === 2 ? s * (2.6 + Math.sin(t * 8) * .2) : s * .35);
    ctx.fillStyle = '#ff7f45'; rrect(-18, 0, 36, 100, 18); ctx.fill(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, 104, 20, 0, 7); ctx.fill(); ctx.restore(); }
  // голова
  ctx.fillStyle = SKIN2; ctx.fillRect(-18, -30, 36, 34);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, -105, 82, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b3b1e'; ctx.beginPath(); ctx.arc(0, -125, 84, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, -170); ctx.lineTo(-20, -205); ctx.lineTo(0, -175); ctx.lineTo(30, -210); ctx.lineTo(50, -172); ctx.closePath(); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(-82, -100, 16, 0, 7); ctx.arc(82, -100, 16, 0, 7); ctx.fill();
  // глаза
  const blink = (t % 3.3) < .12 ? .15 : 1;
  for (const s of [-1, 1]) {
    if (mood === 'happy') { ctx.strokeStyle = '#1d1a2b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(s * 30, -105, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); continue; }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * 30, -108, 17, 20 * blink, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d1a2b'; ctx.beginPath(); ctx.arc(s * 30 - 4, -104, (mood === 'panic' ? 5 : 9) * blink, 0, 7); ctx.fill();
    if (mood === 'panic' || mood === 'think') { ctx.strokeStyle = '#3d2412'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s * 46, -140 - (mood === 'panic' ? 8 : 0)); ctx.lineTo(s * 16, -134); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(255,120,120,.4)'; ctx.beginPath(); ctx.ellipse(-50, -75, 13, 8, 0, 0, 7); ctx.ellipse(50, -75, 13, 8, 0, 0, 7); ctx.fill();
  if (mood === 'panic' && !talk) { ctx.fillStyle = '#7a2b2b'; ctx.beginPath(); ctx.ellipse(0, -62, 14, 18, 0, 0, 7); ctx.fill(); }
  else if (mood === 'happy' && !talk) { ctx.fillStyle = '#7a2b2b'; ctx.beginPath(); ctx.arc(0, -72, 26, 0, Math.PI); ctx.fill(); }
  else mouthFlat(0, -64, 16, talk);
  if (mood === 'panic') { ctx.fillStyle = '#7fd4ff'; ctx.beginPath(); ctx.ellipse(76, -150 + (t * 80 % 30), 9, 14, 0, 0, 7); ctx.fill(); }
  if (mood === 'think') text('?', 110, -190, 70, '#ffe066');
  ctx.restore();
  // парта
  ctx.fillStyle = '#d9a066'; rrect(x - 190, y + 150, 380, 40, 10); ctx.fill();
  ctx.fillStyle = '#b57848'; ctx.fillRect(x - 170, y + 190, 22, 180); ctx.fillRect(x + 148, y + 190, 22, 180);
  ctx.fillStyle = '#fff'; ctx.save(); ctx.translate(x - 40, y + 146); ctx.rotate(-.06); ctx.fillRect(-70, -12, 140, 14); ctx.restore();
}

// ===================== доска: единичная окружность мелом =====================
const C = { x: 540, y: 640 }, R = 250;
const P = a => ({ x: C.x + R * Math.cos(a), y: C.y - R * Math.sin(a) });
function chalk(col = CH, w = 6) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
function axes(k) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; chalk(CH, 4);
  ctx.beginPath(); ctx.moveTo(C.x - R - 70, C.y); ctx.lineTo(C.x + R + 90, C.y); ctx.moveTo(C.x, C.y + R + 60); ctx.lineTo(C.x, C.y - R - 70); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(C.x + R + 90, C.y); ctx.lineTo(C.x + R + 72, C.y - 10); ctx.moveTo(C.x + R + 90, C.y); ctx.lineTo(C.x + R + 72, C.y + 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(C.x, C.y - R - 70); ctx.lineTo(C.x - 10, C.y - R - 52); ctx.moveTo(C.x, C.y - R - 70); ctx.lineTo(C.x + 10, C.y - R - 52); ctx.stroke();
  text('x', C.x + R + 90, C.y + 42, 38, CH, { weight: 700 }); text('y', C.x + 30, C.y - R - 52, 38, CH, { weight: 700 });
  text('1', C.x + R + 18, C.y + 40, 32, CH, { weight: 700 }); text('1', C.x - 22, C.y - R - 8, 32, CH, { weight: 700 }); text('0', C.x - 22, C.y + 38, 32, CH, { weight: 700 });
  ctx.restore();
}
function circleK(k) { if (k <= 0) return; ctx.save(); chalk(CH, 7); ctx.beginPath(); ctx.arc(C.x, C.y, R, 0, -Math.PI * 2 * k, true); ctx.stroke(); ctx.restore(); }
function arcHL(a1, a2, col, k, w = 16) { if (k <= 0) return; ctx.save(); chalk(col, w); ctx.globalAlpha *= .95; ctx.beginPath(); ctx.arc(C.x, C.y, R, -a1, -lerp(a1, a2, k), true); ctx.stroke(); ctx.restore(); }
function cdot(p, col, k, hollow) { if (k <= 0) return; const r = 15 * easeOutBack(k); ctx.save(); ctx.fillStyle = hollow ? '#2a6449' : col; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
function ctext(str, x, y, size, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k); drawFormula(str, x, y, size, { color: col, font: SANS }); ctx.restore(); }
function answer(str, col, k) { if (k <= 0) return; ctx.save(); ctx.translate(W / 2, 1060); const e = easeOutBack(k); ctx.scale(e, e);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rrect(-450, -52, 900, 88, 24); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);
  drawFormula(str, 0, 14, 44, { color: col }); ctx.restore(); }

function boardContent(t) {
  // интро: каракули и «?»
  const iA = win(t, .3, S.circle);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    ctext('sin x > 1/2', 300, 470, 60, CH, appear(t, 1.0)); ctext('cos x ≥ 1/2', 760, 600, 56, CC, appear(t, 1.6)); ctext('tg x > 1', 340, 790, 60, CP, appear(t, 2.2));
    ctext('???', 760, 900, 90, CY, appear(t, 2.8)); ctx.restore(); }
  if (t < S.circle) return;
  const ck = ease(seg(t, S.circle, S.circle + 1.6));
  circleK(ck); axes(seg(t, S.circle + .8, S.circle + 1.6));
  // единичная окружность: бегущая точка, sin и cos
  const uA = win(t, V('t2') + 2.5, S.sin + .3);
  if (uA > 0) { ctx.save(); ctx.globalAlpha *= uA;
    const a = .9 + Math.sin((t - V('t2')) * .7) * .55, p = P(a);
    chalk(CH, 4); ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    chalk(CY, 9); ctx.beginPath(); ctx.moveTo(p.x, C.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    chalk(CC, 9); ctx.beginPath(); ctx.moveTo(C.x, C.y + 4); ctx.lineTo(p.x, C.y + 4); ctx.stroke();
    cdot(p, CH, 1);
    ctext('sin x', p.x + 70, (p.y + C.y) / 2 + 10, 40, CY, seg(t, V('t2') + 4.2, V('t2') + 4.8));
    ctext('cos x', (p.x + C.x) / 2, C.y + 60, 40, CC, seg(t, V('t2') + 6, V('t2') + 6.5));
    ctext('x', C.x + 52, C.y - 22, 34, CH, 1);
    ctx.restore(); }
  // ---- sin x > 1/2
  const sA = win(t, S.sin, S.cos);
  if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA;
    ctext('sin x > 1/2', W / 2, 340, 58, CY, appear(t, S.sin + .2));
    const lk = seg(t, V('t3') + 2.6, V('t3') + 3.6), yh = C.y - R / 2;
    chalk(CY, 5); ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(C.x - R - 60, yh); ctx.lineTo(lerp(C.x - R - 60, C.x + R + 60, lk), yh); ctx.stroke(); ctx.setLineDash([]);
    ctext('1/2', C.x - R - 90, yh + 12, 34, CY, lk);
    arcHL(Math.PI / 6, 5 * Math.PI / 6, CY, ease(seg(t, V('t5') + .6, V('t5') + 2)));
    cdot(P(Math.PI / 6), CY, seg(t, V('t4') + 2.0, V('t4') + 2.4), true); cdot(P(5 * Math.PI / 6), CY, seg(t, V('t4') + 2.6, V('t4') + 3), true);
    ctext('π/6', P(Math.PI / 6).x + 70, P(Math.PI / 6).y + 8, 40, CY, seg(t, V('t4') + 2.0, V('t4') + 2.4));
    ctext('5π/6', P(5 * Math.PI / 6).x - 90, P(5 * Math.PI / 6).y + 8, 40, CY, seg(t, V('t4') + 2.6, V('t4') + 3));
    answer('x ∈ (π/6 + 2πn;  5π/6 + 2πn),  n ∈ Z', CY, seg(t, V('t6') + .8, V('t6') + 1.3));
    ctx.restore(); }
  // ---- cos x ≥ 1/2
  const cA = win(t, S.cos, S.tg);
  if (cA > 0) { ctx.save(); ctx.globalAlpha *= cA;
    ctext('cos x ≥ 1/2', W / 2, 340, 58, CC, appear(t, S.cos + .2));
    const lk = seg(t, V('t7') + 3.5, V('t7') + 4.5), xv = C.x + R / 2;
    chalk(CC, 5); ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(xv, C.y + R + 50); ctx.lineTo(xv, lerp(C.y + R + 50, C.y - R - 50, lk)); ctx.stroke(); ctx.setLineDash([]);
    ctext('1/2', xv + 40, C.y + 40, 34, CC, lk);
    arcHL(-Math.PI / 3, Math.PI / 3, CC, ease(seg(t, V('t8') + 2.6, V('t8') + 3.8)));
    cdot(P(Math.PI / 3), CC, seg(t, V('t8') + .2, V('t8') + .6)); cdot(P(-Math.PI / 3), CC, seg(t, V('t8') + .2, V('t8') + .6));
    ctext('π/3', P(Math.PI / 3).x + 62, P(Math.PI / 3).y - 8, 40, CC, seg(t, V('t8') + .2, V('t8') + .6));
    ctext('−π/3', P(-Math.PI / 3).x + 76, P(-Math.PI / 3).y + 40, 40, CC, seg(t, V('t8') + .2, V('t8') + .6));
    answer('x ∈ [−π/3 + 2πn;  π/3 + 2πn],  n ∈ Z', CC, seg(t, V('t8') + 4.6, V('t8') + 5.1));
    ctx.restore(); }
  // ---- tg x > 1
  const gA = win(t, S.tg, S.sheet);
  if (gA > 0) { ctx.save(); ctx.globalAlpha *= gA;
    ctext('tg x > 1', W / 2, 340, 58, CP, appear(t, S.tg + .2));
    const ax = C.x + R, ak = seg(t, V('t9') + 2.0, V('t9') + 3.0);
    chalk(CP, 6); ctx.beginPath(); ctx.moveTo(ax, C.y + R + 40); ctx.lineTo(ax, lerp(C.y + R + 40, C.y - R - 120, ak)); ctx.stroke();
    ctext('ось tg', ax + 80, C.y + R + 30, 34, CP, ak);
    const one = { x: ax, y: C.y - R };
    cdot(one, CP, seg(t, V('t9') + 4.0, V('t9') + 4.4)); ctext('1', ax + 34, one.y + 12, 38, CP, seg(t, V('t9') + 4.0, V('t9') + 4.4));
    // область: от π/4 до π/2 (+ противоположная, период π)
    const sk = ease(seg(t, V('t10') + .8, V('t10') + 2.2));
    if (sk > 0) {
      for (const [a0, al] of [[Math.PI / 4, .35], [Math.PI * 1.25, .2]]) { ctx.save(); ctx.fillStyle = `rgba(255,143,200,${al})`; ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.arc(C.x, C.y, R, -a0, -(a0 + Math.PI / 4 * sk), true); ctx.closePath(); ctx.fill(); ctx.restore(); }
      chalk(CP, 14); ctx.beginPath(); ctx.moveTo(ax, one.y); ctx.lineTo(ax, lerp(one.y, C.y - R - 120, sk)); ctx.stroke();
      arcHL(Math.PI / 4, Math.PI / 2, CP, sk);
    }
    const rk = seg(t, V('t10') + .2, V('t10') + .8);
    if (rk > 0) { chalk(CP, 4); ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(C.x - (one.x - C.x) * rk, C.y - (one.y - C.y) * rk); ctx.lineTo(C.x + (one.x - C.x) * 1.0, C.y + (one.y - C.y) * 1.0); ctx.stroke(); ctx.setLineDash([]); }
    cdot(P(Math.PI / 4), CP, seg(t, V('t10') + 1, V('t10') + 1.4)); ctext('π/4', P(Math.PI / 4).x - 70, P(Math.PI / 4).y + 50, 40, CP, seg(t, V('t10') + 1, V('t10') + 1.4));
    cdot(P(Math.PI / 2), CP, seg(t, V('t10') + 3.3, V('t10') + 3.7), true); ctext('π/2', C.x - 60, C.y - R - 18, 40, CP, seg(t, V('t10') + 3.3, V('t10') + 3.7));
    answer('x ∈ (π/4 + πn;  π/2 + πn),  n ∈ Z', CP, seg(t, V('t10') + 5.2, V('t10') + 5.7));
    ctx.restore(); }
  // ---- шпаргалка на доске
  const hA = win(t, S.sheet, S.end + 2);
  if (hA > 0) { ctx.save(); ctx.globalAlpha *= hA;
    // прячем окружность под «тряпкой»: рисуем доску заново
    ctx.fillStyle = '#2b664b'; rrect(BX + 10, BY + 10, BW - 20, BH - 20, 8); ctx.fill();
    const rows = [['sin → смотрим на ось y', CY], ['cos → смотрим на ось x', CC], ['tg → своя ось (касательная)', CP], ['«>» выше / правее линии', CH], ['≥ → скобки [ ],  > → ( )', CH], ['sin, cos: +2πn     tg: +πn', CG]];
    rows.forEach(([s, col], i) => ctext(s, W / 2, 360 + i * 120, 48, col, seg(t, S.sheet + .3 + i * .35, S.sheet + .8 + i * .35)));
    ctx.restore(); }
}

// ===================== субтитры (как в рилсах) =====================
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .25, .2); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1745);
    ctx.font = `900 50px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 940 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const tag = who === 'T' ? 'УЧИТЕЛЬ' : 'ТИМУР', tc = who === 'T' ? '#6c5cff' : '#ff7f45';
    ctx.font = `900 30px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -78 - (lines.length - 1) * 30, tw, 46, 23); ctx.fillStyle = tc; ctx.fill();
    text(tag, 0, -44 - (lines.length - 1) * 30, 30, '#fff');
    lines.forEach((l, i) => text(l, 0, 24 + (i - (lines.length - 1) / 2) * 62, 50, '#fff', { stroke: '#111', strokeW: 12 }));
    ctx.restore(); break;
  }
}

// ===================== кадр =====================
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawRoom(t); drawChalkboard(t);
  ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.clip(); boardContent(t); ctx.restore();
  banner(t);
  const tTalk = lvl(ENV, t), kTalk = lvl(ENVK, t);
  const speaking = id => t > V(id) && t < VE(id);
  const boyMood = t < V('t1') + 1 ? 'panic' : (speaking('k4') ? 'think' : (t > V('k5') - .2 ? 'happy' : (speaking('k3') ? 'think' : '')));
  const enter = easeOutBack(seg(t, .2, 1.0));
  teacher(t, lerp(-200, 230, enter), 1330, { talk: tTalk, point: t > S.circle && t < S.sheet + 1 && allIds.some(id => VO[id][3] === 'T' && speaking(id)) });
  boy(t, lerp(1300, 760, enter), 1360, { talk: kTalk, mood: boyMood });
  subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .4), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
