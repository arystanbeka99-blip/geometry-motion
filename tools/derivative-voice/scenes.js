// ===================== графики =====================
function box(X, Y, w, h, xmin, xmax, ymin, ymax) {
  return { X, Y, w, h, xmin, xmax, ymin, ymax,
    px: x => X + (x - xmin) / (xmax - xmin) * w, py: y => Y + h - (y - ymin) / (ymax - ymin) * h,
    sx: w / (xmax - xmin), sy: h / (ymax - ymin) };
}
function axes(B, k = 1, labels = ['x', 'y']) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = 'rgba(29,26,43,.75)'; ctx.fillStyle = 'rgba(29,26,43,.75)'; ctx.lineWidth = 4;
  const y0 = B.py(0), x0 = B.px(0);
  const arrow = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 18 * Math.cos(a - .4), y2 - 18 * Math.sin(a - .4)); ctx.lineTo(x2 - 18 * Math.cos(a + .4), y2 - 18 * Math.sin(a + .4)); ctx.fill(); };
  if (y0 >= B.Y && y0 <= B.Y + B.h) arrow(B.X, y0, B.X + B.w + 10, y0);
  if (x0 >= B.X && x0 <= B.X + B.w) arrow(x0, B.Y + B.h, x0, B.Y - 10);
  text(labels[0], B.X + B.w + 6, y0 + 40, 36, INK, { weight: 800 });
  if (x0 >= B.X) text(labels[1], x0 + 30, B.Y + 10, 36, INK, { weight: 800 });
  ctx.restore();
}
function curve(B, f, a, b, col, w = 8, k = 1) {
  if (k <= 0) return; const e = lerp(a, b, k);
  ctx.save(); ctx.beginPath(); ctx.rect(B.X - 20, B.Y - 30, B.w + 40, B.h + 60); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i <= 160; i++) { const x = lerp(a, e, i / 160); const X = B.px(x), Y = B.py(f(x)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
  ctx.stroke(); ctx.restore();
}
function lineThrough(B, x0, y0, m, col, w = 6, dash) {
  ctx.save(); ctx.beginPath(); ctx.rect(B.X - 10, B.Y - 20, B.w + 20, B.h + 40); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash);
  const xa = B.xmin - 1, xb = B.xmax + 1;
  ctx.beginPath(); ctx.moveTo(B.px(xa), B.py(y0 + m * (xa - x0))); ctx.lineTo(B.px(xb), B.py(y0 + m * (xb - x0))); ctx.stroke(); ctx.restore();
}
function dot(x, y, col, r = 16) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function badge(str, x, y, size, bg, k = 1, rot = -.03, col = '#fff') {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(rot);
  ctx.font = `900 ${size}px ${SANS}`; const w = Math.max(formulaWidth(str, size), 10) + size * 1.1;
  rrect(-w / 2, -size * .95, w, size * 1.5, size * .6); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  drawFormula(str, 0, size * .32, size, { color: col }); ctx.restore();
}
const fmtN = v => (v > 0.005 ? '+' : v < -0.005 ? '−' : '') + Math.abs(v).toFixed(2).replace('.', ',');
const signCol = v => v > .05 ? '#1fbf6a' : v < -.05 ? '#ff4f5e' : '#8a8aa0';

// ===================== ИНТРО: спидометр =====================
function sceneIntro(t) {
  const A = win(t, .8, S.ride); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const k = easeOutBack(seg(t, 1, 1.6));
  ctx.translate(W / 2, 800); ctx.scale(k, k);
  // спидометр
  ctx.lineWidth = 34; ctx.lineCap = 'butt';
  const cols = ['#ff4f5e', '#ffb02e', '#ffe14d', '#7be04a', '#1fbf6a'];
  for (let i = 0; i < 5; i++) { ctx.strokeStyle = cols[i]; ctx.beginPath(); ctx.arc(0, 0, 260, Math.PI + i * Math.PI / 5, Math.PI + (i + 1) * Math.PI / 5); ctx.stroke(); }
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 282, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 238, Math.PI, 0); ctx.stroke();
  const ang = Math.PI * (1.15 + .7 * (.5 + .5 * Math.sin(t * 2.3) * Math.sin(t * .7 + 1)));
  ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 220, Math.sin(ang) * 220); ctx.stroke();
  dot(0, 0, '#ff7a59', 24);
  drawFormula('f′(x) = ?', 0, 190, 110, { color: PURPLE });
  text('скорость изменения', 0, 300, 52, '#e0703a');
  ctx.restore();
}

// ===================== СЦЕНА А: санки по горкам =====================
const fA = x => Math.sin(x), dA = x => Math.cos(x);
function sledX(t) {
  if (t < V('a2')) return .15;
  if (t < V('a3')) return lerp(.15, 1.45, ease(seg(t, V('a2'), VE('a2'))));
  if (t < V('a4')) return lerp(1.45, Math.PI / 2, ease(seg(t, V('a3'), V('a3') + .8)));
  if (t < V('a5')) return lerp(Math.PI / 2, 4.4, Math.pow(seg(t, V('a4'), V('a4') + 2.8), 1.7));
  return lerp(4.4, 3 * Math.PI / 2, ease(seg(t, V('a5'), V('a5') + 1.2)));
}
function sceneRide(t) {
  const A = win(t, S.ride, S.secant); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const B = box(90, 470, 900, 640, -.3, 2 * Math.PI + .3, -1.35, 1.6);
  axes(B, seg(t, S.ride, S.ride + .5), ['x', 'y']);
  // снежная горка: заливка под графиком
  const gk = seg(t, S.ride + .2, S.ride + 1.6);
  if (gk > 0) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(B.px(B.xmin), B.Y + B.h + 30);
    for (let i = 0; i <= 120; i++) { const x = lerp(B.xmin, B.xmax, i / 120); ctx.lineTo(B.px(x), B.py(fA(x))); }
    ctx.lineTo(B.px(B.xmax), B.Y + B.h + 30); ctx.closePath(); ctx.globalAlpha *= gk * .6;
    const g = ctx.createLinearGradient(0, B.Y, 0, B.Y + B.h); g.addColorStop(0, '#dff0ff'); g.addColorStop(1, '#a9cdf5'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    curve(B, fA, B.xmin, B.xmax, '#5c6fae', 10, gk);
    text('y = f(x)', B.px(5.6), B.py(.75), 44, '#5c6fae');
  }
  // цветной след: зелёный — растёт, красный — убывает
  const sx = sledX(t);
  if (t > V('a2')) {
    ctx.save(); ctx.lineWidth = 14; ctx.lineCap = 'round';
    const N = 90; for (let i = 0; i < N; i++) { const x1 = lerp(.15, sx, i / N), x2 = lerp(.15, sx, (i + 1) / N);
      ctx.strokeStyle = signCol(dA((x1 + x2) / 2)); ctx.beginPath(); ctx.moveTo(B.px(x1), B.py(fA(x1))); ctx.lineTo(B.px(x2), B.py(fA(x2))); ctx.stroke(); }
    ctx.restore();
  }
  // касательная у вершины
  if (t > V('a3')) { const k = win(t, V('a3') + .6, V('a4') + .2); ctx.save(); ctx.globalAlpha *= k; lineThrough(B, Math.PI / 2, 1, 0, '#8a8aa0', 6, [16, 12]); ctx.restore(); }
  // санки с маленьким Барсиком
  const m = dA(sx), ang = Math.atan2(-m * B.sy, B.sx);
  const SX = B.px(sx), SY = B.py(fA(sx));
  ctx.save(); ctx.translate(SX, SY); ctx.rotate(ang);
  ctx.translate(0, -10);
  drawBarsik(t, 0, { x: 0, y: -12, s: .24, still: true });
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#ff7a59';
  rrect(-60, -16, 120, 18, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-58, 8); ctx.lineTo(60, 8); ctx.quadraticCurveTo(80, 8, 76, -10); ctx.stroke();
  ctx.restore();
  // снежная пыль при спуске
  if (t > V('a4') && t < V('a5') + .5) { const r = rng(Math.floor(t * 20)); for (let i = 0; i < 8; i++) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(SX - 40 - r() * 80, SY - r() * 50, 4 + r() * 8, 0, 7); ctx.fill(); } }
  // показатель производной
  const ik = seg(t, V('a2') - .3, V('a2') + .2);
  if (ik > 0) {
    const v = Math.abs(m) < .03 ? 0 : m;
    ctx.save(); ctx.globalAlpha *= ik; ctx.translate(250, 420);
    rrect(-170, -70, 340, 120, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = signCol(v); ctx.stroke();
    drawFormula('f′ = ' + fmtN(v), 0, 16, 56, { color: signCol(v) });
    ctx.restore();
    const arrow = v > .05 ? '↗ растёт' : v < -.05 ? '↘ убывает' : '→ вершина';
    text(arrow, 780, 435, 54, signCol(v));
  }
  if (t > V('a5') + .5) badge('f′ = крутизна', W / 2, 1230, 54, '#ffe14d', seg(t, V('a5') + .5, V('a5') + 1), -.03, INK);
  ctx.restore();
}

// ===================== СЦЕНА Б: секущая → касательная =====================
const fP = x => x * x;
function hAt(t) {
  if (t < V('b3')) return 1.6;
  return lerp(1.6, 0, ease(seg(t, V('b3') + .3, V('b4'))));
}
function sceneSecant(t) {
  const A = win(t, S.secant, S.parab); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const B = box(130, 420, 820, 700, -.7, 3.0, -.6, 8.2);
  axes(B, seg(t, S.secant, S.secant + .5));
  curve(B, fP, -.7, 2.86, '#5c6fae', 9, seg(t, S.secant + .2, S.secant + 1.4));
  const x0 = 1, h = hAt(t), x1 = x0 + h, y0 = fP(x0), y1 = fP(x1);
  const pk = seg(t, V('b1') + 1.5, V('b1') + 2), qk = seg(t, V('b1') + 2.2, V('b1') + 2.7), lk = seg(t, V('b1') + 3.5, V('b1') + 4.2);
  const tangent = h < .02;
  const slope = h < 1e-4 ? 2 : (y1 - y0) / h;
  if (lk > 0) { ctx.save(); ctx.globalAlpha *= lk; lineThrough(B, x0, y0, slope, tangent ? '#1fbf6a' : '#ff7a59', 7); ctx.restore(); }
  // треугольник Δx, Δy
  const tk = seg(t, V('b2'), V('b2') + .6) * (1 - seg(t, V('b4') - .3, V('b4')));
  if (tk > 0 && h > .05) {
    ctx.save(); ctx.globalAlpha *= tk; ctx.lineWidth = 6; ctx.setLineDash([14, 10]);
    ctx.strokeStyle = PINK; ctx.beginPath(); ctx.moveTo(B.px(x0), B.py(y0)); ctx.lineTo(B.px(x1), B.py(y0)); ctx.stroke();
    ctx.strokeStyle = BLUE; ctx.beginPath(); ctx.moveTo(B.px(x1), B.py(y0)); ctx.lineTo(B.px(x1), B.py(y1)); ctx.stroke(); ctx.setLineDash([]);
    if (h > .35) { text('Δx', (B.px(x0) + B.px(x1)) / 2, B.py(y0) + 52, 46, PINK); text('Δy', B.px(x1) + 54, (B.py(y0) + B.py(y1)) / 2 + 16, 46, BLUE); }
    ctx.restore();
  }
  if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk; dot(B.px(x0), B.py(y0), PINK, 17); ctx.restore(); }
  if (qk > 0 && !tangent) { ctx.save(); ctx.globalAlpha *= qk; dot(B.px(x1), B.py(y1), BLUE, 15); ctx.restore(); }
  // значение наклона
  const sk = seg(t, V('b2') + 1.5, V('b2') + 2);
  if (sk > 0) {
    ctx.save(); ctx.globalAlpha *= sk; ctx.translate(330, 480);
    rrect(-200, -70, 400, 120, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = tangent ? '#1fbf6a' : '#ff7a59'; ctx.stroke();
    drawFormula((tangent ? 'f′(1) = ' : 'Δy/Δx = ') + slope.toFixed(2).replace('.', ','), 0, 16, 50, { color: INK });
    ctx.restore();
  }
  if (t > V('b3') && !tangent) text('Δx → 0', 800, 540, 54, PURPLE);
  if (tangent) badge('касательная!', 760, 560, 52, '#1fbf6a', seg(t, V('b4'), V('b4') + .5));
  // формула предела
  const fk = seg(t, V('b5'), V('b5') + .6);
  if (fk > 0) { ctx.save(); ctx.translate(W / 2, 1220); const e = easeOutBack(fk); ctx.scale(e, e);
    rrect(-430, -90, 860, 150, 36); ctx.fillStyle = '#fffbe0'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    drawFormula("f′(x) = lim", -95, 10, 64, { color: INK });
    text('Δx→0', 95, 55, 30, PURPLE);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(215, -2); ctx.lineTo(345, -2); ctx.stroke();
    text('Δy', 280, -20, 54, BLUE); text('Δx', 280, 50, 54, PINK);
    ctx.restore(); }
  ctx.restore();
}

// ===================== СЦЕНА В: y = x² и её производная 2x =====================
function tanX(t) {
  const c2 = V('c2'), c3 = V('c3'), c4 = V('c4'), c5 = V('c5');
  if (t < c3) return lerp(1, 2, ease(seg(t, c2 + 2.4, c2 + 3.4)));
  if (t < c4) return lerp(2, -1, ease(seg(t, c3, c3 + 1.3)));
  if (t < c5) { if (t < c4 + .6) return lerp(-1, -2, ease(seg(t, c4, c4 + .6))); return lerp(-2, 2, ease(seg(t, c4 + .6, c4 + 4.2))); }
  return lerp(2, 0, ease(seg(t, c5 - .2, c5 + 1.2)));
}
function sceneParab(t) {
  const A = win(t, S.parab, S.sheet); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const T = box(130, 400, 820, 400, -2.3, 2.3, -.4, 5.4);
  const D = box(130, 880, 820, 380, -2.3, 2.3, -4.8, 4.8);
  axes(T, seg(t, S.parab, S.parab + .5));
  curve(T, fP, -2.3, 2.3, '#5c6fae', 9, seg(t, V('c1'), V('c1') + 1.4));
  text('y = x²', T.px(-1.75), T.py(4.3), 48, '#5c6fae');
  const dk = seg(t, V('c2'), V('c2') + .6);
  if (dk > 0) { axes(D, dk, ['x', 'y′']); ctx.save(); ctx.globalAlpha *= dk; text('производная', D.px(-1.55), D.py(3.6), 36, '#e0703a'); ctx.restore(); }
  if (t < V('c2')) { ctx.restore(); return; }
  const x = tanX(t), m = 2 * x;
  lineThrough(T, x, fP(x), m, '#1fbf6a', 7);
  dot(T.px(x), T.py(fP(x)), PINK, 15);
  // связь: значение наклона падает на нижний график
  ctx.save(); ctx.setLineDash([10, 10]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(155,77,255,.7)';
  ctx.beginPath(); ctx.moveTo(T.px(x), T.py(fP(x)) + 20); ctx.lineTo(D.px(x), D.py(m)); ctx.stroke(); ctx.restore();
  // точки производной
  const visited = [[1, V('c2') + .9], [2, V('c2') + 3.4], [-1, V('c3') + 1.3]];
  for (const [vx, at] of visited) if (t > at) { const k = easeOutBack(seg(t, at, at + .4)); dot(D.px(vx), D.py(2 * vx), '#e0703a', 13 * k); }
  // прямая 2x рисуется при проходе
  if (t > V('c4') + .6) {
    const xe = t < V('c5') ? tanX(t) : 2;
    curve(D, z => 2 * z, -2, Math.max(-2, xe), '#e0703a', 8, 1);
  }
  dot(D.px(x), D.py(m), '#e0703a', 15);
  // подпись наклона
  ctx.save(); ctx.translate(T.px(x) + (x > 0 ? -190 : 190), T.py(fP(x)) - 40);
  rrect(-150, -48, 300, 80, 24); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1fbf6a'; ctx.stroke();
  drawFormula('наклон ' + (m < -.005 ? '−' : '') + Math.abs(m).toFixed(1).replace('.', ','), 0, 8, 38, { color: INK });
  ctx.restore();
  if (t > V('c4') + 1) badge('(x^2)′ = 2x', 780, 1225, 54, '#e0703a', seg(t, V('c4') + 1, V('c4') + 1.5));
  // Барсик валяется на дне ямки
  if (t > V('c5') + .8) {
    const k = easeOutBack(seg(t, V('c5') + .8, V('c5') + 1.4));
    ctx.save(); ctx.translate(T.px(0), T.py(0) - 4); ctx.rotate(-1.35 + Math.sin(t * 6) * .12); ctx.scale(k, k);
    drawBarsik(t, 0, { x: 40, y: 0, s: .2, still: true }); ctx.restore();
    const r = rng(Math.floor(t * 12)); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(T.px(0) + (r() - .5) * 140, T.py(0) - r() * 60, 4 + r() * 6, 0, 7); ctx.fill(); }
    badge('f′ = 0', T.px(0) + 230, T.py(0) - 60, 44, '#8a8aa0', k);
  }
  ctx.restore();
}

// ===================== шпаргалка =====================
function sheet(t) {
  const A = win(t, S.sheet, S.end + 2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const rows = [
    ['f′ — скорость изменения f', '#ffe9d6', 50],
    ['(x^2)′ = 2x     (x^3)′ = 3x^2', '#ffe1ea', 54],
    ['(x^n)′ = n·x^{n−1}', '#efe3ff', 60],
    ['(C)′ = 0      (kx + b)′ = k', '#dff3ff', 54],
  ];
  rows.forEach(([f, bg, size], i) => {
    const k = seg(t, S.sheet + .4 + i * .45, S.sheet + .9 + i * .45); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, 460 + i * 175); const e = easeOutBack(k); ctx.scale(e, e); ctx.rotate((i % 2 ? 1 : -1) * .012);
    rrect(-460, -80, 920, 130, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    drawFormula(f, 0, 12, size, { color: INK }); ctx.restore();
  });
  const k = seg(t, V('e2'), V('e2') + .6);
  if (k > 0) {
    ctx.save(); ctx.globalAlpha *= k;
    text('f′ > 0  ↗ растёт', W / 2, 1150, 46, '#1fbf6a');
    text('f′ < 0  ↘ убывает', W / 2, 1210, 46, '#ff4f5e');
    text('f′ = 0  вершина или ямка', W / 2, 1270, 46, '#6a6a80');
    ctx.restore();
  }
  ctx.restore();
}
