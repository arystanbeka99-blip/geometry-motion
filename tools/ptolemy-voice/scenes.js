const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const lvl = (w, t) => { const e = ENVS[w] || ''; const i = Math.floor(t * 30); return i >= 0 && i < e.length ? +e[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const GOLD = '#ffd23f', CYAN = '#3ee8ff', PINK = '#ff4fa8', LIME = '#8dff5a', WHITE = '#f4f0ff', NAVY = '#120a35';
const P2 = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ===================== космос =====================
const STARS = (() => { const r = rng(11); return Array.from({ length: 160 }, () => [r() * W, r() * H, r() * 2.6 + .6, r() * 6]); })();
function drawCosmos(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0b4a'); g.addColorStop(.5, '#2d0f6e'); g.addColorStop(1, '#071a4a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, c] of [[200, 400, 420, '255,79,168'], [900, 1200, 480, '62,232,255'], [300, 1600, 380, '141,255,90'], [850, 300, 300, '255,210,63']]) {
    const rg = ctx.createRadialGradient(x, y, 10, x, y, r); rg.addColorStop(0, `rgba(${c},.28)`); rg.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (const [x, y, r, p] of STARS) { ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.5 + p)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  // планеты
  const sat = { x: 900 + Math.sin(t * .3) * 20, y: 1360 + Math.cos(t * .3) * 10 };
  ctx.save(); ctx.translate(sat.x, sat.y); ctx.rotate(-.35);
  ctx.strokeStyle = 'rgba(255,210,63,.8)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(0, 0, 110, 28, 0, Math.PI, 0); ctx.stroke();
  const pg = ctx.createRadialGradient(-20, -20, 5, 0, 0, 65); pg.addColorStop(0, '#ffb36b'); pg.addColorStop(1, '#d9531e'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 110, 28, 0, 0, Math.PI); ctx.stroke(); ctx.restore();
  const pl = { x: 120, y: 1300 + Math.sin(t * .5) * 12 }; const pg2 = ctx.createRadialGradient(pl.x - 12, pl.y - 12, 4, pl.x, pl.y, 50); pg2.addColorStop(0, '#9ff0ff'); pg2.addColorStop(1, '#2b7bd6'); ctx.fillStyle = pg2; ctx.beginPath(); ctx.arc(pl.x, pl.y, 46, 0, 7); ctx.fill();
  // комета
  const ck = ((t * .12) % 1); const cx = lerp(-200, 1300, ck), cy = lerp(200, 700, ck); const cg = ctx.createLinearGradient(cx - 220, cy - 70, cx, cy); cg.addColorStop(0, 'rgba(255,255,255,0)'); cg.addColorStop(1, 'rgba(255,255,255,.9)');
  ctx.strokeStyle = cg; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 220, cy - 70); ctx.lineTo(cx, cy); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
}
const BX = 50, BY = 260, BW = 980, BH = 1030;
function drawPanel(t) {
  ctx.save(); ctx.shadowColor = 'rgba(62,232,255,.6)'; ctx.shadowBlur = 40; ctx.fillStyle = 'rgba(18,10,53,.82)'; rrect(BX, BY, BW, BH, 40); ctx.fill(); ctx.restore();
  const g = ctx.createLinearGradient(BX, BY, BX + BW, BY + BH); g.addColorStop(0, PINK); g.addColorStop(.5, CYAN); g.addColorStop(1, GOLD);
  ctx.lineWidth = 6; ctx.strokeStyle = g; rrect(BX, BY, BW, BH, 40); ctx.stroke();
}
function header(t) {
  const items = [[0, S.thm, 'ТЕОРЕМА ПТОЛЕМЕЯ'], [S.thm, S.pyth, 'Крест = две пары'], [S.pyth, S.trap, 'Чудо №1: Пифагор'], [S.trap, S.eq, 'Задача 1: трапеция'], [S.eq, S.pent, 'Задача 2: олимпиадная'], [S.pent, S.when, 'Задача 3: золотое сечение'], [S.when, S.ineq, 'Когда звать Птолемея?'], [S.ineq, S.sheet, 'Неравенство Птолемея'], [S.sheet, S.end + 1, 'Шпаргалка']];
  for (const [a, b, s] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 140 - (1 - k) * 30);
    ctx.font = `900 58px ${SANS}`; let fs = 58; const w0 = ctx.measureText(s).width; if (w0 > 900) fs = 58 * 900 / w0; ctx.font = `900 ${fs}px ${SANS}`; const w = ctx.measureText(s).width + 90;
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, PINK); g.addColorStop(1, '#7b5cff'); ctx.fillStyle = g; rrect(-w / 2, -62, w, 106, 53); ctx.fill();
    ctx.save(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; text(s, 0, 12, fs, '#fff'); ctx.restore(); ctx.restore(); }
}

// ===================== неоновая геометрия =====================
function neon(col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
function nline(P, Q, k, col, w = 7, dash) { if (k <= 0) return; ctx.save(); neon(col, w); if (dash) ctx.setLineDash(dash); const E = P2(P, Q, clamp(k)); ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(E.x, E.y); ctx.stroke(); ctx.restore(); }
function ncircle(C, R, k, col = WHITE, w = 5) { if (k <= 0) return; ctx.save(); neon(col, w); ctx.beginPath(); ctx.arc(C.x, C.y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(k)); ctx.stroke(); ctx.restore(); }
function vtx(P, lab, k, col = WHITE, lx = 0, ly = -34) { if (k <= 0) return; ctx.save(); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(P.x, P.y, 11 * easeOutBack(clamp(k)), 0, 7); ctx.fill(); ctx.restore(); if (lab) { ctx.save(); ctx.globalAlpha *= clamp(k); text(lab, P.x + lx, P.y + ly + 14, 46, col); ctx.restore(); } }
const onC = (C, R, a) => ({ x: C.x + R * Math.cos(a), y: C.y - R * Math.sin(a) });
function fcard(str, x, y, size, k, col = WHITE, bg = 'rgba(255,255,255,.08)', border = CYAN) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e);
  let s = size; const w0 = formulaWidth(str, s); if (w0 > 860) s = s * 860 / w0; const w = formulaWidth(str, s) + 70;
  rrect(-w / 2, -s * 1.0, w, s * 1.55, 26); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = border; ctx.stroke(); drawFormula(str, 0, s * .32, s, { color: col }); ctx.restore(); }
function wow(x, y, k, str, col = PINK, s = 1) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .65) / .35); const e = easeOutBack(clamp(k * 2.4)) * s; ctx.scale(e, e); ctx.rotate(-.1 + k * .2);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, rr = i % 2 ? 130 : 86; ctx.lineTo(Math.cos(a) * rr * 1.4, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = NAVY; ctx.stroke();
  text(str, 0, 24, 66, col, { stroke: NAVY, strokeW: 10 }); ctx.restore();
  const r = rng(Math.floor(x * 3 + y)); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 150 + k * 300 * (r() + .4); ctx.save(); ctx.globalAlpha *= 1 - k; ctx.fillStyle = [PINK, CYAN, GOLD, LIME][i % 4]; ctx.translate(x + Math.cos(a) * d * s, y + Math.sin(a) * d * s); ctx.rotate(a); ctx.fillRect(-10, -4, 20, 8); ctx.restore(); } }
function lenLabel(P, Q, str, col, k, off = 34) { if (k <= 0) return; const m = P2(P, Q, .5), dx = Q.y - P.y, dy = -(Q.x - P.x), L = Math.hypot(dx, dy) || 1; ctx.save(); ctx.globalAlpha *= clamp(k); text(str, m.x + dx / L * off, m.y + dy / L * off + 14, 42, col); ctx.restore(); }

// ===================== персонаж: Птолемей =====================
function ptolemy(x, y, s, t, o = {}) {
  blob(x, y, s, t, { ...o, base: '#7b5cff', light: '#c7b6ff', dark: '#4a2fc8', bp: 3.9, extra: () => {
    // звёзды на мантии
    ctx.fillStyle = GOLD; for (const [sx, sy] of [[-60, 40], [50, 70], [-20, 90], [70, 10]]) star5(sx, sy, 12);
    // борода
    ctx.fillStyle = '#f4f0ff'; ctx.beginPath(); ctx.moveTo(-55, 5); ctx.quadraticCurveTo(-60, 95, 0, 110); ctx.quadraticCurveTo(60, 95, 55, 5); ctx.quadraticCurveTo(0, 40, -55, 5); ctx.fill();
    // колпак звездочёта
    ctx.fillStyle = '#2b1a7a'; ctx.beginPath(); ctx.moveTo(-90, -100); ctx.lineTo(10, -260); ctx.lineTo(90, -100); ctx.closePath(); ctx.fill(); ctx.fillStyle = GOLD; star5(5, -175, 22); star5(-30, -125, 10); star5(40, -130, 9);
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(10, -262, 14, 0, 7); ctx.fill();
    // телескоп
    if (!o.noScope) { ctx.save(); ctx.translate(120, 20); ctx.rotate(-.9 + Math.sin(t * .8) * .08); ctx.fillStyle = '#d9b26a'; rrect(-12, -120, 34, 140, 10); ctx.fill(); ctx.fillStyle = '#8a5a34'; rrect(-18, -150, 46, 40, 10); ctx.fill(); ctx.restore(); }
  } });
}
function star5(x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }

// ===================== сцены =====================
const C0 = { x: 540, y: 720 }, R0 = 300;
function scenes(t) {
  // --- интро: астролябия
  const iA = win(t, .3, S.thm);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(540, 700); ctx.rotate(t * (.2 + i * .15) * (i % 2 ? -1 : 1)); neon([CYAN, PINK, GOLD][i], 5); ctx.beginPath(); ctx.ellipse(0, 0, 300 - i * 70, 300 - i * 70, 0, 0, 7); ctx.stroke();
      for (let j = 0; j < 12; j++) { const a = j * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (280 - i * 70), Math.sin(a) * (280 - i * 70)); ctx.lineTo(Math.cos(a) * (300 - i * 70), Math.sin(a) * (300 - i * 70)); ctx.stroke(); } ctx.restore(); }
    ctx.save(); ctx.shadowColor = GOLD; ctx.shadowBlur = 30; text('ПТОЛЕМЕЙ', 540, 720, 92, GOLD); ctx.restore(); text('II век · Александрия', 540, 790, 40, CYAN);
    fcard('AC · BD = AB · CD + BC · AD', 540, 1150, 50, appear(t, 10), WHITE);
    ctx.restore(); }
  // --- теорема
  const tA = win(t, S.thm, S.pyth);
  if (tA > 0) { ctx.save(); ctx.globalAlpha *= tA;
    const A = onC(C0, R0, 2.4), B = onC(C0, R0, 1.0), Cc = onC(C0, R0, -0.55), D = onC(C0, R0, -2.2);
    ncircle(C0, R0, seg(t, S.thm + .2, S.thm + 1.6));
    [[A, 'A', -40, -10], [B, 'B', 40, -20], [Cc, 'C', 44, 20], [D, 'D', -44, 30]].forEach(([P, l, lx, ly], i) => vtx(P, l, seg(t, V('p2') + 2 + i * .4, V('p2') + 2.4 + i * .4), WHITE, lx, ly));
    const sk = seg(t, V('p2') + 3.8, V('p2') + 5);
    const pairOn = t > V('p3') + 3, crossOn = t > V('p3') + 1;
    nline(A, B, sk, pairOn ? CYAN : WHITE, 7); nline(Cc, D, sk, pairOn ? CYAN : WHITE, 7); nline(B, Cc, sk, pairOn ? PINK : WHITE, 7); nline(D, A, sk, pairOn ? PINK : WHITE, 7);
    nline(A, Cc, seg(t, V('p3') + .5, V('p3') + 1.5), GOLD, 9); nline(B, D, seg(t, V('p3') + .8, V('p3') + 1.8), GOLD, 9);
    fcard('AC · BD', 270, 1150, 54, seg(t, V('p3') + 1.5, V('p3') + 2), GOLD, 'rgba(255,210,63,.12)', GOLD);
    fcard('= AB · CD', 560, 1150, 54, seg(t, V('p3') + 3, V('p3') + 3.5), CYAN, 'rgba(62,232,255,.12)', CYAN);
    fcard('+ BC · AD', 850, 1150, 54, seg(t, V('p3') + 4, V('p3') + 4.5), PINK, 'rgba(255,79,168,.12)', PINK);
    // мнемоника
    const mk = appear(t, V('p4') + .3);
    if (mk > 0) { ctx.save(); ctx.translate(540, 380); ctx.scale(mk, mk); rrect(-420, -62, 840, 110, 55); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
      ctx.save(); neon(GOLD, 10); ctx.beginPath(); ctx.moveTo(-370, -35); ctx.lineTo(-310, 25); ctx.moveTo(-310, -35); ctx.lineTo(-370, 25); ctx.stroke(); ctx.restore();
      text('КРЕСТ = ПАРА + ПАРА', 50, 16, 56, WHITE, { stroke: NAVY, strokeW: 8 }); ctx.restore(); }
    wow(540, 720, seg(t, V('p4') + .2, V('p4') + 1.6), 'ЗАПОМНИ!', GOLD, .8);
    ctx.restore(); }
  // --- Пифагор
  const pA = win(t, S.pyth, S.trap);
  if (pA > 0) { ctx.save(); ctx.globalAlpha *= pA;
    const a0 = .6, A = onC(C0, R0, Math.PI - a0), B = onC(C0, R0, a0), Cc = onC(C0, R0, -a0), D = onC(C0, R0, Math.PI + a0);
    ncircle(C0, R0, seg(t, S.pyth, S.pyth + 1)); const rk = seg(t, V('p5') + 1, V('p5') + 2.2);
    ctx.save(); ctx.fillStyle = 'rgba(141,255,90,.12)'; ctx.globalAlpha *= rk; ctx.fillRect(A.x, A.y, B.x - A.x, D.y - A.y); ctx.restore();
    nline(A, B, rk, CYAN); nline(D, Cc, rk, CYAN); nline(B, Cc, rk, PINK); nline(A, D, rk, PINK);
    nline(A, Cc, seg(t, V('p5') + 4.5, V('p5') + 5.3), GOLD, 9); nline(B, D, seg(t, V('p5') + 4.6, V('p5') + 5.4), GOLD, 9);
    lenLabel(A, B, 'a', CYAN, rk); lenLabel(Cc, D, 'a', CYAN, rk); lenLabel(B, Cc, 'b', PINK, rk); lenLabel(D, A, 'b', PINK, rk);
    if (t > V('p5') + 5.4) { text('c', (A.x + C0.x) / 2 + 30, (A.y + C0.y) / 2, 46, GOLD); text('c', (B.x + C0.x) / 2 - 30, (B.y + C0.y) / 2, 46, GOLD); }
    fcard('c · c = a · a + b · b', 540, 1120, 54, seg(t, V('p5') + 6.5, V('p5') + 7));
    fcard('c^2 = a^2 + b^2', 540, 1230, 60, seg(t, V('b3') - .2, V('b3') + .3), LIME, 'rgba(141,255,90,.12)', LIME);
    wow(540, 720, seg(t, V('b3'), V('b3') + 1.6), 'ПИФАГОР!', LIME, .9);
    ctx.restore(); }
  // --- задача 1: трапеция 21, 11, 13
  const zA = win(t, S.trap, S.eq);
  if (zA > 0) { ctx.save(); ctx.globalAlpha *= zA;
    const sc = 28, cx = 540, by = 980; const D = { x: cx - 10.5 * sc, y: by }, Cc = { x: cx + 10.5 * sc, y: by }, A = { x: cx - 5.5 * sc, y: by - 12 * sc }, B = { x: cx + 5.5 * sc, y: by - 12 * sc };
    // описанная окружность: центр на оси x = cx
    const yc = (A.x - cx) ** 2 + A.y ** 2 - (D.x - cx) ** 2 - D.y ** 2; const y0 = yc / (2 * (A.y - D.y)); const R = Math.hypot(D.x - cx, D.y - y0);
    ncircle({ x: cx, y: y0 }, R, seg(t, V('p7') + .3, V('p7') + 1.6), 'rgba(244,240,255,.8)', 4);
    const k = seg(t, S.trap + .2, S.trap + 1.4);
    nline(A, B, k, CYAN); nline(D, Cc, k, CYAN); nline(A, D, k, PINK); nline(B, Cc, k, PINK);
    lenLabel(B, A, '11', CYAN, seg(t, V('p6') + 4, V('p6') + 4.5)); lenLabel(D, Cc, '21', CYAN, seg(t, V('p6') + 4, V('p6') + 4.5), 40); lenLabel(D, A, '13', PINK, seg(t, V('p6') + 5.5, V('p6') + 6)); lenLabel(B, Cc, '13', PINK, seg(t, V('p6') + 5.5, V('p6') + 6));
    nline(A, Cc, seg(t, V('p6') + 7, V('p6') + 8), GOLD, 8); nline(B, D, seg(t, V('p6') + 7.2, V('p6') + 8.2), GOLD, 8);
    if (t > V('p6') + 8) { text('d = ?', cx, by - 120, 50, GOLD); }
    fcard('вписана ✓   d · d = 13 · 13 + 21 · 11', 540, 1090, 42, seg(t, V('p7') + 5, V('p7') + 5.5));
    fcard('d² = 169 + 231 = 400  →  d = 20', 540, 1210, 48, seg(t, V('p7') + 10, V('p7') + 10.5), LIME, 'rgba(141,255,90,.12)', LIME);
    wow(840, 440, seg(t, V('p7') + 14, V('p7') + 15.4), 'd = 20!', LIME, .8);
    ctx.restore(); }
  // --- задача 2: правильный треугольник, P на дуге BC
  const eA = win(t, S.eq, S.pent);
  if (eA > 0) { ctx.save(); ctx.globalAlpha *= eA;
    const C1 = { x: 540, y: 690 }, R = 290; const A = onC(C1, R, Math.PI / 2), B = onC(C1, R, Math.PI / 2 + 2 * Math.PI / 3), Cc = onC(C1, R, Math.PI / 2 - 2 * Math.PI / 3);
    ncircle(C1, R, seg(t, S.eq, S.eq + 1.2)); const k = seg(t, V('p8') + 3, V('p8') + 4.2);
    nline(A, B, k, WHITE, 6); nline(B, Cc, k, WHITE, 6); nline(Cc, A, k, WHITE, 6);
    vtx(A, 'A', k, WHITE, 0, -30); vtx(B, 'B', k, WHITE, -36, 30); vtx(Cc, 'C', k, WHITE, 36, 30);
    // точка P бегает по дуге BC (снизу)
    const pk = seg(t, V('p8') + 6.5, V('p8') + 7.2);
    if (pk > 0) { const ang = -Math.PI / 2 + Math.sin((t - V('p8') - 6.5) * .9) * .85; const P = onC(C1, R, ang);
      nline(P, A, pk, GOLD, 8); nline(P, B, pk, CYAN, 7); nline(P, Cc, pk, PINK, 7); vtx(P, 'P', pk, GOLD, 0, 60);
      const u = x => (x / R).toFixed(2).replace('.', ','); const pa = dist(P, A), pb = dist(P, B), pc = dist(P, Cc);
      if (t > V('b4') - .5) { ctx.save(); ctx.translate(540, 1110); rrect(-440, -48, 880, 90, 30); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
        ctx.font = `900 46px ${SANS}`; ctx.textAlign = 'center'; ctx.fillStyle = GOLD; ctx.fillText(`PA = ${u(pa)}`, -250, 16); ctx.fillStyle = WHITE; ctx.fillText('=', -90, 16); ctx.fillStyle = CYAN; ctx.fillText(u(pb), 10, 16); ctx.fillStyle = WHITE; ctx.fillText('+', 110, 16); ctx.fillStyle = PINK; ctx.fillText(u(pc), 210, 16); ctx.textAlign = 'left'; ctx.restore(); } }
    fcard('PA · a = PB · a + PC · a', 540, 1220, 48, seg(t, V('p9') + 2, V('p9') + 2.5));
    if (t > V('p9') + 7) fcard('PA = PB + PC   ✓', 540, 400, 58, appear(t, V('p9') + 7), LIME, 'rgba(141,255,90,.14)', LIME);
    wow(540, 690, seg(t, V('p9') + 7, V('p9') + 8.4), 'ОДНА СТРОЧКА!', GOLD, .7);
    ctx.restore(); }
  // --- задача 3: пятиугольник и φ
  const fA = win(t, S.pent, S.when);
  if (fA > 0) { ctx.save(); ctx.globalAlpha *= fA;
    const C1 = { x: 540, y: 700 }, R = 290; const Vx = [0, 1, 2, 3, 4].map(i => onC(C1, R, Math.PI / 2 + i * 2 * Math.PI / 5));
    ncircle(C1, R, seg(t, S.pent, S.pent + 1), 'rgba(244,240,255,.5)', 3);
    const k = seg(t, V('p10') + .5, V('p10') + 2);
    for (let i = 0; i < 5; i++) nline(Vx[i], Vx[(i + 1) % 5], k, i === 0 || i === 1 || i === 2 ? CYAN : 'rgba(244,240,255,.5)', 6);
    // четырёхугольник из вершин 0,1,2,3: стороны 1,1,1 и диагональ d; диагонали d,d
    const qk = seg(t, V('p10') + 5, V('p10') + 6.5);
    nline(Vx[0], Vx[3], qk, PINK, 6); nline(Vx[0], Vx[2], qk, GOLD, 8); nline(Vx[1], Vx[3], qk, GOLD, 8);
    if (k >= 1) { lenLabel(Vx[0], Vx[1], '1', CYAN, 1); lenLabel(Vx[1], Vx[2], '1', CYAN, 1); lenLabel(Vx[2], Vx[3], '1', CYAN, 1); }
    if (qk >= 1) lenLabel(Vx[3], Vx[0], 'd', PINK, 1);
    fcard('d · d = 1 · 1 + 1 · d', 540, 1100, 52, seg(t, V('p10') + 7, V('p10') + 7.5));
    fcard('d = (1 + √5) / 2 = φ ≈ 1,618', 540, 1220, 50, seg(t, V('p10') + 10, V('p10') + 10.5), GOLD, 'rgba(255,210,63,.12)', GOLD);
    // золотая спираль
    const sk = seg(t, V('b5') - .2, V('b5') + 2); if (sk > 0) { ctx.save(); neon(GOLD, 5); ctx.beginPath(); for (let i = 0; i <= 200 * sk; i++) { const th = i / 200 * 4 * Math.PI, r = 4 * Math.pow(1.618, th / (Math.PI / 2)); const x = C1.x + r * Math.cos(th) * .6, y = C1.y - r * Math.sin(th) * .6; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
    wow(540, 420, seg(t, V('b5'), V('b5') + 1.5), 'φ !', GOLD, .8);
    ctx.restore(); }
  // --- когда использовать
  const wA = win(t, S.when, S.ineq);
  if (wA > 0) { ctx.save(); ctx.globalAlpha *= wA;
    const items = [['вписанный 4-угольник', CYAN, 'quad'], ['равнобокая трапеция', PINK, 'trap'], ['прямоугольник', LIME, 'rect'], ['точка на дуге', GOLD, 'arc'], ['правильный многоугольник', '#b18cff', 'pent']];
    items.forEach(([name, col, kind], i) => { const at = V('p11') + 5 + i * 1.3, k = appear(t, at); if (k <= 0) return; const x = i < 3 ? 210 + i * 330 : 375 + (i - 3) * 330, y = i < 3 ? 520 : 830;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rrect(-150, -130, 300, 250, 30); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
      ctx.save(); neon(col, 5); ctx.beginPath(); ctx.arc(0, -30, 70, 0, 7); ctx.stroke(); const pts = kind === 'quad' ? [2.3, .9, -.6, -2.1] : kind === 'trap' ? [2.2, .94, -.5, -2.64] : kind === 'rect' ? [2.5, .64, -.64, -2.5] : kind === 'pent' ? [1.57, 2.83, 4.08, 5.34, .31] : [1.57, -.52, -2.62, -1.2];
      ctx.beginPath(); pts.forEach((a, j) => { const x = Math.cos(a) * 70, y = -30 - Math.sin(a) * 70; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke(); ctx.restore();
      ctx.font = `900 30px ${SANS}`; const fs = Math.min(30, 30 * 270 / ctx.measureText(name).width); text(name, 0, 90, fs, WHITE); ctx.restore(); });
    fcard('+ нужно связать ДЛИНЫ: диагональ, равенство, отношение', 540, 1080, 34, appear(t, V('p11') + 12.5));
    fcard('4 точки на окружности → зови Птолемея!', 540, 1200, 46, appear(t, V('p11') + 2), GOLD, 'rgba(255,210,63,.12)', GOLD);
    ctx.restore(); }
  // --- неравенство
  const nA = win(t, S.ineq, S.sheet);
  if (nA > 0) { ctx.save(); ctx.globalAlpha *= nA;
    const A = onC(C0, R0, 2.4), B = onC(C0, R0, 1.0), D = onC(C0, R0, -2.2); const out = .5 + .5 * Math.sin((t - S.ineq) * 1.3); const Cc = onC(C0, R0 * (1 - .45 * out), -0.55);
    ncircle(C0, R0, 1, 'rgba(244,240,255,.6)', 4);
    nline(A, B, 1, CYAN); nline(Cc, D, 1, CYAN); nline(B, Cc, 1, PINK); nline(D, A, 1, PINK); nline(A, Cc, 1, GOLD, 8); nline(B, D, 1, GOLD, 8);
    vtx(Cc, 'C', 1, out > .1 ? PINK : WHITE, 40, 20);
    const lhs = dist(A, Cc) * dist(B, D) / R0 / R0, rhs = (dist(A, B) * dist(Cc, D) + dist(B, Cc) * dist(A, D)) / R0 / R0;
    ctx.save(); ctx.translate(540, 1150); rrect(-420, -48, 840, 90, 30); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill(); ctx.font = `900 50px ${SANS}`; ctx.textAlign = 'center';
    ctx.fillStyle = GOLD; ctx.fillText(lhs.toFixed(2).replace('.', ','), -200, 18); ctx.fillStyle = WHITE; ctx.fillText(lhs < rhs - .005 ? '<' : '=', 0, 18); ctx.fillStyle = CYAN; ctx.fillText(rhs.toFixed(2).replace('.', ','), 200, 18); ctx.textAlign = 'left'; ctx.restore();
    fcard('крест  ≤  пара + пара', 540, 400, 54, appear(t, V('p12') + 1));
    ctx.restore(); }
  // --- шпаргалка
  const sA = win(t, S.sheet, S.end + 2);
  if (sA > 0) { ctx.save(); ctx.globalAlpha *= sA;
    const rows = [['AC · BD = AB · CD + BC · AD', GOLD], ['КРЕСТ = ПАРА + ПАРА', PINK], ['прямоугольник → Пифагор', LIME], ['трапеция, точка на дуге, n-угольник', CYAN], ['не вписан → крест < двух пар', '#b18cff']];
    rows.forEach(([s, c], i) => fcard(s, 540, 410 + i * 175, 48, appear(t, S.sheet + .3 + i * .4), c, 'rgba(255,255,255,.08)', c));
    ctx.restore(); }
}

// ===================== актёры, субтитры, кадр =====================
function cast(t) {
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = ease(seg(t, .2, 1.2)), k2 = ease(seg(t, 3.8, 4.8));
  drawBarsik(t, lvl('B', t), { x: lerp(-200, 230, k), y: 1700, s: .62, dance: sp('B') && t > V('b3') - .5 && t < VE('b3') + .5 || t > S.sheet, point: sp('B') });
  ptolemy(lerp(1350, 830, k2), 1530 - (sp('P') ? Math.abs(Math.sin(t * 6)) * 12 : 0), .78, t, { talk: lvl('P', t), bounce: sp('P') ? Math.sin(t * 14) : 0 });
}
const TAGS = { P: ['ПТОЛЕМЕЙ', '#7b5cff'], B: ['БАРСИК', '#2b9be0'] };
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .2, .15); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1785);
    ctx.font = `900 46px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 980 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const [tag, tc] = TAGS[who]; ctx.font = `900 28px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 28, tw, 44, 22); ctx.fillStyle = tc; ctx.fill(); text(tag, 0, -52 - (lines.length - 1) * 28, 28, '#fff');
    lines.forEach((l, i) => text(l, 0, 20 + (i - (lines.length - 1) / 2) * 56, 46, '#fff', { stroke: NAVY, strokeW: 12 }));
    ctx.restore(); break;
  }
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawCosmos(t); drawPanel(t);
  ctx.save(); rrect(BX, BY, BW, BH, 40); ctx.clip(); scenes(t); ctx.restore();
  header(t); cast(t); subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .5), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
