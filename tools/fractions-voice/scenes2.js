// ===================== эффекты «ВАУ» =====================
function wow(x, y, k, str = 'ВАУ!', col = '#ff4f8a', s = 1) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .65) / .35); const e = easeOutBack(clamp(k * 2.4)) * s; ctx.scale(e, e); ctx.rotate(-.12 + k * .2);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, rr = i % 2 ? 125 : 82; ctx.lineTo(Math.cos(a) * rr * 1.35, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  text(str, 0, 26, 76, col, { stroke: INK, strokeW: 12 }); ctx.restore();
  // искры
  const r = rng(Math.floor(x + y)); for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 140 + k * 260 * (r() + .4);
    ctx.save(); ctx.globalAlpha *= 1 - k; ctx.fillStyle = `hsl(${r() * 360},90%,60%)`; ctx.translate(x + Math.cos(a) * d * s, y + Math.sin(a) * d * s); ctx.rotate(a); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); }
}
// разрезы ножом: k — прогресс, n — число частей
function cuts(cx, cy, r, n, k) {
  if (k <= 0) return;
  const m = n % 2 === 0 ? n / 2 : n, per = 1 / m;
  for (let j = 0; j < m; j++) {
    const kk = clamp((k - j * per) / per); if (kk <= 0) continue;
    const a = -Math.PI / 2 + j * Math.PI * 2 / n;
    const x1 = cx - Math.cos(a) * r * (n % 2 === 0 ? 1 : 0), y1 = cy - Math.sin(a) * r * (n % 2 === 0 ? 1 : 0);
    const x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r;
    const ex = lerp(x1, x2, kk), ey = lerp(y1, y2, kk);
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke(); ctx.restore();
    if (kk < 1) knife(ex, ey, a);
  }
}
function knife(x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2 + .3);
  ctx.fillStyle = '#dfe6f2'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, -110); ctx.quadraticCurveTo(-10, -100, -14, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a4a26'; rrect(4, -170, 26, 62, 10); ctx.fill(); ctx.stroke(); ctx.restore();
}
function wholePizza(cx, cy, r, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r * 1.12, 0, 7); ctx.fill(); ctx.stroke();
  drawSlice(r, -Math.PI / 2, Math.PI * 1.5, 3); ctx.restore(); }
function tag(str, x, y, size, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k); text(str, x, y, size, col); ctx.restore(); }

// ===================== ИНТРО: вывеска пиццерии =====================
function sceneIntro(t) {
  const A = win(t, .5, S.dol); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const k = appear(t, .7, .6);
  ctx.save(); ctx.translate(W / 2, 470); ctx.scale(k, k); ctx.rotate(Math.sin(t * 2) * .03);
  rrect(-360, -90, 720, 160, 30); ctx.fillStyle = '#d6402f'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#d6402f'; }
  text('ПИЦЦЕРИЯ', 0, 10, 92, '#fff', { stroke: INK, strokeW: 10 }); text('у Барсика', 0, 58, 36, '#ffe14d'); ctx.restore();
  ctx.save(); ctx.translate(W / 2, 860); ctx.rotate(t * .3); wholePizza(0, 0, 230, appear(t, 1.4, .6)); ctx.restore();
  wow(W / 2, 700, seg(t, 1.0, 2.4));
  const k2 = seg(t, V('b1') + 3.5, V('b1') + 4);
  if (k2 > 0) { ruleCard('дробь = одна или несколько РАВНЫХ частей', 1200, k2, '#fff6c9', 38); }
  ctx.restore();
}

// ===================== ДОЛИ: 1/8, 1/4, 1/2 =====================
function sceneDol(t) {
  const A = win(t, S.dol, S.f); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const cx = 540, cy = 720, r = 250;
  let n = 8; if (t > V('d2') + .2) n = 4; if (t > V('d2') + 2.4) n = 2;
  const cutK = seg(t, V('d1') + 1.8, V('d1') + 3.6);
  if (n === 8 && cutK < 1) { wholePizza(cx, cy, r); cuts(cx, cy, r, 8, cutK); }
  else drawPizza(cx, cy, r, n, n, { hl: i => i === 0 && (n !== 8 || t > V('d1') + 4) });
  const labels = [[8, '1/8', 'доля', V('d1') + 4.4], [4, '1/4', 'четверть', V('d2') + .6], [2, '1/2', 'половина', V('d2') + 2.8]];
  labels.forEach(([nn, f, name, at], i) => { const k = appear(t, at); if (k <= 0) return;
    const x = 230 + i * 310, y = 1150, act = nn === n;
    ctx.save(); ctx.globalAlpha *= act ? 1 : .55; ctx.translate(x, y); ctx.scale(k, k);
    const [a, b] = f.split('/'); frac(a, b, -50, -20, 64); text(name, 60, 0, 36, act ? '#e0703a' : INK, {}); ctx.restore(); });
  wow(800, 470, seg(t, V('d1') + 4.4, V('d1') + 5.6), 'ДОЛЯ!');
  ctx.restore();
}

// ===================== 3/8 =====================
function sceneF(t) {
  const A = win(t, S.f, S.g); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const take = t > V('f1') + 7.2;
  drawPizza(330, 760, 220, 8, 8, { gone: i => take && i >= 3, hl: i => i < 3 && t > V('f1') + 7.2, pop: i => appear(t, S.f + .2 + i * .08) });
  // большая дробь со стрелками
  const fk = appear(t, V('f1') + 1);
  if (fk > 0) { ctx.save(); ctx.translate(800, 760); ctx.scale(fk, fk); frac(3, 8, 0, 0, 150); ctx.restore(); }
  const dk = seg(t, V('f1') + 2.4, V('f1') + 2.9), nk = seg(t, V('f1') + 5.4, V('f1') + 5.9);
  if (dk > 0) { ctx.save(); ctx.globalAlpha *= dk; ruleCard('8 — на сколько разрезали', 1060, dk, '#e3f0ff', 36); ctx.restore(); }
  if (nk > 0) { ctx.save(); ctx.globalAlpha *= nk; ruleCard('3 — сколько взяли', 440, nk, '#ffe9d6', 40); ctx.restore(); }
  wow(330, 560, seg(t, V('f1') + 7.4, V('f1') + 8.6), 'ВЗЯЛ 3!', '#1fbf6a', .8);
  ctx.restore();
}

// ===================== правильные и неправильные =====================
function sceneG(t) {
  const A = win(t, S.g, S.h); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const r = 125;
  // 7/8
  const k1 = appear(t, V('g1') + 2.0);
  if (k1 > 0) { drawPizza(200, 650, r, 8, 7, { pop: i => appear(t, V('g1') + 2 + i * .1) }); frac(7, 8, 200, 870, 64); tag('правильная', 200, 990, 34, '#1fbf6a', k1); }
  const k2 = appear(t, V('g2') + .8);
  if (k2 > 0) { drawPizza(540, 650, r, 8, 8, { pop: i => appear(t, V('g2') + .8 + i * .08) }); frac(8, 8, 540, 870, 64); tag('неправильная', 540, 990, 34, '#ff4f5e', seg(t, V('g2') + 4.8, V('g2') + 5.3)); }
  const k3 = appear(t, V('g3') + 1.0);
  if (k3 > 0) { drawPizza(840, 610, r * .8, 8, 8, { pop: i => appear(t, V('g3') + 1 + i * .06) });
    ctx.save(); ctx.translate(900, 790); const [a0, a1] = sliceAng(8, 0); ctx.scale(appear(t, V('g3') + 1.8), appear(t, V('g3') + 1.8)); ctx.rotate(.6); drawSlice(100, a0, a1, 9); ctx.restore();
    frac(9, 8, 840, 900, 64); tag('неправильная', 840, 1010, 34, '#ff4f5e', k3); }
  wow(540, 520, seg(t, V('g2') + 3.2, V('g2') + 4.6), 'ОДИН?!', '#ff4f5e', .8);
  wow(840, 520, seg(t, V('g3') + 2.6, V('g3') + 3.8), 'ВАУ!', '#ff4f8a', .8);
  ruleCard('числитель ≥ знаменателя → неправильная', 1180, seg(t, V('g3') + 5.4, V('g3') + 5.9), '#fff6c9', 38);
  ctx.restore();
}

// ===================== египетские дроби =====================
function sceneH(t) {
  const A = win(t, S.h, S.k); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  // пустыня и пирамиды
  const pk = appear(t, S.h + .3);
  ctx.save(); ctx.translate(W / 2, 760); ctx.scale(pk, pk);
  ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(330, -300, 60, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2c46d'; ctx.fillRect(-470, 80, 940, 120);
  for (const [x, s, c1, c2] of [[-180, 1.3, '#e8a948', '#c98a2e'], [120, 1, '#efb553', '#cf9236'], [330, .7, '#e8a948', '#c98a2e']]) {
    ctx.fillStyle = c1; ctx.beginPath(); ctx.moveTo(x - 160 * s, 80); ctx.lineTo(x, 80 - 220 * s); ctx.lineTo(x, 80); ctx.fill();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.moveTo(x, 80 - 220 * s); ctx.lineTo(x + 160 * s, 80); ctx.lineTo(x, 80); ctx.fill(); }
  ctx.restore();
  tag('Древний Египет', W / 2, 450, 52, '#c98a2e', pk);
  const k1 = appear(t, V('h2') + .2), k2 = appear(t, V('h2') + 1.8);
  if (k1 > 0) { ctx.save(); ctx.translate(320, 1090); ctx.scale(k1, k1); frac(1, 8, 0, 0, 70); text('✓ египетская', 0, 150, 34, '#1fbf6a'); ctx.restore(); }
  if (k2 > 0) { ctx.save(); ctx.translate(760, 1090); ctx.scale(k2, k2); frac(3, 8, 0, 0, 70); text('✗ нет', 0, 150, 34, '#ff4f5e'); ctx.restore(); }
  const ck = seg(t, V('h1') + 3.8, V('h1') + 4.3);
  if (ck > 0 && t < V('h2')) ruleCard('числитель = 1', 1110, ck, '#fff6c9', 46);
  wow(W / 2, 640, seg(t, V('h1') + 6.4, V('h1') + 7.6), 'ВАУ!', '#c98a2e', .8);
  ctx.restore();
}

// ===================== a/a = 1 =====================
function sceneK(t) {
  const A = win(t, S.k, S.m); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const items = [[8, 200, V('k1') + 2.6], [4, 540, V('k1') + 3.6], [2, 880, V('k1') + 4.6]];
  for (const [n, x, at] of items) { const k = appear(t, at); if (k <= 0) continue;
    ctx.save(); ctx.translate(x, 650); ctx.scale(k, k); drawPizza(0, 0, 130, n, n); ctx.restore();
    ctx.save(); ctx.globalAlpha *= clamp(k); frac(n, n, x - 40, 900, 64); text('= 1', x + 55, 920, 56, '#1fbf6a'); ctx.restore(); }
  ruleCard('a / a = 1   — все части = целое', 1150, seg(t, V('k1') + 5.8, V('k1') + 6.3), '#e9fff1', 44);
  ctx.restore();
}

// ===================== фокус: 2/8 = 1/4 =====================
function sceneM(t) {
  const A = win(t, S.m, S.n); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const cx = 540, cy = 680, r = 230;
  const split = seg(t, V('m1') + 3.2, V('m1') + 4.6);
  if (t < V('m2')) {
    if (split < 1) { drawPizza(cx, cy, r, 4, 4, { hl: i => i === 0 && t > V('m1') + 1.2 });
      if (split > 0) { ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = INK; ctx.lineWidth = 5;
        for (let j = 0; j < 4; j++) { const a = -Math.PI / 2 + (j + .5) * Math.PI / 2; const kk = clamp(split * 4 - j);
          if (kk > 0) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * kk, cy + Math.sin(a) * r * kk); ctx.stroke(); } }
        ctx.restore(); knife(cx + Math.cos(-Math.PI / 4) * r * .8, cy + Math.sin(-Math.PI / 4) * r * .8, -Math.PI / 4); } }
    else drawPizza(cx, cy, r, 8, 8, { hl: i => i < 2 });
    const k1 = appear(t, V('m1') + 1.2); if (k1 > 0) { ctx.save(); ctx.globalAlpha *= clamp(k1); frac(1, 4, 160, 1060, 70); ctx.restore(); }
    const k2 = appear(t, V('m1') + 6.8);
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= clamp(k2); text('=', 540, 1110, 90, '#1fbf6a'); frac(2, 8, 920, 1060, 70); ctx.restore(); }
    wow(cx, 440, seg(t, V('m1') + 5.6, V('m1') + 6.9), 'ФОКУС!', '#9b4dff', .9);
  } else {
    const rows = [[8, 4, 2, 1, 2, 'половина', V('m2') + .3], [8, 6, 4, 3, 4, 'три четверти', V('m2') + 2.4]];
    rows.forEach(([n1, k1, n2, kk2, nn2, name, at], i) => { const k = appear(t, at); if (k <= 0) return; const y = 600 + i * 400;
      ctx.save(); ctx.globalAlpha *= clamp(k);
      drawPizza(220, y, 120, n1, k1); frac(k1, n1, 420, y - 10, 70); text('=', 540, y + 30, 80, '#1fbf6a'); frac(kk2, nn2, 660, y - 10, 70); drawPizza(860, y, 120, nn2, kk2);
      text(name, 540, y + 160, 40, '#e0703a'); ctx.restore(); });
    wow(W / 2, 1150, seg(t, V('m2') + 3.8, V('m2') + 5), 'ВАУ!');
  }
  ctx.restore();
}

// ===================== зачем нужны дроби: налог и пай =====================
function sceneN(t) {
  const A = win(t, S.n, S.sheet); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  if (t < V('n2') - .2) {
    // сетка 10×10 монет, 13 закрашено
    const gk = seg(t, V('n1') + 4.5, V('n1') + 6.5);
    for (let i = 0; i < 100; i++) { const x = 300 + (i % 10) * 54, y = 470 + Math.floor(i / 10) * 54; const k = clamp(gk * 100 - i * .6);
      if (k <= 0) continue; const tax = i < 13 && t > V('n1') + 7;
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 23 * k, 0, 7); ctx.fill(); ctx.fillStyle = tax ? '#ff4f5e' : '#ffd04a'; ctx.beginPath(); ctx.arc(x, y, 18 * k, 0, 7); ctx.fill(); }
    const tk = seg(t, V('n1') + 7, V('n1') + 7.5);
    if (tk > 0) { ctx.save(); ctx.globalAlpha *= tk; frac(13, 100, 170, 690, 60); text('налог', 170, 820, 36, '#ff4f5e'); ctx.restore(); }
    ruleCard('доход любой — часть та же: 13/100', 1120, seg(t, V('n1') + 8, V('n1') + 8.5), '#ffe1e5', 40);
  } else {
    // пай: круговая диаграмма
    const pk = ease(seg(t, V('n2') + 1.5, V('n2') + 3.5)), cx = 420, cy = 760, r = 230;
    const parts = [[1 / 10, '#2f8cff', 'Арман: 1/10'], [1 / 3, '#ff5c8a', 'Айгерим: 1/3'], [1 - 1 / 10 - 1 / 3, '#1fbf6a', 'остальные']];
    let a = -Math.PI / 2;
    parts.forEach(([p, col, name], i) => { const a1 = a + Math.PI * 2 * p * pk; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a, a1); ctx.closePath(); ctx.fill(); ctx.stroke();
      const k = seg(t, V('n2') + 2 + i * .8, V('n2') + 2.5 + i * .8); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = col; ctx.fillRect(700, 620 + i * 90, 40, 40); ctx.strokeRect(700, 620 + i * 90, 40, 40); text(name, 870, 652 + i * 90, 36, INK); ctx.restore(); }
      a += Math.PI * 2 * p; });
    tag('общее дело', cx, 470, 50, '#e0703a', pk);
    ruleCard('прибыль делят в тех же долях', 1120, seg(t, V('n2') + 5, V('n2') + 5.5), '#e9fff1', 42);
  }
  ctx.restore();
}

// ===================== шпаргалка =====================
function sheet(t) {
  const A = win(t, S.sheet, S.end + 2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const rows = [['доля = одна часть: 1/8, 1/4, 1/2', '#ffe9d6'], ['a/b: b — на сколько режем, a — сколько взяли', '#e3f0ff'], ['правильная: a < b    неправильная: a ≥ b', '#ffe1e5'], ['a/a = 1     2/8 = 1/4     4/8 = 1/2', '#e9fff1'], ['египетская дробь: числитель = 1', '#fff6c9']];
  rows.forEach(([f, bg], i) => { const k = seg(t, S.sheet + .4 + i * .4, S.sheet + .9 + i * .4); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, 430 + i * 165); const e = easeOutBack(k); ctx.scale(e, e); ctx.rotate((i % 2 ? 1 : -1) * .012);
    rrect(-470, -68, 940, 118, 28); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.font = `900 34px ${SANS}`; const fs = Math.min(36, 36 * 880 / ctx.measureText(f).width); text(f, 0, 12, fs, INK); ctx.restore(); });
  ctx.restore();
}
