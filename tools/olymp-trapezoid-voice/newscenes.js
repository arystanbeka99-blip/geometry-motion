// ===================== сцены =====================
const CX = 540;
const P = { K: { x: 150, y: 880 }, A: { x: 350, y: 880 }, E: { x: 500, y: 880 }, F: { x: 700, y: 880 }, D: { x: 850, y: 880 }, B: { x: 500, y: 550 }, C: { x: 700, y: 550 } };
P.M = { x: (P.B.x + P.D.x) / 2, y: (P.B.y + P.D.y) / 2 };
const L2 = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
function ln(a, b, k, col, w = 6, dash) { if (k <= 0) return; const e = L2(a, b, clamp(k)); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(e.x, e.y); ctx.stroke(); ctx.restore(); }
function dot2(p, col, k = 1, r = 11) { if (k <= 0) return; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
function lab(s, p, dx, dy, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(p.x + dx, p.y + dy); ctx.scale(k, k); text(s, 0, 16, 46, col, { stroke: '#fff', strokeW: 10, font: '"Times New Roman","DejaVu Serif",serif', weight: 700 }); ctx.restore(); }
function ticks(a, b, n, col, k = 1) { if (k <= 0) return; const m = L2(a, b, .5), ang = Math.atan2(b.y - a.y, b.x - a.x); ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(ang); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.globalAlpha *= clamp(k);
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 10; ctx.beginPath(); ctx.moveTo(o, -14); ctx.lineTo(o, 14); ctx.stroke(); } ctx.restore(); }
function polyF(ps, col, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); ctx.restore(); }
function ccard(s, y, k, bg, bc, size = 46) { eqRow(s, CX + 20, y, size, k, { bg, border: bc }); }
function scenes(t) {
  // ---------- интро: пирамида и тень
  const iA = win(t, .3, S.task + .2);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    ccard('Всесибирская олимпиада 2025/26 · 9 класс', 360, appear(t, 1.8), '#fff6c9', GOLD, 40);
    const pk = seg(t, V('f1') + 1, V('f1') + 2);
    if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk; const gy = 900;
      ctx.strokeStyle = DK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(130, gy); ctx.lineTo(1000, gy); ctx.stroke();
      ctx.fillStyle = '#f2c46b'; ctx.beginPath(); ctx.moveTo(260, gy); ctx.lineTo(450, 560); ctx.lineTo(640, gy); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d9a64a'; ctx.beginPath(); ctx.moveTo(450, 560); ctx.lineTo(640, gy); ctx.lineTo(520, gy); ctx.closePath(); ctx.fill();
      const sh = seg(t, AT('f1', .35), AT('f1', .6));
      ctx.fillStyle = 'rgba(31,37,71,.35)'; ctx.beginPath(); ctx.moveTo(450, gy); ctx.lineTo(lerp(450, 900, sh), gy); ctx.lineTo(450, gy - 6); ctx.fill(); ctx.strokeStyle = 'rgba(31,37,71,.6)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(450, gy + 8); ctx.lineTo(lerp(450, 900, sh), gy + 8); ctx.stroke();
      ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(760, gy); ctx.lineTo(760, gy - 100); ctx.stroke(); ctx.strokeStyle = 'rgba(31,37,71,.6)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(760, gy + 8); ctx.lineTo(lerp(760, 860, sh), gy + 8); ctx.stroke();
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(170, 520, 46, 0, 7); ctx.fill();
      if (sh >= 1) { ctx.strokeStyle = 'rgba(255,170,0,.7)'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(170, 520); ctx.lineTo(900, gy); ctx.moveTo(170, 520); ctx.lineTo(860, gy); ctx.stroke(); ctx.setLineDash([]); }
      ccard('тень палки = палка  ⇒  тень пирамиды = её высота', 1020, appear(t, AT('f1', .62)), '#eef5ff', SKY, 34);
      ccard('Фалес Милетский · ≈ 624–546 до н. э.', 1150, appear(t, AT('f1', .1)), '#f3ecff', VIO, 36);
      ctx.restore(); }
    ctx.restore(); }
  if (t < S.task - .2 || t > S.sheet + .3) { if (t > S.sheet) sheet(t); return; }
  const gA = win(t, S.task - .2, S.sheet + .3);
  ctx.save(); ctx.globalAlpha *= gA;
  // заливки
  polyF([P.K, P.A, P.C, P.B], VIO, .14 * seg(t, AT('b4', .05), AT('b4', .2)) * (1 - seg(t, S.mid, S.mid + .6)));
  polyF([P.K, P.B, P.D], GRN, .14 * seg(t, AT('b5', .1), AT('b5', .3)) * (1 - seg(t, V('f6'), V('f6') + .6)));
  // ось симметрии
  const ax = seg(t, AT('f2', .1), AT('f2', .3)) * (1 - seg(t, S.par, S.par + .6)); if (ax > 0) { ctx.save(); ctx.globalAlpha *= ax; ln({ x: 600, y: 480 }, { x: 600, y: 960 }, 1, GOLD, 4, [14, 10]); ctx.restore(); }
  // продолжение AD влево и BK
  const ext = seg(t, AT('f3', .3), AT('f3', .55)); ln(P.A, P.K, ext, '#7d8799', 4, [12, 10]);
  ln(P.B, P.K, seg(t, AT('f3', .5), AT('f3', .85)), VIO, 6);
  // трапеция
  const tk = seg(t, AT('b2', .04), AT('b2', .35));
  const sides = [[P.A, P.B], [P.B, P.C], [P.C, P.D], [P.D, P.A]]; sides.forEach(([a, b], i) => ln(a, b, tk * 4 - i, DK, 7));
  // высоты
  ln(P.B, P.E, seg(t, AT('b2', .38), AT('b2', .5)), '#7d8799', 4, [12, 8]);
  const fh = seg(t, AT('f2', .38), AT('f2', .5)); ln(P.C, P.F, fh, '#7d8799', 4, [12, 8]);
  const rA = (p, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = '#7d8799'; ctx.lineWidth = 4; ctx.strokeRect(p.x, p.y - 26, 26, 26); ctx.restore(); };
  rA(P.E, seg(t, AT('b2', .5), AT('b2', .55))); rA(P.F, fh);
  // диагонали
  ln(P.B, P.D, seg(t, AT('b2', .64), AT('b2', .78)), SKY, 5);
  ln(P.A, P.C, seg(t, AT('b2', .83), AT('b2', .93)), ORA, 6);
  // равные боковые кусочки
  const pq = seg(t, AT('f2', .57), AT('f2', .7)) * (1 - seg(t, VE('b3'), VE('b3') + .5)); if (pq > 0) { ln(P.A, P.E, 1, GOLD, 12 * pq); ln(P.F, P.D, 1, GOLD, 12 * pq); }
  const ed = seg(t, V('b3') + .3, V('b3') + 1.3) * (1 - seg(t, S.par, S.par + .5)); if (ed > 0) ln(P.E, P.D, ed, GRN, 12);
  // KA = BC
  const kb = seg(t, AT('b4', .5), AT('b4', .65)); ticks(P.K, P.A, 2, VIO, kb); ticks(P.B, P.C, 2, VIO, kb);
  // KE = ED
  const me = seg(t, AT('f4', .75), AT('f4', .9)); ticks(P.K, P.E, 1, RED, me); ticks(P.E, P.D, 1, RED, me);
  const kd = seg(t, V('f4'), AT('f4', .3)) * (1 - seg(t, VE('f4'), VE('f4') + .5)); if (kd > 0) ln(P.K, P.D, kd, RED, 10);
  // BM = MD
  const mm = seg(t, AT('b5', .7), AT('b5', .85)); ticks(P.B, P.M, 2, GRN, mm); ticks(P.M, P.D, 2, GRN, mm);
  // EM: сначала «?», потом средняя линия
  const q = seg(t, AT('b2', .9), AT('b2', 1)); if (t < AT('f5', .3)) ln(P.E, P.M, q, RED, 5, [10, 10]);
  const em = seg(t, AT('f5', .3), AT('f5', .55)); if (em > 0) { const gl = .5 + .5 * Math.sin(t * 7); ctx.save(); ctx.shadowColor = RED; ctx.shadowBlur = 20 * gl; ln(P.E, P.M, em, RED, 9); ctx.restore(); }
  // точки
  const ka = appear(t, AT('b2', .04));
  dot2(P.A, DK, ka, 8); dot2(P.B, DK, ka, 8); dot2(P.C, DK, ka, 8); dot2(P.D, DK, ka, 8);
  lab('A', P.A, -10, 46, DK, ka); lab('B', P.B, -30, -34, DK, ka); lab('C', P.C, 30, -34, DK, ka); lab('D', P.D, 20, 46, DK, ka);
  const ek = appear(t, AT('b2', .5)); dot2(P.E, RED, ek); lab('E', P.E, 0, 50, RED, ek);
  const mk = appear(t, AT('b2', .72)); dot2(P.M, GRN, mk); lab('M', P.M, 36, 10, GRN, mk);
  const fk = appear(t, AT('f2', .5)); dot2(P.F, '#7d8799', fk, 8); lab('F', P.F, 0, 50, '#7d8799', fk);
  const kk = appear(t, AT('f3', .88)); dot2(P.K, VIO, kk, 13); lab('K', P.K, 0, 50, VIO, kk);
  wow(760, 420, seg(t, AT('b6', .75), AT('b6', .75) + 1.6), 'Ч. Т. Д.!', GRN, .6);
  // карточки
  const cards = [
    ['Докажи:  EM ∥ AC', AT('b2', .9), S.sym, '#ffe9e9', RED, 52, 400],
    ['AE = FD = (AD − BC) : 2', AT('f2', .75), S.par, '#fff6c9', GOLD, 46, 1050],
    ['ED = (AD + BC) : 2', V('b3') + .5, S.par, '#eafaee', GRN, 46, 1170],
    ['BK ∥ AC', AT('f3', .5), S.mid, '#f3ecff', VIO, 46, 400],
    ['KACB — параллелограмм ⇒ KA = BC', AT('b4', .2), S.mid, '#f3ecff', VIO, 40, 1030],
    ['Евклид, «Начала», ≈ 300 до н. э.', AT('b4', .75), V('f4') + .3, '#fff6c9', GOLD, 36, 1140],
    ['KE = BC + (AD − BC) : 2 = KD : 2', AT('f4', .35), S.mid, '#ffe9e9', RED, 40, 1140],
    ['E — середина KD,  M — середина BD', AT('b5', .55), V('f5') + .2, '#eafaee', GRN, 40, 1050],
    ['EM — средняя линия ⇒ EM ∥ KB', AT('f5', .6), S.sheet, '#ffe9e9', RED, 44, 1050],
    ['EM ∥ KB ∥ AC  ⇒  EM ∥ AC  ✓', AT('b6', .2), S.sheet, '#eafaee', GRN, 44, 1170],
    ['Бонус:  EM = KB : 2 = AC : 2', AT('f6', .3), S.sheet, '#fff1e2', ORA, 44, 400]];
  for (const [s, a, b, bg, bc, size, y] of cards) { const k = win(t, a, b, .3); if (k <= 0) continue; ctx.save(); ctx.globalAlpha *= k; ccard(s, y, appear(t, a), bg, bc, size); ctx.restore(); }
  ctx.restore();
}
function sheet(t) {
  const cA = win(t, S.sheet, S.end + 2); if (cA <= 0) return; ctx.save(); ctx.globalAlpha *= cA;
  ccard('EM ∥ AC — за 3 хода', 380, appear(t, S.sheet + .2), '#fff6c9', GOLD, 52);
  const rows = [['симметрия: AE = (AD − BC) : 2', GOLD, 'Фалес'], ['достроить параллелограмм KACB', VIO, 'Евклид'], ['найти среднюю линию EM в △KBD', RED, 'Фалес']];
  rows.forEach(([s, col, who], i) => { const k = appear(t, S.sheet + .7 + i * .35); if (k <= 0) return; const y = 560 + i * 190; ctx.save(); ctx.translate(CX + 20, y); ctx.scale(k, k);
    rrect(-420, -70, 840, 140, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke(); badge(String(i + 1), -360, 0, 1, col);
    ctx.font = `900 40px ${SANS}`; let fs = 40; const w = ctx.measureText(s).width; if (w > 640) fs = 40 * 640 / w; text(s, 40, 0, fs, DK); text(who, 40, 46, 30, col); ctx.restore(); });
  ctx.restore();
}

