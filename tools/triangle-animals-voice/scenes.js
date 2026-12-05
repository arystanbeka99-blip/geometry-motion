const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const lvl = (w, t) => { const e = ENVS[w] || ''; const i = Math.floor(t * 30); return i >= 0 && i < e.length ? +e[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const INKC = '#1d1a2b', RATC = '#9b4dff', MONC = '#ff8a1f', CATC = '#1fa36b';
const P2 = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ===================== фон: «геометрический парк» =====================
function drawPark(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fd3ff'); g.addColorStop(.5, '#bdeaff'); g.addColorStop(1, '#e9fbff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const x = ((i * 330 + t * 18) % 1400) - 200; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, 140 + i % 2 * 60, 40, 0, 7); ctx.arc(x + 45, 125 + i % 2 * 60, 52, 0, 7); ctx.arc(x + 95, 145 + i % 2 * 60, 38, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#8fd86a'; ctx.beginPath(); ctx.ellipse(250, 1500, 700, 260, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6cc451'; ctx.beginPath(); ctx.ellipse(900, 1540, 600, 240, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#5bb041'; ctx.fillRect(0, 1500, W, H - 1500);
  for (const [x, s] of [[70, 1], [1010, .8]]) { ctx.fillStyle = '#8a5a34'; ctx.fillRect(x - 12 * s, 1300, 24 * s, 220); ctx.fillStyle = '#3f9e3a'; ctx.beginPath(); ctx.arc(x, 1290, 80 * s, 0, 7); ctx.arc(x - 50 * s, 1330, 55 * s, 0, 7); ctx.arc(x + 50 * s, 1330, 55 * s, 0, 7); ctx.fill(); }
}
const BX = 60, BY = 290, BW = 960, BH = 1000;
function drawPaper(t) {
  ctx.fillStyle = 'rgba(0,0,0,.15)'; rrect(BX + 8, BY + 10, BW, BH, 34); ctx.fill();
  ctx.fillStyle = '#fffdf6'; rrect(BX, BY, BW, BH, 34); ctx.fill();
  ctx.save(); rrect(BX, BY, BW, BH, 34); ctx.clip(); ctx.strokeStyle = 'rgba(80,140,220,.14)'; ctx.lineWidth = 2;
  for (let y = BY; y < BY + BH; y += 44) { ctx.beginPath(); ctx.moveTo(BX, y); ctx.lineTo(BX + BW, y); ctx.stroke(); }
  for (let x = BX; x < BX + BW; x += 44) { ctx.beginPath(); ctx.moveTo(x, BY); ctx.lineTo(x, BY + BH); ctx.stroke(); } ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = INKC; rrect(BX, BY, BW, BH, 34); ctx.stroke();
}
function header(t) {
  const items = [[0, S.rat, 'Три зверя в треугольнике'], [S.rat, S.mon, 'Биссектриса — крыса'], [S.mon, S.cat, 'Медиана — обезьяна'], [S.cat, S.cen, 'Высота — кот'], [S.cen, S.inc, 'Медианы встречаются'], [S.inc, S.iso, 'Биссектрисы встречаются'], [S.iso, S.sheet, 'Хитрость!'], [S.sheet, S.end + 1, 'Шпаргалка']];
  for (const [a, b, s] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 175 - (1 - k) * 30); ctx.rotate(-.02);
    ctx.font = `900 58px ${SANS}`; const w = Math.min(1000, ctx.measureText(s).width + 70);
    rrect(-w / 2, -58, w, 96, 48); ctx.fillStyle = '#ff7a59'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INKC; ctx.stroke();
    text(s, 0, 10, Math.min(58, 58 * 930 / (w - 70 + 1e-6) > 58 ? 58 : 58 * 930 / (w - 70)), '#fff'); ctx.restore(); }
}

// ===================== звери =====================
function eyes2(x, y, r, look = 0, blink = 1) { for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + s * r * 1.2, y, r, r * 1.15 * blink, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = r * .22; ctx.stroke();
  ctx.fillStyle = INKC; ctx.beginPath(); ctx.arc(x + s * r * 1.2 + look * r * .3, y + r * .15, r * .5 * blink, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + s * r * 1.2 + look * r * .3 + r * .2, y - r * .1, r * .17, 0, 7); ctx.fill(); } }
function mouthO(x, y, w, open) { ctx.fillStyle = '#7a2038'; if (open > .12) { ctx.beginPath(); ctx.ellipse(x, y, w, w * (.3 + open), 0, 0, 7); ctx.fill(); } else { ctx.strokeStyle = '#7a2038'; ctx.lineWidth = w * .3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - w * .4, w, .4, Math.PI - .4); ctx.stroke(); } }
// крыса (s=1 ≈ 220 px)
function rat(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.rot) ctx.rotate(o.rot);
  const run = o.run ? Math.sin(t * 30) : 0;
  ctx.strokeStyle = '#e6a0b4'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(70, 30); ctx.bezierCurveTo(150, 40 + run * 10, 160, -40, 120 + Math.sin(t * 4) * 10, -70); ctx.stroke();
  ctx.fillStyle = '#9aa0ad'; ctx.beginPath(); ctx.ellipse(10, 20, 85, 60, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke();
  for (const [lx, ph] of [[-40, 0], [50, 1.5]]) { ctx.strokeStyle = INKC; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(lx, 65); ctx.lineTo(lx + Math.sin(t * 30 + ph) * (o.run ? 16 : 0), 95); ctx.stroke(); }
  // голова
  ctx.fillStyle = '#b3b8c4'; ctx.beginPath(); ctx.moveTo(-60, -30); ctx.quadraticCurveTo(-170, -10, -175, 20); ctx.quadraticCurveTo(-120, 50, -40, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff7f9f'; ctx.beginPath(); ctx.arc(-175, 18, 11, 0, 7); ctx.fill();
  for (const ex of [-55, -15]) { ctx.fillStyle = '#b3b8c4'; ctx.beginPath(); ctx.arc(ex, -50, 30, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffc2d1'; ctx.beginPath(); ctx.arc(ex, -50, 18, 0, 7); ctx.fill(); }
  eyes2(-108, -6, 11, -1, (t % 3.1) < .12 ? .15 : 1);
  ctx.strokeStyle = '#5a5f6b'; ctx.lineWidth = 3; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(-160, 20 + k * 6); ctx.lineTo(-215, 10 + k * 16); ctx.stroke(); }
  mouthO(-140, 34, 9, o.talk || 0);
  if (o.cheese) { ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = INKC; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, 50); ctx.lineTo(-150, 50); ctx.lineTo(-150, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function monkey(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, 60); ctx.bezierCurveTo(130, 70, 140, -30, 95 + Math.sin(t * 3) * 8, -40); ctx.arc(85, -40, 12, 0, Math.PI * 1.4); ctx.stroke();
  ctx.fillStyle = '#a0683c'; ctx.beginPath(); ctx.ellipse(0, 55, 62, 70, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.ellipse(0, 70, 38, 46, 0, 0, 7); ctx.fill();
  const arm = o.up ? -2.5 : (o.balance ? -2.9 : .5);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 55, 30); ctx.rotate(sd * (o.up ? 2.6 + Math.sin(t * 10) * .2 : .5) * (sd < 0 ? -1 : 1) * -1 + (sd > 0 && o.balance ? -2.6 : 0));
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = '#a0683c'; ctx.beginPath(); ctx.arc(0, -40, 62, 0, 7); ctx.fill(); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(sd * 66, -40, 22, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.ellipse(0, -28, 46, 40, 0, 0, 7); ctx.fill();
  eyes2(0, -48, 12, 0, (t % 2.9) < .12 ? .15 : 1);
  mouthO(0, -8, 14, o.talk || 0);
  ctx.restore();
}
function cat(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
  const arch = o.arch || 0;
  ctx.strokeStyle = '#2b2b35'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(80, 20); ctx.quadraticCurveTo(150, -20 - arch * 40, 120 + Math.sin(t * 2.5) * 12, -90); ctx.stroke();
  ctx.fillStyle = '#3a3a48'; ctx.beginPath(); ctx.moveTo(-90, 50); ctx.quadraticCurveTo(0, -60 - arch * 70, 90, 50); ctx.quadraticCurveTo(0, 80, -90, 50); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = '#2b2b35'; ctx.lineWidth = 14; for (const lx of [-70, -40, 40, 70]) { ctx.beginPath(); ctx.moveTo(lx, 50); ctx.lineTo(lx, 95); ctx.stroke(); }
  ctx.fillStyle = '#3a3a48'; ctx.beginPath(); ctx.arc(-100, -10, 55, 0, 7); ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = 6; ctx.stroke();
  for (const sd of [-1, 1]) { ctx.fillStyle = '#3a3a48'; ctx.beginPath(); ctx.moveTo(-100 + sd * 20, -55); ctx.lineTo(-100 + sd * 50, -95); ctx.lineTo(-100 + sd * 52, -35); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  for (const sd of [-1, 1]) { ctx.fillStyle = '#b6f06a'; ctx.beginPath(); ctx.ellipse(-100 + sd * 22, -16, 12, o.sleepy ? 4 : 14, 0, 0, 7); ctx.fill(); ctx.fillStyle = INKC; ctx.beginPath(); ctx.ellipse(-100 + sd * 22, -16, 3, o.sleepy ? 3 : 11, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ff9fb8'; ctx.beginPath(); ctx.moveTo(-108, 6); ctx.lineTo(-92, 6); ctx.lineTo(-100, 14); ctx.fill();
  ctx.strokeStyle = '#ddd'; ctx.lineWidth = 3; for (const sd of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-100 + sd * 20, 12 + k * 5); ctx.lineTo(-100 + sd * 70, 6 + k * 14); ctx.stroke(); }
  mouthO(-100, 28, 10, o.talk || 0);
  ctx.restore();
}

// ===================== треугольник и линии =====================
const TA = { x: 400, y: 450 }, TB = { x: 150, y: 1100 }, TC = { x: 950, y: 1100 };
function foot(A, B, C) { const dx = C.x - B.x, dy = C.y - B.y, u = ((A.x - B.x) * dx + (A.y - B.y) * dy) / (dx * dx + dy * dy); return { x: B.x + dx * u, y: B.y + dy * u }; }
function bisFoot(A, B, C) { const ab = dist(A, B), ac = dist(A, C); return P2(B, C, ab / (ab + ac)); }
function tri(A, B, C, k = 1, labels = true) {
  if (k <= 0) return; ctx.save(); ctx.strokeStyle = INKC; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  const pts = [A, B, C, A]; ctx.beginPath(); ctx.moveTo(A.x, A.y); for (let i = 1; i < 4; i++) { const kk = clamp(k * 3 - (i - 1)); if (kk <= 0) break; const p = P2(pts[i - 1], pts[i], kk); ctx.lineTo(p.x, p.y); } ctx.stroke();
  if (labels && k >= 1) { text('A', A.x, A.y - 22, 46, INKC); text('B', B.x - 34, B.y + 22, 46, INKC); text('C', C.x + 34, C.y + 22, 46, INKC); }
  ctx.restore();
}
function line(P, Q, k, col, w = 7, dash) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); const E = P2(P, Q, clamp(k)); ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(E.x, E.y); ctx.stroke(); ctx.restore(); }
function dotc(p, col, k = 1, r = 12) { if (k <= 0) return; const rr = r * easeOutBack(clamp(k)); ctx.fillStyle = INKC; ctx.beginPath(); ctx.arc(p.x, p.y, rr + 4, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 7); ctx.fill(); }
function angArc(V0, P, Q, r, col, k, n = 1) { if (k <= 0) return; const a1 = Math.atan2(P.y - V0.y, P.x - V0.x), a2 = Math.atan2(Q.y - V0.y, Q.x - V0.x);
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.globalAlpha *= clamp(k); for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(V0.x, V0.y, r + i * 10, Math.min(a1, a2), Math.max(a1, a2)); ctx.stroke(); }
  const am = (a1 + a2) / 2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(V0.x + Math.cos(am) * (r - 10), V0.y + Math.sin(am) * (r - 10)); ctx.lineTo(V0.x + Math.cos(am) * (r + 12), V0.y + Math.sin(am) * (r + 12)); ctx.restore(); }
function tickMark(P, Q, col, k, n = 1) { if (k <= 0) return; const m = P2(P, Q, .5), a = Math.atan2(Q.y - P.y, Q.x - P.x); ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(m.x, m.y); ctx.rotate(a); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 13; ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x, 18); ctx.stroke(); } ctx.restore(); }
function rightAngle(F, A, B, col, k) { if (k <= 0) return; const ux = (A.x - F.x) / dist(A, F), uy = (A.y - F.y) / dist(A, F), vx = (B.x - F.x) / dist(B, F), vy = (B.y - F.y) / dist(B, F), s = 34;
  ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(F.x + ux * s, F.y + uy * s); ctx.lineTo(F.x + ux * s + vx * s, F.y + uy * s + vy * s); ctx.lineTo(F.x + vx * s, F.y + vy * s); ctx.stroke(); ctx.restore(); }
function label(str, x, y, col, k, size = 44) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(-.04);
  ctx.font = `900 ${size}px ${SANS}`; const w = ctx.measureText(str).width + 40; rrect(-w / 2, -size * .9, w, size * 1.35, size * .6); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INKC; ctx.stroke(); text(str, 0, size * .2, size, '#fff'); ctx.restore(); }
function boom(x, y, k, str = 'БУМ!') { if (k <= 0 || k >= 1) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .6) / .4); const e = easeOutBack(clamp(k * 2.4)); ctx.scale(e, e); ctx.rotate(-.1);
  ctx.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = i % 2 ? 120 : 80; ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INKC; ctx.stroke();
  text(str, 0, 24, 70, '#ff4f5e', { stroke: INKC, strokeW: 10 }); ctx.restore(); }

// ===================== сцены на листе =====================
function sceneBoard(t) {
  const L = bisFoot(TA, TB, TC), M = P2(TB, TC, .5), Hh = foot(TA, TB, TC);
  // интро: треугольник + три зверя «живут» в нём
  const iA = win(t, .3, S.rat);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA; tri(TA, TB, TC, ease(seg(t, 1, 3)));
    rat(330, 980, .45, t, { talk: 0 }); monkey(560, 930, .5, t, {}); cat(760, 1010, .45, t, { sleepy: true }); text('?', 540, 760, 120, '#ff7a59'); ctx.restore(); }
  // три отдельные сцены на одном треугольнике
  const mainA = win(t, S.rat, S.cen);
  if (mainA > 0) { ctx.save(); ctx.globalAlpha *= mainA; tri(TA, TB, TC, 1);
    // --- крыса
    const rk = ease(seg(t, V('r1') + .6, V('r1') + 2.6));
    line(TA, L, rk, RATC, 8); angArc(TA, TB, L, 80, RATC, seg(t, V('n1') + 1, V('n1') + 1.5)); angArc(TA, L, TC, 80, RATC, seg(t, V('n1') + 1.6, V('n1') + 2.1));
    if (t < S.mon + .5) { const p = P2(TA, L, rk); rat(p.x + 10, p.y - 30, .5, t, { run: rk > 0 && rk < 1, rot: rk < 1 ? .9 : 0, talk: lvl('R', t) }); }
    dotc(L, RATC, rk >= 1 ? 1 : 0); if (t > V('n1') + 2.4) label('биссектриса', L.x + 60, L.y + 90, RATC, appear(t, V('n1') + 2.4), 36);
    // --- обезьяна
    const mk = seg(t, V('m1') + 1.2, V('m1') + 2.6), mp = P2(TA, M, ease(mk));
    line(TA, M, ease(mk), MONC, 8);
    if (t > S.mon - .2 && t < S.cat + .5) monkey(mp.x, mp.y - 60 - Math.sin(Math.PI * mk) * 220, .5, t, { up: mk > 0 && mk < 1, talk: lvl('M', t) });
    tickMark(TB, M, MONC, seg(t, V('n2') + 1.6, V('n2') + 2), 2); tickMark(M, TC, MONC, seg(t, V('n2') + 2, V('n2') + 2.4), 2);
    dotc(M, MONC, mk >= 1 ? 1 : 0); if (t > V('n2') + 2.4) label('медиана', M.x + 40, M.y + 150, MONC, appear(t, V('n2') + 2.4), 36);
    // --- кот
    const ck = seg(t, V('c1') + 1.5, V('c1') + 3.2), cp = P2(TA, Hh, ease(ck));
    line(TA, Hh, ease(ck), CATC, 8);
    if (t > S.cat - .2) cat(cp.x - 10, cp.y - 40, .5, t, { arch: ck > 0 && ck < 1 ? 1 : .3, rot: 0, talk: lvl('C', t) });
    rightAngle(Hh, TA, TC, CATC, seg(t, V('n3') + 1.5, V('n3') + 2)); if (t > V('n3') + 3.3) label('высота  90°', Hh.x - 40, Hh.y + 150, CATC, appear(t, V('n3') + 3.3), 36);
    ctx.restore(); }
  // центр тяжести
  const cA = win(t, S.cen, S.inc);
  if (cA > 0) { ctx.save(); ctx.globalAlpha *= cA; tri(TA, TB, TC, 1);
    const G = { x: (TA.x + TB.x + TC.x) / 3, y: (TA.y + TB.y + TC.y) / 3 };
    const med = [[TA, P2(TB, TC, .5)], [TB, P2(TA, TC, .5)], [TC, P2(TA, TB, .5)]];
    med.forEach(([P, Q], i) => { line(P, Q, ease(seg(t, V('n4') + 1 + i * .7, V('n4') + 1.6 + i * .7)), MONC, 6); tickMark(i === 0 ? TB : i === 1 ? TA : TA, Q, MONC, seg(t, V('n4') + 1.6 + i * .7, V('n4') + 2 + i * .7), i + 1); tickMark(Q, i === 0 ? TC : i === 1 ? TC : TB, MONC, seg(t, V('n4') + 1.6 + i * .7, V('n4') + 2 + i * .7), i + 1); });
    dotc(G, '#ff4f5e', seg(t, V('n4') + 3.6, V('n4') + 4), 15);
    const rk = seg(t, V('n4') + 5.5, V('n4') + 6); if (rk > 0) { const Q = P2(TB, TC, .5); text('2', lerp(TA.x, G.x, .5) - 40, lerp(TA.y, G.y, .5), 54, '#ff4f5e'); text('1', lerp(G.x, Q.x, .5) - 36, lerp(G.y, Q.y, .5) + 10, 54, '#ff4f5e'); label('2 : 1', 820, 520, '#ff4f5e', rk, 46); }
    if (t > V('m2') - .3) { const b = Math.sin(t * 3) * .04; ctx.save(); ctx.translate(G.x, G.y); ctx.rotate(b); ctx.translate(-G.x, -G.y); ctx.restore(); monkey(G.x + 10, G.y + 260, .55, t, { balance: true, talk: lvl('M', t) });
      ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(G.x + 40, G.y + 200); ctx.lineTo(G.x, G.y + 18); ctx.stroke(); }
    ctx.restore(); }
  // инцентр и сыр
  const nA = win(t, S.inc, S.iso);
  if (nA > 0) { ctx.save(); ctx.globalAlpha *= nA;
    const a = dist(TB, TC), b = dist(TA, TC), c = dist(TA, TB), p = a + b + c;
    const I = { x: (a * TA.x + b * TB.x + c * TC.x) / p, y: (a * TA.y + b * TB.y + c * TC.y) / p }, r = dist(I, foot(I, TB, TC));
    const ck = ease(seg(t, V('r2') - .2, V('r2') + 1));
    if (ck > 0) { ctx.save(); ctx.fillStyle = '#ffd24a'; ctx.strokeStyle = '#d9a21a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(I.x, I.y, r * ck, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2b52a';
      for (const [dx, dy, rr] of [[-.4, -.3, .14], [.35, -.1, .1], [-.1, .4, .12], [.3, .45, .08], [-.55, .2, .07]]) { ctx.beginPath(); ctx.arc(I.x + dx * r * ck, I.y + dy * r * ck, rr * r * ck, 0, 7); ctx.fill(); } ctx.restore(); }
    tri(TA, TB, TC, 1);
    [[TA, TB, TC], [TB, TA, TC], [TC, TA, TB]].forEach(([P, Q, R0], i) => { const F = bisFoot(P, Q, R0); line(P, F, ease(seg(t, V('n5') + .6 + i * .6, V('n5') + 1.2 + i * .6)), RATC, 6); angArc(P, Q, F, 60, RATC, seg(t, V('n5') + 1.2 + i * .6, V('n5') + 1.6 + i * .6), i + 1); angArc(P, F, R0, 60, RATC, seg(t, V('n5') + 1.2 + i * .6, V('n5') + 1.6 + i * .6), i + 1); });
    dotc(I, '#ff4f5e', seg(t, V('n5') + 2.6, V('n5') + 3), 14);
    if (t > V('r2') - .3) rat(I.x + 40, I.y - 10, .45, t, { cheese: true, talk: lvl('R', t) });
    ctx.restore(); }
  // равнобедренный: все трое на одной линии
  const sA = win(t, S.iso, S.sheet);
  if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA;
    const A = { x: 540, y: 430 }, B = { x: 180, y: 1100 }, C = { x: 900, y: 1100 }, Mi = P2(B, C, .5);
    tri(A, B, C, ease(seg(t, S.iso, S.iso + 1)));
    tickMark(A, B, INKC, seg(t, V('n6') + 1.5, V('n6') + 2), 1); tickMark(A, C, INKC, seg(t, V('n6') + 1.5, V('n6') + 2), 1);
    const run = ease(seg(t, V('n6') + 3.4, V('n6') + 5.2));
    line(A, Mi, run, RATC, 18); line(A, Mi, run, MONC, 11); line(A, Mi, run, CATC, 5);
    const bump = seg(t, V('c2') - .2, VE('m3') + .3);
    const p = P2(A, Mi, run * .92), jit = bump > 0 && bump < 1 ? Math.sin(t * 40) * 8 : 0;
    cat(p.x - 30 + jit, p.y - 80, .42, t, { talk: lvl('C', t), arch: .6 }); rat(p.x + 70 - jit, p.y - 40, .4, t, { talk: lvl('R', t), run: run > 0 && run < 1 }); monkey(p.x + 10, p.y - 190 + jit, .42, t, { talk: lvl('M', t), up: bump > 0 });
    boom(p.x, p.y - 140, seg(t, V('c2') - .3, V('c2') + 1.3));
    angArc(A, B, Mi, 80, RATC, seg(t, V('n7') + 1, V('n7') + 1.4)); angArc(A, Mi, C, 80, RATC, seg(t, V('n7') + 1, V('n7') + 1.4));
    tickMark(B, Mi, MONC, seg(t, V('n7') + 2, V('n7') + 2.4), 2); tickMark(Mi, C, MONC, seg(t, V('n7') + 2, V('n7') + 2.4), 2); rightAngle(Mi, A, C, CATC, seg(t, V('n7') + 3, V('n7') + 3.4));
    if (t > V('n7') + 3.4) label('бис. = мед. = выс.', 540, 1200, '#ff4f5e', appear(t, V('n7') + 3.4), 38);
    ctx.restore(); }
  // шпаргалка
  const hA = win(t, S.sheet, S.end + 2);
  if (hA > 0) { ctx.save(); ctx.globalAlpha *= hA;
    const rows = [[rat, 'БИССЕКТРИСА — крыса', 'делит УГОЛ пополам', RATC], [monkey, 'МЕДИАНА — обезьяна', 'в СЕРЕДИНУ стороны', MONC], [cat, 'ВЫСОТА — кот', 'под углом 90°', CATC]];
    rows.forEach(([fn, a, b, col], i) => { const k = appear(t, S.sheet + .3 + i * .5); if (k <= 0) return; const y = 470 + i * 270;
      ctx.save(); ctx.translate(540, y); ctx.scale(k, k); rrect(-450, -110, 900, 220, 34); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
      text(a, 90, -15, 44, col); text(b, 90, 50, 40, INKC); ctx.restore(); fn(220, y + 10, .55 * k, t, {}); });
    ctx.restore(); }
}

// ===================== актёры внизу и субтитры =====================
function cast(t) {
  const enter = easeOutBack(seg(t, .3, 1.3));
  const sp = id => t > V(id) - .05 && t < VE(id) + .05;
  const jump = w => allIds.some(id => VO[id][3] === w && sp(id)) ? Math.abs(Math.sin(t * 9)) * 18 : Math.abs(Math.sin(t * 2)) * 4;
  rat(lerp(-300, 200, enter), 1480 - jump('R'), .65, t, { talk: lvl('R', t) });
  monkey(540, lerp(2200, 1450, enter) - jump('M'), .7, t, { talk: lvl('M', t), up: allIds.some(id => VO[id][3] === 'M' && sp(id)) });
  cat(lerp(1400, 880, enter), 1500 - jump('C'), .65, t, { talk: lvl('C', t), sleepy: !allIds.some(id => VO[id][3] === 'C' && sp(id)) });
}
const TAGS = { N: ['РАССКАЗЧИК', '#5c6fae'], R: ['КРЫСА-БИССЕКТРИСА', RATC], M: ['ОБЕЗЬЯНА-МЕДИАНА', MONC], C: ['КОТ-ВЫСОТА', CATC] };
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .2, .15); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1770);
    ctx.font = `900 48px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 960 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const [tag, tc] = TAGS[who]; ctx.font = `900 28px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 30, tw, 44, 22); ctx.fillStyle = tc; ctx.fill(); text(tag, 0, -52 - (lines.length - 1) * 30, 28, '#fff');
    lines.forEach((l, i) => text(l, 0, 20 + (i - (lines.length - 1) / 2) * 58, 48, '#fff', { stroke: INKC, strokeW: 12 }));
    ctx.restore(); break;
  }
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawPark(t); drawPaper(t);
  ctx.save(); rrect(BX, BY, BW, BH, 34); ctx.clip(); sceneBoard(t); ctx.restore();
  header(t); cast(t); subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .4), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
