/* Steering gear and storerooms: fittings, wire-mesh bulkheads, hatches. Outlines, doors, hatches and most racks: 1968 plans. Shapes, contents, colours: assumed. */
(function () {
const W = window.W, D = W.D, B = window.B, { V, box } = B;
const ST = '#9aa3a0', DK = '#24292b', GY = '#7f8b86', S = '#c3c9c6', BR = '#a3936a';
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const pick = a => a[Math.floor(rnd() * a.length)];
/* what lies on the shelves, by room */
const LOAD = [ [/Paint/, 'can', ['#8b9296', '#a5533a', '#c9b060', '#4f6b52', '#d6d8d0']], [/Fruits/, 'crate', ['#a88a58', '#98794a', '#b59a68']], [/Meat|Butter/, 'carton', ['#d8d5c6', '#c9b78e', '#e2e0d4']], [/Provisions/, 'food', ['#b89a62', '#c9c3ae', '#a5533a', '#8a8f86']], [/Medical/, 'carton', ['#e2e4de', '#d8d5c6', '#a9bcb4']], [/Small Arms/, 'part', ['#5f6a4e', '#6b7354', '#4f5a45']], [/Bos'n/, 'rope', ['#b7a67c', '#9a8a62', '#5f6c60']], [/Ordnance|Torp|DASH|Fuze/, 'part', ['#6d7a72', '#7d8a86', '#5f6a4e', '#8a8f86']], [/./, 'part', ['#8a7a55', '#5f6c60', '#9a9a8c', '#6d5a48', '#a9ada3']] ];
const rack = ({ b, cy, room }, lz, lx, h) => {
  const L = lz >= lx, n = L ? lz : lx, d = L ? lx : lz, X = (u, v, w, a, c, hh, k) => L ? b(u, v, w, a, c, hh, k) : b(v, u, w, c, a, hh, k), C = (u, v, w, r, hh, k, m, r2) => L ? cy(u, v, w, r, hh, k, m, r2) : cy(v, u, w, r, hh, k, m, r2);
  const rows = Math.max(2, Math.round((h - .3) / 1.4)), dy = (h - .2) / rows, bays = Math.max(1, Math.round(n / 2.1)), bw = n / bays, [, kind, ks] = LOAD.find(q => q[0].test(room ? room[1] : 'x')), two = d > 1.9;
  for (let i = 0; i <= bays; i++) for (const s of [-1, 1]) X(-n / 2 + .05 + i * (n - .1) / bays, s * (d / 2 - .05), 0, .1, .1, h, ST);
  for (let j = 0; j <= rows; j++) X(0, 0, .15 + j * dy, n, d, .06, '#8a938e');
  if (two) X(0, 0, .2, n, .05, h - .3, '#7f8984');
  for (let j = 0; j < rows; j++) for (let i = 0; i < bays; i++) for (const s of two ? [-1, 1] : [0]) {
    const dd = two ? d / 2 - .1 : d, vc = s * d / 4, y = .22 + j * dy, mx = dy - .16; X(-n / 2 + i * bw, vc, y, .04, dd * .9, dy * .3, '#8a938e'); if (rnd() < .1) continue;
    const u0 = -n / 2 + i * bw + .1, w = bw - .2, k = pick(ks);
    if (kind === 'can') { const m = Math.max(2, Math.floor(w / .5)); for (let q = 0; q < m; q++) if (rnd() > .15) C(u0 + (q + .5) * w / m, vc, y, .2, Math.min(mx, .55), pick(ks), 9); }
    else if (kind === 'rope' && rnd() < .55) { const r = Math.min(dd, w) * .45; for (let q = 0; q < 3; q++) C(u0 + w / 2, vc, y + q * .16, r - .02 * (q % 2), .15, k, 14); C(u0 + w / 2, vc, y + .48, r * .5, .02, DK, 12); }
    else if (kind === 'food' && rnd() < .4) { const m = Math.max(2, Math.floor(w / .42)); for (let q = 0; q < m; q++) for (let z = 0; z < 2; z++) C(u0 + (q + .5) * w / m, vc, y + z * .42, .18, .4, z ? '#c3c8c4' : k, 9); }
    else if (kind === 'crate') { const hh = Math.min(mx, .8 + rnd() * .3); for (let q = 0; q < 3; q++) X(u0 + w / 2, vc, y + q * hh / 3, w, dd * .84, hh / 3 - .06, k); X(u0 + w / 2, vc, y, w * .92, dd * .76, hh - .1, pick(['#6b7a3a', '#a86a34', '#7d4a33'])); }
    else { const m = rnd() < .5 ? 1 : 2; for (let q = 0; q < m; q++) X(u0 + (q + .5) * w / m, vc, y, w / m - .1, dd * (.6 + rnd() * .25), Math.min(mx, .4 + rnd() * .75), kind === 'carton' ? pick(ks) : q ? pick(ks) : k); }
  }
};
Object.assign(B.kinds, {
  storerack: rack, guessrack: rack,
  crates: ({ b }, lz, lx, h) => { const L = lz >= lx, n = L ? lz : lx, d = L ? lx : lz, X = (u, v, w, a, c, hh, k) => L ? b(u, v, w, a, c, hh, k) : b(v, u, w, c, a, hh, k), m = Math.max(1, Math.round(n / 1.7)); X(0, 0, 0, n, d, .14, '#6b7370'); for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) if (!j || rnd() > .25) { const u = -n / 2 + (i + .5) * n / m, y = .14 + j * h / 2, hh = h / 2 - .1; X(u, 0, y, n / m - .12, d * .92, hh, pick(['#8f7a4e', '#a08a5c', '#6d7a72', '#7a6c4a'])); for (const q of [-.35, .35]) X(u + q * n / m, 0, y, .1, d * .97, hh + .03, '#7a673f'); } },
  /* anchor windlass gear box and motor below the wildcat */
  wgear: ({ b, cy, tb }, lz, lx, h) => { b(0, 0, 0, lz, lx, .3, '#4c5759'); b(-lz * .1, 0, .3, lz * .55, lx * .85, h * .62, GY); cy(-lz * .1, 0, .3 + h * .62, .75, .5, '#6e7976', 18); cy(-lz * .1, 0, .8 + h * .62, .32, 7.1 - h * .62, ST, 12); tb(lz * .2, 0, 1.1, lz * .47, 0, 1.1, .72, '#87938e', 16); for (const s of [-1, 1]) b(-lz * .1, s * lx * .44, .5, lz * .4, .1, .9, '#5c6863'); },
  capmotor: ({ b, cy }, lz, lx, h) => { cy(0, 0, 0, lz * .48, .3, '#4c5759', 20); cy(0, 0, .3, lz * .36, h - .9, '#87938e', 18); cy(0, 0, h - .6, lz * .42, .5, '#6e7976', 18); cy(0, 0, h - .1, .2, 7.7 - h, ST, 10); b(lz * .38, 0, 1.2, .3, .6, 1.1, '#5c6863'); },
  chainpipe: ({ cy }, lz, lx, h) => { cy(0, 0, 0, lz * .56, .25, '#6e7976', 16); cy(0, 0, .25, lz * .42, h, '#a9b1ab', 16); cy(0, 0, h - .3, lz * .54, .25, '#6e7976', 16); },
  winctl: ({ b, glow }, lz, lx, h) => { b(0, 0, .4, lz * .7, lx, h - .4, '#59666a'); for (const s of [-1, 1]) b(0, s * lx * .35, 0, .15, .15, .4, ST); for (let i = 0; i < 3; i++) glow(i ? [.3, 1, .4] : [1.2, .4, .2], () => b(lz * .37, (i - 1) * lx * .25, h - .6, .05, .16, .16, '#ffffff')); b(lz * .4, 0, h - 1.7, .2, .3, .7, DK); },
  /* one of the two rudder stocks with its tiller and hydraulic rams */
  ramgear: ({ b, cy, tb }, lz, lx, h) => { b(0, 0, 0, lz, lx, .22, '#4c5759'); cy(-.45, 0, .22, .95, .35, '#6e7976', 22); cy(-.45, 0, .57, .55, 1.55, S, 18); cy(-.45, 0, 1.15, .85, .75, GY, 20); b(-.45, 0, 1.25, .7, lx * .8, .55, '#87938e'); for (const s of [-1, 1]) { const v = s * lx * .36; cy(-.45, v, 1.1, .3, .85, ST, 12); tb(-.35, v, 1.5, .5, v, 1.5, .16, '#d5d9d6', 12); tb(.4, v, 1.5, lz * .49, v, 1.5, .4, '#87938e', 16); tb(-lz * .49, v, 1.5, -1.05, v, 1.5, .4, '#87938e', 16); tb(-1.05, v, 1.5, -.6, v, 1.5, .16, '#d5d9d6', 12); for (const u of [-1.5, 1.2]) b(u, v, .22, .5, .8, .95, '#6b7774'); tb(lz * .4, v, 1.9, lz * .4, v * .3, 2.5, .07, BR, 8); } cy(-.45, 0, 2.12, .6, .18, '#6e7976', 18); b(-.45, 0, 2.3, .06, .9, .12, '#e2e0d0'); },
  /* local steering stand */
  trick: ({ b, cy, tb }, lz, lx, h) => { b(0, 0, 0, lz * .8, lx * .5, h - .8, '#6e7b76'); cy(0, 0, h - .8, .38, .45, '#59655f', 14); tb(-lz * .4, 0, h - .9, -lz * .5, 0, h - .9, .12, BR, 10); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = (i + 1) * Math.PI / 6, r = .85; tb(-lz * .5, Math.cos(a) * r, h - .9 + Math.sin(a) * r, -lz * .5, Math.cos(c) * r, h - .9 + Math.sin(c) * r, .06, BR, 6); if (i < 6) tb(-lz * .5, Math.cos(a) * r, h - .9 + Math.sin(a) * r, -lz * .5, -Math.cos(a) * r, h - .9 - Math.sin(a) * r, .035, BR, 5); } },
  steerpump: ({ b, cy, tb }, lz, lx, h) => { b(0, 0, 0, lz, lx, .35, '#4c5759'); tb(-lz * .46, 0, 1.5, 0, 0, 1.5, .8, '#87938e', 18); for (let i = 0; i < 4; i++) b(-lz * .4 + i * .42, 0, 2.2, .12, .9, .16, '#6e7976'); tb(0, 0, 1.5, .35, 0, 1.5, .3, ST, 12); b(lz * .28, 0, .35, 1.5, lx * .7, 1.9, GY); cy(lz * .28, 0, 2.25, .4, .9, '#6e7976', 14); for (const s of [-1, 1]) tb(lz * .28, s * lx * .3, 1.9, lz * .28, s * lx * .3, 3.2, .09, BR, 8); },
  compressor: ({ b, cy, tb }, lz, lx, h) => { b(0, 0, 0, lz, lx, .35, '#4c5759'); tb(-lz * .45, 0, 1.3, -.2, 0, 1.3, .62, '#87938e', 16); b(lz * .22, 0, .35, 1.3, lx * .6, 1.5, GY); for (const s of [-1, 1]) cy(lz * .22 + s * .33, 0, 1.85, .28, .9, '#6e7976', 12); tb(-lz * .45, 0, 3.3, lz * .46, 0, 3.3, .5, '#a9b1ab', 16); for (const u of [-.35, .35]) b(u * lz, lx * .3, .35, .16, .16, 2.5, ST); tb(lz * .22, 0, 2.7, lz * .22, 0, 3.1, .1, BR, 8); },
  jppump: ({ b, tb, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, .4, '#4c5759'); tb(-lz * .46, 0, 1.3, -.1, 0, 1.3, .6, '#87938e', 16); tb(-.1, 0, 1.3, .3, 0, 1.3, .2, ST, 10); cy(lz * .28, 0, .4, .6, 1.5, GY, 16); tb(lz * .28, 0, 1.9, lz * .28, 0, h, .22, '#6b5f8a', 10); tb(lz * .28, 0, 1.1, lz * .28, -lx * .6, 1.1, .22, '#6b5f8a', 10); cy(lz * .28, 0, 2.5, .38, .1, '#a5533a', 12); }
});
/* sonar and ship's service generators, air conditioning, chain locker: positions of the generator, switchboard, battery, trunks and manholes from the plan */
Object.assign(B.kinds, {
  gensw: ({ b, glow }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#76837d'); const n = Math.max(2, Math.round(lx / 1.7)); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const v = -lx / 2 + (i + .5) * lx / n, w = lx / n - .16; b(s * (lz / 2 + .02), v, .3, .05, w, h * .4, '#87948d'); b(s * (lz / 2 + .02), v, h * .47, .05, w, h * .46, '#87948d'); for (const q of [-.25, .25]) { b(s * (lz / 2 + .06), v + q * w, h * .76, .05, .42, .42, '#dcdccc'); b(s * (lz / 2 + .09), v + q * w, h * .76 + .1, .02, .05, .24, DK); } b(s * (lz / 2 + .1), v, h * .55, .16, .3, .5, DK); glow(i % 2 ? [.3, 1.3, .4] : [1.4, .5, .2], () => b(s * (lz / 2 + .06), v, h * .7, .06, .12, .12, '#ffffff')); } },
  battery: ({ b, tb }, lz, lx, h) => { for (const y of [0, h * .5]) { b(0, 0, y, lz, lx, .12, '#6e7976'); const n = Math.round(lz / .8); for (let i = 0; i < n; i++) for (const v of [-.25, .25]) { b(-lz / 2 + (i + .5) * lz / n, v * lx, y + .12, lz / n - .1, lx * .42, h * .32, '#2b3032'); b(-lz / 2 + (i + .5) * lz / n, v * lx, y + .12 + h * .32, .1, .1, .1, BR); } } for (const u of [-.5, .5]) for (const v of [-.5, .5]) b(u * (lz - .1), v * (lx - .1), 0, .1, .1, h * .95, ST); },
  fotrunk: ({ b, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#a9b3aa'); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (const q of [-.42, .42]) cy(s * (lz / 2 + .01), q * lx, .5 + i * h / 6.5, .05, .06, '#7c8782', 6); b(lz / 2 + .04, 0, 2.2, .08, lx * .6, 2, '#97a298'); },
  manhole: ({ cy, b }, lz, lx, h) => { b(0, 0, 0, lz * .6, lx, .07, '#6e7976'); b(0, 0, 0, lz, lx * .6, .07, '#6e7976'); cy(0, 0, .07, .42, .05, '#828d89', 14); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; cy(Math.cos(a) * lz * .4, Math.sin(a) * lx * .4, .07, .05, .06, '#b3b8b4', 6); } },
  acplant: (o, lz, lx, h) => B.kinds.compressor(o, lz, lx, h), acpump: (o, lz, lx, h) => B.kinds.steerpump(o, lz, lx, h), mgset: ({ b, tb, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, .35, '#4c5759'); tb(-lz * .46, 0, 1.45, -.15, 0, 1.45, .85, '#87938e', 18); tb(.15, 0, 1.45, lz * .46, 0, 1.45, .8, '#6f8776', 18); tb(-.15, 0, 1.45, .15, 0, 1.45, .25, ST, 10); for (const u of [-.42, -.08, .08, .42]) tb(u * lz - .08, 0, 1.45, u * lz + .08, 0, 1.45, .9, '#5c6863', 18); for (const u of [-.27, .27]) { b(u * lz, 0, .35, 1.2, lx * .7, .4, GY); b(u * lz, 0, 2.2, .7, .7, .5, '#59666a'); } },
  airhandler: ({ b }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#a9b3aa'); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) b(0, s * (lx / 2 + .02), h * .5 + i * .22, lz * .7, .05, .1, DK); b(0, 0, h, lz * .5, lx * .7, 1.2, '#b9c2ba'); },
  soundtube: ({ cy, b }, lz, lx, h) => { cy(0, 0, 0, lz * .62, .3, '#5c6863', 22); cy(0, 0, .3, lz * .46, h - .3, '#8f9b96', 22); for (const y of [.35, h * .5, h - .4]) cy(0, 0, y, lz * .54, .18, '#6e7976', 22); },
  foamcans: ({ cy }, lz, lx, h) => { const n = Math.floor(lz / .82), m = Math.max(1, Math.floor(lx / .8)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let k = 0; k < 2; k++) { const u = -lz / 2 + (i + .5) * lz / n, v = -lx / 2 + (j + .5) * lx / m; cy(u, v, k * h / 2, .37, h / 2 - .08, k ? '#6b7f86' : '#73878d', 12); cy(u, v, k * h / 2 + h / 2 - .08, .12, .07, '#c9b060', 8); } },
  /* anchor chain lying in the locker, and its end hanging from the chain pipe */
  chainpile: ({ tb }, lz, lx, h) => { const K = ['#5a4a3f', '#66564a', '#4d4540', '#6e5a48'], link = (u, v, w, a, t, r) => { const c = Math.cos(a), s = Math.sin(a), P = i => { const q = i * Math.PI / 4, p = Math.cos(q) * .42, e = Math.sin(q) * .24; return [u + p * c - e * s * Math.cos(t), v + p * s + e * c * Math.cos(t), w + e * Math.sin(t)]; }, k = pick(K); for (let i = 0; i < 8; i++) tb(...P(i), ...P(i + 1), r, k, 5); };
    for (let i = 0; i < 190; i++) { const u = (rnd() - .5) * (lz - .8), v = (rnd() - .5) * (lx - .6), top = h * (1 - .5 * (Math.abs(u) / lz * 2) ** 2 - .3 * (Math.abs(v) / lx * 2) ** 2); link(u, v, Math.max(.15, top * (.35 + .65 * rnd()) - .1), rnd() * 6.3, (rnd() - .5) * 1.6, .085); }
    for (let i = 0; i < 9; i++) { const y = h + i * .62, s = i % 2; const P = j => { const q = j * Math.PI / 4, e = Math.sin(q) * .24; return [-.2 + (s ? e : 0), (s ? 0 : e), y + Math.cos(q) * .42]; }; if (y < 5.6) for (let j = 0; j < 8; j++) tb(...P(j), ...P(j + 1), .085, '#5f5147', 5); } }
});
/* expanded-metal bulkhead: diamonds between a light frame */
B.mesh = (g, w, lo, hi) => {
  const at = t => [w.a[0] + (w.b[0] - w.a[0]) * t / w.L, w.a[1] + (w.b[1] - w.a[1]) * t / w.L], c = .42, n = Math.max(1, Math.round(w.L / c)), k = '#aab2ad', rot = Math.atan2(w.b[1] - w.a[1], w.b[0] - w.a[0]) * 180 / Math.PI, N = V(w.n[0], w.n[1], 0), M = N.map(v => -v), e = .02, off = (t, y) => { const p = at(t); return V(p[0], p[1], y); };
  const strip = (t0, y0, t1, y1) => { if (w.open.some(o => (t0 + t1) / 2 > o.t0 && (t0 + t1) / 2 < o.t1 && (y0 + y1) / 2 > o.y0 && (y0 + y1) / 2 < o.y1)) return; for (const q of [N, M]) g.quad(off(t0, y0 - e), off(t1, y1 - e), off(t1, y1 + e), off(t0, y0 + e), q, k); };
  for (let i = 0; i < n; i++) { const a = i * w.L / n, b = (i + 1) * w.L / n, l = lo((a + b) / 2) + .12, h = hi((a + b) / 2), m = Math.round((h - l) / c); for (let j = 0; j < m; j++) { const y = l + j * (h - l) / m, z = l + (j + 1) * (h - l) / m; (i + j) % 2 ? strip(a, y, b, z) : strip(a, z, b, y); } }
  const post = t => { const p = at(t); box(g, p[0], p[1], lo(t), .12, .12, hi(t) - lo(t), '#8d968f', rot); }; post(.06); post(w.L - .06);
  let t = 0; const rail = (a, b) => { if (b - a < .1) return; const p = at((a + b) / 2); for (const y of [lo(0) + .12, lo(0) + 3.3]) box(g, p[0], p[1], y, b - a, .1, .12, '#8d968f', rot); }; for (const o of w.open.slice().sort((p, q) => p.t0 - q.t0)) { rail(t, o.t0); t = o.t1; } rail(t, w.L);
};
/* open hatches and their ladders. h.v: edge the ladder stands on; h.inc: steep inclined ladder, top towards +z or -z */
B.hatches = g => {
  for (const h of D.maghatch) {
    const f = W.floor(h.l, h.z, h.x), b = W.floor(h.d, h.z, h.x), k = '#8d968f', bot = W.ceil(h.d, h.z, h.x) - .1, H = f + .8 - bot; g.light = (p, n) => B.litAt(p[1] > f - .3 ? h.l : h.d, p[2], p[0], p[1], n);
    for (const s of [-1, 1]) { box(g, h.z + s * h.rz, h.x, bot, .1, 2 * h.rx, H, k); box(g, h.z, h.x + s * h.rx, bot, 2 * h.rz, .1, H, k); }
    if (h.inc) {
      const zt = h.z + h.inc * (h.rz - .25), zb = h.z - h.inc * (h.rz + .5), n = Math.round((f - b) / .8), r = h.rx - .2; for (let i = 1; i <= n; i++) { const t = i / (n + .5); box(g, zb + (zt - zb) * t, h.x, b + (f - b) * t - .08, .55, r * 2, .08, '#737c78'); } for (const s of [-1, 1]) { B.tube(g, V(zb, h.x + s * r, b), V(zt, h.x + s * r, f), .1, .1, '#737c78', 4); B.tube(g, V(zb, h.x + s * r, b + 2.6), V(zt, h.x + s * r, f + 1), .05, .05, '#a4aaa6', 6); }
      box(g, h.z + h.inc * (h.rz + .12), h.x, f + .8, .12, 2 * h.rx, h.nc ? .02 : 2 * h.rz, '#7c8782'); continue;
    }
    const al = h.v[0] === 'z', s = h.v[1] === '+' ? 1 : -1, e = al ? h.z + s * (h.rz - .28) : h.x + s * (h.rx - .28), w = Math.min(.55, (al ? h.rx : h.rz) - .2), P = (o, y, a, c, hh, kk) => al ? box(g, e, h.x + o, y, a, c, hh, kk) : box(g, h.z + o, e, y, c, a, hh, kk);
    for (const q of [-1, 1]) P(q * w, b, .12, .1, f - b + .5, ST); for (let y = b + .8; y < f + .4; y += 1) P(0, y, .1, 2 * w, .09, '#b3b8b4');
    if (h.nc) continue; al ? box(g, h.z - s * (h.rz + .12), h.x, f + .8, .12, 2 * h.rx, 2 * h.rz, '#7c8782') : box(g, h.z, h.x - s * (h.rx + .12), f + .8, 2 * h.rz, .12, 2 * h.rx, '#7c8782');
  }
};
})();
