// ===================== доска улик: Фалес =====================
const INKP = '#1d1a2b';
function paper(k, title) {  // большой лист-«фото» на доске
  if (k <= 0) return false;
  ctx.save(); ctx.globalAlpha *= clamp(k * 1.5);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(98, 318, 900, 800);
  ctx.fillStyle = PAPER; ctx.fillRect(90, 308, 900, 800);
  ctx.strokeStyle = 'rgba(120,140,200,.18)'; ctx.lineWidth = 2; for (let y = 348; y < 1100; y += 40) { ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(990, y); ctx.stroke(); }
  if (title) text(title, 120, 360, 30, '#8a6a40', { align: 'left', weight: 800 });
  ctx.restore(); pin(540, 322); pin(130, 322, '#2f8cff'); pin(950, 322, '#1fbf6a');
  return true;
}
function seg2(x1, y1, x2, y2, k, col = INKP, w = 6, dash) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, k), lerp(y1, y2, k)); ctx.stroke(); ctx.restore(); }
function pt(x, y, col, k, lab, lx = 0, ly = -26) { if (k <= 0) return; const r = 10 * easeOutBack(clamp(k)); ctx.fillStyle = INKP; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (lab) { ctx.save(); ctx.globalAlpha *= clamp(k); drawFormula(lab, x + lx, y + ly, 34, { color: INKP }); ctx.restore(); } }
// засечки равенства на отрезке (n штрихов)
function ticks(x1, y1, x2, y2, n, col, k) { if (k <= 0) return; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1);
  ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(mx, my); ctx.rotate(a); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 12; ctx.beginPath(); ctx.moveTo(x, -16); ctx.lineTo(x, 16); ctx.stroke(); } ctx.restore(); }

// --- пирамида и тени
function pyramidScene(t) {
  const k = seg(t, S.pyr, S.pyr + .6); if (!paper(k, 'УЛИКА №1: ТЕНИ')) return;
  const gy = 960;
  // солнце и параллельные лучи (под 45°)
  ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(190, 450, 50, 0, 7); ctx.fill();
  const rk = seg(t, V('t2') + 1, V('t2') + 2.5);
  for (let i = 0; i < 6; i++) { const x0 = 230 + i * 120; seg2(x0, 430, x0 + 520, 950, rk * .9, 'rgba(240,170,30,.55)', 4, [14, 12]); }
  // песок
  ctx.fillStyle = '#f2d39a'; ctx.fillRect(92, gy, 896, 145);
  // тени растут, пока тень палки не станет равна палке
  const sk = ease(seg(t, V('t2') + 2.8, V('t2') + 6.5)), L = .35 + .65 * sk;   // отношение тень/высота
  const sx = 250, sh = 120; // палка
  ctx.fillStyle = 'rgba(40,30,20,.35)'; ctx.fillRect(sx, gy - 6, sh * L, 12);
  const px = 620, ph = 300, pb = 190; // пирамида: центр основания, высота, полуширина
  const tipX = px + ph * L;
  ctx.fillStyle = 'rgba(40,30,20,.35)'; ctx.beginPath(); ctx.moveTo(px - pb * .2, gy); ctx.lineTo(Math.max(tipX, px + pb), gy); ctx.lineTo(px + pb, gy); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(px + pb, gy); ctx.lineTo(tipX, gy + 4); ctx.lineTo(px + pb * .3, gy + 4); ctx.fill();
  // пирамида
  ctx.fillStyle = '#e8a948'; ctx.beginPath(); ctx.moveTo(px - pb, gy); ctx.lineTo(px, gy - ph); ctx.lineTo(px, gy); ctx.fill();
  ctx.fillStyle = '#c98a2e'; ctx.beginPath(); ctx.moveTo(px, gy - ph); ctx.lineTo(px + pb, gy); ctx.lineTo(px, gy); ctx.fill();
  // палка
  ctx.strokeStyle = '#6b3b1e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx, gy - sh); ctx.stroke();
  // подписи
  const lk = seg(t, V('t2') + 6.6, V('t2') + 7.1);
  if (lk > 0) { seg2(sx - 26, gy, sx - 26, gy - sh, 1, '#2f8cff', 4); text('h', sx - 52, gy - sh / 2 + 12, 36, '#2f8cff'); seg2(sx, gy + 36, sx + sh, gy + 36, lk, '#2f8cff', 4); text('тень = h', sx + sh / 2, gy + 84, 32, '#2f8cff'); }
  const hk = seg(t, V('t3') + 1.5, V('t3') + 2.3);
  if (hk > 0) { seg2(px, gy, px, gy - ph, hk, RED, 5, [12, 8]); text('H', px - 30, gy - ph / 2, 40, RED); seg2(px, gy + 36, px + ph, gy + 36, hk, RED, 5); text('тень = H', px + ph / 2, gy + 84, 32, RED); }
  stamp('H = ТЕНЬ', 760, 560, seg(t, V('t3') + 5.2, V('t3') + 6));
  if (t > V('t4')) note('лучи ∥ — параллельны!', 540, 640, 44, appear(t, V('t4') + .5), { bg: '#fff6c9', rot: .03 });
}

// --- теорема: угол, равные отрезки, параллели
const O = { x: 170, y: 1010 }, ANG = -0.62;
const onR2 = d => ({ x: O.x + Math.cos(ANG) * d, y: O.y + Math.sin(ANG) * d });   // «первая» сторона (наклонная)
const onR1 = d => ({ x: O.x + d, y: O.y });                                       // вторая сторона (горизонт)
function theoremScene(t) {
  const k = seg(t, S.thm, S.thm + .6); if (!paper(k, 'УЛИКА №2: УГОЛ И ПАРАЛЛЕЛИ')) return;
  const gen = t > V('t9') + 1.0;    // обобщённая
  const D = gen ? [200, 500] : [190, 380, 570], SC = 1.28;
  // стороны угла
  const ak = seg(t, S.thm + .3, S.thm + 1.3);
  seg2(O.x, O.y, onR1(800).x, onR1(800).y, ak, INKP, 6); seg2(O.x, O.y, onR2(760).x, onR2(760).y, ak, INKP, 6);
  pt(O.x, O.y, '#8a8aa0', ak, 'O', -10, 46);
  // равные отрезки на наклонной стороне
  const pts2 = D.map(d => onR2(d)), pts1 = D.map(d => onR1(d * SC));
  pts2.forEach((p, i) => pt(p.x, p.y, '#2f8cff', seg(t, (gen ? V('t9') + 1.2 : V('t5') + 3.2) + i * .8, (gen ? V('t9') + 1.6 : V('t5') + 3.6) + i * .8), (gen ? '' : 'A' + (i + 1)), -30, -22));
  if (!gen) pts2.forEach((p, i) => { const q = i ? pts2[i - 1] : O; ticks(q.x, q.y, p.x, p.y, 1, '#2f8cff', seg(t, V('t5') + 3.4 + i * .8, V('t5') + 3.8 + i * .8)); });
  // параллели
  pts2.forEach((p, i) => { const q = pts1[i]; const lk = seg(t, (gen ? V('t9') + 3 : V('t6') + .6) + i * .7, (gen ? V('t9') + 3.6 : V('t6') + 1.4) + i * .7);
    seg2(p.x, p.y, q.x, q.y, lk, RED, 5, [16, 10]); pt(q.x, q.y, RED, lk >= 1 ? 1 : 0, gen ? '' : 'B' + (i + 1), 0, 48); });
  // равенство на второй стороне
  if (!gen) pts1.forEach((p, i) => { const q = i ? pts1[i - 1] : O; ticks(q.x, q.y, p.x, p.y, 1, RED, seg(t, V('t7') + 1 + i * .8, V('t7') + 1.4 + i * .8)); });
  if (!gen) { tick(860, 1060, appear(t, V('t7') + 3.6)); }
  // формулировка
  if (!gen && t > V('t8')) note('∥ прямые: равные отрезки → равные отрезки', 540, 420, 34, appear(t, V('t8') + .3), { bg: '#e9fff1', pin: '#1fbf6a' });
  if (!gen && t > V('t8') + 1.5) note('A₁A₂ = A₂A₃  ⇒  B₁B₂ = B₂B₃', 560, 540, 38, appear(t, V('t8') + 4), { bg: PAPER2, rot: .02 });
  // обобщённая: подписи 2 и 3
  if (gen) { const lk = seg(t, V('t9') + 5, V('t9') + 5.5);
    if (lk > 0) { const m1 = onR2(100), m2 = onR2(350); text('2', m1.x - 30, m1.y - 18, 46, '#2f8cff'); text('3', m2.x - 30, m2.y - 18, 46, '#2f8cff');
      text('2', O.x + 128, O.y + 54, 46, RED); text('3', O.x + 448, O.y + 54, 46, RED); }
    note('отрезки пропорциональны: 2 : 3  →  2 : 3', 540, 430, 36, appear(t, V('t9') + 6.5), { bg: '#fff6c9' }); }
  // фигурная «лупа» на равенстве
  if (t > V('t7') + .3 && t < V('t7') + 4) { const p = seg(t, V('t7') + .3, V('t7') + 3.8); magnifier(lerp(O.x + 150, O.x + 700, p), O.y - 20, .9, -.4); }
}

// --- деление отрезка на 5 частей
function divideScene(t) {
  const k = seg(t, S.div, S.div + .6); if (!paper(k, 'ДЕЛО №2: 5 РАВНЫХ ЧАСТЕЙ')) return;
  const A = { x: 160, y: 1010 }, B = { x: 900, y: 1010 }, ang = -0.55, step = 120;
  seg2(A.x, A.y, B.x, B.y, seg(t, S.div + .4, S.div + 1.2), INKP, 8);
  pt(A.x, A.y, '#8a8aa0', seg(t, S.div + .4, S.div + .8), 'A', 0, 50); pt(B.x, B.y, '#8a8aa0', seg(t, S.div + 1, S.div + 1.4), 'B', 0, 50);
  if (t < V('t11')) { text('?', 530, 960, 90, RED); }
  // луч
  const rk = seg(t, V('t11') + .5, V('t11') + 1.8);
  const P = i => ({ x: A.x + Math.cos(ang) * step * i, y: A.y + Math.sin(ang) * step * i });
  seg2(A.x, A.y, A.x + Math.cos(ang) * 800, A.y + Math.sin(ang) * 800, rk, '#2f8cff', 5);
  // циркуль: дуги-засечки
  for (let i = 1; i <= 5; i++) { const at = V('t11') + 2.4 + (i - 1) * .7, kk = seg(t, at, at + .5); if (kk <= 0) continue; const p = P(i);
    ctx.save(); ctx.strokeStyle = '#2f8cff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(P(i - 1).x, P(i - 1).y, step, ang - .25, ang - .25 + .5 * kk); ctx.stroke(); ctx.restore();
    pt(p.x, p.y, '#2f8cff', kk, String(i), -26, -18);
    if (i < 6) ticks(P(i - 1).x, P(i - 1).y, p.x, p.y, 1, '#2f8cff', kk); }
  // соединяем 5 с B и параллели
  const ck = seg(t, V('t11') + 6.4, V('t11') + 7.2); seg2(P(5).x, P(5).y, B.x, B.y, ck, RED, 6);
  for (let i = 1; i < 5; i++) { const at = V('t11') + 8 + (i - 1) * .5, kk = seg(t, at, at + .5); const Q = { x: A.x + (B.x - A.x) * i / 5, y: A.y };
    seg2(P(i).x, P(i).y, Q.x, Q.y, kk, RED, 4, [12, 9]); pt(Q.x, Q.y, RED, kk >= 1 ? 1 : 0); }
  for (let i = 0; i < 5; i++) { const x1 = A.x + (B.x - A.x) * i / 5, x2 = A.x + (B.x - A.x) * (i + 1) / 5; ticks(x1, A.y, x2, A.y, 1, RED, seg(t, V('t11') + 10.5 + i * .2, V('t11') + 10.9 + i * .2)); }
  stamp('РАЗДЕЛЕНО', 720, 520, seg(t, V('t11') + 11.5, V('t11') + 12.3));
  // секундомер-ирония «без делений»
  if (t > V('k4') && t < V('t11') + .5) note('линейка без делений', 540, 520, 40, appear(t, V('k4')), { bg: '#ffe2e2', rot: -.04 });
}

function caseBoard(t) {
  // интро: дело фараона
  const iA = win(t, .4, S.pyr);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    note('ДЕЛО: высота пирамиды = ?', 540, 430, 54, appear(t, 3.0), { label: 'АРХИВ · 600 г. до н. э.', rot: -.03 });
    // мини-фото пирамиды
    const pk = appear(t, 5.5); if (pk > 0) { ctx.save(); ctx.translate(380, 780); ctx.scale(pk, pk); ctx.rotate(-.05);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-170, -130, 350, 270); ctx.fillStyle = '#f7e7c4'; ctx.fillRect(-180, -140, 350, 270);
      ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(110, -80, 28, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8a948'; ctx.beginPath(); ctx.moveTo(-140, 90); ctx.lineTo(-10, -60); ctx.lineTo(-10, 90); ctx.fill(); ctx.fillStyle = '#c98a2e'; ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(120, 90); ctx.lineTo(-10, 90); ctx.fill();
      ctx.restore(); pin(370, 650); }
    note('Фалес Милетский', 780, 760, 42, appear(t, 11), { bg: PAPER2, rot: .05, label: 'ПОДОЗРЕВАЕМЫЙ ГЕНИЙ' });
    note('без лестницы!', 760, 960, 44, appear(t, 13.5), { bg: '#ffe2e2', rot: -.04 });
    string(370, 650, 780, 720, seg(t, 11.5, 12.5));
    ctx.restore(); }
  if (win(t, S.pyr, S.thm) > 0) { ctx.save(); ctx.globalAlpha *= win(t, S.pyr, S.thm); pyramidScene(t); ctx.restore(); }
  if (win(t, S.thm, S.div) > 0) { ctx.save(); ctx.globalAlpha *= win(t, S.thm, S.div); theoremScene(t); ctx.restore(); }
  if (win(t, S.div, S.sheet) > 0) { ctx.save(); ctx.globalAlpha *= win(t, S.div, S.sheet); divideScene(t); ctx.restore(); }
  const A4 = win(t, S.sheet, S.end + 2);
  if (A4 > 0) { ctx.save(); ctx.globalAlpha *= A4;
    ctx.fillStyle = '#e6c88f'; ctx.save(); ctx.translate(540, 700); ctx.rotate(-.02); ctx.fillRect(-430, -380, 860, 790); ctx.fillStyle = '#d4b37a'; ctx.fillRect(-430, -380, 300, 50); ctx.restore();
    text('ДОСЬЕ: теорема Фалеса', 540, 400, 46, '#3a2a1c');
    note('∥ прямые + равные отрезки на одной стороне', 540, 530, 34, appear(t, S.sheet + .6), { bg: PAPER });
    note('→ равные отрезки на другой стороне', 540, 660, 38, appear(t, S.sheet + 1.2), { bg: '#e9fff1', pin: '#1fbf6a' });
    note('разные отрезки → пропорциональны', 540, 800, 38, appear(t, S.sheet + 1.8), { bg: PAPER2 });
    note('делим отрезок: луч + циркуль + параллели', 540, 940, 34, appear(t, S.sheet + 2.4), { bg: '#fff6c9' });
    note('тень палки = палка ⇒ тень пирамиды = высота', 540, 1060, 30, appear(t, S.sheet + 3), { bg: PAPER });
    ctx.restore(); }
}
