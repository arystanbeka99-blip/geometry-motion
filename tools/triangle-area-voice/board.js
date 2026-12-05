// ===================== площади: сцены =====================
function card(str, x, y, size, bg, k, col = INKC) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(-.015);
  const w = formulaWidth(str, size) + 60; rrect(-w / 2, -size * 1.0, w, size * 1.55, 26); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INKC; ctx.stroke();
  drawFormula(str, 0, size * .32, size, { color: col }); ctx.restore(); }
function iconCard(x, y, k, title, col, draw) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(.04);
  rrect(-125, -125, 250, 250, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke();
  draw(); text(title, 0, 105, 32, col); ctx.restore(); }
const icoTent = () => { ctx.fillStyle = '#ff7a59'; ctx.beginPath(); ctx.moveTo(-90, 60); ctx.lineTo(0, -80); ctx.lineTo(90, 60); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#7a2b2b'; ctx.beginPath(); ctx.moveTo(-25, 60); ctx.lineTo(0, 0); ctx.lineTo(25, 60); ctx.fill(); ctx.strokeStyle = '#2f8cff'; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, 60); ctx.stroke(); ctx.setLineDash([]); };
const icoScissors = t => () => { const a = .35 + Math.sin(t * 6) * .15; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * a); ctx.strokeStyle = '#9aa0ad'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(95, 0); ctx.stroke();
    ctx.strokeStyle = s < 0 ? '#ff5c8a' : '#2f8cff'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(-45, 0, 26, 0, 7); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = INKC; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#9b4dff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 60, -a, a); ctx.stroke(); };
const icoHelmet = () => { ctx.fillStyle = '#e8b84a'; ctx.beginPath(); ctx.arc(0, 10, 70, Math.PI, 0); ctx.lineTo(70, 50); ctx.lineTo(25, 50); ctx.lineTo(25, 0); ctx.lineTo(-25, 0); ctx.lineTo(-25, 50); ctx.lineTo(-70, 50); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#d6283a'; ctx.beginPath(); ctx.moveTo(-60, -50); ctx.quadraticCurveTo(0, -120, 60, -50); ctx.quadraticCurveTo(0, -80, -60, -50); ctx.fill(); text('3', 0, 40, 40, INKC); };
const icoCheese = () => { ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = '#d9a21a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -5, 75, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2b52a'; for (const [x, y, r] of [[-25, -30, 12], [25, -10, 9], [-5, 30, 11]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } };
const icoHoop = () => { ctx.strokeStyle = '#1fa36b'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, -5, 80, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(29,26,43,.15)'; ctx.strokeStyle = INKC; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-70, 30); ctx.lineTo(10, -84); ctx.lineTo(75, 25); ctx.closePath(); ctx.fill(); ctx.stroke(); };

// треугольник 13–14–15 (B(0,0), C(14,0), A(5,12)), масштаб 40
const SC = 40, OX = 260, OY = 1050;
const Q = (x, y) => ({ x: OX + x * SC, y: OY - y * SC });
const qA = Q(5, 12), qB = Q(0, 0), qC = Q(14, 0);
function sideLabel(P, R0, str, col, k, off = 36) { if (k <= 0) return; const m = P2(P, R0, .5), dx = R0.y - P.y, dy = -(R0.x - P.x), L = Math.hypot(dx, dy); ctx.save(); ctx.globalAlpha *= clamp(k); text(str, m.x + dx / L * off, m.y + dy / L * off + 14, 44, col); ctx.restore(); }

function sceneBoard(t) {
  // интро: «что дали?»
  const iA = win(t, .3, S.tent);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    tri(qA, qB, qC, ease(seg(t, .8, 2.6)), false); text('S = ?', 560, 860, 100, '#ff7a59');
    const qs = ['высота?', 'угол?', 'три стороны?', 'окружность?']; qs.forEach((q, i) => { const k = appear(t, 3 + i * .6); if (k > 0) label(q, 230 + (i % 2) * 560, 400 + Math.floor(i / 2) * 100, ['#1fa36b', '#9b4dff', '#ff8a1f', '#2f8cff'][i], k, 34); });
    ctx.restore(); }
  // 1. палатка
  const A1 = win(t, S.tent, S.sc);
  if (A1 > 0) { ctx.save(); ctx.globalAlpha *= A1;
    const B = { x: 170, y: 1050 }, C = { x: 850, y: 1050 }, A = { x: 420, y: 640 }, F = { x: 420, y: 1050 };
    const rk = seg(t, V('n1') + .3, V('n1') + 1.2);
    if (rk > 0) { ctx.save(); ctx.globalAlpha *= rk; ctx.fillStyle = 'rgba(47,140,255,.12)'; ctx.fillRect(B.x, A.y, C.x - B.x, F.y - A.y); ctx.setLineDash([14, 10]); ctx.strokeStyle = '#2f8cff'; ctx.lineWidth = 5; ctx.strokeRect(B.x, A.y, C.x - B.x, F.y - A.y); ctx.restore(); text('×½', 760, 700, 54, '#2f8cff'); }
    ctx.save(); ctx.fillStyle = 'rgba(255,122,89,.35)'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath(); ctx.fill(); ctx.restore();
    tri(A, B, C, ease(seg(t, S.tent, S.tent + 1)), false);
    line(A, F, ease(seg(t, V('c1') + 1, V('c1') + 2.2)), CATC, 7, [14, 10]); rightAngle(F, A, C, CATC, seg(t, V('c1') + 2.2, V('c1') + 2.6));
    if (t > V('c1') + 2.4) { text('h = 6', A.x + 70, 860, 44, CATC); text('a = 10', 510, 1110, 44, INKC); }
    if (t > V('c1') + .4 && t < V('c1') + 2.4) { const p = P2(A, F, ease(seg(t, V('c1') + 1, V('c1') + 2.2))); cat(p.x, p.y - 40, .4, t, { arch: 1 }); }
    iconCard(830, 470, appear(t, V('n1') + 4.5), 'ПАЛАТКА', '#ff7a59', icoTent);
    card('S = ½ · a · h', 360, 470, 60, '#fff6c9', seg(t, V('n1') + 2.6, V('n1') + 3.1));
    card('½ · 10 · 6 = 30', 540, 1200, 52, '#e9fff1', seg(t, V('n1') + 7.6, V('n1') + 8.1));
    ctx.restore(); }
  // 2. ножницы
  const A2 = win(t, S.sc, S.her);
  if (A2 > 0) { ctx.save(); ctx.globalAlpha *= A2;
    const C = { x: 200, y: 1050 }, ang = Math.PI / 6, a = 6 * 75, b = 8 * 75;
    const P = { x: C.x + b, y: C.y }, R0 = { x: C.x + Math.cos(ang) * a, y: C.y - Math.sin(ang) * a };
    const open = ease(seg(t, V('r1') + .5, V('r1') + 2)); const Ro = { x: C.x + Math.cos(ang * open) * a, y: C.y - Math.sin(ang * open) * a };
    ctx.save(); ctx.fillStyle = 'rgba(155,77,255,.18)'; ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(P.x, P.y); ctx.lineTo(Ro.x, Ro.y); ctx.closePath(); ctx.fill(); ctx.restore();
    line(C, P, 1, '#2f8cff', 9); line(C, Ro, 1, '#ff5c8a', 9); line(Ro, P, open >= 1 ? 1 : 0, INKC, 5, [12, 8]);
    angArc(C, P, Ro, 120, RATC, seg(t, V('r1') + 2, V('r1') + 2.5));
    if (open >= 1) { text('b = 8', 500, 1105, 44, '#2f8cff'); text('a = 6', 330, 870, 44, '#ff5c8a'); text('30°', 360, 1025, 40, RATC); }
    if (t > V('r1') + 1.8 && t < V('n2')) rat(C.x + 150, C.y - 30, .4, t, { talk: lvl('R', t) });
    iconCard(820, 480, appear(t, V('n2') + .2), 'НОЖНИЦЫ', RATC, icoScissors(t));
    card('S = ½ · a · b · sin C', 360, 470, 50, '#fff6c9', seg(t, V('n2') + 3.6, V('n2') + 4.1));
    card('½ · 6 · 8 · ½ = 12', 540, 1205, 52, '#e9fff1', seg(t, V('n2') + 7.4, V('n2') + 7.9));
    ctx.restore(); }
  // 3. Герон
  const A3 = win(t, S.her, S.ins);
  if (A3 > 0) { ctx.save(); ctx.globalAlpha *= A3;
    tri(qA, qB, qC, ease(seg(t, S.her, S.her + 1)), false);
    sideLabel(qB, qA, '13', '#ff5c8a', seg(t, V('m1') + .5, V('m1') + 1)); sideLabel(qC, qB, '14', '#2f8cff', seg(t, V('m1') + .9, V('m1') + 1.4)); sideLabel(qA, qC, '15', '#1fa36b', seg(t, V('m1') + 1.3, V('m1') + 1.8));
    iconCard(830, 470, appear(t, V('n3') + .3), 'ГЕРОН', '#ff8a1f', icoHelmet);
    card('p = (a + b + c) / 2', 360, 430, 46, '#fff6c9', seg(t, V('n3') + 3.2, V('n3') + 3.7));
    card('S = √(p(p−a)(p−b)(p−c))', 400, 560, 46, '#ffe9d6', seg(t, V('n3') + 5.6, V('n3') + 6.1));
    card('p = 21,   S = √(21·8·7·6) = 84', 540, 1190, 44, '#e9fff1', seg(t, V('n4') + 3, V('n4') + 3.5));
    if (t > V('n4') + 8) label('84', 600, 860, '#ff4f5e', appear(t, V('n4') + 8), 64);
    ctx.restore(); }
  // 4. вписанная окружность: сыр
  const A4 = win(t, S.ins, S.cir);
  if (A4 > 0) { ctx.save(); ctx.globalAlpha *= A4;
    const I = Q(6, 4), r = 4 * SC, ck = ease(seg(t, V('r2') + .5, V('r2') + 1.6));
    if (ck > 0) { ctx.save(); ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = '#d9a21a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(I.x, I.y, r * ck, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2b52a';
      for (const [dx, dy, rr] of [[-.4, -.3, .14], [.35, -.1, .1], [-.1, .4, .12]]) { ctx.beginPath(); ctx.arc(I.x + dx * r * ck, I.y + dy * r * ck, rr * r * ck, 0, 7); ctx.fill(); } ctx.restore(); }
    tri(qA, qB, qC, 1, false);
    line(I, { x: I.x, y: OY }, seg(t, V('n5') + .5, V('n5') + 1.2), '#ff4f5e', 6); if (t > V('n5') + 1.2) text('r = 4', I.x + 55, I.y + 90, 38, '#ff4f5e');
    if (t > V('r2') + 1.4 && t < V('n5') + 1) rat(I.x + 10, I.y + 10, .35, t, { cheese: true, talk: lvl('R', t) });
    iconCard(840, 470, appear(t, V('n5') + .2), 'СЫР ВНУТРИ', '#ffb000', icoCheese);
    card('S = p · r     «пиар»', 360, 450, 50, '#fff6c9', seg(t, V('n5') + 1, V('n5') + 1.5));
    card('21 · 4 = 84', 540, 1195, 56, '#e9fff1', seg(t, V('n5') + 4.4, V('n5') + 4.9));
    ctx.restore(); }
  // 5. описанная окружность
  const A5 = win(t, S.cir, S.right);
  if (A5 > 0) { ctx.save(); ctx.globalAlpha *= A5;
    const O = Q(7, 33 / 8), R = 65 / 8 * SC, hk = ease(seg(t, V('c2') + .5, V('c2') + 2));
    ctx.save(); ctx.strokeStyle = CATC; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(O.x, O.y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hk); ctx.stroke(); ctx.restore();
    tri(qA, qB, qC, 1, false);
    line(O, qC, seg(t, V('n6') + 1, V('n6') + 1.6), '#ff4f5e', 6); dotc(O, '#ff4f5e', seg(t, V('n6') + .8, V('n6') + 1.1), 9); if (t > V('n6') + 1.6) text('R', (O.x + qC.x) / 2 + 10, (O.y + qC.y) / 2 - 16, 40, '#ff4f5e');
    if (t > V('c2') + 2) cat(O.x + R * .7, O.y - R * .72 - 30, .32, t, { sleepy: true });
    iconCard(870, 420, appear(t, V('n6') + 3.2), 'КРУГ СНАРУЖИ', CATC, icoHoop);
    card('S = abc / (4R)', 330, 420, 54, '#fff6c9', seg(t, V('n6') + .6, V('n6') + 1.1));
    card('13·14·15 / (4·8,125) = 84', 540, 1235, 42, '#e9fff1', seg(t, V('n6') + 5.6, V('n6') + 6.1));
    if (t > V('m2') - .2) { const k = appear(t, V('m2')); label('84 = 84 = 84', 540, 1140, '#ff4f5e', k, 50); }
    ctx.restore(); }
  // 6. прямоугольный
  const A6 = win(t, S.right, S.sheet);
  if (A6 > 0) { ctx.save(); ctx.globalAlpha *= A6;
    const C = { x: 260, y: 1040 }, A = { x: 260, y: 560 }, B = { x: 860, y: 1040 };
    ctx.save(); ctx.fillStyle = 'rgba(31,163,107,.15)'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.closePath(); ctx.fill(); ctx.restore();
    tri(A, B, C, 1, false); rightAngle(C, A, B, CATC, 1); text('a', 220, 820, 48, '#ff5c8a'); text('b', 560, 1100, 48, '#2f8cff');
    card('S = ½ · a · b   (катеты)', 560, 440, 50, '#fff6c9', seg(t, V('n7') + 1.5, V('n7') + 2));
    ctx.restore(); }
  // шпаргалка
  const hA = win(t, S.sheet, S.end + 2);
  if (hA > 0) { ctx.save(); ctx.globalAlpha *= hA;
    const rows = [['высота → ПАЛАТКА', 'S = ½·a·h', CATC], ['угол между → НОЖНИЦЫ', 'S = ½·a·b·sin C', RATC], ['три стороны → ГЕРОН', 'S = √(p(p−a)(p−b)(p−c))', MONC], ['сыр внутри (r) → «ПИАР»', 'S = p·r', '#d9a21a'], ['круг снаружи (R)', 'S = abc / 4R', '#2f8cff']];
    rows.forEach(([a, f, col], i) => { const k = appear(t, S.sheet + .3 + i * .45); if (k <= 0) return; const y = 400 + i * 172;
      ctx.save(); ctx.translate(540, y); ctx.scale(k, k); rrect(-450, -72, 900, 144, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke();
      text(a, 0, -14, 34, col); drawFormula(f, 0, 44, 40, { color: INKC }); ctx.restore(); });
    ctx.restore(); }
}
