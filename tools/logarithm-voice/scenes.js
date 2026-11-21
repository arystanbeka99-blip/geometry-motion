// ===================== свои мультяшные «эмодзи» =====================
function face(r, o = {}) {
  ctx.lineWidth = r * .09; ctx.strokeStyle = INK;
  const g = ctx.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
  g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#ffc21a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineCap = 'round';
  if (o.calm) { // 🙂
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(-r * .33, -r * .2, r * .09, r * .15, 0, 0, 7); ctx.ellipse(r * .33, -r * .2, r * .09, r * .15, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, r * .05, r * .45, .5, Math.PI - .5); ctx.stroke(); return;
  }
  // 😄 глаза-дуги и широкая улыбка
  ctx.beginPath(); ctx.arc(-r * .33, -r * .15, r * .16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(r * .33, -r * .15, r * .16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.fillStyle = '#7a2038'; ctx.beginPath(); ctx.moveTo(-r * .55, r * .12); ctx.quadraticCurveTo(0, r * 1.05, r * .55, r * .12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-r * .48, r * .16); ctx.lineTo(r * .48, r * .16); ctx.lineTo(r * .4, r * .3); ctx.lineTo(-r * .4, r * .3); ctx.closePath(); ctx.fill();
}
function drop(r) {
  ctx.lineWidth = r * .12; ctx.strokeStyle = INK;
  const g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#9fe0ff'); g.addColorStop(1, '#1b8cff');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -r * 1.1); ctx.bezierCurveTo(r * .2, -r * .5, r * .75, -r * .05, r * .75, r * .35);
  ctx.arc(0, r * .35, r * .75, 0, Math.PI); ctx.bezierCurveTo(-r * .75, -r * .05, -r * .2, -r * .5, 0, -r * 1.1); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-r * .3, r * .3, r * .12, r * .25, .3, 0, 7); ctx.fill();
}
function eye(r) {
  ctx.lineWidth = r * .1; ctx.strokeStyle = INK; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 1.05, r, 0); ctx.quadraticCurveTo(0, r * 1.05, -r, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.arc(0, 0, r * .42, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r * .22, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * .12, -r * .12, r * .09, 0, 7); ctx.fill();
}
function cloud(r, dark) {
  ctx.lineWidth = r * .09; ctx.strokeStyle = INK; ctx.fillStyle = dark ? '#9aa6c4' : '#fff';
  ctx.beginPath(); ctx.arc(-r * .45, r * .05, r * .42, Math.PI * .5, Math.PI * 1.5); ctx.arc(-r * .1, -r * .3, r * .45, Math.PI * 1.05, Math.PI * 1.85);
  ctx.arc(r * .4, -r * .05, r * .42, Math.PI * 1.3, Math.PI * .5); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function bolt(r) {
  ctx.lineWidth = r * .1; ctx.strokeStyle = INK; ctx.fillStyle = '#ffd21f'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(r * .15, -r); ctx.lineTo(-r * .45, r * .1); ctx.lineTo(-r * .02, r * .1); ctx.lineTo(-r * .2, r); ctx.lineTo(r * .5, -r * .15); ctx.lineTo(r * .05, -r * .15); ctx.closePath(); ctx.fill(); ctx.stroke();
}
function shades(r) {
  ctx.fillStyle = '#111'; ctx.strokeStyle = '#111'; ctx.lineWidth = r * .1;
  rrect(-r * .95, -r * .3, r * .85, r * .55, r * .22); ctx.fill(); rrect(r * .1, -r * .3, r * .85, r * .55, r * .22); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-r * .2, -r * .15); ctx.lineTo(r * .2, -r * .15); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-r * .8, -r * .2, r * .25, r * .1); ctx.fillRect(r * .25, -r * .2, r * .25, r * .1);
}
// icon: 'smile','calm','sweat','eye','eyes','cloud','storm','bolt','drop','shades','cool'
function icon(name, x, y, r, o = {}) {
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s !== undefined) ctx.scale(o.s, o.s);
  if (name === 'smile') face(r);
  else if (name === 'calm') face(r, { calm: 1 });
  else if (name === 'sweat') { face(r); ctx.save(); ctx.translate(r * .72, -r * .7); drop(r * .32); ctx.restore(); }
  else if (name === 'eye') eye(r);
  else if (name === 'eyes') { ctx.save(); ctx.translate(-r * .52, 0); eye(r * .5); ctx.restore(); ctx.save(); ctx.translate(r * .52, 0); eye(r * .5); ctx.restore(); }
  else if (name === 'cloud') cloud(r);
  else if (name === 'storm') { if (!o.noBolt) { ctx.save(); ctx.translate(r * .05, r * .55); bolt(r * .5); ctx.restore(); } ctx.save(); ctx.translate(0, -r * .15); cloud(r, true); ctx.restore(); }
  else if (name === 'bolt') bolt(r);
  else if (name === 'drop') drop(r);
  else if (name === 'shades') shades(r);
  else if (name === 'cool') { face(r, { calm: 1 }); ctx.translate(0, -r * .18); shades(r); }
  ctx.restore();
}

// ===================== строка формулы из текста и иконок =====================
// items: строка (формула) | {ic:'name'} | {sub:'2'} | {subIc:'smile'}
function rowLayout(items, size) {
  const out = []; let x = 0;
  for (const it of items) {
    let w;
    if (typeof it === 'string') w = formulaWidth(it, size);
    else if (it.ic) w = size * 1.15;
    else if (it.sub) { ctx.font = `900 ${size * .55}px ${SANS}`; w = ctx.measureText(it.sub).width + 6; }
    else if (it.subIc) w = size * .7;
    out.push({ it, x, w }); x += w;
  }
  return { parts: out, w: x };
}
// рисует строку; fx(i) → {a, dx, dy, s, hide}
function drawRow(items, cx, y, size, fx = () => ({})) {
  const L = rowLayout(items, size), x0 = cx - L.w / 2, P = [];
  L.parts.forEach((p, i) => {
    const f = fx(i) || {}; const a = f.a ?? 1; const X = x0 + p.x + p.w / 2, Y = y;
    P.push({ x: X, y: Y - size * .33, w: p.w });
    if (a <= 0 || f.hide) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(X + (f.dx || 0), Y + (f.dy || 0)); const s = f.s ?? 1; ctx.scale(s, s);
    const it = p.it;
    if (typeof it === 'string') drawFormula(it, 0, 0, size, { color: f.col || INK });
    else if (it.ic) icon(it.ic, 0, -size * .33, size * .5, it);
    else if (it.sub) text(it.sub, 0, size * .2, size * .55, f.col || PURPLE);
    else if (it.subIc) icon(it.subIc, 0, size * .1, size * .3);
    ctx.restore();
  });
  return P;
}
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
function formulaCard(str, y, k, bg = '#fffbe0', size = 58) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(W / 2, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(-.015);
  const w = formulaWidth(str, size) + 90;
  rrect(-w / 2, -size * 1.05, w, size * 1.6, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  drawFormula(str, 0, size * .3, size, { color: INK }); ctx.restore();
}

// ===================== ИНТРО =====================
function sceneIntro(t) {
  const A = win(t, .6, S.what); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const k = appear(t, .9, .6);
  ctx.save(); ctx.translate(W / 2, 640); ctx.scale(k, k); ctx.rotate(Math.sin(t * 2) * .04);
  text('log', 0, 60, 230, PURPLE, { stroke: '#fff', strokeW: 20 }); ctx.restore();
  const ics = ['smile', 'eyes', 'storm', 'drop', 'cool'];
  ics.forEach((n, i) => { const a = (i / ics.length) * Math.PI * 2 + t * .8; const kk = appear(t, 1.3 + i * .2);
    icon(n, W / 2 + Math.cos(a) * 360, 700 + Math.sin(a) * 300, 62, { s: kk, rot: Math.sin(t * 3 + i) * .2 }); });
  text('логарифмы — это просто!', W / 2, 1190, 54, '#e0703a');
  ctx.restore();
}

// ===================== ЧТО ТАКОЕ ЛОГАРИФМ =====================
function sceneWhat(t) {
  const A = win(t, S.what, S.prod); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const ans = t > V('w2') + 6.2;
  drawRow(['log', { sub: '2' }, ' 8 = ', ans ? '3' : '?'], W / 2, 560, 110, i => i === 3 ? { col: ans ? '#1fbf6a' : '#ff4f5e', s: ans ? 1 + .3 * (1 - seg(t, V('w2') + 6.2, V('w2') + 6.8)) : 1 + Math.sin(t * 6) * .06 } : { col: i === 1 ? PURPLE : INK });
  const q = appear(t, V('w1') + 1.5);
  if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q); text('2 в какой степени = 8 ?', W / 2, 690, 54, '#5c6fae'); ctx.restore(); }
  // три двойки-монетки
  const coinAt = [V('w2') + 2.6, V('w2') + 3.4, V('w2') + 4.2];
  for (let i = 0; i < 3; i++) {
    const k = appear(t, coinAt[i]); if (k <= 0) continue;
    const x = W / 2 - 270 + i * 270, y = 880;
    ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(t * 6 + i)) * 10); ctx.scale(k, k);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 82, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd04a'; ctx.beginPath(); ctx.arc(0, 0, 74, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c98a10'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.stroke();
    text('2', 0, 32, 92, INK);
    ctx.restore();
    // счётчик
    ctx.save(); ctx.globalAlpha *= clamp(k); text(['1 раз', '2 раза', '3 раза'][i], x, 1010, 40, PURPLE); ctx.restore();
    if (i < 2) sym('×', x + 135, 905, 70, appear(t, coinAt[i + 1] - .1));
  }
  const eqk = appear(t, V('w2') + 4.9);
  if (eqk > 0) { ctx.save(); ctx.globalAlpha *= clamp(eqk); text('= 8', W / 2, 1100, 72, '#1fbf6a'); ctx.restore(); }
  const fk = seg(t, V('w3'), V('w3') + .5);
  if (fk > 0) formulaCard('2^3 = 8   ⇔   log₂ 8 = 3', 1220, fk, '#e9fff1', 56);
  ctx.restore();
}

// ===================== ПРОИЗВЕДЕНИЕ: два глаза =====================
function sceneProd(t) {
  const A = win(t, S.prod, S.quot); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = S.prod;
  const split = ease(seg(t, V('p1') + 3.0, V('p1') + 4.2));
  const P1 = drawRow(['log(', { ic: 'eyes' }, ')'], W / 2, 600, 120, i => ({ a: appear(t, t0 + .2 + i * .15), hide: i === 1 && split >= 1 }));
  // глаза разлетаются вниз
  const row2 = ['= log(', { ic: 'eye' }, ') + log(', { ic: 'eye' }, ')'];
  const L2 = drawRow(row2, W / 2, 850, 84, i => ({ a: i === 1 || i === 3 ? (split >= 1 ? 1 : 0) : seg(t, V('p1') + 2.6, V('p1') + 3.2) }));
  if (split > 0 && split < 1) {
    const src = P1[1];
    for (const [j, side] of [[1, -1], [3, 1]]) {
      const d = L2[j]; const x = lerp(src.x + side * 40, d.x, split), y = lerp(src.y, d.y, split) - Math.sin(Math.PI * split) * 140;
      icon('eye', x, y, lerp(60, 42, split), { rot: split * side * 6.28 });
    }
  }
  // формула и пример
  const fk = seg(t, V('p2') + 1.0, V('p2') + 1.5);
  if (fk > 0) formulaCard('log(a·b) = log a + log b', 1060, fk, '#ffe9d6', 60);
  const ek = seg(t, V('p2') + 3.2, V('p2') + 3.7);
  if (ek > 0) { ctx.save(); ctx.globalAlpha *= ek; drawRow(['log', { sub: '2' }, '(4·8) = 2 + 3 = 5'], W / 2, 1230, 54, i => ({ col: i === 1 ? PURPLE : '#5c6fae' })); ctx.restore(); }
  ctx.restore();
}

// ===================== ЧАСТНОЕ: туча ÷ молния =====================
function sceneQuot(t) {
  const A = win(t, S.quot, S.pow); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = S.quot;
  drawRow(['log(', { ic: 'storm' }, ' / ', { ic: 'bolt' }, ')'], W / 2, 590, 110, i => ({ a: appear(t, t0 + .2 + i * .15) }));
  // молния вылетает из тучи
  const fly = seg(t, V('q1') + 3.0, V('q1') + 4.2);
  const r2 = seg(t, V('q1') + 2.4, V('q1') + 2.9);
  if (r2 > 0) {
    const P = drawRow(['= log(', { ic: 'storm', noBolt: fly > 0 }, ') − log(', { ic: 'bolt' }, ')'], W / 2, 820, 80, i => ({ a: r2, col: i === 2 ? PURPLE : INK }));
    if (fly > 0 && fly < 1) { const s = P[1]; icon('bolt', s.x + 4 + fly * 420, s.y + 22 - Math.sin(fly * Math.PI) * 260, 24 + fly * 10, { rot: fly * 8 }); }
  }
  const r3 = appear(t, V('q1') + 4.3);
  if (r3 > 0) drawRow(['= log(', { ic: 'cloud' }, ')'], W / 2, 1010, 84, i => ({ a: clamp(r3), s: i === 1 ? r3 : 1 }));
  const fk = seg(t, V('q2') + .8, V('q2') + 1.3);
  if (fk > 0) formulaCard('log(a / b) = log a − log b', 1200, fk, '#e3f0ff', 60);
  ctx.restore();
}

// ===================== СТЕПЕНЬ: капелька спрыгивает вперёд =====================
function scenePow(t) {
  const A = win(t, S.pow, S.bonus); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = S.pow;
  const jump = seg(t, V('n2') + .3, V('n2') + 1.5);
  const P = drawRow(['log(', { ic: 'smile' }, ')'], W / 2 + 60, 600, 120, i => ({ a: appear(t, t0 + .2 + i * .15), dx: i === 1 ? 0 : 0 }));
  // капелька-степень у смайлика
  const dk = appear(t, V('n1') + 1.6);
  const sm = P[1];
  const from = { x: sm.x + 88, y: sm.y - 70 }, to = { x: P[0].x - 190, y: sm.y + 10 };
  if (dk > 0) {
    const e = ease(jump);
    const x = lerp(from.x, to.x, e), y = lerp(from.y, to.y, e) - Math.sin(Math.PI * jump) * 230;
    icon('drop', x, y, lerp(30, 46, e), { s: dk, rot: jump > 0 && jump < 1 ? jump * 6.28 : 0 });
    if (jump >= 1) text('·', to.x + 62, sm.y + 40, 90, INK);
  }
  if (t > V('n1') + 1.6 && jump <= 0) { ctx.save(); ctx.globalAlpha *= .9; text('степень!', from.x + 60, from.y - 50, 34, PURPLE); ctx.restore(); }
  const fk = seg(t, V('n2') + 3.0, V('n2') + 3.5);
  if (fk > 0) formulaCard('log(a^n) = n · log a', 870, fk, '#efe3ff', 66);
  const mk = seg(t, V('n3') + .2, V('n3') + .7);
  if (mk > 0) { ctx.save(); ctx.globalAlpha *= mk;
    drawRow(['log(', { ic: 'sweat' }, ') = ', { ic: 'drop' }, ' log(', { ic: 'smile' }, ')'], W / 2, 1150, 88, i => ({ s: i === 1 || i === 3 ? appear(t, V('n3') + .2 + i * .15) : 1 }));
    ctx.restore(); }
  ctx.restore();
}

// ===================== БОНУСЫ =====================
function sceneBonus(t) {
  const A = win(t, S.bonus, S.joke); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const k1 = seg(t, V('o1') + 1.0, V('o1') + 1.5);
  if (k1 > 0) { ctx.save(); ctx.globalAlpha *= k1; drawRow(['log', { subIc: 'smile' }, '(', { ic: 'smile' }, ') = 1'], W / 2, 600, 110, i => ({ s: i === 4 ? appear(t, V('o1') + 2.4) : 1, col: i === 4 ? '#1fbf6a' : INK })); ctx.restore();
    ctx.save(); ctx.globalAlpha *= seg(t, V('o1') + 2.4, V('o1') + 3); text('основание = число  →  1', W / 2, 700, 42, '#5c6fae'); ctx.restore(); }
  const k2 = seg(t, V('o1') + 3.8, V('o1') + 4.3);
  if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2;
    ctx.save(); ctx.translate(W / 2, 900); const e = easeOutBack(k2); ctx.scale(e, e);
    drawRow(['log(', '1', ') = ', '0'], 0, 0, 110, i => ({ col: i === 3 ? '#ff4f5e' : INK }));
    ctx.restore(); ctx.restore(); }
  const k3 = seg(t, V('o2') + .3, V('o2') + .8);
  if (k3 > 0) formulaCard('a^0 = 1   ⇒   log 1 = 0', 1150, k3, '#e9fff1', 58);
  ctx.restore();
}

// ===================== ШУТКА: крутой смайлик =====================
function sceneJoke(t) {
  const A = win(t, S.joke, S.sheet); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const t0 = S.joke;
  const out = seg(t, V('j1') + 1.8, V('j1') + 3.0);
  const P = drawRow(['log(', { ic: out > 0 ? 'calm' : 'cool' }, ') = ', { ic: 'shades' }, ' log(', { ic: 'calm' }, ')'], W / 2, 700, 84, i => ({
    a: i <= 1 ? appear(t, t0 + .2 + i * .15) : (i === 3 ? (out >= 1 ? 1 : 0) : seg(t, V('j1') + 1.2, V('j1') + 1.7)) }));
  if (out > 0 && out < 1) { const s = P[1], d = P[3]; icon('shades', lerp(s.x, d.x, ease(out)), lerp(s.y - 10, d.y, ease(out)) - Math.sin(Math.PI * out) * 200, 42, { rot: out * 6.28 }); }
  const k = appear(t, V('j1') + 3.6);
  if (k > 0) { ctx.save(); ctx.translate(W / 2, 960); ctx.rotate(-.06); ctx.scale(k, k);
    rrect(-200, -70, 400, 110, 30); ctx.fillStyle = '#ff7a59'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    text('ШУЧУ! 😉'.replace(' 😉', ''), 0, 15, 64, '#fff'); ctx.restore(); }
  const k2 = seg(t, V('j1') + 4.6, V('j1') + 5.1);
  if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; text('но «степень вперёд» ты запомнил!', W / 2, 1150, 44, PURPLE); ctx.restore(); }
  ctx.restore();
}

// ===================== шпаргалка =====================
function sheet(t) {
  const A = win(t, S.sheet, S.end + 2); if (A <= 0) return;
  ctx.save(); ctx.globalAlpha = A;
  const rows = [
    ['log_a b = c  ⇔  a^c = b', '#fff6c9'],
    ['log(a·b) = log a + log b', '#ffe9d6'],
    ['log(a / b) = log a − log b', '#e3f0ff'],
    ['log(a^n) = n · log a', '#efe3ff'],
    ['log_a a = 1      log 1 = 0', '#e9fff1'],
  ];
  rows.forEach(([f, bg], i) => {
    const k = seg(t, S.sheet + .4 + i * .4, S.sheet + .9 + i * .4); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, 430 + i * 165); const e = easeOutBack(k); ctx.scale(e, e); ctx.rotate((i % 2 ? 1 : -1) * .012);
    rrect(-460, -72, 920, 122, 30); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    // log_a → нижний индекс
    const parts = f.split(/log_a/); const items = [];
    parts.forEach((p, j) => { if (j) { items.push('log'); items.push({ sub: 'a' }); } if (p) items.push(p); });
    drawRow(items, 0, 16, 54, () => ({}));
    ctx.restore();
  });
  const k = seg(t, V('e1') + .3, V('e1') + .8);
  if (k > 0) { ctx.save(); ctx.globalAlpha *= k; text('× → +     ÷ → −     степень → вперёд', W / 2, 1265, 40, '#e0703a'); ctx.restore(); }
  ctx.restore();
}
function sym(str, x, y, size, k, col = INK) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(k); ctx.scale(e, e); text(str, 0, 0, size, col); ctx.restore();
}
