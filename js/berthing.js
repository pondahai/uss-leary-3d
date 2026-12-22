/* Living spaces below the main deck: hull sides, ladder openings and guard rails. Outline and heights: 1968 plans. Frame depth, colours, rails: assumed. */
(function () {
const W = window.W, D = W.D, B = window.B, { V, col, box, tube, post, G } = B, lerp = (a, b, t) => a + (b - a) * t;
const half = (l, z, y) => D.hb(l === 'Q' ? Math.min(z, 371.2) : z, y) - .28 - .25 * Math.max(0, Math.min(1, (11 - z) / 3));   // the hull mesh runs a little narrower right forward
/* overhead outline: the hull flares, so the deck above is wider than the floor */
B.ceilPoly = l => { const P = D.plat[l], n = P.length / 2, a = [], b = []; for (let i = 0; i < n; i++) { const z = P[i][0], h = half(l, z, W.ceil(l, z)) + .2; a.push([z, -h]); b.unshift([z, h]); } return [...a, ...b]; };
B.berthing = g => {
  for (const l of ['P', 'S', 'Q', 'T', 'K', 'Z', 'Y', 'N']) {
    const P = D.plat[l], n = P.length / 2, Z = []; for (let i = 0; i < n; i++) { Z.push(P[i][0]); if (i < n - 1) Z.push((P[i][0] + P[i+1][0]) / 2); }
    g.light = (p, m) => B.litAt(l, p[2], p[0], p[1], m); const kAt = (z, s) => B.styleOf(W.roomIn(l, z, s * 30))[1];
    for (const s of [-1, 1]) {
      const y0 = z => W.floor(l, z, 0), y1 = z => W.ceil(l, z, s * D.b(z)) + .14, X = (z, y) => s * half(l, z, y);
      for (let i = 1; i < Z.length; i++) { const a = Z[i-1], b = Z[i], k = kAt((a + b) / 2, s); for (let j = 0; j < 4; j++) { const A = lerp(y0(a), y1(a), j / 4), A2 = lerp(y0(a), y1(a), (j + 1) / 4), C = lerp(y0(b), y1(b), j / 4), C2 = lerp(y0(b), y1(b), (j + 1) / 4); g.quad(V(a, X(a, A), A), V(b, X(b, C), C), V(b, X(b, C2), C2), V(a, X(a, A2), A2), [-s, 0, 0], k); } }
      g.src = 1; for (let z = Math.ceil((P[0][0] + .5) / 3.5) * 3.5; z < P[n-1][0] - .4; z += 3.5) { const k = kAt(z, s); for (let j = 0; j < 4; j++) { const a = lerp(y0(z), y1(z), j / 4), b = lerp(y0(z), y1(z), (j + 1) / 4), I = y => V(z, X(z, y) - s * .32, y), O = y => V(z, X(z, y), y); for (const f of [-1, 1]) g.quad(I(a), O(a), O(b), I(b), [0, 0, f], k); g.quad(V(z - .12, X(z, a) - s * .32, a), V(z + .12, X(z, a) - s * .32, a), V(z + .12, X(z, b) - s * .32, b), V(z - .12, X(z, b) - s * .32, b), [-s, 0, 0], k); } } g.src = 0;
      /* bulkheads close against the flared side */
      for (const w of W.walls) if (w.l === l && !w.hull) for (const e of [w.a, w.b]) if (e[1] * s > 0 && Math.abs(Math.abs(e[1]) - half(l, e[0], y0(e[0]))) < .5) for (let j = 0; j < 4; j++) { const z = e[0], a = lerp(y0(z), y1(z), j / 4), b = lerp(y0(z), y1(z), (j + 1) / 4); for (const f of [-1, 1]) g.quad(V(z + f * .08, e[1] - s * .1, a), V(z + f * .08, X(z, a), a), V(z + f * .08, X(z, b), b), V(z + f * .08, e[1] - s * .1, j === 3 ? Math.max(b, W.ceil(l, z, e[1]) + .06) : b), [0, 0, f], B.styleOf(W.roomIn(l, z + f * .6, e[1]))[1]); }
    }
  }
  /* ladder openings: trunk between the two decks, with a low lip */
  const open = (h, lo, hi, l) => { const [z0, x0] = h[0], z1 = h[1][0], x1 = h[2][1]; g.light = (p, m) => B.litAt(l, p[2], p[0], p[1] - .4, m); for (const [z, x, lz, lx] of [[z0, (x0 + x1) / 2, .1, x1 - x0], [z1, (x0 + x1) / 2, .1, x1 - x0], [(z0 + z1) / 2, x0, z1 - z0, .1], [(z0 + z1) / 2, x1, z1 - z0, .1]]) { const y = lo(z, x); box(g, z, x, y - .06, lz, lx, hi(z, x) + .2 - y, '#8d968f'); } };
  for (const h of D.hole0) open(h, (z, x) => W.ceil(z > 200 ? 'Q' : 'P', z, x), (z, x) => D.h0(x, z), h[0][0] > 200 ? 'Q' : 'P');
  for (const h of D.holeP) open(h, z => W.ceil('S', z), z => D.yP(z), 'S');
};
/* rails round the openings; the one on the after deck stands in the open air */
B.guards = (gi, ge) => { for (const [l, a, b] of W.guard) { const out = l === '0' && a[0] > 340, g = out ? ge : gi, y = z => W.floor(l, z, a[1]) + .05, k = out ? '#8b959b' : '#a4aaa6'; gi.light = (p, m) => B.litAt(l, p[2], p[0], p[1], m); gi.src = ge.src = 1; const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.8)); for (let i = 0; i <= n; i++) post(g, lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), y(a[0]), .05, 3.1, k, 6); for (const h of [1.6, 3.1]) tube(g, V(...a, y(a[0]) + h), V(...b, y(b[0]) + h), .045, .045, k, 6, false); gi.src = ge.src = 0; }
  /* open cover of the after hatch, hinged at its forward edge */
  const h = D.hole0[5], x = (h[0][1] + h[2][1]) / 2, y = D.h0(x, h[0][0]); box(ge, h[0][0] - .35, x, y, .16, 2.7, 4.3, '#8b959b'); for (const s of [-1, 1]) box(ge, h[0][0] - .2, x + s * .9, y, .5, .2, .4, '#59636a'); box(ge, (h[0][0] + h[1][0]) / 2, h[0][1] - .1, y, 4.4, .12, .8, '#8b959b'); box(ge, (h[0][0] + h[1][0]) / 2, h[2][1] + .1, y, 4.4, .12, .8, '#8b959b'); };

/* fittings that only occur down here; every outline is from the plan, every shape is assumed */
const S = '#c3c9c6', ST = '#9aa3a0', DK = '#24292b';
B.kinds = {
  fountain: ({ b, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, h - .3, '#8f9b93'); b(0, 0, h - .3, lz, lx, .3, S); cy(0, 0, h, .3, .06, DK, 12); cy(lz * .25, 0, h, .06, .35, '#cfd3d0', 6); },
  acunit: ({ b }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#8f9b93'); const L = lz > lx; for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) L ? b(0, s * (lx / 2 + .02), h * .55 + i * .24, lz * .8, .04, .1, DK) : b(s * (lz / 2 + .02), 0, h * .55 + i * .24, .04, lx * .8, .1, DK); L ? b(lz * .3, s * (lx / 2 + .03), h * .3, .6, .05, .6, '#5c6863') : b(s * (lz / 2 + .03), lx * .2, h * .3, .05, .6, .6, '#5c6863'); } },
  hoist: ({ b }, lz, lx, h) => { b(0, 0, 0, lz * .8, lx * .8, h, '#7c8782'); b(0, 0, 0, lz, lx, 3.4, '#8a958f'); for (const s of [-1, 1]) b(0, s * lx / 2, 1.2, lz * .5, .08, 1.8, '#5c6863'); },
  stall: ({ b, cy }, lz, lx, h) => { for (const s of [-1, 1]) b(0, s * lx / 2, .7, lz, .07, h - .7, '#b9c2be'); b(-.5, 0, 0, .9, .8, 1.1, '#e6e8e4'); cy(-.4, 0, 1, .72, .35, '#eceeea', 14); cy(-.4, 0, 1.36, .7, .08, DK, 14); b(-lz / 2 + .2, 0, 1.6, .2, .5, .4, '#c3c8c4'); },
  urinal: ({ b, cy }, lz, lx) => { b(0, .3, 1.3, lz, .4, 2.4, '#e6e8e4'); cy(0, 0, 1.5, .45, .6, '#eceeea', 12); cy(0, .3, 3.7, .06, 1.4, S, 6); },
  casing: ({ b }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#b3bdb2'); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b(s * (lz / 2 + .02), -lx / 2 + (i + .5) * lx / 9, .5, .05, lx / 9 - .15, h - 1.2, '#bcc6ba'); },
  icecube: ({ b }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, S); for (const s of [-1, 1]) { b(s * (lz / 2 + .03), 0, .4, .06, lx - .3, 1.8, '#d4d9d5'); b(s * (lz / 2 + .03), 0, 2.6, .06, lx - .8, 1.2, ST); } },
  popcorn: ({ b, glow }, lz, lx, h) => { b(0, 0, 0, lz, lx, 2.8, '#8a3a30'); for (const u of [-1, 1]) for (const v of [-1, 1]) b(u * (lz / 2 - .1), v * (lx / 2 - .1), 2.8, .12, .12, h - 3.1, '#cfd3d0'); b(0, 0, h - .3, lz, lx, .3, '#8a3a30'); b(0, 0, 2.8, lz - .4, lx - .4, .6, '#e8dca8'); glow([1.1, .8, .35], () => b(0, 0, h - .4, lz * .5, lx * .5, .08, '#ffffff')); b(0, 0, h - 1.3, .8, .8, .6, ST); },
  milk: ({ b }, lz, lx, h) => { b(0, 0, 0, lz, lx, 2.7, '#8f9b93'); b(0, 0, 2.7, lz - .1, lx - .1, h - 2.7, '#d7dbd8'); for (const v of [-.35, .35]) b(lz / 2 + .08, v, 3, .16, .14, .5, DK); },
  urns: ({ b, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, 2.7, ST); for (const v of [-.9, .9]) { cy(0, v, 2.7, .72, 1.8, '#cdd2cf', 16); cy(0, v, 4.5, .74, .2, '#b2b8b5', 16, .3); b(.78, v, 3, .2, .12, .2, DK); } },
  airflask: ({ cy }, lz, lx, h) => { const r = lz / 2; cy(0, 0, 0, r, h - .7, '#5f6d70', 16); cy(0, 0, h - .7, r, .5, '#5f6d70', 16, .12); cy(0, 0, h - .3, .08, .3, '#a3936a', 6); },
  steamtable: ({ b, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#b4bab7'); b(0, -lx / 2 + .35, h, lz, .7, .08, '#d2d6d3'); for (let i = 0; i < 3; i++) b(lz * .42 - i * 1.3, .4, h, 1, 1.6, .06, DK); for (let i = 0; i < 4; i++) cy(.6 - i * 1.25, i % 2 ? .1 : .9, h, .48, .1, '#8d9592', 14); for (const s of [-1, 0, 1]) b(s * lz * .46, -lx / 2 + .2, h, .08, .08, 1.8, S); b(0, -lx / 2 + .4, h + 1.8, lz, 1.2, .08, S); for (const v of [.1, .35, .6]) b(0, lx / 2 + v, h - .4, lz, .06, .06, '#cfd3d0'); for (let i = 0; i < 6; i++) b(-lz / 2 + .9 + i * lz / 6, lx / 2 + .02, .5, lz / 6 - .2, .05, 1.9, '#a4aba8'); },
  computer: ({ b, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#6d7a79'); b(0, 0, h, lz - .3, lx - .3, .15, '#3a4346'); for (let i = 0; i < 4; i++) for (const u of [-.8, .8]) { cy(u, -lx / 2 + .8 + i * (lx - 1.6) / 3, h + .15, .42, .06, '#e4e2d2', 16); b(u, -lx / 2 + .8 + i * (lx - 1.6) / 3, h + .21, .04, .6, .02, DK); } for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { b(s * (lz / 2 + .15), -lx / 2 + .6 + i * (lx - 1.2) / 4, h - 1, .3, .12, .12, '#a3936a'); b(s * (lz / 2 + .3), -lx / 2 + .6 + i * (lx - 1.2) / 4, h - 1.2, .06, .55, .5, '#4a5553'); } },
  gyro: ({ cy }, lz, lx, h) => { cy(0, 0, 0, lz / 2, .4, '#5b6466', 20); cy(0, 0, .4, lz * .4, h - 1.6, '#7f8d8a', 20); cy(0, 0, h - 1.2, lz * .42, .8, '#7f8d8a', 20, lz * .25); cy(0, 0, h - .4, lz * .2, .15, '#c8ccc4', 16); },
  dishwasher: ({ b }, lz, lx, h) => { for (const u of [-1, 1]) for (const v of [-1, 1]) b(u * (lz / 2 - .15), v * (lx / 2 - .15), 0, .15, .15, 1.4, ST); b(0, 0, 1.4, lz, lx, 1.2, '#b9bfbc'); b(0, 0, 2.6, lz * .55, lx, h - 2.6, '#c9cecb'); b(0, -lx / 2 - .03, 2.8, lz * .35, .06, 1.6, '#aab1ae'); },
  fhatch: ({ b, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, h, '#6e7976'); for (const u of [-1, 1]) for (const v of [-1, 1]) b(u * lz * .38, v * lx * .38, h, .3, .12, .1, '#c9b060'); cy(0, 0, h, .45, .05, '#5a6562', 14); },
  lathe: ({ b, tb }, lz, lx) => { for (const u of [-.38, .38]) b(u * lz, 0, 0, 1, lx * .7, 2.4, '#5f7268'); b(0, 0, 2.4, lz, lx * .6, .4, '#6d8076'); b(-lz * .38, 0, 2.8, lz * .22, lx * .7, 1.2, '#6d8076'); tb(-lz * .27, 0, 3.4, -lz * .2, 0, 3.4, .4, ST, 14); tb(-lz * .2, 0, 3.4, lz * .36, 0, 3.4, .1, S, 8); b(lz * .4, 0, 2.8, .7, .6, .9, '#6d8076'); b(.2, 0, 2.8, .9, lx * .9, .35, '#56675e'); },
  grinder: ({ b, tb }, lz) => { b(0, 0, 0, .7, .7, 2.8, '#5f7268'); tb(-.5, 0, 3.2, .5, 0, 3.2, .33, '#5f7268', 12); for (const s of [-1, 1]) tb(s * .55, 0, 3.2, s * .75, 0, 3.2, .45, '#8a8478', 16); },
  drillpress: ({ b, cy }, lz, lx, h) => { b(0, 0, 0, lz, lx, .25, '#5f7268'); cy(0, .4, .25, .14, h - .5, S, 10); b(0, 0, 2.7, 1.1, 1.1, .12, ST); b(0, 0, h - 1.2, .8, 1.5, 1, '#5f7268'); cy(0, -.35, h - 1.9, .1, .7, S, 8); },
  genset: ({ b, tb, cy }, lz, lx) => { b(0, 0, 0, lz, lx, .5, '#4c5759'); b(lz * .1, 0, .5, lz * .5, lx * .62, 2.6, '#6f8776'); for (const v of [-1, 1]) for (let i = 0; i < 6; i++) b(-lz * .1 + i * .8, v * lx * .34, 2.2, .5, .35, .7, '#5f7468'); b(lz * .1, 0, 3.1, lz * .45, .8, .5, '#5f7468'); tb(-lz * .47, 0, 1.9, -lz * .18, 0, 1.9, .95, '#7e8988', 18); b(lz * .4, 0, .5, .8, lx * .7, 2.9, '#4c5759'); cy(lz * .2, 0, 3.6, .3, 4.2, '#c2bca6', 12); },
  seat: ({ b }, lz, lx, h) => { b(0, 0, h - .14, lz, lx, .14, '#75624e'); for (const s of [-1, 1]) b(0, s * (lx / 2 - .2), 0, lz * .8, .12, h - .14, ST); }
};
})();
