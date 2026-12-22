/* Twin 5"/38 gun houses, handling rooms and magazines. Outline, guns and doors: 1968 plans. Mechanism, racks, colours: assumed. */
(function () {
const W = window.W, D = W.D, B = window.B, { V, box, tube, post, G } = B, M = D.mshape, lerp = (a, b, t) => a + (b - a) * t;
const HZ = '#8b959b', IN = '#c6ccc6', ST = '#9aa3a0', DK = '#23282a', GN = '#7f8b88', BR = '#a3936a';
/* ---- stowage ---- */
/* rows of round ends facing out of the long sides of a frame */
const rack = ({ b, tb }, lz, lx, h, r, one) => {
  const L = lz >= lx, n = L ? lz : lx, d = L ? lx : lz, S = (u, v, w, a, c, hh, k) => L ? b(u, v, w, a, c, hh, k) : b(v, u, w, c, a, hh, k), T = (u, v, w, v2, rr, k, m) => L ? tb(u, v, w, u, v2, w, rr, k, m) : tb(v, u, w, v2, u, w, rr, k, m);
  const p = r * 2 + .1, rows = Math.floor((h - .35) / (p + .07)), cols = Math.floor((n - .2) / p), bay = 3.2, bays = Math.max(1, Math.round(n / bay));
  S(0, 0, .3, n - .1, d * .45, h - .4, '#59625f'); for (let i = 0; i <= bays; i++) for (const s of [-1, 1]) S(-n / 2 + .08 + i * (n - .16) / bays, s * (d / 2 - .08), 0, .14, .14, h, ST);
  for (let j = 0; j <= rows; j++) S(0, 0, .22 + j * (p + .07), n, d - .12, .05, ST);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) for (const s of [-1, 1]) one(T, -n / 2 + .15 + (i + .5) * (n - .3) / cols, s, d / 2, .29 + j * (p + .07) + r, r);
  for (const s of [-1, 1]) for (const f of [.35, .75]) S(0, s * (d / 2 + .02), h * f, n, .05, .12, '#b0b7b3');
};
const shell = (T, u, s, e, w, r) => { T(u, s * (e - .75), w, s * (e - .42), r, '#5f6a4e', 8); T(u, s * (e - .42), w, s * (e - .1), r * .72, '#6d7759', 6); T(u, s * (e - .1), w, s * (e - .02), r * .3, BR, 5); };
const can = (T, u, s, e, w, r) => { T(u, s * (e - .5), w, s * (e - .12), r, '#8d9276', 9); T(u, s * (e - .12), w, s * (e - .07), r * .72, '#6c7060', 7); };
Object.assign(B.kinds, {
  projrack: (q, lz, lx, h) => rack(q, lz, lx, h, .23, shell),
  powrack: (q, lz, lx, h) => rack(q, lz, lx, h, .3, can),
  /* ready-service projectiles standing on their bases round the handling room */
  readyrack: ({ b, cy }, lz, lx, h) => { for (const y of [0, 2.35]) { b(0, 0, y, lz, lx, .18, ST); b(-lz / 2 + .04, 0, y + 1.1, .08, lx, .16, '#b0b7b3'); for (let i = 0; i < 3; i++) { const v = (i - 1) * lx / 3.1; cy(-.08, v, y + .18, .22, 1.05, '#5f6a4e', 9); cy(-.08, v, y + 1.23, .22, .5, '#6d7759', 9, .08); cy(-.08, v, y + 1.73, .07, .1, BR, 6); } } for (const s of [-1, 1]) b(.1, s * (lx / 2 - .04), 0, lz * .7, .07, h, ST); b(lz / 2 - .05, 0, 0, .08, lx, h, '#8f9995'); },
  /* the lower end of the turning structure: two projectile and two powder hoists */
  mounttrunk: ({ b, cy }, lz, lx, h) => { cy(0, 0, 0, 1.9, .25, '#5d6664', 24); cy(0, 0, .25, .55, h - .25, '#7f8b86', 14); for (const s of [-1, 1]) { b(0, s * 1.05, 1.2, 1, .8, h - 1.2, '#94a09a'); b(0, s * 1.5, 2.4, .7, .14, 1.5, DK); b(-.05, s * 1.6, 2.2, .9, .3, .12, ST); b(s * 1.1, 0, .9, .75, .75, h - .9, '#87938e'); b(s * 1.5, 0, 1.9, .14, .5, 1.6, DK); } cy(0, 0, h - .7, 1.85, .65, '#6e7976', 24); }
});

/* ---- gun house ---- */
B.guns = () => {
  const g = new G(true), e = new G(false); e.f = 3;
  for (const m of D.mount) {
    const y0 = m.y, P = (f, w, h) => { const p = D.mt(m, f, w); return V(p[0], p[1], y0 + h); }, N = (f, w, h) => [-m.s * w, h, m.s * f];
    const bx = (s, f, w, h, lf, lw, hh, k) => { const p = D.mt(m, f, w); box(s, p[0], p[1], y0 + h, lf, lw, hh, k); }, t = (s, f, w, h, f2, w2, h2, r, k, n = 8, r2 = r) => tube(s, P(f, w, h), P(f2, w2, h2), r, r2, k, n), cy = (s, f, w, h, r, hh, k, n = 12, r2 = r) => { const p = D.mt(m, f, w); post(s, p[0], p[1], y0 + h, r, hh, k, n, r2); };
    g.light = (p, n) => B.litAt(m.l, p[2], p[0], p[1], n);
    /* plating: every panel twice, painted haze gray outside and light inside */
    const pan = (a, b, c, d, n, cell = 1.6) => { e.quad(P(...a), P(...b), P(...c), P(...d), N(...n), HZ); const I = q => [q[0] - n[0] * .1, q[1] - n[1] * .1, q[2] - n[2] * .1], A = [a, b, c, d].map(I), nu = Math.max(1, Math.round(Math.hypot(...a.map((v, i) => v - b[i])) / cell)), nv = Math.max(1, Math.round(Math.hypot(...a.map((v, i) => v - d[i])) / cell)), L = (u, v) => P(...[0, 1, 2].map(i => lerp(lerp(A[0][i], A[1][i], u), lerp(A[3][i], A[2][i], u), v))); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) g.quad(L(i / nu, j / nv), L((i + 1) / nu, j / nv), L((i + 1) / nu, (j + 1) / nv), L(i / nu, (j + 1) / nv), N(...n.map(v => -v)), IN); };
    const top = f => f > 2.9 ? lerp(1.5, 7.8, (6.6 - f) / 3.7) : f > -3.5 ? lerp(7.8, 9.1, (2.9 - f) / 6.4) : 9.1, H = M.half, doors = W.doors.filter(d => d.l === m.l && !d.bad);
    for (const s of [-1, 1]) { const cut = doors.filter(d => Math.abs(d.w.n[1]) > .99 && Math.sign(-m.s * s) === Math.sign(d.c[1])), F = [6.6, 4.75, 2.9, -.3, -3.5, -5.4], ex = cut.flatMap(d => { const f = (d.c[0] - m.zc) * m.s; return [f + d.wd / 2, f - d.wd / 2]; }), fs = [...new Set([...F, ...ex])].sort((a, b) => b - a); for (let i = 1; i < fs.length; i++) { const a = fs[i-1], b = fs[i], mid = (a + b) / 2, d = ex.length && mid < ex[0] && mid > ex[1]; for (const [lo, hi] of d ? [[-.5, cut[0].y0 - y0], [cut[0].y1 - y0, 0]] : [[-.5, 0]]) pan([a, s * H, lo], [b, s * H, lo], [b, s * H, hi || top(b)], [a, s * H, hi || top(a)], [0, s, 0]); } }
    /* rounded back */
    const back = W.walls.filter(w => w.l === m.l && ((w.a[0] + w.b[0]) / 2 - m.zc) * m.s < -5.45); for (const w of back) { const L = p => [(p[0] - m.zc) * m.s, -m.s * p[1]], a = L(w.a), b = L(w.b), n = [w.n[0] * m.s, -m.s * w.n[1], 0], at = q => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], o = w.open[0]; if (!o) pan([...a, -.5], [...b, -.5], [...b, 9.1], [...a, 9.1], n); else { const q0 = o.t0 / w.L, q1 = o.t1 / w.L; for (const [u, v, lo, hi] of [[0, q0, -.5, 9.1], [q1, 1, -.5, 9.1], [q0, q1, -.5, o.y0 - y0], [q0, q1, o.y1 - y0, 9.1]]) if (v - u > .01) pan([...at(u), lo], [...at(v), lo], [...at(v), hi], [...at(u), hi], n); } }
    /* door frames */
    for (const d of doors) for (const sd of [-1, 1]) for (const s of [-1, 1]) { const c = [d.c[0] + d.ux[0] * s * (d.wd / 2 + .08) + d.w.n[0] * sd * .1, d.c[1] + d.ux[1] * s * (d.wd / 2 + .08) + d.w.n[1] * sd * .1], a = Math.atan2(d.ux[1], d.ux[0]) * 180 / Math.PI, S = sd > 0 ? e : g; box(S, c[0], c[1], d.y0, .2, .16, d.y1 - d.y0, sd > 0 ? '#79838a' : ST, a); if (s > 0) for (const y of [d.y0 - .1, d.y1]) box(S, d.c[0] + d.w.n[0] * sd * .1, d.c[1] + d.w.n[1] * sd * .1, y, d.wd + .3, .16, .16, sd > 0 ? '#79838a' : ST, a); }
    /* front and roof */
    const u = [3.7, 6.3], ln = Math.hypot(...u), nf = [u[1] / ln, 0, u[0] / ln]; pan([6.6, -H, -.5], [6.6, H, -.5], [6.6, H, 1.5], [6.6, -H, 1.5], [1, 0, 0]);
    for (const [a, b] of [[-H, -4.5], [-2.8, 2.8], [4.5, H]]) pan([6.6, a, 1.5], [6.6, b, 1.5], [2.9, b, 7.8], [2.9, a, 7.8], nf);
    for (const s of [-1, 1]) { const a = s * M.gun - .85, b = s * M.gun + .85, pt = (h, w) => [6.6 - (h - 1.5) / 6.3 * 3.7, w, h]; pan(pt(1.5, a), pt(1.5, b), pt(4.4, b), pt(4.4, a), nf); pan(pt(6.6, a), pt(6.6, b), pt(7.8, b), pt(7.8, a), nf); const q = [pt(4.3, a), pt(4.3, b), pt(6.7, b), pt(6.7, a)].map(v => P(v[0] - .06, v[1], v[2])); e.quad(...q, N(...nf), '#3d4447'); g.quad(...q, N(...nf.map(v => -v)), '#4a4f48'); }
    pan([2.9, -H, 7.8], [2.9, H, 7.8], [-3.5, H, 9.1], [-3.5, -H, 9.1], [.199, 0, .98]); { const arc = [[-3.5, H], ...[7.7, 6.1, 4.2, 2.1, 0, -2.1, -4.2, -6.1, -7.7].map(w => [-Math.sqrt(9.41 * 9.41 - w * w), w]), [-3.5, -H]]; for (let i = 1; i < arc.length; i++) { const a = arc[i-1], b = arc[i], c = [-4.5, 0]; for (const [s, h, n, k] of [[e, 9.1, 1, HZ], [g, 9, -1, IN]]) s.tri(P(...c, h), P(...a, h), P(...b, h), N(0, 0, n), B.col(k)); } }
    /* platform, underside and roller-path ring */
    const FL = D.house[m.l], poly = FL.map(p => p); B.fill(g, poly, [], 1, () => y0 + .02, 1, (z, x) => (Math.floor(z) + Math.floor(x)) & 1 ? '#525c5d' : '#4c5657'); B.fill(e, poly, [], 6, () => y0 - .5, -1, '#6d777d'); const dk = D.h0(0, m.zc); post(e, m.zc, 0, dk - .1, 6, y0 - .5 - dk + .1, '#4a5358', 32); post(e, m.zc, 0, dk - .1, 6.4, .45, '#59636a', 32);
    /* roof fittings, rungs */
    bx(e, -8, 0, 9.1, 1.5, 2, .9, HZ); bx(e, -7.22, 0, 9.35, .06, 1.5, .4, DK);
    /* optical control station sight (profile), sight hoods over pointer and trainer, ventilators and roof hatches (assumed) */
    cy(e, -8, 0, 10, .16, .5, DK, 8); bx(e, -8.1, 0, 10.5, .7, .34, .34, DK); for (const s of [-1, 1]) t(e, -8.75, s * 1, 10, -7.25, s * 1, 10, .05, '#a9b0b2', 4);
    e.src = 1; for (const s of [-1, 1]) { const f = 2.1, h = top(f); bx(e, f, s * 6.1, h - .25, 1.7, 1.3, 1.15, HZ); bx(e, f + .87, s * 6.1, h + .3, .06, 1, .4, DK); bx(e, f, s * 6.1, h + .9, 1.9, 1.5, .1, '#79838a'); cy(e, -1.5, s * 3.6, top(-1.5) - .05, .4, .55, HZ, 12); cy(e, -1.5, s * 3.6, top(-1.5) + .5, .6, .2, '#79838a', 12, .3); bx(e, -6.5, s * 4.2, 9.1, 2, 2, .14, '#7d878d'); bx(e, -6.5, s * 4.2, 9.24, .5, .12, .12, DK); } e.src = 0; for (let i = 0; i < 9; i++) bx(e, -4.9, -H - .15, i + .2, 1.1, .1, .08, '#59636a');
    for (const s of [-1, 1]) { bx(e, 3.3, s * (H + .1), 5, 1, .3, .8, '#6b757b'); }
    /* guns */
    for (const s of [-1, 1]) { const w = s * M.gun, a = M.axis;
      t(e, 4.3, w, a, 6.4, w, a, .62, '#59636a', 14); t(e, 6.4, w, a, 14.9, w, a, .42, '#646e74', 14, .28); t(e, 14.9, w, a, 14.95, w, a, .21, DK, 12); t(e, 14.45, w, a, 14.9, w, a, .31, '#646e74', 14, .32);
      /* canvas blast bag over the gun port (assumed) */ e.src = 1; for (let i = 0; i < 6; i++) t(e, 4.22 + i * .2, w, a, 4.42 + i * .2, w, a, i % 2 ? .8 : .92, '#b3b4a6', 14, i % 2 ? .92 : .8); e.src = 0; bx(e, 5.1, w, a - .8, .6, 1.5, 1.6, '#5d666b');
      /* slide, housing, breech block and rammer */
      bx(g, 3.3, w, a - .75, 4.6, 1.3, 1.5, GN); t(g, 5.4, w, a, 1, w, a, .5, ST, 12); bx(g, .5, w, a - .8, 1.7, 1.5, 1.7, '#8c9794'); bx(g, -.4, w, a - .45, .12, 1, 1, ST); t(g, -.35, w, a, -.5, w, a, .24, DK, 12); bx(g, .4, w - s * .85, a - .3, 1, .22, .9, BR);
      bx(g, -1, w, a - .75, 1.3, .8, .12, ST); for (const q of [-1, 1]) bx(g, -1, w + q * .42, a - .65, 1.3, .06, .28, ST); t(g, 5, w, a + 1.1, .2, w, a + 1.1, .24, '#6f7c79', 10); t(g, 4.6, w, a + 1.55, 1, w, a + 1.55, .16, '#6f7c79', 8);
      for (const q of [-1, 1]) { bx(g, 2.7, w + q * .8, 0, 2, .18, a + .2, '#6b7774'); t(g, 2.7, w + q * .7, a, 2.7, w + q * 1, a, .42, ST, 14); } bx(g, 2.7, w, 0, 2.6, 1.8, .5, '#5d6866'); t(g, 1.2, w - s * .55, .5, 2.4, w - s * .55, a - .7, .13, BR, 8);
      /* empty-case chute */
      bx(g, -.9, w + s * .75, 1.6, .9, .5, 2.6, '#8c9794'); }
    for (const k of D.mkit) { const [n, f, w, lf, lw, h] = k; if (n === 'projhoist') { bx(g, f, w, 0, lf, lw, .3, '#5d6866'); for (const s of [-1, 1]) { bx(g, f, w + s * .7, .3, 1.3, .9, h - .3, '#8c9794'); t(g, f - .1, w + s * .7, h - .1, f - .9, w + s * .7, h + 1.1, .24, '#5f6a4e', 10, .1); bx(g, f - .8, w + s * .7, 2.6, .3, .5, .7, DK); } bx(g, f + 1.2, w, 2.6, .5, 1.6, 1.1, GN); for (const s of [-.4, .4]) t(g, f + .92, w + s, 3.2, f + .86, w + s, 3.2, .22, '#e2e0d0', 12); }
      if (n === 'powhoist') { cy(g, f, w, 0, .5, h, '#8c9794', 14); cy(g, f, w, h, .33, .45, BR, 12); cy(g, f, w, h - .15, .56, .15, ST, 14); }
      if (n === 'pointer' || n === 'trainer') { const s = Math.sign(w); cy(g, f - .5, w, 0, .16, 1.5, ST, 8); cy(g, f - .5, w, 1.5, .55, .14, DK, 14); bx(g, f + .75, w, 0, .6, 1, 3.2, GN); for (const q of [-1, 1]) t(g, f + .75, w + q * .5, 2.5, f + .75, w + q * .62, 2.5, .45, ST, 12); t(g, f + .42, w, 3, f + .36, w, 3, .3, '#e2e0d0', 14); t(g, f + .7, w + s * .4, 4.3, f + 1.6, w + s * .4, 4.6, .16, DK, 10); cy(g, f + .7, w + s * .4, 3.2, .08, 1.1, ST, 6); }
      if (n === 'captain') { bx(g, f, w, 0, lf, lw, .9, '#5d6866'); bx(g, f - .3, w, .9, .7, lw, .9, '#5d6866'); cy(g, f - .4, w, 8.35, .75, .65, ST, 18); } }
    /* conduits, sound-powered phone sets and lockers on the shield */
    for (const s of [-1, 1]) { t(g, 2.2, s * (H - .3), 7.3, -5.2, s * (H - .3), 8.3, .08, '#a9b0a6', 6); bx(g, -1.2, s * (H - .3), 3.4, 1.3, .35, 1.6, '#8d9992'); bx(g, .8, s * (H - .28), 4.1, .5, .3, .7, DK); }
    for (const q of W.lamps) if (q.l === m.l) { g.glow = [1.5, 1.42, 1.25, 0]; box(g, q.z, q.x, m.y + 8.2, .9, .5, .14, '#ffffff'); g.glow = null; }
  }
  /* steps under the mount doors (assumed) */
  for (const s of D.mstep) { const y = D.h0(s.x, s.z), h = (s.m.y + y) / 2 - y; box(e, s.z, s.x, y + h - .12, s.lz, s.lx, .12, '#59636a', s.r); for (const a of [-1, 1]) box(e, s.z + a * .8, s.x, y, .12, .8, h - .1, '#59636a', s.r); }
  /* open hatches and their ladders */
  B.hatches(g);
  return { g, e };
};
})();
