const allIds = Object.keys(VO);
const V = id => VO[id][0], VE = id => VO[id][0] + VO[id][1];
const lvl = (w, t) => { const e = ENVS[w] || ''; const i = Math.floor(t * 30); return i >= 0 && i < e.length ? +e[i] / 9 : 0; };
const appear = (t, a, d = .45) => easeOutBack(seg(t, a, a + d));
const DK = '#24204a', VIO = '#8a4dff', ORA = '#ff8a1f', GRN = '#1fbf6a', RED = '#ff4f5e', SKY = '#2f9bff', PNK = '#ff5c8a';
const P2 = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });

// ===================== геометрия тетраэдра (3D) =====================
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const L3 = (a, b, k) => add(a, mul(sub(b, a), k));
function meet(p1, q1, p2, q2) { const d1 = sub(q1, p1), d2 = sub(q2, p2), w = sub(p2, p1); const n = cross(d1, d2); const s = dot(cross(w, d2), n) / dot(n, n); return add(p1, mul(d1, s)); }
const T3 = { S: [0.05, 1.75, 0.05], A: [-1.05, 0, -0.15], B: [-0.05, 0, 0.95], C: [1.15, 0, -0.35] };
T3.M = L3(T3.S, T3.A, .62); T3.N = L3(T3.S, T3.C, .3); T3.P = L3(T3.B, T3.C, .35);
T3.K = meet(T3.M, T3.N, T3.A, T3.C); T3.O = meet(T3.K, T3.P, T3.A, T3.B);
const CT = mul(add(add(T3.S, T3.A), add(T3.B, T3.C)), .25);
const FACES = { SAB: ['S', 'A', 'B'], SBC: ['S', 'B', 'C'], SAC: ['S', 'A', 'C'], ABC: ['A', 'B', 'C'] };
const EDGES = [['S', 'A', 'SAB', 'SAC'], ['S', 'B', 'SAB', 'SBC'], ['S', 'C', 'SBC', 'SAC'], ['A', 'B', 'SAB', 'ABC'], ['B', 'C', 'SBC', 'ABC'], ['A', 'C', 'SAC', 'ABC']];
let VIEW = { yaw: .15, pitch: .32, cx: 680, cy: 830, sc: 270 };
function pr(p) { const v = VIEW, x = p[0] - CT[0], y = p[1] - CT[1], z = p[2] - CT[2]; const x1 = x * Math.cos(v.yaw) + z * Math.sin(v.yaw), z1 = -x * Math.sin(v.yaw) + z * Math.cos(v.yaw);
  const Y = y * Math.cos(v.pitch) - z1 * Math.sin(v.pitch), Z = z1 * Math.cos(v.pitch) + y * Math.sin(v.pitch); return { x: v.cx + x1 * v.sc, y: v.cy - Y * v.sc, X: x1, Y, Z }; }
let PP = {};
function faceVisible(f) { const [a, b, c] = FACES[f].map(k => PP[k]); const others = Object.keys(FACES).length; // нормаль в координатах камеры
  const u = [b.X - a.X, b.Y - a.Y, b.Z - a.Z], w = [c.X - a.X, c.Y - a.Y, c.Z - a.Z]; let n = cross(u, w);
  const opp = ['S', 'A', 'B', 'C'].find(k => !FACES[f].includes(k)); const o = PP[opp]; if (dot(n, [o.X - a.X, o.Y - a.Y, o.Z - a.Z]) > 0) n = mul(n, -1); return n[2] > 0; }
function updateView() { PP = {}; for (const k in T3) PP[k] = pr(T3[k]); VIS = {}; for (const f in FACES) VIS[f] = faceVisible(f); }
let VIS = {};

// ===================== рисование линий =====================
function seg2(P, Q, k, col, w, dash) { if (k <= 0) return null; const E = P2(P, Q, clamp(k)); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(P.x, P.y); ctx.lineTo(E.x, E.y); ctx.stroke(); ctx.restore(); return E; }
function pt(P, r, col, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(P.x, P.y); ctx.scale(k, k); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
function label(s, P, dx, dy, col, k = 1, size = 46) { if (k <= 0) return; ctx.save(); ctx.translate(P.x + dx, P.y + dy); ctx.scale(k, k); text(s, 0, size * .35, size, col, { stroke: '#fff', strokeW: 10, font: '"Times New Roman","DejaVu Serif",serif', weight: 700 }); ctx.restore(); }
function fillFace(f, col, a) { if (a <= 0) return; const ps = FACES[f].map(k => PP[k]); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); ctx.restore(); }
function poly(ps, col, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.fill(); ctx.restore(); }
function hatch(ps, k, col) { if (k <= 0) return; ctx.save(); ctx.beginPath(); ps.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.clip();
  const xs = ps.map(p => p.x), ys = ps.map(p => p.y), x0 = Math.min(...xs) - 400, x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  ctx.strokeStyle = col; ctx.lineWidth = 5; const n = Math.ceil((x1 - x0 + (y1 - y0)) / 30), m = Math.floor(n * clamp(k));
  for (let i = 0; i < m; i++) { const x = x0 + i * 30; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x + (y1 - y0), y0); ctx.stroke(); } ctx.restore(); }
// маленький карандаш-курсор на кончике линии
function tipPencil(E, t) { if (!E) return; ctx.save(); ctx.translate(E.x, E.y); ctx.rotate(-.55); ctx.scale(.5, .5);
  ctx.fillStyle = '#3a2f2a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -26); ctx.lineTo(10, -26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6d2a2'; ctx.beginPath(); ctx.moveTo(-10, -26); ctx.lineTo(-26, -70); ctx.lineTo(26, -70); ctx.lineTo(10, -26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = DK; ctx.lineWidth = 5; ctx.fillRect(-26, -270, 52, 200); ctx.strokeRect(-26, -270, 52, 200); ctx.fillStyle = '#c9c9d6'; ctx.fillRect(-26, -300, 52, 30); ctx.fillStyle = PNK; rrect(-26, -340, 52, 42, 14); ctx.fill(); ctx.restore(); }

// ===================== тетраэдр целиком =====================
function drawTet(t, o = {}) {
  updateView();
  const a = o.alpha ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  // подсветка граней
  if (o.faces) for (const [f, col, al] of o.faces) fillFace(f, col, al);
  // рёбра
  const ek = o.edgeK ?? 1;
  for (const [p, q, f1, f2] of EDGES) { const hidden = !VIS[f1] && !VIS[f2]; seg2(PP[p], PP[q], ek, DK, hidden ? 4 : 7, hidden ? [16, 12] : null); }
  ctx.restore();
}
function vlabels(k) { if (k <= 0) return; const c = { x: (PP.S.x + PP.A.x + PP.B.x + PP.C.x) / 4, y: (PP.S.y + PP.A.y + PP.B.y + PP.C.y) / 4 };
  for (const v of ['S', 'A', 'B', 'C']) { const P = PP[v]; const dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy) || 1; label(v, P, dx / d * 44, dy / d * 44, DK, k); } }

// ===================== фон: тёплый стол, свеча, планшет =====================
function drawWorld(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe7a3'); g.addColorStop(.5, '#ffd36b'); g.addColorStop(1, '#f2b84b'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(160 + i * 170, 1500 + Math.sin(t + i) * 10, 70, 30, 0, 0, 7); ctx.fill(); } ctx.restore();
  // коврик
  ctx.fillStyle = '#2a2e3d'; rrect(-60, 1330, W + 120, 700, 60); ctx.fill();
  // свеча
  const cx = 110, cy = 120; ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.ellipse(cx, cy + 20, 86, 50, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f7e6c4'; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 68, 36, 0, 0, 7); ctx.fill();
  const fl = 1 + Math.sin(t * 13) * .08 + Math.sin(t * 7.3) * .06; const gl = ctx.createRadialGradient(cx, cy - 20, 4, cx, cy - 20, 150); gl.addColorStop(0, 'rgba(255,200,80,.55)'); gl.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = gl; ctx.fillRect(cx - 150, cy - 170, 300, 300);
  ctx.save(); ctx.translate(cx, cy - 2); ctx.scale(1, fl); ctx.fillStyle = '#ff9a1f'; ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(22, -18, 0, 0); ctx.quadraticCurveTo(-22, -18, 0, -60); ctx.fill(); ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.moveTo(0, -38); ctx.quadraticCurveTo(10, -12, 0, -2); ctx.quadraticCurveTo(-10, -12, 0, -38); ctx.fill(); ctx.restore();
  // искорки
  for (let i = 0; i < 14; i++) { const x = (i * 97 + t * 18) % W, y = 40 + ((i * 53) % 180); ctx.globalAlpha = .3 + .3 * Math.sin(t * 2 + i); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
}
const BX = 50, BY = 250, BW = 980, BH = 1060;
function drawBoardPanel() {
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rrect(BX - 10, BY - 4, BW + 20, BH + 34, 60); ctx.fill();
  ctx.fillStyle = '#1d2030'; rrect(BX - 22, BY - 22, BW + 44, BH + 44, 62); ctx.fill(); ctx.strokeStyle = '#e9e4d8'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#ffffff'; rrect(BX, BY, BW, BH, 40); ctx.fill();
  ctx.save(); rrect(BX, BY, BW, BH, 40); ctx.clip(); ctx.strokeStyle = 'rgba(47,155,255,.12)'; ctx.lineWidth = 2;
  for (let x = BX; x < BX + BW; x += 40) { ctx.beginPath(); ctx.moveTo(x, BY); ctx.lineTo(x, BY + BH); ctx.stroke(); } for (let y = BY; y < BY + BH; y += 40) { ctx.beginPath(); ctx.moveTo(BX, y); ctx.lineTo(BX + BW, y); ctx.stroke(); }
  ctx.fillStyle = '#e6f0ff'; ctx.fillRect(BX, BY, BW, 56); ctx.fillStyle = '#9db6e0'; ['✎', '✐', 'T', '◯', '⌫'].forEach((s, i) => text(s, BX + 300 + i * 80, BY + 42, 32, '#7f9cd0')); ctx.restore();
}
function header(t) {
  const items = [[0, S.task, 'Сечение тетраэдра'], [S.task, S.rule1, 'Условие задачи'], [S.rule1, S.trace, 'Правило 1: одна грань'], [S.trace, S.dash, 'Правила 2 и 3: метод следов'], [S.dash, S.sheet, 'Видимое и невидимое'], [S.sheet, S.end + 1, 'Проверь себя']];
  for (const [a, b, s] of items) { const k = win(t, a + .1, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 150 - (1 - k) * 30); ctx.rotate(-.015);
    ctx.font = `900 56px ${SANS}`; let fs = 56; const w0 = ctx.measureText(s).width; if (w0 > 860) fs = 56 * 860 / w0; ctx.font = `900 ${fs}px ${SANS}`; const w = ctx.measureText(s).width + 90;
    rrect(-w / 2, -62, w, 106, 53); ctx.fillStyle = VIO; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = DK; ctx.stroke(); text(s, 0, 12, fs, '#fff'); ctx.restore(); }
}
function card(str, x, y, size, bg, k, col = DK, border = DK) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const e = easeOutBack(clamp(k)); ctx.scale(e, e); ctx.rotate(-.01);
  ctx.font = `900 ${size}px ${SANS}`; let s = size; const w0 = ctx.measureText(str).width; if (w0 > 860) s = size * 860 / w0; ctx.font = `900 ${s}px ${SANS}`; const w = ctx.measureText(str).width + 60;
  rrect(-w / 2, -s * 1.0, w, s * 1.55, 26); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = border; ctx.stroke(); text(str, 0, s * .32, s, col); ctx.restore(); }
function wow(x, y, k, str, col = RED, s = 1) { if (k <= 0 || k >= 1) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= 1 - clamp((k - .65) / .35); const e = easeOutBack(clamp(k * 2.4)) * s; ctx.scale(e, e); ctx.rotate(-.1 + k * .2);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, rr = i % 2 ? 125 : 82; ctx.lineTo(Math.cos(a) * rr * 1.5, Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#ffe14d'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = DK; ctx.stroke();
  text(str, 0, 22, 58, col, { stroke: DK, strokeW: 9 }); ctx.restore(); }

// ===================== Карандаш-чертёжник =====================
function pencilGuy(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
  const hop = o.still ? 0 : Math.abs(Math.sin(t * 3.2)) * 14; ctx.translate(0, -hop);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = DK; ctx.lineWidth = 7;
  // кончик-грифель
  ctx.fillStyle = '#f6d2a2'; ctx.beginPath(); ctx.moveTo(-70, -110); ctx.lineTo(0, 0); ctx.lineTo(70, -110); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2f2a'; ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(0, 0); ctx.lineTo(22, -34); ctx.closePath(); ctx.fill();
  // корпус
  const g = ctx.createLinearGradient(-70, 0, 70, 0); g.addColorStop(0, '#ffb81f'); g.addColorStop(.5, '#ffd84a'); g.addColorStop(1, '#f5a400'); ctx.fillStyle = g; ctx.fillRect(-70, -430, 140, 320); ctx.strokeRect(-70, -430, 140, 320);
  ctx.strokeStyle = 'rgba(36,32,74,.25)'; ctx.lineWidth = 4; for (const xx of [-24, 24]) { ctx.beginPath(); ctx.moveTo(xx, -428); ctx.lineTo(xx, -112); ctx.stroke(); }
  // металл + ластик
  ctx.strokeStyle = DK; ctx.lineWidth = 7; ctx.fillStyle = '#c9cbe0'; ctx.fillRect(-72, -480, 144, 50); ctx.strokeRect(-72, -480, 144, 50);
  ctx.fillStyle = PNK; rrect(-70, -550, 140, 74, 26); ctx.fill(); ctx.stroke();
  // ручки
  const wave = o.wave ? Math.sin(t * 8) * .5 : 0;
  for (const sd of [-1, 1]) { const a = sd < 0 ? -.4 + (o.point ? -1.6 : 0) : .5 + wave; ctx.save(); ctx.translate(sd * 70, -250); ctx.rotate(sd * (.9 + (sd > 0 ? wave : 0)) + (sd < 0 && o.point ? 1.2 : 0));
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * 70, 50); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 76, 54, 18, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
  // лицо
  const blink = (t % 3.1) < .12 ? .15 : 1;
  for (const sd of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(sd * 30, -340, 24, 30 * blink, 0, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    if (blink > .5) { ctx.fillStyle = DK; ctx.beginPath(); ctx.arc(sd * 30 + 4, -334, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * 30 + 9, -340, 4, 0, 7); ctx.fill(); } }
  if (o.worry) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-50, -390); ctx.lineTo(-14, -380); ctx.moveTo(50, -390); ctx.lineTo(14, -380); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,92,138,.45)'; ctx.beginPath(); ctx.ellipse(-50, -296, 14, 9, 0, 0, 7); ctx.ellipse(50, -296, 14, 9, 0, 0, 7); ctx.fill();
  const op = o.talk ? clamp(o.talk * 1.4) * (.6 + .4 * Math.abs(Math.sin(t * 22))) : 0;
  ctx.strokeStyle = DK; ctx.lineWidth = 5;
  if (op > .15) { ctx.fillStyle = '#7a2038'; ctx.beginPath(); ctx.ellipse(0, -282, 20, 5 + op * 16, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (o.worry) { ctx.beginPath(); ctx.arc(0, -268, 16, 3.6, 5.8); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, -294, 18, .3, Math.PI - .3); ctx.stroke(); }
  ctx.restore();
}

// ===================== сцены =====================
const segs = [];
function scenes(t) {
  // вид: интро — вращение; иначе фиксированный; после b11 — показ поворотом
  const base = { yaw: .15, pitch: .32, cx: 680, cy: 830, sc: 270 };
  if (t < S.task) { const k = ease(seg(t, S.task - 2.5, S.task)); VIEW = { ...base, yaw: lerp(.15 + t * .9, .15 + 2 * Math.PI * Math.round((S.task * .9) / (2 * Math.PI)), k), cy: lerp(900, 830, k), sc: lerp(230, 270, k) }; }
  else if (t > VE('b11') + .3 && t < S.sheet + .5) { const k = seg(t, VE('b11') + .3, S.sheet + .5); VIEW = { ...base, yaw: .15 + Math.sin(k * Math.PI * 2) * .55, pitch: .32 + Math.sin(k * Math.PI) * .25 }; }
  else VIEW = { ...base };
  if (t > S.sheet + .5) return sheet(t);
  updateView();
  // ---- интро: вращающийся тетраэдр с цветными гранями
  if (t < S.task + .6) {
    const a = 1 - seg(t, S.task - .3, S.task + .4);
    const cols = { SAB: '#ff8a1f', SBC: '#2f9bff', SAC: '#8a4dff', ABC: '#1fbf6a' };
    const order = Object.keys(FACES).sort((f, g) => { const z = h => FACES[h].reduce((s, k) => s + PP[k].Z, 0); return z(f) - z(g); });
    for (const f of order) fillFace(f, cols[f], a * .55 * appear(t, .5));
    card('3 правила — и сечение готово!', 540, 1220, 48, '#fff6c9', appear(t, 3) * a);
  }
  const cK = appear(t, .5, .8);
  // подсветка граней по ходу
  const hl = [];
  if (t > V('b2') && t < VE('b2') + .3) { ['SAB', 'SBC', 'SAC', 'ABC'].forEach((f, i) => { const a0 = V('b2') + 2 + i * .7; hl.push([f, ['#ff8a1f', '#2f9bff', '#8a4dff', '#1fbf6a'][i], .45 * win(t, a0, a0 + .9, .2)]); }); }
  if (t > V('b5') && t < V('b5') + 3) hl.push(['SAC', VIO, .25 * win(t, V('b5'), V('b5') + 3)]);
  if (t > V('b5') + 3 && t < VE('b5') + .4) hl.push(['SBC', SKY, .25 * win(t, V('b5') + 3, VE('b5') + .4)]);
  if (t > V('b7') && t < VE('b7') + .2) hl.push(['SAC', VIO, .22 * win(t, V('b7'), VE('b7') + .2)]);
  if (t > V('b8') + 2 && t < VE('b9')) hl.push(['ABC', GRN, .22 * win(t, V('b8') + 2, VE('b9'))]);
  if (t > V('b10') && t < V('b10') + 4.5) hl.push(['SAB', ORA, .25 * win(t, V('b10'), V('b10') + 4.5)]);
  // сечение: заливка и штриховка (под рёбрами)
  const sec = ['M', 'N', 'P', 'O'].map(k => PP[k]);
  const fillK = seg(t, V('b10') + 3.6, V('b10') + 4.4);
  poly(sec, PNK, .22 * fillK);
  hatch(sec, seg(t, V('b11') + 4.5, V('b11') + 6.5), 'rgba(255,92,138,.75)');
  drawTet(t, { alpha: cK, faces: hl });
  if (t > S.task - .6) vlabels(cK);
  if (t < S.task) return;
  // ---- точки M, N, P
  const mk = appear(t, V('b3') + 1.4), nk = appear(t, V('b3') + 3.2), pk = appear(t, V('b3') + 5.0);
  // ---- правило 1: MN и NP
  const dMN = seg(t, V('b5') + 1.2, V('b5') + 2.4), dNP = seg(t, V('b5') + 4, V('b5') + 5.2);
  const dash = f => VIS[f] ? null : [18, 12], wid = f => VIS[f] ? 8 : 6;
  let tip = null;
  // вспомогательные линии (правило 2)
  const e1 = seg(t, V('b7') + 3.2, V('b7') + 5.0), e2 = seg(t, V('b7') + 4.2, V('b7') + 5.8);
  const aux = 1 - .6 * seg(t, S.dash + .5, S.dash + 1.5);
  if (e1 > 0) { ctx.save(); ctx.globalAlpha *= aux; { const E = seg2(PP.M, PP.K, e1, ORA, 5); if (e1 < 1) tip = E; } ctx.restore(); }
  if (e2 > 0) { ctx.save(); ctx.globalAlpha *= aux; const E = seg2(PP.A, PP.K, e2, GRN, 5); if (e2 < 1) tip = E; ctx.restore(); }
  const kk = appear(t, V('b7') + 5.8);
  // правило 3: KP
  const e3 = seg(t, V('b9') + 3.0, V('b9') + 4.6);
  if (e3 > 0) { ctx.save(); ctx.globalAlpha *= aux; const E = seg2(PP.K, PP.O, clamp(e3 * 1.0), VIO, 5); if (e3 < 1) tip = E; ctx.restore(); }
  const ok = appear(t, V('b9') + 5.2);
  // стороны сечения
  const glow = t > V('b11') && t < V('b11') + 4 ? .5 + .5 * Math.sin(t * 8) : 0;
  const sideCol = k => glow > 0 ? (k ? `rgba(255,79,94,${.6 + .4 * glow})` : RED) : RED;
  let E;
  E = seg2(PP.M, PP.N, dMN, sideCol(!VIS.SAC), wid('SAC'), dash('SAC')); if (dMN > 0 && dMN < 1) tip = E;
  E = seg2(PP.N, PP.P, dNP, sideCol(!VIS.SBC), wid('SBC'), dash('SBC')); if (dNP > 0 && dNP < 1) tip = E;
  const dOP = seg(t, V('b9') + 3.6, V('b9') + 4.6); E = seg2(PP.O, PP.P, dOP, sideCol(!VIS.ABC), wid('ABC'), dash('ABC'));
  const dMO = seg(t, V('b10') + 2.2, V('b10') + 3.4); E = seg2(PP.M, PP.O, dMO, sideCol(!VIS.SAB), wid('SAB'), dash('SAB')); if (dMO > 0 && dMO < 1) tip = E;
  // ошибка Карандаша: M → P
  const wr = seg(t, V('k2') + 1.4, V('k2') + 2.8), wrA = 1 - seg(t, VE('b6') - .3, VE('b6') + .5);
  if (wr > 0 && wrA > 0) { ctx.save(); ctx.globalAlpha *= wrA; E = seg2(PP.M, PP.P, wr, '#999', 7, [4, 14]); if (wr < 1) tip = E;
    const xk = seg(t, V('b6') + .3, V('b6') + .9); if (xk > 0) { const Cm = P2(PP.M, PP.P, .5); ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = 'round'; const r = 60 * easeOutBack(xk); ctx.beginPath(); ctx.moveTo(Cm.x - r, Cm.y - r); ctx.lineTo(Cm.x + r, Cm.y + r); ctx.moveTo(Cm.x + r, Cm.y - r); ctx.lineTo(Cm.x - r, Cm.y + r); ctx.stroke(); }
    ctx.restore(); }
  wow(560, 520, seg(t, V('b6') + .2, V('b6') + 2.2), 'ОШИБКА!', RED, .75);
  // точки и подписи
  const pulse = (a, b) => t > a && t < b ? 1 + .25 * Math.abs(Math.sin(t * 6)) : 1;
  pt(PP.M, 13, RED, mk); label('M', PP.M, -42, -10, RED, mk);
  pt(PP.N, 13, RED, nk); label('N', PP.N, 40, -14, RED, nk);
  pt(PP.P, 13 * pulse(V('b8') + 4, VE('b8')), RED, pk); label('P', PP.P, 26, 40, RED, pk);
  pt(PP.K, 14 * pulse(V('b8') + 1, VE('b8')), ORA, kk); label('K', PP.K, -6, -44, ORA, kk);
  pt(PP.O, 13, VIO, ok); label('O', PP.O, -14, 46, VIO, ok);
  tipPencil(tip, t);
  wow(330, 600, seg(t, V('b7') + 5.8, V('b7') + 7.4), 'СЛЕД!', ORA, .6);
  wow(780, 520, seg(t, V('b10') + 4.2, V('b10') + 5.8), 'MNPO!', GRN, .7);
  // карточки-правила (внизу доски)
  const cards = [
    ['M ∈ SA,  N ∈ SC,  P ∈ BC', V('b3') + .3, V('b4'), '#fff6c9', DK],
    ['① одна грань → соединяем', V('b4') + .3, V('b7'), '#eef5ff', SKY],
    ['MN ∩ AC = K  (грань SAC)', V('b7') + 5.8, V('b9'), '#fff1e2', ORA],
    ['K и P — в плоскости ABC', V('b8') + 2, V('b9'), '#eafaee', GRN],
    ['KP ∩ AB = O', V('b9') + 5.2, V('b10'), '#f3ecff', VIO],
    ['Сечение: MNPO', V('b10') + 4.2, S.dash, '#ffe9ef', RED],
    ['пунктир = невидимое', V('b11') + .3, S.sheet - 1, '#f2f2f7', DK]];
  for (const [s, a, b, bg, bc] of cards) { const k = win(t, a, b + .3, .3); if (k <= 0) continue; ctx.save(); ctx.globalAlpha *= k; card(s, 540, 1235, 44, bg, appear(t, a), DK, bc); ctx.restore(); }
  // крупный номер правила
  for (const [n, a, b, col] of [['1', V('b4'), VE('b4') + .5, SKY], ['2', V('b7'), V('b7') + 3, ORA], ['3', V('b9'), V('b9') + 3, VIO]]) { const k = win(t, a, b, .3); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(170, 420); const e = easeOutBack(seg(t, a, a + .5)); ctx.scale(e, e); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = DK; ctx.stroke(); text(n, 0, 30, 84, '#fff'); ctx.restore(); }
}
function sheet(t) {
  const rows = [['точки ОДНОЙ грани — соединяю', V('b12') + 1.6], ['разные грани — ищу СЛЕД', V('b12') + 3.4], ['след + точка той же плоскости → прямая', V('b12') + 4.4], ['невидимое — пунктиром, сечение штрихую', V('b12') + 5.4]];
  rows.forEach(([s, at], i) => { const k = appear(t, S.sheet + .6 + i * .3); if (k <= 0) return; const y = 420 + i * 165;
    ctx.save(); ctx.translate(540, y); ctx.scale(k, k); rrect(-450, -62, 900, 124, 30); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = [SKY, ORA, VIO, RED][i]; ctx.stroke();
    ctx.strokeStyle = DK; ctx.lineWidth = 5; ctx.strokeRect(-410, -26, 52, 52); const ck = seg(t, at, at + .3); if (ck > 0) { ctx.strokeStyle = GRN; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-402, 0); ctx.lineTo(-388, 18 * ck); ctx.lineTo(-360, -26 * ck); ctx.stroke(); }
    ctx.font = `900 40px ${SANS}`; let fs = 40; const w = ctx.measureText(s).width; if (w > 720) fs = 40 * 720 / w; text(s, 30, 14, fs, DK); ctx.restore(); });
  // мини-чертёж
  VIEW = { yaw: .15 + Math.sin(t * .8) * .3, pitch: .32, cx: 540, cy: 1180, sc: 135 }; updateView();
  const a = seg(t, S.sheet + 1.5, S.sheet + 2.3); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; const sec = ['M', 'N', 'P', 'O'].map(k => PP[k]); poly(sec, PNK, .35); drawTet(t, {});
  for (const [p, q, f] of [['M', 'N', 'SAC'], ['N', 'P', 'SBC'], ['P', 'O', 'ABC'], ['O', 'M', 'SAB']]) seg2(PP[p], PP[q], 1, RED, 5, VIS[f] ? null : [12, 8]);
  ctx.restore();
}

// ===================== актёры, субтитры, кадр =====================
function cast(t) {
  const sp = w => allIds.some(id => VO[id][3] === w && t > V(id) && t < VE(id));
  const k = ease(seg(t, .2, 1.2));
  drawBarsik(t, lvl('B', t), { x: lerp(-200, 220, k), y: 1700, s: .6, point: sp('B') && t > S.task, dance: t > S.sheet + 7 || t < 1.5, sad: t > V('b6') && t < V('b6') + 1.2 });
  const rk = ease(seg(t, V('k1') - 1, V('k1')));
  if (rk > 0) { const worry = (t > V('b6') && t < VE('b6')) || (t > V('k3') && t < VE('k3')) || (t > V('k4') && t < VE('k4'));
    pencilGuy(lerp(1300, 870, rk), 1700, .62, t, { talk: lvl('K', t), wave: sp('K') && !worry, worry, point: t > V('k2') && t < VE('k2'), rot: Math.sin(t * 2) * .04 }); }
}
const TAGS = { B: ['БАРСИК', '#2b9be0'], K: ['КАРАНДАШ-ЧЕРТЁЖНИК', '#e08a00'] };
function subtitles(t) {
  for (const id of allIds) {
    const [a, d, str, who] = VO[id]; const k = win(t, a - .1, a + d + .2, .15); if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2, 1790);
    ctx.font = `900 46px ${SANS}`; const words = str.split(' '), lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > 980 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur);
    const [tag, tc] = TAGS[who]; ctx.font = `900 28px ${SANS}`; const tw = ctx.measureText(tag).width + 36;
    rrect(-tw / 2, -84 - (lines.length - 1) * 28, tw, 44, 22); ctx.fillStyle = tc; ctx.fill(); text(tag, 0, -52 - (lines.length - 1) * 28, 28, '#fff');
    lines.forEach((l, i) => text(l, 0, 20 + (i - (lines.length - 1) / 2) * 56, 46, '#fff', { stroke: DK, strokeW: 12 }));
    ctx.restore(); break;
  }
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawWorld(t); drawBoardPanel();
  ctx.save(); rrect(BX, BY, BW, BH, 40); ctx.clip(); scenes(t); ctx.restore();
  header(t); cast(t); subtitles(t);
  const fade = Math.max(1 - seg(t, 0, .5), seg(t, S.end - .8, S.end));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}
