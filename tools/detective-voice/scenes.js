const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const lvl = (env, t) => { const i = Math.floor(t * 30); return i >= 0 && i < env.length ? +env[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const RED = '#d6283a', PAPER = '#fbf3dc', PAPER2 = '#fff9e8';

// ===================== ночной город и дождь =====================
const WIN_R = rng(5), BLD = (() => { const a = []; let x = -10; while (x < W) { const w = 80 + WIN_R() * 120; a.push({ x, w, h: 200 + WIN_R() * 330, s: WIN_R() * 999 }); x += w + 4; } return a; })();
const RAIN = (() => { const r = rng(8); return Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * H, v: 1400 + r() * 700, l: 30 + r() * 40 })); })();
function drawNight(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060a1f'); g.addColorStop(.55, '#111a3d'); g.addColorStop(1, '#0a0f24');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // луна
  ctx.save(); ctx.shadowColor = '#fff6c8'; ctx.shadowBlur = 60; ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(880, 150, 70, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#060a1f'; ctx.beginPath(); ctx.arc(905, 135, 62, 0, 7); ctx.fill();
  // дома внизу (за персонажами)
  for (const b of BLD) { const top = 1540 - b.h; ctx.fillStyle = '#0d1430'; ctx.fillRect(b.x, top, b.w, b.h);
    const r = rng(b.s | 0); for (let y = top + 18; y < 1520; y += 36) for (let x = b.x + 12; x < b.x + b.w - 16; x += 26) if (r() < .3) { ctx.fillStyle = r() < .5 ? 'rgba(255,214,120,.7)' : 'rgba(120,200,255,.5)'; ctx.fillRect(x, y, 12, 18); } }
  // мокрая улица
  const sg = ctx.createLinearGradient(0, 1540, 0, H); sg.addColorStop(0, '#1a2140'); sg.addColorStop(1, '#0b0f22'); ctx.fillStyle = sg; ctx.fillRect(0, 1540, W, H - 1540);
  ctx.fillStyle = 'rgba(255,214,120,.12)'; ctx.fillRect(120, 1560, 160, 6); ctx.fillRect(600, 1600, 220, 5);
  // фонарь и конус света
  ctx.fillStyle = '#20263f'; ctx.fillRect(905, 1180, 14, 380); ctx.fillRect(860, 1180, 60, 12);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const lg = ctx.createLinearGradient(0, 1195, 0, 1560); lg.addColorStop(0, 'rgba(255,220,140,.35)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(850, 1195); ctx.lineTo(880, 1195); ctx.lineTo(1040, 1560); ctx.lineTo(690, 1560); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(866, 1198, 14, 0, 7); ctx.fill();
}
function drawRain(t) {
  ctx.save(); ctx.strokeStyle = 'rgba(170,200,255,.35)'; ctx.lineWidth = 2;
  for (const d of RAIN) { const y = (d.y + t * d.v) % (H + 100) - 50, x = d.x - (y * .12) % W; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + d.l); ctx.stroke(); }
  ctx.restore();
  // редкая молния
  const fl = Math.max(0, 1 - Math.abs(((t % 23) - 1.2) * 8)); if (fl > 0) { ctx.fillStyle = `rgba(200,220,255,${fl * .25})`; ctx.fillRect(0, 0, W, H); }
}
// пробковая доска
const BX = 50, BY = 250, BW = 980, BH = 900;
function drawCork() {
  ctx.fillStyle = '#5a3a20'; rrect(BX - 20, BY - 20, BW + 40, BH + 40, 16); ctx.fill();
  ctx.fillStyle = '#b98a57'; rrect(BX, BY, BW, BH, 6); ctx.fill();
  const r = rng(3); for (let i = 0; i < 900; i++) { ctx.fillStyle = r() < .5 ? 'rgba(90,55,25,.25)' : 'rgba(255,230,180,.18)'; ctx.fillRect(BX + r() * BW, BY + r() * BH, 3 + r() * 4, 3 + r() * 3); }
  // виньетка — свет настольной лампы
  const vg = ctx.createRadialGradient(540, 650, 150, 540, 700, 720); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
  ctx.fillStyle = vg; ctx.fillRect(BX, BY, BW, BH);
}
function pin(x, y, col = RED) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 4, y + 5, 11, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 3.5, 0, 7); ctx.fill(); }
// записка на доске
function note(str, x, y, size, k, o = {}) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(o.rot ?? -.02);
  const w = Math.max(o.minW || 0, formulaWidth(str, size) + 70), h = size * 1.9;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-w / 2 + 8, -h / 2 + 10, w, h);
  ctx.fillStyle = o.bg || PAPER; ctx.fillRect(-w / 2, -h / 2, w, h);
  if (o.label) text(o.label, -w / 2 + 14, -h / 2 + 30, 24, '#8a6a40', { align: 'left', weight: 800 });
  drawFormula(str, 0, size * .38 + (o.label ? 8 : 0), size, { color: o.col || '#1d1a2b' });
  ctx.restore(); pin(x, y - h * e / 2 + 14, o.pin || RED);
  return { w, h };
}
function string(x1, y1, x2, y2, k) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1, y1);
  const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 40; const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k); ctx.quadraticCurveTo(lerp(x1, mx, k), lerp(y1, my, k), ex, ey); ctx.stroke(); ctx.restore(); }
function stamp(str, x, y, k, col = RED) {
  if (k <= 0) return; const s = k < 1 ? lerp(2.5, 1, easeOutBounce(k)) : 1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.18); ctx.scale(s, s); ctx.globalAlpha *= clamp(k * 2) * .9;
  ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.font = `900 64px ${SANS}`; const w = ctx.measureText(str).width + 50;
  ctx.strokeRect(-w / 2, -50, w, 90); text(str, 0, 20, 64, col); ctx.restore();
}
function cross(x, y, k) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; const d = 60 * k;
  ctx.beginPath(); ctx.moveTo(x - 60, y - 40); ctx.lineTo(x - 60 + 120 * k, y - 40 + 80 * k); ctx.stroke(); if (k > .5) { const k2 = (k - .5) * 2; ctx.beginPath(); ctx.moveTo(x + 60, y - 40); ctx.lineTo(x + 60 - 120 * k2, y - 40 + 80 * k2); ctx.stroke(); } ctx.restore(); }
function tick(x, y, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(k); ctx.scale(e, e); ctx.strokeStyle = '#1fbf6a'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-6, 20); ctx.lineTo(28, -24); ctx.stroke(); ctx.restore(); }
function magnifier(x, y, s, a = -.6) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  ctx.fillStyle = '#4a2c18'; rrect(-12, 60, 24, 110, 10); ctx.fill();
  ctx.fillStyle = 'rgba(170,220,255,.25)'; ctx.strokeStyle = '#d9b26a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-20, -22, 14, 7, -.7, 0, 7); ctx.fill(); ctx.restore();
}

// ===================== персонажи =====================
function fox(t, x, y, talk, o = {}) {
  const b = Math.sin(t * 1.6) * 3;
  ctx.save(); ctx.translate(x, y + b);
  // плащ
  ctx.fillStyle = '#c9a26b'; ctx.beginPath(); ctx.moveTo(-100, 10); ctx.quadraticCurveTo(0, -40, 100, 10); ctx.lineTo(130, 330); ctx.lineTo(-130, 330); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b08850'; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-60, 110); ctx.lineTo(-20, 330); ctx.lineTo(0, 330); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(-120, 170, 240, 22); ctx.fillStyle = '#d9b26a'; ctx.fillRect(-18, 166, 36, 30);
  ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.moveTo(-40, -6); ctx.lineTo(0, 60); ctx.lineTo(40, -6); ctx.closePath(); ctx.fill();
  // рука с лупой
  ctx.save(); ctx.translate(95, 40); ctx.rotate(o.point ? -2.0 + Math.sin(t * 2.5) * .08 : -.5);
  ctx.fillStyle = '#b08850'; rrect(-20, 0, 40, 120, 18); ctx.fill(); ctx.fillStyle = '#e8762c'; ctx.beginPath(); ctx.arc(0, 126, 22, 0, 7); ctx.fill();
  ctx.translate(0, 150); magnifier(0, 40, .7, Math.PI); ctx.restore();
  // голова лиса
  ctx.translate(0, -120);
  ctx.fillStyle = '#e8762c';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 40, -60); ctx.lineTo(s * 95, -150); ctx.lineTo(s * 100, -40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1a12'; ctx.beginPath(); ctx.moveTo(s * 60, -70); ctx.lineTo(s * 92, -130); ctx.lineTo(s * 92, -60); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e8762c'; }
  ctx.beginPath(); ctx.moveTo(-110, -30); ctx.quadraticCurveTo(-100, -110, 0, -110); ctx.quadraticCurveTo(100, -110, 110, -30); ctx.quadraticCurveTo(80, 60, 0, 90); ctx.quadraticCurveTo(-80, 60, -110, -30); ctx.fill();
  ctx.fillStyle = '#fff4e6'; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.quadraticCurveTo(-30, -10, 0, 30); ctx.quadraticCurveTo(30, -10, 90, 0); ctx.quadraticCurveTo(60, 70, 0, 92); ctx.quadraticCurveTo(-60, 70, -90, 0); ctx.fill();
  ctx.fillStyle = '#1d1a2b'; ctx.beginPath(); ctx.ellipse(0, 40, 16, 11, 0, 0, 7); ctx.fill();
  // глаза: прищур детектива
  for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * 40, -30, 20, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b7a3a'; ctx.beginPath(); ctx.arc(s * 40 + 4, -28, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(s * 40 + 4, -28, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#c25a1c'; ctx.beginPath(); ctx.moveTo(s * 18, -42); ctx.lineTo(s * 64, -50); ctx.lineTo(s * 62, -30); ctx.quadraticCurveTo(s * 40, -36, s * 18, -34); ctx.fill(); }
  // рот
  const open = talk; if (open > .12) { ctx.fillStyle = '#5a1a1a'; ctx.beginPath(); ctx.ellipse(0, 66, 22, 4 + open * 14, 0, 0, 7); ctx.fill(); }
  else { ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, 62); ctx.quadraticCurveTo(0, 70, 22, 58); ctx.stroke(); }
  // шляпа
  ctx.fillStyle = '#3a2a1c'; rrect(-150, -118, 300, 26, 13); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-90, -110); ctx.quadraticCurveTo(-95, -210, 0, -205); ctx.quadraticCurveTo(95, -210, 90, -110); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a1f2c'; ctx.fillRect(-90, -138, 180, 22);
  ctx.restore();
}
function owl(t, x, y, talk, o = {}) {
  const b = Math.sin(t * 2.2) * 4; const tilt = o.wow ? Math.sin(t * 10) * .08 : Math.sin(t * .9) * .05;
  ctx.save(); ctx.translate(x, y + b); ctx.rotate(tilt);
  // тело
  ctx.fillStyle = '#7a6a8f'; ctx.beginPath(); ctx.ellipse(0, 0, 95, 115, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c9bedb'; ctx.beginPath(); ctx.ellipse(0, 35, 60, 75, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9c8fb2'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.arc(j * 26, 10 + i * 30, 10, .2, Math.PI - .2); ctx.stroke(); }
  // крылья с блокнотом
  ctx.fillStyle = '#5e4f74'; ctx.beginPath(); ctx.ellipse(-90, 20, 28, 70, .3 + (talk ? Math.sin(t * 9) * .2 : 0), 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(90, 20, 28, 70, -.3, 0, 7); ctx.fill();
  ctx.fillStyle = PAPER; ctx.save(); ctx.translate(70, 50); ctx.rotate(-.2); ctx.fillRect(-30, -40, 60, 80); ctx.strokeStyle = '#8aa'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-22, -26 + i * 16); ctx.lineTo(22, -26 + i * 16); ctx.stroke(); } ctx.restore();
  // уши-пёрышки
  ctx.fillStyle = '#5e4f74'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 40, -95); ctx.lineTo(s * 75, -150); ctx.lineTo(s * 80, -85); ctx.closePath(); ctx.fill(); }
  // глаза
  const big = o.wow ? 1.2 : 1, blink = (t % 3.7) < .12 ? .12 : 1;
  for (const s of [-1, 1]) { ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(s * 40, -55, 36 * big, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d1a2b'; ctx.beginPath(); ctx.ellipse(s * 40, -55, 18 * big, 18 * big * blink, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 40 + 6, -62, 5, 0, 7); ctx.fill(); }
  // клюв
  const op = talk > .12 ? talk : 0; ctx.fillStyle = '#ff9f2a'; ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(14, -24); ctx.lineTo(0, -4 - op * 2); ctx.closePath(); ctx.fill();
  if (op) { ctx.beginPath(); ctx.moveTo(-10, -12 + op * 8); ctx.lineTo(10, -12 + op * 8); ctx.lineTo(0, 4 + op * 10); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // ветка/ящик
  ctx.fillStyle = '#4a2f1c'; rrect(x - 130, y + 110, 260, 26, 13); ctx.fill();
}

// ===================== баннер и субтитры =====================
function banner(t) {
  const items = [[0, S.c1, 'НОЧНОЕ СЛЕДСТВИЕ', 'метод коэффициентов'], [S.c1, S.c2, 'ДЕЛО №1', 'a + b + c = 0'], [S.c2, S.c3, 'ДЕЛО №2', 'a − b + c = 0'], [S.c3, S.sheet, 'ДЕЛО №3', 'особо опасное'], [S.sheet, S.end + 1, 'ДОСЬЕ', 'дело закрыто']];
  for (const [a, b, s1, s2] of items) {
    const k = win(t, a + .1, b, .35); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 125);
    ctx.fillStyle = '#0b0f22'; rrect(-340, -82, 680, 150, 20); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffd98a'; ctx.stroke();
    text(s1, 0, -4, 58, '#ffd98a', { stroke: '#000', strokeW: 6 });
    drawFormula(s2, 0, 48, 34, { color: '#c9d6ff' });
    ctx.restore();
  }
}
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .25, .2); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1765);
    ctx.font = `900 48px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 950 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const tag = who === 'T' ? 'ДЕТЕКТИВ ЛИС' : 'СОВА УЛЯ', tc = who === 'T' ? '#e8762c' : '#7a6a8f';
    ctx.font = `900 30px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 30, tw, 46, 23); ctx.fillStyle = tc; ctx.fill();
    text(tag, 0, -50 - (lines.length - 1) * 30, 30, '#fff');
    lines.forEach((l, i) => drawFormula(l, 0, 20 + (i - (lines.length - 1) / 2) * 60, 48, { color: '#fff' }));
    ctx.restore(); break;
  }
}

// ===================== доска улик =====================
function evidence(x, y, lab, val, k) { note(val, x, y, 50, k, { label: lab, minW: 200, rot: (x % 3 - 1) * .04 }); }
function caseBoard(t) {
  // интро
  const iA = win(t, .4, S.c1);
  if (iA > 0) { ctx.save(); ctx.globalAlpha *= iA;
    note('ax^2 + bx + c = 0', 540, 470, 66, appear(t, 2.0), { label: 'ДЕЛО', rot: -.03 });
    note('D = b^2 − 4ac ?', 380, 740, 52, appear(t, 6.4), { rot: .05, bg: '#ffe2e2' });
    cross(380, 760, seg(t, 9.6, 10.4));
    // секундомер «3 сек»
    const sk = appear(t, 8.5); if (sk > 0) { ctx.save(); ctx.translate(760, 820); ctx.scale(sk, sk);
      ctx.fillStyle = '#e9edf5'; ctx.strokeStyle = '#1d1a2b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1d1a2b'; ctx.fillRect(-16, -140, 32, 26);
      const a = -Math.PI / 2 + ((t - 8.5) % 3) / 3 * Math.PI * 2; ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 85, Math.sin(a) * 85); ctx.stroke();
      text('3 сек', 0, 60, 38, '#1d1a2b'); ctx.restore(); }
    ctx.restore(); }
  // ---------- дело 1
  const A1 = win(t, S.c1, S.c2);
  if (A1 > 0) { ctx.save(); ctx.globalAlpha *= A1;
    note('5x^2 − 8x + 3 = 0', 540, 380, 62, appear(t, V('t2') + .4), { label: 'ДЕЛО №1' });
    const ev = [[230, 'a', '5', V('t2') + 6.0], [540, 'b', '−8', V('t2') + 7.2], [850, 'c', '3', V('t2') + 8.4]];
    for (const [x, l, v, at] of ev) evidence(x, 580, l, v, appear(t, at));
    for (const [x, , , at] of ev) string(x, 540, 540, 735, seg(t, V('t3') + 2.0, V('t3') + 3.0));
    note('a + b + c = 5 − 8 + 3 = 0', 540, 760, 50, appear(t, V('t3') + 3.0), { bg: '#fff6c9' });
    tick(880, 760, appear(t, V('t3') + 5.2));
    note('x₁ = 1      x₂ = c/a = 3/5', 540, 930, 54, appear(t, V('t4') + 4.5), { bg: '#e9fff1', pin: '#1fbf6a' });
    note('x = 1:  a + b + c = 0  ✓', 540, 1070, 44, appear(t, V('t5') + 3.5), { bg: PAPER2, rot: .02 });
    stamp('РАСКРЫТО', 780, 1010, seg(t, V('t5') + 8.2, V('t5') + 9.0));
    // лупа скользит по уликам
    if (t > V('t2') + 5.5 && t < V('t3') + 2) { const p = seg(t, V('t2') + 5.5, V('t3') + 1.5); magnifier(lerp(230, 850, p), 590 + Math.sin(p * 9) * 10, 1); }
    ctx.restore(); }
  // ---------- дело 2
  const A2 = win(t, S.c2, S.c3);
  if (A2 > 0) { ctx.save(); ctx.globalAlpha *= A2;
    note('2x^2 + 7x + 5 = 0', 540, 380, 62, appear(t, V('t6') + .4), { label: 'ДЕЛО №2' });
    note('a + b + c = 2 + 7 + 5 = 14', 540, 560, 48, appear(t, V('t6') + 4.2), { bg: '#ffe2e2' });
    cross(830, 560, seg(t, V('t6') + 6.4, V('t6') + 7.2));
    note('a − b + c = 2 − 7 + 5 = 0', 540, 720, 48, appear(t, V('t7') + 1.5), { bg: '#fff6c9' });
    tick(880, 720, appear(t, V('t7') + 5.0));
    note('x₁ = −1     x₂ = −c/a = −5/2', 540, 890, 50, appear(t, V('t7') + 8.5), { bg: '#e9fff1', pin: '#1fbf6a' });
    note('x = −1:  a − b + c = 0  ✓', 540, 1040, 44, appear(t, V('t8') + 2.5), { bg: PAPER2, rot: .02 });
    stamp('ПОЙМАН', 790, 990, seg(t, V('t8') + 5.4, V('t8') + 6.2));
    ctx.restore(); }
  // ---------- дело 3
  const A3 = win(t, S.c3, S.sheet);
  if (A3 > 0) { ctx.save(); ctx.globalAlpha *= A3;
    note('345x^2 − 137x − 208 = 0', 540, 400, 58, appear(t, V('t9') + .4), { label: 'ДЕЛО №3  ⚠ ОСОБО ОПАСНО', bg: '#ffe9d6' });
    note('D = 137^2 + 4·345·208 = ???', 540, 600, 44, appear(t, V('k4')), { bg: '#ffe2e2', rot: .04 });
    cross(540, 610, seg(t, V('t10'), V('t10') + .8));
    note('345 − 137 − 208 = 0', 540, 780, 54, appear(t, V('t10') + 1.6), { bg: '#fff6c9' });
    tick(860, 780, appear(t, V('t10') + 5.4));
    note('x₁ = 1      x₂ = −208/345', 540, 950, 54, appear(t, V('t10') + 6.0), { bg: '#e9fff1', pin: '#1fbf6a' });
    stamp('3 СЕКУНДЫ', 760, 1070, seg(t, V('t10') + 9.6, V('t10') + 10.4));
    ctx.restore(); }
  // ---------- досье
  const A4 = win(t, S.sheet, S.end + 2);
  if (A4 > 0) { ctx.save(); ctx.globalAlpha *= A4;
    ctx.fillStyle = '#e6c88f'; ctx.save(); ctx.translate(540, 700); ctx.rotate(-.02); ctx.fillRect(-430, -380, 860, 790); ctx.fillStyle = '#d4b37a'; ctx.fillRect(-430, -380, 300, 50); ctx.restore();
    text('ДОСЬЕ: метод коэффициентов', 540, 400, 44, '#3a2a1c');
    note('a + b + c = 0  →  x₁ = 1,  x₂ = c/a', 540, 540, 46, appear(t, S.sheet + .6), { bg: PAPER });
    note('a − b + c = 0  →  x₁ = −1,  x₂ = −c/a', 540, 700, 44, appear(t, S.sheet + 1.4), { bg: PAPER });
    note('почему? подставь x = 1 или x = −1', 540, 860, 40, appear(t, S.sheet + 2.2), { bg: PAPER2 });
    note('сначала улики — потом дискриминант', 540, 1010, 40, appear(t, V('t11') + .5), { bg: '#fff6c9' });
    ctx.restore(); }
}

// ===================== кадр =====================
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawNight(t); drawCork();
  ctx.save(); ctx.beginPath(); ctx.rect(BX, BY, BW, BH); ctx.clip(); caseBoard(t); ctx.restore();
  banner(t);
  const enter = easeOutBack(seg(t, .2, 1.2));
  const sp = id => t > V(id) && t < VE(id);
  fox(t, lerp(-260, 260, enter), 1400, lvl(ENV, t), { point: allIds.some(id => VO[id][3] === 'T' && sp(id)) && t > S.c1 });
  owl(t, lerp(1300, 800, enter), 1370, lvl(ENVK, t), { wow: sp('k4') || sp('k5') || sp('k2') });
  drawRain(t);
  subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .6), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
