// ===================== общие помощники =====================
const speaking = id => { const [a, d] = VO[id]; return t_ => t_ > a && t_ < a + d; };
const isTalk = (t, ...list) => list.some(id => t > VO[id][0] && t < VO[id][0] + VO[id][1]);
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
function sym(str, x, y, size, k, col = INK) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(k); ctx.scale(e, e); text(str, 0, 0, size, col); ctx.restore(); }
function formulaCard(str, y, k, bg = '#fffbe0', size = 58, x = W / 2) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(-.015);
  const w = formulaWidth(str, size) + 90;
  rrect(-w / 2, -size * 1.05, w, size * 1.6, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  drawFormula(str, 0, size * .3, size, { color: INK }); ctx.restore();
}
// мультяшная мордочка
function faceAt(x, y, r, col, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(s * r * .36, -r * .12, r * .26, r * .32, 0, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s * r * .36 + (o.look || 0) * r * .1, -r * .08, r * .13, 0, 7); ctx.fill();
    if (o.angry) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(s * r * .62, -r * .55); ctx.lineTo(s * r * .12, -r * .38); ctx.stroke(); }
    if (o.scared) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(s * r * .6, -r * .42); ctx.lineTo(s * r * .15, -r * .6); ctx.stroke(); }
  }
  ctx.fillStyle = '#7a2038'; ctx.lineWidth = 4;
  const open = o.talk ? .3 + .7 * Math.abs(Math.sin(o.t * 16)) : 0;
  if (o.scared && !o.talk) { ctx.beginPath(); ctx.ellipse(0, r * .45, r * .14, r * .18, 0, 0, 7); ctx.fill(); }
  else if (open > 0) { ctx.beginPath(); ctx.ellipse(0, r * .42, r * .25, r * (.06 + .2 * open), 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (o.angry) { ctx.beginPath(); ctx.moveTo(-r * .25, r * .5); ctx.lineTo(r * .25, r * .45); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, r * .3, r * .28, .3, Math.PI - .3); ctx.stroke(); }
  if (o.sweat) { ctx.fillStyle = '#6cc6ff'; ctx.beginPath(); ctx.ellipse(r * .85, -r * .5 + (o.t * 60 % 20), r * .12, r * .2, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
// комикс-облачко персонажа
function charBubble(id, t, x, y, tail, maxW = 520) {
  const [a, d, str] = VO[id]; const k = win(t, a - .15, a + d + .5, .25); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e);
  ctx.font = `900 44px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 60, h = 30 + lines.length * 54;
  rrect(-w / 2, -h, w, h, 34); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tail - 18, -4); ctx.lineTo(tail * 1.6, 46); ctx.lineTo(tail + 18, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(tail - 14, -12, 28, 12);
  lines.forEach((l, i) => text(l, 0, -h + 58 + i * 54, 44, INK));
  ctx.restore();
}
function dotP(x, y, col, label, k, pulse, lx = 0, ly = -40) {
  if (k <= 0) return; const s = easeOutBack(k) * (1 + pulse * .5);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill();
  ctx.restore(); if (label) text(label, x + lx, y + ly, 48, INK);
  if (pulse > 0) { ctx.save(); ctx.globalAlpha *= pulse; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 30 + (1 - pulse) * 40, 0, 7); ctx.stroke(); ctx.restore(); }
}
const pulseAt = (t, at) => t > at && t < at + 1 ? 1 - (t - at) : 0;
function lineChar(x1, y1, x2, y2, col, k) {
  if (k <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.restore();
}

// ===================== ИНТРО =====================
function sceneIntro(t) {
  const A = win(t, .6, S.ep1); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const k = appear(t, .8, .6);
  ctx.save(); ctx.translate(W / 2, 640); ctx.scale(k, k); ctx.rotate(-.04);
  rrect(-330, -110, 660, 190, 40); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  text('МЕМЫ', 0, 15, 110, INK); ctx.restore();
  text('оживают!', W / 2, 830, 80, '#e0703a');
  // мини-превью: кружок и квадрат
  const k2 = appear(t, 1.6);
  ctx.save(); ctx.globalAlpha *= clamp(k2);
  ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(330, 1060, 90, 0, 7); ctx.stroke();
  lineChar(200, 985, 470, 940, '#ff4f5e', 1);
  ctx.fillStyle = '#9cc7ff'; ctx.fillRect(640, 980, 160, 160); ctx.strokeRect(640, 980, 160, 160);
  text('√', 880, 1130, 150, INK);
  ctx.restore();
  ctx.restore();
}

// ===================== МЕМ 1: касательная и секущая =====================
const O = { x: 540, y: 820 }, R = 215;
function sceneLines(t) {
  const A = win(t, S.ep1, S.ep2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  // окружность рисуется
  const ck = seg(t, V('b1') + .3, V('b1') + 1.5);
  ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(O.x, O.y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ck); ctx.stroke(); ctx.restore();
  if (ck > .5) { dotP(O.x, O.y, '#8a8aa0', 'O', 1, 0, 30, -16); }
  // касательная p
  const th = -2.35, Ax = O.x + R * Math.cos(th), Ay = O.y + R * Math.sin(th);
  const dx = -Math.sin(th), dy = Math.cos(th);
  const tIn = ease(seg(t, V('t1') - .6, V('t1') + .2));
  const off = (1 - tIn) * 700;
  const nx = Math.cos(th), ny = Math.sin(th);
  const lean = isTalk(t, 't2') ? Math.sin(t * 8) * 6 : 0;
  if (tIn > 0) {
    const ox = nx * off, oy = ny * off;
    const e1 = { x: Ax + dx * 330 + ox, y: Ay + dy * 330 + oy }, e2 = { x: Ax - dx * 330 + ox, y: Ay - dy * 330 + oy };
    lineChar(e1.x, e1.y, e2.x, e2.y, '#ff4f5e', 1);
    const head = e1.y < e2.y ? e1 : e2;
    faceAt(head.x + lean, head.y - 30, 46, '#ffb3bd', { t, talk: isTalk(t, 't1', 't2'), angry: t > V('t2') - .3 && t < VE('s2') + .8, look: 1 });
    text('p', e2.x - 30, e2.y + 10, 46, '#ff4f5e');
    dotP(Ax, Ay, '#ff4f5e', 'A', seg(t, V('t1') + 2.6, V('t1') + 3), pulseAt(t, V('t1') + 2.8) + pulseAt(t, V('b3') + 1), -40, -20);
  }
  // секущая h
  const ph = .1, ux = Math.cos(ph), uy = Math.sin(ph), P0 = { x: O.x, y: O.y + 135 };
  const dd = P0.y - O.y; // точки пересечения
  const bq = 2 * (0 * ux + dd * uy), cq = dd * dd - R * R; const disc = Math.sqrt(bq * bq - 4 * cq);
  const s1 = (-bq - disc) / 2, s2 = (-bq + disc) / 2;
  const sIn = ease(seg(t, V('s1') - .6, V('s1') + .2));
  if (sIn > 0) {
    const sh = (1 - sIn) * 800 + (isTalk(t, 's2') ? Math.sin(t * 40) * 6 : 0);
    const e1 = { x: P0.x - ux * 440 + sh, y: P0.y - uy * 440 }, e2 = { x: P0.x + ux * 440 + sh, y: P0.y + uy * 440 };
    lineChar(e1.x, e1.y, e2.x, e2.y, '#1fbf6a', 1);
    faceAt(e2.x + 10, e2.y - 46, 46, '#b8f0cf', { t, talk: isTalk(t, 's1', 's2'), angry: t > V('t2') && t < VE('s2') + .8, look: -1 });
    text('h', e1.x + 10, e1.y + 50, 46, '#1fbf6a');
    const Bx = P0.x + ux * s1, By = P0.y + uy * s1, Cx = P0.x + ux * s2, Cy = P0.y + uy * s2;
    dotP(Bx, By, '#1fbf6a', 'B', seg(t, V('s1') + 3.0, V('s1') + 3.4), pulseAt(t, V('s1') + 3.2), -10, 58);
    dotP(Cx, Cy, '#1fbf6a', 'C', seg(t, V('s1') + 3.8, V('s1') + 4.2), pulseAt(t, V('s1') + 4.0), 10, 58);
  }
  // мимо проходящая прямая
  const mIn = ease(seg(t, V('m1') - .8, V('m1') + .1));
  if (mIn > 0) {
    const mx = O.x + R + 110, slide = (1 - mIn) * 900;
    const e1 = { x: mx + 60, y: O.y - 280 + slide }, e2 = { x: mx - 20, y: O.y + 260 + slide };
    lineChar(e1.x, e1.y, e2.x, e2.y, '#8a8aa0', 1);
    faceAt(e1.x, e1.y - 40, 42, '#e2e2ee', { t, talk: isTalk(t, 'm1'), look: -1 });
  }
  // облачка персонажей
  charBubble('t1', t, 330, 470, 60, 460); charBubble('t2', t, 330, 470, 60);
  charBubble('s1', t, 650, 1150, 140, 520); charBubble('s2', t, 640, 1150, 140);
  charBubble('m1', t, 700, 440, 80);
  // каламбур
  const pk = win(t, V('b2') + .5, V('b3') + .3);
  if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk;
    formulaCard('касательная — касается', 470, appear(t, V('b2') + .5), '#ffe1e5', 46);
    formulaCard('секущая — сечёт', 1215, appear(t, V('b2') + 2.6), '#dcf8e6', 46);
    ctx.restore(); }
  // радиус и прямой угол
  const rk = seg(t, V('b3') + 1.2, V('b3') + 2.2);
  if (rk > 0 && t < S.ep2) {
    const ex = lerp(O.x, Ax, rk), ey = lerp(O.y, Ay, rk);
    ctx.save(); ctx.strokeStyle = PURPLE; ctx.lineWidth = 8; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.restore();
    if (rk > .5) text('r', (O.x + Ax) / 2 + 26, (O.y + Ay) / 2 + 30, 44, PURPLE);
    const ak = seg(t, V('b3') + 3, V('b3') + 3.5);
    if (ak > 0) { ctx.save(); ctx.globalAlpha *= ak; ctx.translate(Ax, Ay); ctx.rotate(th + Math.PI);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-34, 34); ctx.lineTo(0, 34); ctx.stroke(); ctx.restore();
      badge2('90°', Ax + 95, Ay + 40, 44, '#ffe14d', appear(t, V('b3') + 3.3)); }
  }
  // итог: 0 / 1 / 2
  const sk = seg(t, V('b4'), V('b4') + .5);
  if (sk > 0) {
    const items = [['0 точек', 'мимо', '#8a8aa0', V('b4') + .2], ['1 точка', 'касательная', '#ff4f5e', V('b4') + 2.3], ['2 точки', 'секущая', '#1fbf6a', V('b4') + 3.8]];
    items.forEach(([a, b, c, at], i) => { const k = appear(t, at); if (k <= 0) return;
      ctx.save(); ctx.translate(215 + i * 325, 1205); ctx.scale(k, k);
      rrect(-150, -70, 300, 130, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = c; ctx.stroke();
      text(a, 0, -14, 42, c); text(b, 0, 38, 36, INK); ctx.restore(); });
  }
  ctx.restore();
}
function badge2(str, x, y, size, bg, k) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.05);
  const w = formulaWidth(str, size) + size; rrect(-w / 2, -size * .9, w, size * 1.4, size * .5); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  drawFormula(str, 0, size * .32, size, { color: INK }); ctx.restore();
}

// ===================== МЕМ 2: квадрат против корня =====================
function rootShape(x, y, s, o = {}) {
  // знак корня-персонаж: галочка + крыша
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.shake) ctx.translate(Math.sin(o.t * 50) * 5, 0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = () => { ctx.beginPath(); ctx.moveTo(-170, 10); ctx.lineTo(-120, -10); ctx.lineTo(-60, 150); ctx.lineTo(10, -160); ctx.lineTo(230, -160); };
  ctx.strokeStyle = INK; ctx.lineWidth = 26; path(); ctx.stroke();
  ctx.strokeStyle = '#ffcf5a'; ctx.lineWidth = 14; path(); ctx.stroke();
  if (o.inside) drawFormula(o.inside, 120, 40, 120, { color: INK });
  faceAt(-55, 0, 52, '#fff3c4', { t: o.t, talk: o.talk, scared: o.scared, sweat: o.scared, look: -1 });
  ctx.restore();
}
function squareChar(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.rot) ctx.rotate(o.rot);
  ctx.fillStyle = '#9cc7ff'; ctx.strokeStyle = INK; ctx.lineWidth = 10; rrect(-130, -130, 260, 260, 14); ctx.fill(); ctx.stroke();
  // глаза-брови
  for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 50, -30, 26, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(sd * 50 + 6, -26, 12, 0, 7); ctx.fill();
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sd * 82, -78); ctx.lineTo(sd * 22, -58); ctx.stroke(); }
  ctx.fillStyle = '#7a2038'; ctx.lineWidth = 6;
  if (o.talk) { const op = .3 + .7 * Math.abs(Math.sin(o.t * 14)); ctx.beginPath(); ctx.ellipse(0, 55, 34, 8 + op * 22, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-30, 60); ctx.lineTo(30, 52); ctx.stroke(); }
  if (o.label) text(o.label, 0, 128 - 30, 60, INK);
  ctx.restore();
}
function poof(x, y, k, s = 1) {
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= 1 - clamp((k - .6) / .4);
  const r = 120 + easeOutBack(clamp(k * 2.2)) * 110; ctx.rotate(k * .5);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, rr = i % 2 ? r : r * .66; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  ctx.rotate(-k * .5 - .1); text('ПУФ!', 0, 28, 86, '#ff4f8a', { stroke: INK, strokeW: 12 }); ctx.restore();
}
function sceneRoot(t) {
  const A = win(t, S.ep2, S.sheet); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = S.ep2;
  // фаза 1: противостояние (до V('b6') + 2)
  const merge = seg(t, V('b6') + 1.5, V('b6') + 3.4);    // квадрат летит и становится «²»
  const gone = seg(t, V('b6') + 3.4, V('b6') + 4.4);      // ПУФ
  const trap = t > V('b8') - .2;
  if (!trap) {
    // формула сверху
    const fk = seg(t, V('b6') + 4.4, V('b6') + 4.9);
    if (fk > 0) formulaCard('(√x)^2 = x', 470, fk, '#e9f2ff', 70);
    if (gone < 1) {
      const sqIn = ease(seg(t, t0 + .2, t0 + 1.2)), rtIn = ease(seg(t, t0 + .5, t0 + 1.5));
      const rx = lerp(1300, 720, rtIn), ry = 900;
      const rootK = 1 - ease(gone);
      ctx.save(); ctx.globalAlpha *= rootK;
      rootShape(rx, ry, .9, { t, talk: isTalk(t, 'r1'), scared: t > V('q1') + .5, shake: t > V('q1') + 1 && t < V('b6') + 3.4, inside: 'x' });
      // скобки вокруг корня в момент «возведения»
      if (merge > 0) { ctx.save(); ctx.globalAlpha *= merge; text('(', rx - 230, ry + 90, 330, INK, { weight: 400 }); text(')', rx + 300, ry + 90, 330, INK, { weight: 400 }); ctx.restore(); }
      ctx.restore();
      // квадрат
      const sx0 = lerp(-300, 250, sqIn) + (isTalk(t, 'q1') ? 40 * ease(seg(t, V('q1'), V('q1') + 1)) : t > V('q1') ? 40 : 0), sy0 = 920;
      const tx = rx + 360, ty = ry - 250;
      const e = ease(merge);
      const sx = lerp(sx0, tx, e), sy = lerp(sy0, ty, e) - Math.sin(Math.PI * merge) * 260;
      const ss = lerp(.95, .3, e);
      if (gone <= 0) squareChar(sx, sy, ss, { t, talk: isTalk(t, 'q1'), rot: merge > 0 && merge < 1 ? merge * 6.28 : 0, label: merge >= 1 ? '2' : '' });
      if (merge >= 1 && gone <= 0) { ctx.save(); ctx.translate(sx, sy); text('2', 0, 22, 70, INK); ctx.restore(); }
      poof(rx + 60, ry - 20, gone, 1.2);
    }
    // остаётся x
    const xk = seg(t, V('b6') + 3.8, V('b6') + 4.4);
    if (xk > 0) { ctx.save(); ctx.translate(W / 2, 900 - Math.abs(Math.sin(t * 5)) * 20); const e = easeOutBack(xk); ctx.scale(e, e); text('x', 0, 80, 260, '#e0703a', { stroke: INK, strokeW: 16 }); ctx.restore(); }
    // проверка числами
    const nk = seg(t, V('b7') + .3, V('b7') + .8);
    if (nk > 0) { ctx.save(); ctx.globalAlpha *= nk;
      formulaCard('√9 = 3', 1180, appear(t, V('b7') + .3), '#fff', 58, 320);
      text('→', W / 2, 1200, 80, PURPLE);
      formulaCard('3^2 = 9', 1180, appear(t, V('b7') + 2.6), '#fff', 58, 760);
      ctx.restore(); }
    charBubble('q1', t, 300, 690, -60, 420);
    charBubble('r1', t, 760, 650, -40, 420);
  } else {
    // фаза 2: ловушка √(x²) = |x|
    const fk = seg(t, V('b8') + 3.2, V('b8') + 3.7);
    if (fk > 0) formulaCard('√(x^2) = |x|', 470, fk, '#ffe9d6', 70);
    const inK = appear(t, V('b8'));
    const morph = seg(t, V('r2') - .6, V('r2') + .3);
    if (morph < 1) { ctx.save(); ctx.globalAlpha *= 1 - morph; rootShape(540, 900, .95 * inK, { t, inside: 'x^2' }); ctx.restore(); }
    poof(540, 860, seg(t, V('r2') - .6, V('r2') + .5), 1);
    if (morph > .5) {
      const k = easeOutBack(seg(t, V('r2') - .3, V('r2') + .3));
      ctx.save(); ctx.translate(540, 900); ctx.scale(k, k);
      for (const s of [-1, 1]) { ctx.strokeStyle = INK; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s * 170, -170); ctx.lineTo(s * 170, 170); ctx.stroke();
        ctx.strokeStyle = '#ffcf5a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(s * 170, -170); ctx.lineTo(s * 170, 170); ctx.stroke(); }
      text('x', 0, 70, 200, '#e0703a', { stroke: INK, strokeW: 12 });
      faceAt(-170, -200, 46, '#fff3c4', { t, talk: isTalk(t, 'r2') });
      ctx.restore();
    }
    charBubble('r2', t, 420, 640, -60, 440);
    const ek = seg(t, V('b9') + .3, V('b9') + .8);
    if (ek > 0) formulaCard('√((−3)^2) = √9 = 3 = |−3|', 1200, ek, '#fff', 52);
  }
  ctx.restore();
}

// ===================== шпаргалка =====================
function sheet(t) {
  const A = win(t, S.sheet, S.end + 2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const rows = [
    ['0 точек — мимо, 1 — касательная, 2 — секущая', '#fff6c9', 36],
    ['касательная ⊥ радиусу (90°)', '#ffe1e5', 46],
    ['(√x)^2 = x     (x ≥ 0)', '#e9f2ff', 56],
    ['√(x^2) = |x|', '#ffe9d6', 60],
  ];
  rows.forEach(([f, bg, size], i) => {
    const k = seg(t, S.sheet + .3 + i * .35, S.sheet + .8 + i * .35); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, 470 + i * 200); const e = easeOutBack(k); ctx.scale(e, e); ctx.rotate((i % 2 ? 1 : -1) * .012);
    rrect(-470, -80, 940, 140, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    drawFormula(f, 0, 14, size, { color: INK }); ctx.restore();
  });
  ctx.restore();
}
