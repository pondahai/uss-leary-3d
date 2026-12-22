/* Phone and tablet controls: a stick on the left, drag to look on the right, buttons for doors, places and settings, and a tour. */
window.TouchUI = api => {
const D = window.W.D, W = window.W, { P, go, keys, mv, turn, cmd, use, toast } = api, $ = s => document.querySelector(s), B = document.body, gl = $('#gl');
const on = () => { if (!B.classList.contains('touch')) { B.classList.add('touch'); api.size(); } };
if (window.OUT.lite) on(); addEventListener('touchstart', on, { passive: true });
/* ---- stick and look ---- */
const base = $('#stick'), knob = base.firstElementChild, R = 52; let st = null, lk = null;
const rest = () => { st = null; mv.f = mv.r = 0; mv.run = false; base.classList.remove('live', 'run'); base.style.left = base.style.top = base.style.bottom = ''; knob.style.transform = ''; };
const push = t => { const dx = t.clientX - st.x, dy = t.clientY - st.y, l = Math.hypot(dx, dy), k = Math.min(1, l / R), a = k < .14 ? 0 : (k - .14) / .86, n = l || 1; mv.r = dx / n * a; mv.f = -dy / n * a; mv.run = l > R * 1.45; base.classList.toggle('run', mv.run); knob.style.transform = `translate(${dx / n * k * R}px,${dy / n * k * R}px)`; };
gl.addEventListener('touchstart', e => { e.preventDefault(); menu(false); for (const t of e.changedTouches) { if (!st && t.clientX < innerWidth * .45 && t.clientY > innerHeight * .3) { st = { id: t.identifier, x: t.clientX, y: t.clientY }; base.classList.add('live'); base.style.left = t.clientX - 60 + 'px'; base.style.top = t.clientY - 60 + 'px'; base.style.bottom = 'auto'; } else if (!lk) lk = { id: t.identifier, x: t.clientX, y: t.clientY }; } }, { passive: false });
gl.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { if (st && t.identifier === st.id) push(t); else if (lk && t.identifier === lk.id) { turn(t.clientX - lk.x, t.clientY - lk.y, .0052); lk.x = t.clientX; lk.y = t.clientY; } } }, { passive: false });
const end = e => { for (const t of e.changedTouches) { if (st && t.identifier === st.id) rest(); if (lk && t.identifier === lk.id) lk = null; } }; gl.addEventListener('touchend', end); gl.addEventListener('touchcancel', end);
const idle = () => { rest(); lk = null; keys.Space = keys.KeyQ = 0; }; addEventListener('blur', idle); document.addEventListener('visibilitychange', () => document.hidden && idle()); addEventListener('resize', idle);
document.addEventListener('gesturestart', e => e.preventDefault());
/* ---- buttons ---- */
$('#act').addEventListener('click', use);
for (const [s, k] of [['#up', 'Space'], ['#down', 'KeyQ']]) { const b = $(s); b.addEventListener('pointerdown', e => { keys[k] = 1; b.setPointerCapture(e.pointerId); }); for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(v, () => keys[k] = 0); }
const menu = o => { const v = o === undefined ? !B.classList.contains('menu') : o; B.classList.toggle('menu', v); $('#mbtn').setAttribute('aria-expanded', v); }; $('#mbtn').addEventListener('click', () => menu());
const visit = t => { idle(); go(t[1], t[2], t.f ? W.floor(t[3], t[1], t[2]) : t[3], t[4]); toast(t[0]); };
const fl = a => a.map(t => Object.assign(t.slice(), { f: 1 })), sets = [['甲板與上層', D.tele], ['鍋爐艙、輪機艙', D.teleM], ['住艙、餐廳', fl(D.teleB)], ['砲塔、彈藥庫', D.teleG], ['舵機艙、庫房', D.teleC], ['其他小艙間', D.teleD], ['液艙、空艙、隔離艙', D.teleT]];
const el = (tag, txt, cls) => { const x = document.createElement(tag); x.textContent = txt; if (cls) x.className = cls; return x; }, panel = $('#menu'), tools = el('div', '', 'grid');
for (const [t, c] of [['空拍／步行', 'KeyO'], ['全艦門開／關', 'KeyX'], ['白天／黃昏／夜晚', 'KeyT'], ['手電筒', 'KeyF'], ['艙內燈', 'KeyL'], ['平面圖', 'KeyM'], ['標出推測', 'KeyC'], ['畫質', 'KeyG']]) { const b = el('button', t); b.addEventListener('click', () => { idle(); cmd(c); if (c === 'KeyO' || c === 'KeyX') menu(false); }); tools.append(b); }
if (document.documentElement.requestFullscreen) { const b = el('button', '全螢幕'); b.addEventListener('click', () => { const r = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); r && r.catch(() => {}); menu(false); }); tools.append(b); }
panel.append(el('h2', '設定'), tools);
for (const [n, L] of sets) { const g = el('div', '', 'grid'); for (const t of L) { const b = el('button', t[0]); b.addEventListener('click', () => { visit(t); menu(false); }); g.append(b); } panel.append(el('h2', n), g); }
/* ---- tour ---- */
const pick = (L, ...i) => i.map(k => L[k]), T = [...pick(D.tele, 2, 0, 1, 8, 3, 4, 6, 5, 7), ...pick(fl(D.teleB), 0, 3), ...pick(D.teleG, 0, 2), ...D.teleM.slice(0, 2), D.teleC[0]]; let ti = -1;
const stop = d => { ti = ti < 0 ? (d > 0 ? 0 : T.length - 1) : (ti + d + T.length) % T.length; visit(T[ti]); $('#stop').textContent = ti + 1 + '／' + T.length; }; $('#prev').addEventListener('click', () => stop(-1)); $('#next').addEventListener('click', () => stop(1));
};
