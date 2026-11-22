// ===================== ловушки: мышеловка =====================
const SNAPS = [];   // моменты «щёлк» (для звука)
function mousetrap(x, y, s, snapK, label, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)) * s; ctx.scale(e, e);
  // основание
  ctx.fillStyle = '#d9a066'; ctx.strokeStyle = INK; ctx.lineWidth = 6; rrect(-150, -20, 300, 44, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; for (let i = -120; i < 140; i += 40) { ctx.beginPath(); ctx.moveTo(i, -12); ctx.lineTo(i + 20, 16); ctx.stroke(); }
  // сыр
  if (snapK < .5) { ctx.save(); ctx.translate(60, -26); ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(55, 0); ctx.lineTo(55, -46); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8b020'; ctx.beginPath(); ctx.arc(25, -12, 7, 0, 7); ctx.arc(42, -28, 5, 0, 7); ctx.fill(); ctx.restore(); }
  // дужка: открыта (лежит слева) → захлопнута (справа)
  const a = -Math.PI + Math.PI * easeOutBounce(clamp(snapK));
  ctx.save(); ctx.translate(-10, -20); ctx.rotate(a); ctx.strokeStyle = '#9aa0ad'; ctx.lineWidth = 10; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(130, 0); ctx.lineTo(130, -6); ctx.stroke(); ctx.restore();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-10, -20, 12, 0, 7); ctx.fill();
  if (label) { text(label, 0, 80, 34, '#ff4f5e'); }
  ctx.restore();
  if (snapK > 0 && snapK < 1) poofText(x, y - 110 * s, snapK, 'ЩЁЛК!');
}
function poofText(x, y, k, str) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .6) / .4); const e = easeOutBack(clamp(k * 2)); ctx.scale(e, e); ctx.rotate(-.12);
  ctx.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, rr = i % 2 ? 130 : 90; ctx.lineTo(Math.cos(a) * rr * 1.4, Math.sin(a) * rr * .8); }
  ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  text(str, 0, 22, 66, '#ff4f5e', { stroke: INK, strokeW: 10 }); ctx.restore();
}
function fraction(num, den, x, y, size, col = INK) {
  const w = Math.max(formulaWidth(num, size), formulaWidth(den, size)) + 30;
  drawFormula(num, x, y - size * .35, size, { color: col });
  ctx.fillStyle = col; ctx.fillRect(x - w / 2, y - size * .15, w, size * .09);
  drawFormula(den, x, y + size * .9, size, { color: col });
  return w;
}
function rootExpr(inner, rest, x, y, size, col = INK) {
  const wi = formulaWidth(inner, size), wr = formulaWidth(rest, size), sw = size * .6, tot = sw + wi + 14 + wr;
  let x0 = x - tot / 2;
  ctx.strokeStyle = col; ctx.lineWidth = size * .07; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y - size * .3); ctx.lineTo(x0 + sw * .3, y - size * .4); ctx.lineTo(x0 + sw * .6, y + size * .12); ctx.lineTo(x0 + sw, y - size * .95); ctx.lineTo(x0 + sw + wi + 10, y - size * .95); ctx.stroke();
  drawFormula(inner, x0 + sw + 5 + wi / 2, y, size, { color: col });
  drawFormula(rest, x0 + sw + wi + 14 + wr / 2, y, size, { color: col });
  return { restX: x0 + sw + wi + 14 + wr / 2, w: tot };
}
function check(x, y, k, col = '#1fbf6a') {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(k); ctx.scale(e, e);
  ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-6, 22); ctx.lineTo(30, -26); ctx.stroke(); ctx.restore();
}

// ===================== ИНТРО =====================
function sceneIntro(t) {
  const A = win(t, .6, S.t1); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const k = appear(t, .8, .6);
  ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k, k); ctx.rotate(-.04);
  text('ЛОВУШКИ', 0, 30, 130, '#4b2bd6', { stroke: '#fff', strokeW: 18 }); ctx.restore();
  text('на экзамене', W / 2, 700, 64, '#e0703a');
  const snap = seg(t, 5.2, 5.6);
  mousetrap(W / 2, 1000, 1.6, snap, '', appear(t, 1.8));
  ctx.restore();
}

// ===================== ЛОВУШКА 1: (x² − 4) / x² > 0 =====================
const NX = v => 540 + v * 120, NY = 910;   // числовая прямая
function snakeY(x) {
  const iv = [[120, NX(-2), 1], [NX(-2), NX(0), -1], [NX(0), NX(2), -1], [NX(2), 960, 1]];
  for (const [a, b, s] of iv) if (x >= a && x <= b) return NY - s * 80 * Math.sin(Math.PI * (x - a) / (b - a));
  return NY;
}
function sceneTrap1(t) {
  const A = win(t, S.t1, S.t2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  // формула
  const fk = appear(t, V('a1') + .5);
  const denHot = t > V('a3') && t < V('a4') + .5;
  if (fk > 0) { ctx.save(); ctx.translate(W / 2 - 60, 500); ctx.scale(fk, fk);
    fraction('x^2 − 4', 'x^2', 0, 0, 74);
    if (denHot) { ctx.strokeStyle = '#ff4f5e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 40, 70, 54, 0, 0, 7); ctx.stroke(); }
    drawFormula('> 0', 190, 25, 74); ctx.restore(); }
  // корни числителя
  const rk = appear(t, V('a2') + 2.5);
  if (rk > 0 && t < V('a4') + 1) badge2('x = ±2', 850, 430, 46, '#e9fff1', clamp(rk));
  if (t > V('a3') + 2.5 && t < V('a4') + 1) badge2('x ≠ 0', 850, 560, 50, '#ffe1e5', appear(t, V('a3') + 2.5));
  // прямая
  const lk = seg(t, V('a4'), V('a4') + .8);
  if (lk > 0) {
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(110, NY); ctx.lineTo(lerp(110, 975, lk), NY); ctx.stroke();
    if (lk >= 1) { ctx.beginPath(); ctx.moveTo(975, NY); ctx.lineTo(950, NY - 16); ctx.moveTo(975, NY); ctx.lineTo(950, NY + 16); ctx.stroke(); text('x', 985, NY + 50, 40, INK); }
    ctx.restore();
  }
  // штриховка ответа
  const ak = seg(t, V('a8') + .2, V('a8') + 1);
  if (ak > 0) { ctx.save(); ctx.globalAlpha *= ak; ctx.strokeStyle = '#1fbf6a'; ctx.lineWidth = 5;
    for (const [a, b] of [[115, NX(-2) - 20], [NX(2) + 20, 965]]) for (let x = a; x < b; x += 22) { ctx.beginPath(); ctx.moveTo(x, NY - 4); ctx.lineTo(x + 18, NY - 34); ctx.stroke(); }
    ctx.restore(); }
  // змейка знаков (справа налево)
  const stops = [[960, 960, V('a5') + .5], [960, NX(2), V('a5') + .5], [NX(2), NX(0), V('a5') + 2.8], [NX(0), NX(-2), V('a6') + 3.2], [NX(-2), 120, V('a7') + .3]];
  let xCur = 960;
  for (let i = 1; i < stops.length; i++) { const [a, b, at] = stops[i]; const k = ease(seg(t, at, at + 1.2)); if (k > 0) xCur = lerp(a, b, k); }
  if (t > V('a5') + .5) {
    ctx.save(); ctx.strokeStyle = PURPLE; ctx.lineWidth = 6; ctx.beginPath();
    for (let x = 960; x >= xCur; x -= 4) { const y = snakeY(x); x === 960 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
  }
  const signs = [[(NX(2) + 960) / 2, '+', V('a5') + 1.2], [(NX(0) + NX(2)) / 2, '−', V('a5') + 3.6], [(NX(-2) + NX(0)) / 2, '−', V('a6') + 4.0], [(120 + NX(-2)) / 2, '+', V('a7') + 1.1]];
  for (const [x, s, at] of signs) { const k = appear(t, at); if (k <= 0) continue; const up = s === '+';
    sym(s, x, up ? NY - 110 : NY + 150, 80, clamp(k), up ? '#1fbf6a' : '#ff4f5e'); }
  // точки
  const pts = [[-2, V('a4') + 1.2], [0, V('a4') + 1.6], [2, V('a4') + 2.0]];
  for (const [v, at] of pts) { const k = appear(t, at); if (k <= 0) continue;
    const hot = v === 0 && (t > V('a6') && t < V('a6') + 4);
    ctx.save(); ctx.translate(NX(v), NY); ctx.scale(k * (hot ? 1 + .25 * Math.sin(t * 10) : 1), k * (hot ? 1 + .25 * Math.sin(t * 10) : 1));
    ctx.fillStyle = '#fff'; ctx.strokeStyle = hot ? '#ff4f5e' : INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    text(String(v).replace('-', '−'), NX(v), NY + 70, 48, INK); }
  // подсказка у нуля
  const hk = win(t, V('a6') + 1.2, V('a7') + .5);
  if (hk > 0) { ctx.save(); ctx.globalAlpha *= hk; formulaCard('x^2: чётная степень → знак тот же', 1120, appear(t, V('a6') + 1.2), '#efe3ff', 40); ctx.restore(); }
  // мышеловки
  const trapK = win(t, V('a3') + 1.0, V('a4') + .2);
  if (trapK > 0) { ctx.save(); ctx.globalAlpha *= trapK; mousetrap(540, 1150, 1, seg(t, V('a3') + 4.2, V('a3') + 4.7), 'деление на 0', appear(t, V('a3') + 1.0)); ctx.restore(); }
  // ответ
  const ansK = seg(t, V('a8') + 1.2, V('a8') + 1.7);
  if (ansK > 0) formulaCard('x ∈ (−∞; −2) ∪ (2; +∞)', 1170, ansK, '#e9fff1', 54);
  ctx.restore();
}

// ===================== ЛОВУШКА 2: √(−72 − 17x) = −x =====================
function sceneTrap2(t) {
  const A = win(t, S.t2, S.sheet); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const fk = appear(t, V('c1') + .4);
  const hot = t > V('c2') + 3 && t < V('c3');
  if (fk > 0) { ctx.save(); ctx.translate(W / 2, 470); ctx.scale(fk, fk);
    const r = rootExpr('−72 − 17x', '= −x', 0, 0, 68);
    if (hot) { ctx.strokeStyle = '#ff4f5e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(r.restX + 40, -22, 75, 56, 0, 0, 7); ctx.stroke(); }
    ctx.restore(); }
  // условие
  const ck = seg(t, V('c2') + 4.5, V('c2') + 5);
  if (ck > 0) formulaCard('−x ≥ 0   ⇒   x ≤ 0', 615, ck, '#ffe1e5', 50);
  // возводим в квадрат
  const sk = seg(t, V('c3') + 1.8, V('c3') + 2.3);
  if (sk > 0) { ctx.save(); ctx.globalAlpha *= sk; drawFormula('−72 − 17x = x^2', W / 2, 770, 62); ctx.restore(); }
  const qk = seg(t, V('c4') + 1.5, V('c4') + 2);
  if (qk > 0) { ctx.save(); ctx.globalAlpha *= qk; drawFormula('x^2 + 17x + 72 = 0', W / 2, 880, 62); ctx.restore(); }
  // корни
  const roots = [['x = −8', 330, V('c4') + 5.3], ['x = −9', 750, V('c4') + 6.0]];
  for (const [s, x, at] of roots) { const k = appear(t, at); if (k <= 0) continue; badge2(s, x, 1010, 54, '#fff', clamp(k)); check(x + 165, 990, appear(t, V('c5') + 2.6 + (x > 500 ? .4 : 0))); }
  // ловушка: «выкинуть отрицательные»
  const trapK = win(t, V('c6'), V('c7') + .3);
  if (trapK > 0) { ctx.save(); ctx.globalAlpha *= trapK; mousetrap(540, 1180, 1, seg(t, V('c6') + 4.0, V('c6') + 4.5), 'выкинуть x < 0', appear(t, V('c6'))); ctx.restore(); }
  const vk = seg(t, V('c7') + .5, V('c7') + 1);
  if (vk > 0) formulaCard('x = −8:  √64 = 8 = −(−8)  ✓', 1180, vk, '#e9fff1', 46);
  ctx.restore();
}

// ===================== шпаргалка =====================
function sheet(t) {
  const A = win(t, S.sheet, S.end + 2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const rows = [
    ['знаменатель ≠ 0 → точку выкалываем', '#ffe1e5', 40],
    ['чётная степень → знак не меняется', '#efe3ff', 40],
    ['√A = B   ⇒   B ≥ 0', '#e9f2ff', 56],
    ['корень всегда ≥ 0', '#e9fff1', 52],
  ];
  rows.forEach(([f, bg, size], i) => {
    const k = seg(t, S.sheet + .3 + i * .35, S.sheet + .8 + i * .35); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, 470 + i * 200); const e = easeOutBack(k); ctx.scale(e, e); ctx.rotate((i % 2 ? 1 : -1) * .012);
    rrect(-470, -80, 940, 140, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    drawFormula(f, 0, 14, size, { color: INK }); ctx.restore();
  });
  ctx.restore();
}
