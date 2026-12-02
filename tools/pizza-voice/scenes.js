// ===================== пицца =====================
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const PEP = (() => { const r = rng(17); return Array.from({ length: 60 }, () => [r(), r()]); })();
function sliceShape(cx, cy, r, a0, a1) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.closePath(); }
// один кусок (рисуется в своей системе координат: центр пиццы в (0,0))
function drawSlice(r, a0, a1, seed = 0) {
  ctx.lineJoin = 'round';
  sliceShape(0, 0, r, a0, a1); ctx.fillStyle = '#d98b3a'; ctx.fill();               // корочка
  sliceShape(0, 0, r * .86, a0, a1); ctx.fillStyle = '#ffd25e'; ctx.fill();         // сыр
  ctx.save(); sliceShape(0, 0, r * .84, a0, a1); ctx.clip();
  ctx.fillStyle = '#ffe48a'; for (let i = 0; i < 6; i++) { const u = PEP[(seed * 7 + i) % 60]; const a = lerp(a0, a1, u[0]), d = r * (.25 + .5 * u[1]); ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * .08, r * .05, a, 0, 7); ctx.fill(); }
  for (let i = 0; i < 3; i++) { const u = PEP[(seed * 5 + i * 3 + 11) % 60]; const a = lerp(a0 + .12, a1 - .12, u[0]), d = r * (.3 + .4 * u[1]);
    ctx.fillStyle = '#d6402f'; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, r * .085, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(Math.cos(a) * d - r * .02, Math.sin(a) * d - r * .02, r * .03, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#4caf50'; const u = PEP[(seed * 3 + 29) % 60]; const a = lerp(a0, a1, .5), d = r * (.55 + .2 * u[1]); ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * .05, r * .025, a + 1, 0, 7); ctx.fill();
  ctx.restore();
  sliceShape(0, 0, r, a0, a1); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
}
const sliceAng = (n, i) => [-Math.PI / 2 + i * Math.PI * 2 / n, -Math.PI / 2 + (i + 1) * Math.PI * 2 / n];
// пицца: n частей, k кусков на месте; o.pop(i) → масштаб появления, o.gone(i) → убран кусок, o.hl(i) → подсветка
function drawPizza(cx, cy, r, n, k, o = {}) {
  // тарелка и пунктир пустых мест
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r * 1.12, 0, 7); ctx.fill(); ctx.stroke();
  ctx.setLineDash([10, 9]); ctx.strokeStyle = 'rgba(29,26,43,.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) { const [a0, a1] = sliceAng(n, i); sliceShape(0, 0, r, a0, a1); ctx.stroke(); }
  ctx.setLineDash([]);
  for (let i = 0; i < k; i++) {
    if (o.gone && o.gone(i)) continue;
    const s = o.pop ? o.pop(i) : 1; if (s <= 0) continue;
    const [a0, a1] = sliceAng(n, i), am = (a0 + a1) / 2;
    ctx.save(); const off = o.hl && o.hl(i) ? r * .12 : 0; ctx.translate(Math.cos(am) * off, Math.sin(am) * off); ctx.scale(s, s);
    drawSlice(r, a0, a1, i + n); ctx.restore();
  }
  ctx.restore();
}
function frac(n, d, x, y, size, col = INK) {
  const w = Math.max(formulaWidth(String(n), size), formulaWidth(String(d), size)) + 24;
  text(String(n), x, y - size * .18, size, col); ctx.fillStyle = col; rrect(x - w / 2, y - size * .02, w, size * .1, 4); ctx.fill(); text(String(d), x, y + size * .9, size, col);
}
function signBubble(s, x, y, k, col = '#ff7a59') {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(Math.sin(performance.now ? 0 : 0) * .1);
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); ctx.stroke();
  text(s, 0, 30, 92, '#fff'); ctx.restore();
}
function ruleCard(str, y, k, bg = '#fff6c9', size = 42) {
  if (k <= 0) return; ctx.save(); ctx.translate(W / 2, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(-.015);
  ctx.font = `900 ${size}px ${SANS}`; const w = Math.min(960, ctx.measureText(str).width + 70);
  rrect(-w / 2, -size * 1.1, w, size * 1.7, 28); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  text(str, 0, size * .32, size, INK); ctx.restore();
}
function crown(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(k); ctx.scale(e, e); ctx.rotate(Math.sin(Date.now ? 0 : 0));
  ctx.fillStyle = '#ffd21f'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, 25); ctx.lineTo(-55, -25); ctx.lineTo(-25, 0); ctx.lineTo(0, -35); ctx.lineTo(25, 0); ctx.lineTo(55, -25); ctx.lineTo(50, 25); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }

// ===================== ИНТРО =====================
function sceneIntro(t) {
  const A = win(t, .5, S.r1); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  // большая пицца крутится, кусочки появляются
  ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(t * .25);
  drawPizza(0, 0, 300, 8, 8, { pop: i => appear(t, .8 + i * .15) });
  ctx.restore();
  // подписи частей дроби (во второй реплике)
  const k1 = seg(t, V('b1') + 2.2, V('b1') + 2.7), k2 = seg(t, V('b1') + 4.6, V('b1') + 5.1);
  if (k1 > 0) { ctx.save(); ctx.globalAlpha *= k1; ruleCard('знаменатель = на сколько частей режем', 1190, k1, '#e3f0ff', 38); ctx.restore(); }
  if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; ruleCard('числитель = сколько кусочков взяли', 400, k2, '#ffe9d6', 38); ctx.restore(); }
  ctx.restore();
}

// ===================== ПРАВИЛО 1: одинаковые знаменатели =====================
function scene1(t) {
  const A = win(t, S.r1, S.r2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = V('p1') + 1;
  drawPizza(290, 720, 190, 8, 6, { pop: i => appear(t, t0 + i * .2) });
  drawPizza(790, 720, 190, 8, 7, { pop: i => appear(t, t0 + .1 + i * .2) });
  frac(6, 8, 290, 1010, 80); frac(7, 8, 790, 1010, 80);
  // счёт кусочков
  const ck = seg(t, V('p2') + .5, V('p2') + 1);
  if (ck > 0) { ctx.save(); ctx.globalAlpha *= ck; text('6 кусочков', 290, 470, 40, '#e0703a'); text('7 кусочков', 790, 470, 40, '#1fbf6a'); ctx.restore(); }
  signBubble('<', 540, 1000, appear(t, V('p2') + 2.4));
  crown(790, 500, appear(t, V('p2') + 2.6));
  ruleCard('знаменатели равны → больше числитель — больше дробь', 1215, seg(t, V('p2') + 4, V('p2') + 4.5), '#fff6c9', 34);
  ctx.restore();
}

// ===================== ПРАВИЛО 2: правильная и неправильная =====================
function scene2(t) {
  const A = win(t, S.r2, S.r3); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = V('q1') + .6;
  drawPizza(250, 700, 170, 7, 5, { pop: i => appear(t, t0 + i * .18) });
  drawPizza(640, 640, 125, 10, 10, { pop: i => appear(t, t0 + .4 + i * .1) });
  drawPizza(890, 760, 125, 10, 1, { pop: i => appear(t, t0 + 1.6) });
  text('+', 765, 720, 80, INK);
  frac(5, 7, 250, 1010, 80); frac(11, 10, 760, 1010, 80);
  const lk = seg(t, V('q2') + 1.2, V('q2') + 1.7);
  if (lk > 0) { ctx.save(); ctx.globalAlpha *= lk; text('меньше целой', 250, 450, 38, '#e0703a'); text('целая пицца!', 640, 470, 38, '#1fbf6a'); text('+ кусочек', 890, 600, 34, '#1fbf6a'); ctx.restore(); }
  signBubble('<', 500, 1000, appear(t, V('q2') + 4.2));
  ruleCard('неправильная дробь всегда больше правильной', 1215, seg(t, V('q2') + 5.6, V('q2') + 6.1), '#fff6c9', 36);
  ctx.restore();
}

// ===================== ПРАВИЛО 3: одинаковые числители =====================
function scene3(t) {
  const A = win(t, S.r3, S.r4); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = V('r1') + .5;
  const out = ease(seg(t, V('r1') + 3.8, V('r1') + 4.8));
  drawPizza(290, 650, 170, 8, 1, { pop: () => appear(t, t0), hl: () => out > 0 });
  drawPizza(790, 650, 170, 10, 1, { pop: () => appear(t, t0 + .3), hl: () => out > 0 });
  frac(1, 8, 290, 920, 70); frac(1, 10, 790, 920, 70);
  // кусочки выезжают крупно для сравнения
  if (out > 0) {
    for (const [cx, n] of [[290, 8], [790, 10]]) { const [a0, a1] = sliceAng(n, 0);
      ctx.save(); ctx.globalAlpha *= out; ctx.translate(cx - 60, 1060 - out * 10); ctx.rotate(Math.PI / 2 - (a0 + a1) / 2 - Math.PI / 2 + .0); ctx.scale(.9, .9);
      ctx.translate(0, -0); ctx.restore(); }
    text('кусок крупнее!', 290, 470, 40, '#1fbf6a', {});
  }
  signBubble('>', 540, 910, appear(t, V('r2') + .4));
  const k2 = seg(t, V('r2') + 6.2, V('r2') + 6.7);
  if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; frac(3, 5, 420, 1080, 50); text('>', 540, 1100, 60, '#ff7a59'); frac(3, 7, 660, 1080, 50); ctx.restore(); }
  ruleCard('числители равны → больше та, где знаменатель меньше', 1225, seg(t, V('r2') + 2.6, V('r2') + 3.1), '#fff6c9', 33);
  ctx.restore();
}

// ===================== ПРАВИЛО 4: не хватает одного кусочка =====================
const MOUTH = { x: 255, y: 1640 };
function scene4(t) {
  const A = win(t, S.r4, S.sheet); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = V('s1') + .8;
  const eat1 = seg(t, V('s2') + .8, V('s2') + 2.0), eat2 = seg(t, V('s2') + 2.6, V('s2') + 3.8);
  // сначала целые пиццы, потом один кусок «улетает» в рот
  const P = [[290, 680, 8, eat1], [790, 680, 10, eat2]];
  for (const [cx, cy, n, e] of P) {
    drawPizza(cx, cy, 180, n, n, { pop: i => appear(t, t0 + i * .1), gone: i => i === n - 1 && (t > V('s1') + 4.5) });
    if (t > V('s1') + 4.5 && e < 1) { // летящий кусок
      const [a0, a1] = sliceAng(n, n - 1); const k = ease(e);
      const x = lerp(cx, MOUTH.x, k), y = lerp(cy, MOUTH.y, k) - Math.sin(Math.PI * e) * 250;
      ctx.save(); ctx.translate(x, y); ctx.rotate(e * 5); ctx.scale(lerp(1, .3, k), lerp(1, .3, k)); drawSlice(180, a0, a1, n); ctx.restore();
    }
  }
  frac(7, 8, 290, 960, 70); frac(9, 10, 790, 960, 70);
  const ek = seg(t, V('s2') + 4.4, V('s2') + 4.9);
  if (ek > 0) { ctx.save(); ctx.globalAlpha *= ek; text('съел 1/8', 290, 450, 40, '#ff4f5e'); text('съел 1/10', 790, 450, 40, '#1fbf6a'); text('(меньше!)', 790, 495, 32, '#1fbf6a'); ctx.restore(); }
  signBubble('<', 540, 950, appear(t, V('s2') + 7.2));
  crown(790, 520, appear(t, V('s2') + 7.4));
  const k3 = seg(t, V('s3') + .3, V('s3') + .8);
  if (k3 > 0) { ctx.save(); ctx.globalAlpha *= k3; frac(10, 11, 410, 1110, 48); text('<', 540, 1130, 60, '#ff7a59'); frac(13, 14, 670, 1110, 48); ctx.restore(); }
  ruleCard('съели меньше → осталось больше', 1240, seg(t, V('s3') + 4, V('s3') + 4.5), '#fff6c9', 40);
  ctx.restore();
}

// ===================== шпаргалка =====================
function sheet(t) {
  const A = win(t, S.sheet, S.end + 2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const rows = [
    ['1. одинаковые знаменатели → больше числитель', '#ffe9d6'],
    ['2. неправильная > правильной', '#e3f0ff'],
    ['3. одинаковые числители → меньше знаменатель', '#efe3ff'],
    ['4. не хватает 1 куска → смотрим, что съели', '#e9fff1'],
  ];
  rows.forEach(([f, bg], i) => {
    const k = seg(t, S.sheet + .4 + i * .5, S.sheet + .9 + i * .5); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, 460 + i * 190); const e = easeOutBack(k); ctx.scale(e, e); ctx.rotate((i % 2 ? 1 : -1) * .012);
    rrect(-470, -75, 940, 130, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    text(f, 0, 12, 34, INK); ctx.restore();
  });
  ctx.save(); ctx.translate(W / 2, 1210); ctx.rotate(t * .4); drawPizza(0, 0, 70, 8, 8); ctx.restore();
  ctx.restore();
}
