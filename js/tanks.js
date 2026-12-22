/* Tanks, voids and cofferdams: shell, bulkheads, frames, ladders and manholes.
 * Outlines, manholes, ladders and swash bulkheads: 1968 plans. Frame depth, colours, work lamps, pipes: assumed. */
(function () {
const W = window.W, D = W.D, B = window.B, { V, box, tube, col, fill } = B;
const TONE = { f: ['#8f7a5f', '#4a3b2e'], w: ['#a9a08c', '#8a5b3c'], v: ['#a8604c', '#84493a'], l: ['#a4946a', '#6a5a36'], j: ['#a9aca4', '#7d8078'], e: ['#b4b8b0', '#7d8078'] };
const lerp = (a, b, t) => a + (b - a) * t, top = (r, z, x) => W.tTop(r, z, x), flr = (r, z, x) => Math.min(W.tFloor(r, z, x), top(r, z) - .02);
/* inboard side of the wing tanks: it slopes out from the floor plates of the fire room to a vertical upper part */
const wing = (r, z) => { if (r.t.wing === undefined) return null; const m = D.mach[r.t.wing]; return { x: W.tankX(m, z) + .08, e: m.edge + .08, y: (m.lo + 1) / 2, lo: m.lo }; };
/* cross-section, from the top of the port side round the bottom to the top of the starboard side; same number of points at every z */
const section = (r, z) => {
  const T0 = top(r, z), w = wing(r, z), P = [], inn = r.a === 'h' && r.b === 'h' ? 0 : r.a === 'h' ? Math.min(r.b, 0) : r.b === 'h' ? Math.max(r.a, 0) : 0, iw = w ? w.x : Math.abs(inn);
  const shell = s => { const yb = flr(r, z, iw), o = []; for (let i = 0; i <= 8; i++) { const y = lerp(T0, yb, i / 8); o.push([s * Math.max(iw, D.hb(z, y) - .1), y]); } return o; };
  const wall = (s0, x) => { const s = Math.sign(x) || s0; return w ? [[s * w.e, T0], [s * w.e, w.y], [s * w.x, flr(r, z, w.x)]] : [[x, T0], [x, flr(r, z, x)]]; };
  const L = r.a === 'h' ? shell(-1) : wall(-1, r.a), R = r.b === 'h' ? shell(1) : wall(1, r.b), a = L[L.length-1], b = R[R.length-1], n = r.a === 'h' || r.b === 'h' ? 4 : 10, F = [];
  for (let i = 1; i < n; i++) { const x = lerp(a[0], b[0], i / n); F.push([x, flr(r, z, x)]); }
  return { p: [...L, ...F, ...R.reverse()], nl: L.length, nr: R.length };
};
B.tanks = () => D.tanks.map(t => {
  const g = new B.G(true), [hi, low] = TONE[t.kind].map(col), HS = W.manholes.filter(h => h.t === t), lamps = [];
  for (const r of t.R) { const n = Math.max(1, Math.round((r.z1 - r.z0) / 9)); for (let i = 0; i < n; i++) { const z = lerp(r.z0, r.z1, (i + .5) / n), L = W.tLim(r, z), x = (L[0] + L[1]) / 2, y = top(r, z, x) - .35; lamps.push([x, y, z]); if (y - flr(r, z, x) > 10) lamps.push([L[0] + .3, y - 9, z]); } }
  const yb = Math.min(...t.R.map(r => flr(r, (r.z0 + r.z1) / 2, 0))), yt = Math.max(...t.R.map(r => top(r, r.z0)));
  g.light = (p, n) => { let v = .13; for (const m of lamps) { const d = [m[0] - p[0], m[1] - p[1], m[2] - p[2]], q = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; v += (.25 + .75 * Math.max(0, (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / (Math.sqrt(q) || 1))) * 1.1 / (1 + q * .022); } return [v, v * .93, v * .8, 0]; };
  /* darker towards the bottom, where oil or rust has settled */
  const tone = (p, k = 1) => { const f = Math.min(1, Math.max(0, (p[1] - yb) / Math.max(2, (yt - yb) * .7))), q = Math.sin(p[2] * 1.9 + p[0] * 2.7) * .07 + Math.sin(p[2] * .7 - p[1] * 1.3) * .06; return hi.map((c, i) => lerp(low[i], c, Math.min(1, Math.max(0, f + q))) * k); };
  const Q = (a, b, c, d, n, k = 1) => { for (const q of [[a, b, c], [a, c, d]]) { const [o, u, v] = q, e = [0, 1, 2].map(i => u[i] - o[i]), f = [0, 1, 2].map(i => v[i] - o[i]); if ((e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] < 0) q.reverse(); for (const p of q) g.v(p, n, tone(p, k)); } };
  const near = (r, z, side) => t.R.filter(q => q !== r && (side === undefined ? Math.abs(q.z0 - z) < .05 || Math.abs(q.z1 - z) < .05 : (side ? q.a : q.b) === (side ? r.b : r.a) && q.z0 < z && q.z1 > z));
  /* plating across the tank at z, facing f, leaving out the parts shared with a neighbour and any hole */
  const across = (r, z, f, hole) => {
    const w = wing(r, z), T0 = top(r, z), S = W.tSide(r, z, T0), a = w && r.a !== 'h' ? w.x : S[0], b = w && r.b !== 'h' ? -w.x : S[1], N = hole ? [] : near(r, z), xs = new Set([a, b]); for (let i = Math.ceil(a / 1.6); i * 1.6 < b; i++) xs.add(i * 1.6);
    for (const [e, s] of [[r.a, -1], [r.b, 1]]) if (e === 'h') for (let i = 0; i <= 8; i++) { const v = s * D.hb(z, lerp(T0, Math.max(r.bot, -12.9), i / 8)); if (v > a && v < b) xs.add(v); }
    for (const q of N) for (const v of W.tSide(q, z, top(q, z))) if (v > a && v < b) xs.add(v); if (hole) for (const v of [hole[0], hole[1]]) xs.add(v); const X = [...xs].sort((p, q) => p - q);
    for (let i = 1; i < X.length; i++) { const x0 = X[i-1], x1 = X[i], m = (x0 + x1) / 2; if (x1 - x0 < .01) continue; const cap = x => w && Math.abs(x) < w.e ? Math.min(T0, lerp(w.lo, w.y, (Math.abs(x) - w.x) / (w.e - w.x))) : T0, f0 = flr(r, z, x0) - .3, f1 = flr(r, z, x1) - .3, c0 = Math.max(f0, cap(x0)), c1 = Math.max(f1, cap(x1)); let runs = [[0, 1]];
      const q = N.find(q => { const s = W.tSide(q, z, top(q, z)); return m > s[0] && m < s[1]; }); if (q) { const u = (Math.min(top(q, z), T0) - f0) / (c0 - f0 || 1); runs = u < .98 ? [[u, 1]] : []; }
      if (hole && m > hole[0] && m < hole[1]) { const h = c0 - f0, u0 = Math.min(.35, h * .1) / h, u1 = Math.min(h - .3, 5.6) / h; runs = [[0, u0], [u1, 1]]; }
      for (const [u, v] of runs) { const n = Math.max(1, Math.ceil((c0 - f0) * (v - u) / 3.5)); for (let j = 0; j < n; j++) { const p = lerp(u, v, j / n), s = lerp(u, v, (j + 1) / n); Q(V(z, x0, lerp(f0, c0, p)), V(z, x1, lerp(f1, c1, p)), V(z, x1, lerp(f1, c1, s)), V(z, x0, lerp(f0, c0, s)), [0, 0, f]); } } } };
  for (const r of t.R) {
    const n = Math.max(1, Math.round((r.z1 - r.z0) / 1.75)), Z = Array.from({ length: n + 1 }, (_, i) => lerp(r.z0, r.z1, i / n)), S = Z.map(z => section(r, z)), mid = (r.z0 + r.z1) / 2, sk = [near(r, mid, 0)[0], near(r, mid, 1)[0]], cz = z => { const L = W.tLim(r, z), x = (L[0] + L[1]) / 2; return [x, Math.min(top(r, z) - .3, flr(r, z, x) + Math.min(4, (top(r, z) - flr(r, z, x)) * .55))]; };
    for (let i = 1; i <= n; i++) { const a = S[i-1], b = S[i], m = a.p.length, c = cz((Z[i] + Z[i-1]) / 2);
      for (let j = 1; j < m; j++) { const inner = j < a.nl && r.a !== 'h' ? 0 : j > m - a.nr && r.b !== 'h' ? 1 : -1; let P = [a.p[j-1], a.p[j], b.p[j], b.p[j-1]]; if (inner >= 0 && sk[inner]) { const q = sk[inner], tq = top(q, mid); if (tq >= P[0][1] - .1 && tq >= P[1][1] - .1) continue; P = P.map(p => [p[0], Math.max(p[1], tq)]); }
        const long = Math.abs(P[0][1] - P[1][1]) > 4 ? Math.ceil(Math.abs(P[0][1] - P[1][1]) / 3) : 1; for (let k = 0; k < long; k++) { const at = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], A = at(P[0], P[1], k / long), A2 = at(P[0], P[1], (k + 1) / long), C = at(P[3], P[2], k / long), C2 = at(P[3], P[2], (k + 1) / long), dx = A2[0] - A[0], dy = A2[1] - A[1], l = Math.hypot(dx, dy); if (l < .01) continue; let nx = -dy / l, ny = dx / l; if (nx * (c[0] - A[0]) + ny * (c[1] - A[1]) < 0) { nx = -nx; ny = -ny; } Q(V(Z[i-1], ...A), V(Z[i-1], ...A2), V(Z[i], ...C2), V(Z[i], ...C), [nx, ny, 0]); } } }
    const E = Z.map((z, i) => [z, S[i].p[0][0]]), E2 = Z.map((z, i) => [z, S[i].p[S[i].p.length-1][0]]).reverse(), holes = HS.filter(h => !h.side && h.r === r).map(h => rect(h));
    fill(g, [...E, ...E2], holes, 2.2, (z, x) => top(r, z, x), -1, (z, x) => tone([x, top(r, z, x), z]));
    across(r, r.z0, 1); across(r, r.z1, -1);
    for (const z of t.sw) if (z > r.z0 && z < r.z1) { const c = W.tGap(r, z); for (const f of [-1, 1]) across(r, z + f * .03, f, [c - 1.1, c + 1.1]); }
    /* web frames */
    g.src = 1; for (let i = 1; i < n; i++) { if (i % 2 && r.z1 - r.z0 > 6 || t.sw.some(z => Math.abs(z - Z[i]) < .8)) continue; const z = Z[i], p = S[i].p, c = cz(z), dep = Math.min(.45, (top(r, z) - c[1]) * .3), q = p.map(v => { const dx = c[0] - v[0], dy = c[1] - v[1], l = Math.hypot(dx, dy) || 1; return [v[0] + dx / l * dep, v[1] + dy / l * dep]; });
      for (let j = 1; j < p.length; j++) { if (j < S[i].nl && r.a !== 'h' && sk[0] || j > p.length - S[i].nr && r.b !== 'h' && sk[1]) continue; for (const f of [-1, 1]) Q(V(z + f * .04, ...p[j-1]), V(z + f * .04, ...p[j]), V(z + f * .04, ...q[j]), V(z + f * .04, ...q[j-1]), [0, 0, f], .82); const dx = c[0] - q[j][0], dy = c[1] - q[j][1], l = Math.hypot(dx, dy) || 1; Q(V(z - .14, ...q[j-1]), V(z - .14, ...q[j]), V(z + .14, ...q[j]), V(z + .14, ...q[j-1]), [dx / l, dy / l, 0], 1.12); }
      const y = top(r, z) - .02; if (!holes.some(h => z > h[0][0] - .2 && z < h[1][0] + .2)) box(g, z, (p[0][0] + p[p.length-1][0]) / 2, y - .35, .14, p[p.length-1][0] - p[0][0], .35, tone([c[0], y, z], .85)); }
    /* propeller shaft */
    if (r.z0 > 273 && r.z1 < 312) for (const s of [-1, 1]) { const q = W.tSide(r, mid, -5); if (q[0] < s * 8.7 && q[1] > s * 8.7) { const y = D.tankShaft; g.src = t.kind === 'e' ? 0 : 1; tube(g, V(r.z0, s * 8.7, y(r.z0)), V(r.z1, s * 8.7, y(r.z1)), t.kind === 'e' ? .42 : .7, t.kind === 'e' ? .42 : .7, t.kind === 'e' ? '#b9bdb8' : tone([8.7, -6, mid]), 14); if (t.kind === 'e') { g.src = 1; tube(g, V(r.z1 - 1.5, s * 8.7, y(r.z1)), V(r.z1, s * 8.7, y(r.z1)), .85, .85, '#6f7a75', 14); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; tube(g, V(r.z1 - 1.75, s * 8.7 + Math.cos(a) * .65, y(r.z1) + Math.sin(a) * .65), V(r.z1 - 1.4, s * 8.7 + Math.cos(a) * .65, y(r.z1) + Math.sin(a) * .65), .07, .07, '#d0d4cf', 6); } } } }
    g.src = 0;
  }
  if (t.no === 'B-501-V') { g.src = 1; [[-8.6,.2,'#b0554a'],[-7.7,.17,'#a9b0a6'],[-6.8,.2,'#8c7a4a'],[-1.6,.16,'#a9b0a6'],[-.8,.2,'#5f7f74']].forEach(([y, q, k]) => tube(g, V(192.9, .26, y), V(206.4, .26, y), q, q, k, 10)); g.src = 0; }
  /* temporary work lamps: a tank has no lighting of its own */
  g.src = 1; for (const m of lamps) { box(g, m[2], m[0], m[1] + .1, .5, .3, .14, '#c9a227'); g.glow = [1.5, 1.4, 1.15, 0]; box(g, m[2], m[0], m[1], .42, .24, .1, '#fff6e0'); g.glow = null; } g.src = 0;
  /* ladders down from the manholes */
  for (const h of HS) { const r = h.r, dz = h.z - h.top[0], dx = h.x - h.top[1], al = h.side ? 0 : Math.abs(dz) > Math.abs(dx), s = h.side ? -1 : Math.sign(al ? dz : dx) || 1, z = h.z + (al ? s * .55 : 0), x = h.x + (al ? 0 : s * .55), f = flr(r, z, x), y1 = h.side ? 6 : h.y + .1; g.src = t.guess ? 1 : 0;
    for (const q of [-.42, .42]) al ? box(g, z, x + q, f, .1, .1, y1 - f, '#8f9894') : box(g, z + q, x, f, .1, .1, y1 - f, '#8f9894'); for (let y = f + .8; y < y1; y += 1) al ? box(g, z, x, y, .09, .84, .09, '#b9beb9') : box(g, z, x, y, .84, .09, .09, '#b9beb9');
    if (h.side) oval(g, h, 1); else { const R = rect(h), c = top(r, h.z, h.x) - .02; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const p = R[a], q = R[b], n = [Math.sign(h.x - (p[1] + q[1]) / 2) * +(p[1] === q[1]), 0, Math.sign(h.z - (p[0] + q[0]) / 2) * +(p[0] === q[0])]; Q(V(...p, c), V(...q, c), V(...q, h.y + .1), V(...p, h.y + .1), n); } } }
  return { t, g };
});
/* the opening in the deck */
const rect = B.manRect = h => [[h.z - .78, h.x - .72], [h.z + .78, h.x - .72], [h.z + .78, h.x + .72], [h.z - .78, h.x + .72]];
/* the two service tanks aft are entered through an oval in their port side */
const oval = (g, h, inside) => { const n = 20, x = inside ? -6.77 : -7.11, P = (a, k) => V(h.z + Math.cos(a) * .95 * k, x, 6.3 + Math.sin(a) * .68 * k), N = [inside ? 1 : -1, 0, 0]; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; g.quad(P(a, 1), P(b, 1), P(b, 1.25), P(a, 1.25), N, '#7c8782'); g.tri(P(0, 0), P(a, 1), P(b, 1), N, col('#06080a')); } };
/* rims, lids and bolts, seen from the compartment above */
B.manholes = g => { for (const h of W.manholes) { const l = h.l, M = l[0] === 'M', K = '#7c8782', y = h.y + .09; g.light = (p, n) => B.litAt(M ? 'M' : l, p[2], p[0], p[1], n); g.src = h.t.guess ? 1 : 0;
  if (h.side) { oval(g, h, 0); box(g, h.z - 1.9, -7.3, 5.6, 1.7, .1, 1.4, K); continue; }
  for (const s of [-1, 1]) { box(g, h.z + s * .84, h.x, y - .3, .16, 1.76, .45, K); box(g, h.z, h.x + s * .78, y - .3, 1.56, .16, .45, K); } if (M) box(g, h.z, h.x, y - .06, 1.56, 1.44, .02, '#06080a');
  const dz = h.z - h.top[0], dx = h.x - h.top[1], al = Math.abs(dz) > Math.abs(dx), s = Math.sign(al ? dz : dx) || 1; al ? box(g, h.z + s * .98, h.x, y + .1, .1, 1.5, 1.6, K) : box(g, h.z, h.x + s * .92, y + .1, 1.6, .1, 1.6, K); } g.src = 0; };
})();
