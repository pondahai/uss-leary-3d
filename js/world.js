/* Walking logic without any graphics: floors, walls, doors, rooms, collisions. Also runs in node for tests. */
(function (root) {
const D = typeof module !== 'undefined' ? require('./data.js') : root.D;
const W = { D };
const pip = (P, z, x) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > x) !== (b[1] > x) && z < (b[0]-a[0]) * (x-a[1]) / (b[1]-a[1]) + a[0]) c = !c; } return c; };
W.pip = pip;
/* director trunk through the 02 level */
{ const c = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; c.push([126.1 + 4.6 * Math.cos(a), 4.55 * Math.sin(a)]); } D.walls[2].push(c); D.trunk = c; }
const inHole = (H, z, x) => H.some(h => z > h[0][0] && z < h[1][0] && x > h[0][1] && x < h[2][1]);

/* ---------------- tanks ---------------- */
const TK = D.tanks; TK.forEach((t, i) => { t.i = i; t.room = [t.zh, t.en, t.no]; t.z0 = Math.min(...t.R.map(r => r[0])); t.z1 = Math.max(...t.R.map(r => r[1])); t.R = t.R.map(r => ({ z0: r[0], z1: r[1], a: r[2], b: r[3], l: r[4], bot: r[5] === null ? -99 : r[5], t })); });
W.deckY = (t, l, z, x) => l === 'M1' ? D.TANK : l === 'M2' ? D.mach[t.m].lo : l === '0' ? D.h0(x, z) : D.lvl[l](z);
const tTop = W.tTop = (r, z, x = 0) => W.deckY(r.t, r.l, z, x) - (r.l === '0' ? .45 : .22), tFloor = W.tFloor = (r, z, x) => Math.max(r.bot, D.hullY(z, x) + .12);
/* sides of a tank at height y */
const tSide = W.tSide = (r, z, y) => [r.a === 'h' ? -D.hb(z, y) : r.a, r.b === 'h' ? D.hb(z, y) : r.b];
/* how far out you can walk before the shell gets too steep */
const tLim = W.tLim = (r, z) => { const m = r.a === 'h' && r.b === 'h' || r.a < 0 && r.b > 0 ? 0 : r.a === 'h' || r.b <= 0 ? -r.b : r.a, base = tFloor(r, z, m), h = tTop(r, z) - base, X = D.hb(z, base + Math.min(3, h * .42)); return [r.a === 'h' ? -X : Math.max(r.a, -X), r.b === 'h' ? X : Math.min(r.b, X)]; };
/* middle of the hole in a swash bulkhead */
W.tGap = (r, z) => { const L = tLim(r, z); return (L[0] + L[1]) / 2; };
W.tankAt = (z, x, y) => { if (y > 8.5) return null; for (const t of TK) { if (z < t.z0 || z > t.z1) continue; for (const r of t.R) { if (z < r.z0 || z > r.z1) continue; const S = tSide(r, z, Math.max(y, -13) + 1.2); if (x < S[0] || x > S[1]) continue; const f = tFloor(r, z, x), c = tTop(r, z, x); if (y > f - 1 && y < c - Math.min(1.2, (c - f) * .5)) return r; } } return null; };
const MT = { G: D.mount[0], J: D.mount[1] };
W.floor = (l, z, x) => MT[l] ? MT[l].y : D.lvl[l] ? D.lvl[l](z) : l === 'P' ? D.yP(z) : l === 'S' ? D.yS(z) : l === 'Q' ? D.yQ(z) : l === 'M' ? D.TANK : l === '0' ? D.h0(x, z) : l === '2' ? (pip(D.ph2, z, x) ? D.YPH : D.YCIC) : D.h1(x, z);
W.ceil = (l, z, x) => MT[l] ? MT[l].y + 9 : l === 'T' ? D.yS(z) - .42 : l === 'V' || l === 'Y' ? .93 : l === 'N' ? .15 : l === 'Z' ? D.yT(z) - .35 : l === 'K' || l === 'X' ? D.h0(x === undefined ? D.b(z) : x, z) - .42 : l === 'P' || l === 'Q' ? D.h0(x === undefined ? D.b(z) : x, z) - .42 : l === 'S' ? D.yP(z) - .42 : l === 'M' ? D.h0(0, z) - .95 : (l === '0' ? D.h1(0, z) : l === '1' ? D.Y02 : l === '2' ? (z < 115.6 ? D.YPHT : D.Y03) : l === 'A' ? 28 : D.YHR) - .42;
W.base = (l, z, x) => MT[l] ? D.h0(0, z) : l === '2' ? D.Y02 : W.floor(l, z, x);
W.outline = { 0: D.house0, 1: D.house1f, 2: D.house2, A: D.asroc, H: D.hangar, ...D.plat, ...D.house, M: [[126, -20.6], [243, -20.6], [243, 20.6], [126, 20.6]] };
/* machinery spaces */
const tankX = (m, z) => m.tank ? D.lerpT(m.tank, z) : D.hb(z, m.lo + .6) - .15;
W.tankX = tankX;
W.machAt = (z, x, y) => y < D.h0(0, z) - 2.4 ? D.mach.find(m => z > m.z0 && z < m.z1 && Math.abs(x) < D.hb(z, 3)) : undefined;

/* ---------------- rooms ---------------- */
W.roomAt = (l, z, x) => {
  const inside = pip(W.outline[l], z, x);
  for (const r of D.rooms[l]) { if (!inside && r[2] !== 'A-110') continue; for (let i = 3; i < r.length; i++) { const q = r[i]; if (z >= q[0] && z <= q[1] && x >= q[2] && x <= q[3]) return r; } }
  return null;
};
W.roomIn = (l, z, x) => { if (D.plat[l]) { const h = D.hb(z, W.floor(l, z, 0)) - .5; x = Math.max(-h, Math.min(h, x)); } return W.roomAt(l, z, x); };
W.where = (z, x, y) => {
  { const r = W.tankAt(z, x, y); if (r) return { lvl: 'W', inside: true, tank: r, room: r.t.room }; }
  { const m = W.machAt(z, x, y); if (m) { const b = y > .6 && W.roomAt('M', z, x); return { lvl: y > (m.lo + m.up) / 2 ? 'U' : 'L', inside: true, mach: m, room: b || [m.zh, m.en, m.no] }; } }
  for (const l of ['G', 'J']) if (y > MT[l].y - .5 && y < MT[l].y + 7 && pip(D.house[l], z, x)) return { lvl: l, inside: true, room: D.rooms[l][0] };
  if (y < D.h0(0, z) - 2.4) for (const l in D.lvl) { const P = D.plat[l], n = P.length; if (z < P[0][0] || z > P[(n >> 1) - 1][0] || y < D.lvl[l](z) - 2.4 || D.core[l] && Math.abs(x) < D.core[l](z)) continue; return { lvl: l, inside: true, room: W.roomAt(l, z, x) }; }
  let l = null;
  if (y >= D.Y02 - .6 && y < 36 && pip(D.house2, z, x)) l = '2';
  else if (y > 18.6 && y < 30 && pip(D.hangar, z, x)) l = 'H';
  else if (y > 18.6 && y < 27 && pip(D.asroc, z, x)) l = 'A';
  else if (y >= D.h1(0, z) - 1 && y < 28 && pip(D.house1f, z, x)) l = '1';
  else if (y < D.h1(0, z) - 1) l = '0';
  if (l !== null) { const r = W.roomAt(l, z, x); if (r) return { lvl: l, inside: true, room: r }; if (pip(W.outline[l], z, x)) return { lvl: l, inside: true, room: null }; }
  const o = y > 36 ? '3' : y > 31 && z > 200 ? 'R' : y > 28 && z < 200 ? '2' : y > D.h1(0, z) - 1 ? '1' : '0';
  const q = (D.out[o] || []).find(q => z >= q[0] && z < q[1]);
  return { lvl: o, inside: false, room: q ? [q[2], q[3], '露天甲板'] : null };
};

/* ---------------- walls and doors ---------------- */
W.walls = []; W.doors = [];
for (const l of ['0', '1', '2', 'A', 'H', 'M', 'P', 'S', 'Q', 'T', 'V', 'X', 'K', 'Z', 'Y', 'N', 'G', 'J']) {
  const P = W.outline[l]; let area = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; area += a[0] * b[1] - b[0] * a[1]; });
  const mk = (a, b, ext) => { const L = Math.hypot(b[0]-a[0], b[1]-a[1]); if (L < .05) return; const n = [(b[1]-a[1]) / L, -(b[0]-a[0]) / L]; W.walls.push({ l, a, b, L, n, ext, open: [] }); };
  if (D.plat[l]) P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (Math.abs(a[0] - b[0]) < .1) return; mk(a, b, false); W.walls[W.walls.length - 1].hull = true; }); else if (l !== 'M') P.forEach((a, i) => { const b = P[(i + 1) % P.length]; area > 0 ? mk(a, b, true) : mk(b, a, true); });   // n points outwards
  for (const pl of D.walls[l]) for (let i = 1; i < pl.length; i++) mk(pl[i-1], pl[i], false);
  for (const pl of D.em[l] || []) for (let i = 1; i < pl.length; i++) { mk(pl[i-1], pl[i], false); W.walls[W.walls.length-1].em = true; }   // expanded metal: stops you, not light
  for (const pl of D.frames[l] || []) for (let i = 1; i < pl.length; i++) { mk(pl[i-1], pl[i], false); W.walls[W.walls.length-1].fr = true; }   // web frames: lamps shine through the lightening holes
  for (const d of D.doors[l]) {
    let best = null, bd = 1.3;
    for (const w of W.walls) { if (w.l !== l || w.hull) continue; let t = ((d[0]-w.a[0]) * (w.b[0]-w.a[0]) + (d[1]-w.a[1]) * (w.b[1]-w.a[1])) / w.L; t = Math.max(0, Math.min(w.L, t)); const e = Math.hypot(w.a[0] + (w.b[0]-w.a[0]) * t / w.L - d[0], w.a[1] + (w.b[1]-w.a[1]) * t / w.L - d[1]) + (w.L < 2.2 ? .6 : 0); if (e < bd) { bd = e; best = { w, t }; } }
    if (!best) { W.doors.push({ bad: true, l, d }); continue; }
    const w = best.w, wd = Math.min(d[4] || (d[2] === 'a' ? 2.8 : 2.4), w.L - .1), t = Math.max(wd / 2 + .05, Math.min(w.L - wd / 2 - .05, best.t));
    const ux = [(w.b[0]-w.a[0]) / w.L, (w.b[1]-w.a[1]) / w.L], c = [w.a[0] + ux[0] * t, w.a[1] + ux[1] * t], f = W.floor(l, c[0] - w.n[0] * .4, c[1] - w.n[1] * .4);
    const hangarDoor = wd > 8, y0 = f + (hangarDoor ? 0 : d[2] === 'w' ? .65 : d[2] === 'a' ? .4 : .05), y1 = Math.min(f + (hangarDoor ? 11 : 6.25), W.ceil(l, c[0], c[1]) - .1);
    const door = { l, type: d[2], open: !!d[3] || d[2] === 'a', w, t0: t - wd / 2, t1: t + wd / 2, y0, y1, c, ux, wd, f, ext: w.ext, a: 0 };
    door.a = door.open ? 1 : 0; door.leaf = d[2] !== 'a' && !hangarDoor;
    w.open.push(door); W.doors.push(door);
  }
}
/* pilot-house windows, one row all round the front */
W.windows = [];
for (const w of W.walls) if (w.l === '2' && w.ext && Math.max(w.a[0], w.b[0]) < 113) {
  const doors = w.open.map(o => [o.t0 - .3, o.t1 + .3]), n = Math.max(1, Math.round((w.L - .8) / 2.4)), p = (w.L - .6) / n;
  for (let i = 0; i < n; i++) { const t0 = .3 + i * p + .22, t1 = .3 + (i + 1) * p - .22; if (doors.some(q => t1 > q[0] && t0 < q[1])) continue; const o = { win: true, w, t0, t1, y0: D.YPH + 3.5, y1: D.YPH + 5.9 }; w.open.push(o); W.windows.push(o); }
}

/* ---------------- colliders ---------------- */
const segs = []; W.segs = segs;
const seg = (a, b, y0, y1, door) => segs.push({ a, b, y0, y1, door });
for (const w of W.walls) {
  const m = [(w.a[0]+w.b[0]) / 2, (w.a[1]+w.b[1]) / 2], y0 = Math.min(W.base(w.l, ...w.a), W.base(w.l, ...w.b)), y1 = W.ceil(w.l, m[0]);
  const at = t => [w.a[0] + (w.b[0]-w.a[0]) * t / w.L, w.a[1] + (w.b[1]-w.a[1]) * t / w.L];
  let t = 0; for (const o of w.open.filter(o => !o.win).sort((p, q) => p.t0 - q.t0)) { if (o.t0 > t + .01) seg(at(t), at(o.t0), y0, y1); if (o.leaf) seg(at(o.t0), at(o.t1), y0, y1, o); t = Math.max(t, o.t1); }
  if (t < w.L - .01) seg(at(t), w.b, y0, y1);
}
const railY = { 1: (z, x) => D.h1(x, z), 2: () => D.Y02, 3: (z) => z < 115.6 ? D.YPHT : D.Y03, R: () => D.YHR };
W.railY = railY;
for (const l in D.rails) for (const p of D.rails[l]) for (let i = 1; i < p.length; i++) { const y = railY[l](...p[i]); seg(p[i-1], p[i], y - .4, y + 3.6); }
for (const p of D.bulwark2) for (let i = 1; i < p.length; i++) seg(p[i-1], p[i], D.Y02, D.Y02 + 4.4);
/* main-deck edge lifelines */
W.edge = []; for (const s of [-1, 1]) { const e = []; for (let z = -3.8; z <= 385.4; z += z < 10 || z > 370 ? 1.3 : 5) e.push([z, s * Math.max(.1, D.b(z) - .45)]); W.edge.push(e); }
W.edge[0].push(W.edge[1][W.edge[1].length-1]); W.edge[0].unshift(W.edge[1][0]);
for (const e of W.edge) for (let i = 1; i < e.length; i++) { const y = D.h0(...[e[i][1], e[i][0]]); seg(e[i-1], e[i], y - .5, y + 3.6); }
/* machinery-space bulkheads, hull sides and wing tanks */
for (const m of D.mach) { const X = z => D.hb(z, m.up + 3) - .5, st = []; for (let z = m.z0; z < m.z1; z += 6) st.push(z); st.push(m.z1);
  for (const z of [m.z0 + .15, m.z1 - .15]) seg([z, -20], [z, 20], m.lo - 1, D.h0(0, z) - 1);
  for (const s of [-1, 1]) for (let i = 1; i < st.length; i++) { const a = st[i-1], b = st[i]; seg([a, s * X(a)], [b, s * X(b)], m.up - .5, 9); seg([a, s * tankX(m, a)], [b, s * tankX(m, b)], m.lo - 1, m.up - .6); } }
for (const s of D.shafts) seg([s[1][0], s[0]], [s[2][0], s[0]], s[2][1] - .6, s[1][1] + .6);
/* tanks: bulkheads, shell, swash bulkheads with a crawl hole, shafts */
for (const t of TK) for (const r of t.R) { const y0 = Math.max(-13, r.bot) - .5, tp = z => tTop(r, z) - .1, mid = (r.z0 + r.z1) / 2, y1 = Math.max(tp(r.z0), tp(r.z1)), n = Math.ceil((r.z1 - r.z0) / 2.5);
  const cut = (z, holes) => { const L = tLim(r, z); let x = L[0]; for (const h of holes.sort((p, q) => p[0] - q[0])) { if (h[0] > x + .05) seg([z, x], [z, h[0]], y0, y1); x = Math.max(x, h[1]); } if (x < L[1] - .05) seg([z, x], [z, L[1]], y0, y1); };
  for (const [z, k] of [[r.z0, 'z1'], [r.z1, 'z0']]) cut(z, t.R.filter(q => q !== r && Math.abs(q[k] - z) < .05).map(q => tLim(q, z)));
  for (const z of t.sw) if (z > r.z0 && z < r.z1) { const c = W.tGap(r, z); cut(z, [[c - 1.15, c + 1.15]]); }
  for (const e of [0, 1]) { const v = e ? r.b : r.a; if (v !== 'h' && t.R.some(q => q !== r && (e ? q.a : q.b) === v && q.z0 < mid && q.z1 > mid)) continue; for (let i = 0; i < n; i++) { const a = r.z0 + (r.z1 - r.z0) * i / n, b = r.z0 + (r.z1 - r.z0) * (i + 1) / n; seg([a, tLim(r, a)[e]], [b, tLim(r, b)[e]], y0, y1); } }
  for (const s of [-1, 1]) if (r.z0 > 273 && r.z1 < 312 && tSide(r, mid, -5)[0] < s * 8.7 && tSide(r, mid, -5)[1] > s * 8.7) seg([r.z0, s * 8.7], [r.z1, s * 8.7], D.tankShaft(r.z1) - .4, D.tankShaft(r.z0) + .4); }
/* guard rails beside the ladder openings */
W.guard = []; { const G = (l, z0, z1, x) => { const a = [z0, x], b = [z1, x], y = W.floor(l, z0, x); W.guard.push([l, a, b]); seg(a, b, y - .3, y + 3.4); }, E = (l, z, x0, x1) => { const a = [z, x0], b = [z, x1], y = W.floor(l, z, x0); W.guard.push([l, a, b]); seg(a, b, y + 1, y + 3.4); }; for (const [l, H] of [['0', D.hole0], ['P', D.holeP]]) H.forEach((h, i) => { G(l, h[0][0], h[1][0], h[0][1]); G(l, h[0][0], h[1][0], h[2][1]); if (l === '0' && [2, 3, 4, 5].includes(i) || l === 'P' && i) { const top = l === 'P' || i === 3 || i === 5 ? h[0][0] : h[1][0]; E(l, top, h[0][1], h[2][1]); } }); }
/* boxes: z,x,length,width,y0,y1,rot */
const boxes = []; W.boxes = boxes;
W.addBox = (z, x, lz, lx, y0, y1, rot, tag) => { const r = (rot || 0) * Math.PI / 180; boxes.push({ z, x, hz: lz / 2, hx: lx / 2, y0, y1, c: Math.cos(r), s: Math.sin(r), tag }); };
W.kindH = { bunk3: 6.4, bunk2: 5, bunk1: 2.2, locker: 6, desk: 2.6, wc: 1.6, sink: 2.8, roundtable: 2.5, sofa: 1.6, coffee: 1.5, counter: 3, fridge: 6, range: 3.1, kettle: 3.6, mixer: 4.5, shelf: 6, mess: 2.5, tv: 5.5, pump: 3, washer: 5, press: 4, duct: 7, safe: 3, cabinet: 4.4, fountain: 3.6, acunit: 5, hoist: 7, stall: 5.4, urinal: 4, casing: 7, icecube: 5, popcorn: 5, milk: 4.6, urns: 5, airflask: 5, steamtable: 3.2, computer: 4.2, gyro: 4, dishwasher: 5, fhatch: .3, lathe: 4, grinder: 3.6, drillpress: 5.6, genset: 5, seat: 1.5, projrack: 5.6, powrack: 5.8, readyrack: 4.8, mounttrunk: 7.2, storerack: 6, guessrack: 6, crates: 2, wgear: 2.8, capmotor: 4.2, chainpipe: 7, winctl: 3.6, ramgear: 3, trick: 3.6, steerpump: 3.4, compressor: 4.2, jppump: 3.4, gensw: 5.8, battery: 2.4, fotrunk: 6.6, manhole: .12, acplant: 4.2, acpump: 2.8, airhandler: 5.4, mgset: 3.2, soundtube: 6, chainpile: 1.6, foamcans: 2.6, optable: 3, autoclave: 4.6, motor: 2.6, radio: 6, bench: 3, barber: 4, shower: 6.6, helm: 4.3, binnacle: 4.4, eot: 4, plot: 3.3, bridgebox: 4, chart: 3.2, wingchair: 4.6, swb: 6, drt: 3.3, scope: 4, commtable: 2.6, board: 6, statusbd: 6, ecm: 6, asrocpanel: 4.6, asrocreload: 5.4, torp: 4.6, dash: 6 };
for (const l in D.furn) for (const f of D.furn[l]) { const [k, z, x, lz, lx, h, rot] = f; if (k === 'chairs') continue; const y = W.floor(l, z, x); W.addBox(z, x, lz, lx, y, y + (h || W.kindH[k] || 3), rot, k); }
/* weather-deck equipment [name, z, x, lz, lx, height, deck level] */
W.gear = [ ['hatch',35.7,1.7,4,2.8,1.6,'0'],['wildcat',27.3,0,2.2,2.2,2.6,'0'],['bitt',30.2,-9,3.4,1.4,1.6,'0'],['bitt',30.1,8.9,3.4,1.4,1.6,'0'],['ctl',30.8,-1.5,1.7,1,3,'0'],
 ['tubes',87.3,-14.6,11.5,3.4,4.4,'1'],['tubes',87.3,15,11.5,3.4,4.4,'1'],['loader',81.5,0,7,3.4,6,'1'],['vent',74.2,0,3.2,3,3.6,'1'],['reel',74.6,-5.2,2.4,2,3,'1'],['reel',74.6,5.2,2.4,2,3,'1'],['stub',77,-10.5,1.4,1.4,14,'1'],['stub',77,10.5,1.4,1.4,14,'1'],
 ['stack1',156,0,12,9.2,34,'1'],['stack2',221.2,0,11.6,9.2,28,'1'],['asroc',179,0,13,8,10.6,'1'],['asrocldr',200,4.2,5,2.6,6,'1'],['king',104.4,-12.6,1.2,1.2,14,'1'],
 ['conn2',241.6,4.4,1,1,3,'R'],['ecmroom',259,-1,9.6,7.6,7.4,'R'],['director',126.2,0,9.6,9.6,8,'3'],['shelter',149.2,0,5.4,4.4,6.4,'3'],['mastfoot',141.6,0,1.8,1.8,20,'3'],['flagbag',154.8,-9.9,6,2,3,'3',61],['flagbag',154.8,9.9,6,2,3,'3',-61],
 ['boat',249.5,16.4,27,6,6,'x'],['scut',358.3,-1,1.6,1.6,1,'0'],['vent',350.4,2.4,1.5,1.5,3,'0'],['winch',353.5,7.7,6.2,3,3.4,'0',-28],['vent',363.6,10.5,1.6,1.6,3,'0'],['ffwinch',365.2,-6,2.6,8.6,4,'0'],['vent',370.6,.9,2.2,2.2,3.2,'0'],['tow',374,-.2,3.4,2.4,1.2,'0'],['bitt',361.6,-14.4,2.8,1.1,1.6,'0'],['bitt',361.5,14.3,2.8,1.1,1.6,'0'],
 ['bitt',182.7,-18.8,2.4,.9,1.5,'0'],['bitt',182.8,18.3,2.6,.9,1.5,'0'],['bitt',310.4,-17.4,2.8,1,1.5,'0'],['bitt',310.8,17.3,2.8,1,1.5,'0'],['bitt',249.5,-18.8,2.8,.9,1.5,'0'],['bitt',247.6,19,2.6,.9,1.5,'0'],['reelh',135.2,-12.3,3.2,3.2,4,'0'],['locker',140.2,-12,2.6,2.4,4.6,'0'],['kingh',290.5,12.2,.9,.9,14,'1'],
 ['ventbox',222.4,-5.9,9,2.3,5,'1'],['ramstow',219,7.4,14,2.6,2.4,'1'],['decklkr',219.1,11.3,2,2.1,4.3,'1'],['ventbox',215.5,11.4,3,2,4.4,'1'],['king',205.6,-5.2,1,1,16,'1'],
 ['decklkr',149.4,-12.5,2.2,1.6,2.6,'2'],['decklkr',149.4,12.7,2.2,1.6,2.6,'2'],['decklkr',143.9,-12.4,3.6,1.6,4.4,'2'],['decklkr',143.9,12.7,3.6,1.6,4.4,'2'],['decklkr',121.6,-11.2,2.7,1,2,'3'],['decklkr',121.6,11.2,2.7,1,2,'3'],
 ['stdcomp',240.6,.6,1.6,2,3.2,'R'],['whip',248.8,5.6,1.1,1.1,5,'R'],['whip',233.4,4.6,1.1,1.1,5,'R'],['vent',265.2,1.8,1.7,1.7,3,'R'],['whip',122.6,-16.6,1,1,5,'2'],['whip',122.6,17,1,1,5,'2'] ];
const gy = { 0: (z, x) => D.h0(x, z), 1: (z, x) => D.h1(x, z), 2: () => D.Y02, 3: () => D.Y03, R: () => D.YHR, x: () => 20 };
W.gearY = (g) => gy[g[6]](g[1], g[2]);
for (const g of W.gear) { const y = W.gearY(g); W.addBox(g[1], g[2], g[3], g[4], y, y + g[5], g[7] || 0, g[0]); }

for (const [k, z, x, lz, lx, y0, y1, o] of D.machinery) { if (k === 'dft') { for (const r of [0, 45]) W.addBox(z, x, lz * .76, lx * .76, y0, y1, r, k); continue; } W.addBox(z, x, lz, lx, y0, y1, 0, k); if (k === 'boiler' || k === 'condenser' || k === 'lp' || k === 'gear') boxes[boxes.length-1].big = true; }
for (const [z, x, y] of D.co2) W.addBox(z, x, .7, .7, y, y + 3.4, 0, 'co2');
for (const [z, x, i] of D.stanchions) W.addBox(z, x, .7, .7, D.mach[i].lo, 9, 0, 'stanchion');
for (const [z, x, i] of D.hatches) { const y = D.h0(x, z); W.addBox(z, x, 2.7, 2.7, y - .1, y + 1.5, 0, 'mhatch'); W.addBox(z, x, 2, 2, D.mach[i].up - .4, D.mach[i].up + 3.2, 0, 'ladderway'); }
for (const [a, b, x, s] of D.blowers) W.addBox((a + b) / 2, s * (x + 2.9), 3.4, 2.6, D.TANK, D.TANK + 5, 0, 'blower');
/* gun houses: fittings, and the sloping front plate that stops you at head height */
for (const m of D.mount) { for (const [k, f, w, lf, lw, h] of D.mkit) { const p = D.mt(m, f, w); W.addBox(p[0], p[1], lf, lw, m.y, m.y + h, 0, k); } seg(D.mt(m, 4.1, -7.6), D.mt(m, 4.1, 7.6), m.y + 4.5, m.y + 9); }
for (const h of D.maghatch) { const y = W.floor(h.l, h.z, h.x); W.addBox(h.z, h.x, h.rz * 2 + .1, h.rx * 2 + .1, y - .1, y + 1.5, 0, 'maghatch'); }
/* every vertical ladder: two ends, and the shaft you climb through */
W.vl = D.vladders.map(v => ({ bot: [v[0] - (v[2] ? .6 : 0), v[1] - (v[3] ? Math.sign(v[3]) * .4 : 0), v[4] === '2' ? D.Y02 : D.h1(v[1], v[0])], top: [v[0] + v[2], v[1] + v[3], v[5] === '3' ? D.Y03 : D.YHR] }));
for (const [z, x, i, t, u, l] of D.hatches) { const m = D.mach[i]; W.vl.push({ bot: [...u, m.up], top: [...t, D.h0(t[1], t[0])], via: [z, x], m: 1 }, { bot: [...l, m.lo], top: [...u, m.up], via: [z, x], m: 1 }); }
for (const h of D.maghatch) W.vl.push({ bot: [...h.dn, W.floor(h.d, ...h.dn)], top: [...h.up, W.floor(h.l, ...h.up)], via: h.via || [h.z, h.x], at: [h.z, h.x], m: 1 });
/* ---------------- ground ---------------- */
const LAD = D.ladders.map(l => { const [zb, zt, x0, x1, a, b] = l; const xm = (x0 + x1) / 2; if (D.plat[a]) return { zb, zt, x0, x1, l: a, yb: W.floor(a, zb, xm), yt: b === '0' ? D.h0(xm, zt) : W.floor(b, zt, xm) }; const yb = a === '0' ? D.h0(xm, zb) : D.h1(xm, zb), yt = b === '1' ? D.h1(xm, zt) : b === 'P' ? D.YPH : D.Y02; return { zb, zt, x0, x1, yb, yt }; });
W.lad = LAD;
W.ground = (z, x, y) => {
  { const r = W.tankAt(z, x, y); if (r) return tFloor(r, z, x); }
  const lim = y + 1.6; let g = -99; const c = h => { if (h <= lim && h > g) g = h; };
  if (y < 9 && z > 126 && z < 273.1) { const ax = Math.abs(x); for (const m of D.mach) if (z >= m.z0 && z <= m.z1 && ax < D.hb(z, 3)) { c(m.lo); if (!m.edge || ax < m.edge) c(m.up); else c(D.TANK); if (m.edge && D.blowers.some(b => z > b[0] && z < b[1] && x * b[3] > b[2])) c(D.TANK); } }
  if (z > -4.4 && z < 385.9 && Math.abs(x) < D.b(z) && !inHole(D.hole0, z, x)) c(D.h0(x, z));
  if (z > 4 && z < 126) { const ax = Math.abs(x); if (ax < D.hb(z, D.yP(z)) && !inHole(D.holeP, z, x)) c(D.yP(z)); if (z > 10.8 && ax < D.hb(z, D.yS(z))) c(D.yS(z)); }
  if (z > 273.1 && z < 371.2 && Math.abs(x) < D.hb(z, 1.35)) c(D.yQ(z));
  for (const l of ['X', 'K', 'Y', 'N', 'V', 'T', 'Z']) { if (D.core[l] && Math.abs(x) < D.core[l](z)) continue; const P = D.plat[l]; if (z > P[0][0] && z < P[(P.length >> 1) - 1][0] && pip(P, z, x)) c(D.lvl[l](z)); }
  if (z > 45 && z < 66 || z > 319 && z < 337) { for (const l of ['G', 'J']) if (pip(D.house[l], z, x)) c(MT[l].y); for (const s of D.mstep) { const r = s.r * Math.PI / 180, a = z - s.z, b = x - s.x, u = a * Math.cos(r) + b * Math.sin(r), v = b * Math.cos(r) - a * Math.sin(r); if (Math.abs(u) < s.lz / 2 && Math.abs(v) < s.lx / 2) c((s.m.y + D.h0(x, z)) / 2); } }
  if (z > 71 && pip(D.deck1, z, x) && !inHole(D.hole1, z, x)) c(D.h1(x, z));
  if (z > 101 && z < 161) { if (pip(D.deck2, z, x) && !inHole(D.hole2, z, x)) c(D.Y02); if (pip(D.ph2, z, x)) { if (!inHole(D.hole2, z, x)) c(D.YPH); } else if (pip(D.house2, z, x)) c(D.YCIC); if (pip(D.deck3, z, x)) c(D.Y03); if (pip(D.deck3f, z, x)) c(D.YPHT); }
  if (z > 230 && pip(D.hangar, z, x)) c(D.YHR);
  if (pip(D.asroc, z, x)) c(28);
  for (const l of LAD) { const lo = Math.min(l.zb, l.zt), hi = Math.max(l.zb, l.zt); if (z >= lo - .05 && z <= hi + .05 && x > l.x0 - .15 && x < l.x1 + .15) c(l.yb + (l.yt - l.yb) * Math.max(0, Math.min(1, (z - l.zb) / (l.zt - l.zb)))); }
  return g;
};
/* ---------------- collision: push a circle out of walls and boxes ---------------- */
const B = new Map(), CS = 8, key = (i, j) => i * 1000 + j;
const put = (o, z0, z1, x0, x1) => { for (let i = Math.floor((z0 - 1) / CS); i <= Math.floor((z1 + 1) / CS); i++) for (let j = Math.floor((x0 - 1) / CS); j <= Math.floor((x1 + 1) / CS); j++) { const k = key(i, j); B.has(k) || B.set(k, { s: [], b: [] }); B.get(k)[o.hz ? 'b' : 's'].push(o); } };
for (const s of segs) put(s, Math.min(s.a[0], s.b[0]), Math.max(s.a[0], s.b[0]), Math.min(s.a[1], s.b[1]), Math.max(s.a[1], s.b[1]));
for (const b of boxes) { const r = Math.hypot(b.hz, b.hx); put(b, b.z - r, b.z + r, b.x - r, b.x + r); }
W.R = .62;
/* the foot of a hatch ladder, as drawn */
W.ladFoot = h => { if (h.inc) return [h.z - h.inc * (h.rz + .5), h.x]; const s = h.v[1] === '+' ? 1 : -1; return h.v[0] === 'z' ? [h.z + s * (h.rz - .28), h.x] : [h.z, h.x + s * (h.rx - .28)]; };
/* ladders within reach. core: at the spot where you step on or off; otherwise anywhere beside the ladder, with no wall between */
W.ladders = (z, x, y) => { let up = null, dn = null, shut = null; const free = (v, e, l) => { if (LS[l] && !W.clear(l, z, x, e[0], e[1])) return false; const c = v.at || v.via, d = c && W.shut(z, x, c[0], c[1], y); if (d) shut = d; return !d; }; const beside = (v, l, r) => { const c = v.at || v.via; return c && Math.hypot(z - c[0], x - c[1]) < r && W.clear(l, z, x, c[0], c[1]); }; const wh = W.where(z, x, y), lv = wh.lvl, tk = wh.tank && wh.tank.t, l = lv === 'U' || lv === 'L' ? 'M' : lv; const pick = (o, v, d, core) => !o || core > o.core || core === o.core && d < o.d ? { v, d, core } : o;
  for (const v of W.vl) { if (tk ? v.tk !== tk : v.tk && Math.abs(y - v.top[2]) > 1.5) continue; const db = Math.hypot(z - v.bot[0], x - v.bot[1]), dt = Math.hypot(z - v.top[0], x - v.top[1]); if ((!v.tk || tk) && Math.abs(y - v.bot[2]) < (tk ? 4 : 2) && (db < 2.4 || beside(v, l, 3.4)) && (db >= 2.4 || free(v, v.bot, l))) up = pick(up, v, db, db < 2.4 ? 1 : 0); if (!tk && Math.abs(y - v.top[2]) < 1.5 && (dt < 2 || beside(v, l, 3)) && (dt >= 2 || free(v, v.top, l))) dn = pick(dn, v, dt, dt < 2 ? 1 : 0); }
  if (up && dn && up.core !== dn.core) up.core ? dn = null : up = null; return { up, dn, shut }; };
/* first shut door between two points of a deck */
W.shut = (z0, x0, z1, x1, y) => W.doors.find(d => { if (!d.leaf || d.open || Math.abs(d.f - y) > 2) return false; const u = d.ux, s = (z, x) => (z - d.c[0]) * d.w.n[0] + (x - d.c[1]) * d.w.n[1], a = s(z0, x0), b = s(z1, x1); if (a * b >= 0) return false; const k = a / (a - b), t = (z0 + (z1 - z0) * k - d.c[0]) * u[0] + (x0 + (x1 - x0) * k - d.c[1]) * u[1]; return Math.abs(t) < d.wd / 2 + .3; });
/* middle of a door leaf as it stands: in the doorway when shut, swung aside when open */
W.leafAt = d => { if (!d.open) return d.c; const q = Math.atan2(-d.ux[0], d.ux[1]) - 1.75, r = d.wd / 2; return [d.c[0] - d.ux[0] * r - Math.sin(q) * r, d.c[1] - d.ux[1] * r + Math.cos(q) * r]; };
/* what E does: the ladder or the door, whichever you are looking at. Up or down: by where you look; with a level look you go on the way you were going (last) */
W.pickUse = (z, x, y, yaw, pitch, last) => { const lz = -Math.cos(yaw), lx = -Math.sin(yaw), dot = (c, near) => { const dz = c[0] - z, dx = c[1] - x, r = Math.hypot(dz, dx); return r < .6 ? near : (dz * lz + dx * lx) / r; };
  const L = W.ladders(z, x, y); let dir = L.up ? 'up' : L.dn ? 'dn' : null; const both = L.up && L.dn; if (both) { const keep = last && Math.hypot(z - last.p[0], x - last.p[1]) < 3 && Math.abs(y - last.p[2]) < 1 ? last.dir : 'up'; dir = pitch < -.2 ? 'dn' : pitch > .2 ? 'up' : keep; }
  let b = null, bs = 5.2, bd = 0; for (const d of W.doors) { if (!d.leaf || Math.abs(y - d.f) > 2.6) continue; for (const c of d.open ? [W.leafAt(d), d.c] : [d.c]) { const r = Math.hypot(c[0] - z, c[1] - x), a = r ? ((c[0] - z) * lz + (c[1] - x) * lx) / r : 0; if (r < 5 && (a > .55 || r < 1) && r - a < bs) { bs = r - a; b = d; } } } if (b) bd = dot(W.leafAt(b), .8);
  if (!dir) return b || L.shut ? { door: b || L.shut } : null; const o = L[dir], v = o.v, up = dir === 'up', lad = { v, dir, both: !!both, from: up ? v.bot : v.top, to: up ? v.top : v.bot }; if (!b) return lad;
  const c = v.at || v.via || lad.to, ld = dot(c, .85); return (o.core ? bd > .8 && bd > ld + .05 && !(both && pitch < -.5) : bd >= ld) ? { door: b } : lad; };
W.collide = (z, x, y, R = W.R) => {
  const tk = W.tankAt(z, x, y), tc = tk ? tTop(tk, z, x) : 0, lo = tk ? y + Math.min(1.2, (tc - y) * .4) : y + 1.2, hi = tk ? Math.min(y + 5.2, tc - .15) : y + (y < -9.6 || (y < -2 && z > 357.1) ? 2.6 : y < -2 && z > 332.6 ? 3.8 : y < -2 ? 4.8 : 5.2);
  for (let it = 0; it < 4; it++) {
    let moved = false; const c = B.get(key(Math.floor(z / CS), Math.floor(x / CS))); if (!c) break;
    for (const s of c.s) { if (s.y1 < lo || s.y0 > hi || (s.door && s.door.open)) continue; const dz = s.b[0]-s.a[0], dx = s.b[1]-s.a[1], t = Math.max(0, Math.min(1, ((z-s.a[0]) * dz + (x-s.a[1]) * dx) / (dz*dz + dx*dx || 1))), pz = z - s.a[0] - dz * t, px = x - s.a[1] - dx * t, d = Math.hypot(pz, px); if (d < R && d > 1e-6) { const k = (R - d) / d; z += pz * k; x += px * k; moved = true; } }
    for (const b of c.b) { if (b.y1 < lo || b.y0 > hi) continue; const qz = z - b.z, qx = x - b.x, u = qz * b.c + qx * b.s, v = -qz * b.s + qx * b.c, cu = Math.max(-b.hz, Math.min(b.hz, u)), cv = Math.max(-b.hx, Math.min(b.hx, v)); let du = u - cu, dv = v - cv, d = Math.hypot(du, dv); if (d >= R) continue; let nu, nv; if (d > 1e-6) { nu = cu + du / d * R; nv = cv + dv / d * R; } else { const eu = b.hz - Math.abs(u), ev = b.hx - Math.abs(v); nu = u; nv = v; if (eu < ev) nu = Math.sign(u || 1) * (b.hz + R); else nv = Math.sign(v || 1) * (b.hx + R); } z = b.z + nu * b.c - nv * b.s; x = b.x + nu * b.s + nv * b.c; moved = true; }
    if (!moved) break;
  }
  return [z, x];
};
/* how high your eyes are: you stoop where the overhead is low */
W.eye = (z, x, y) => { const w = W.where(z, x, y); if (w.tank) return Math.max(1.1, Math.min(5.45, tTop(w.tank, z, x) - Math.max(y, tFloor(w.tank, z, x)) - .5)); return D.lvl[w.lvl] ? Math.max(2, Math.min(5.45, W.ceil(w.lvl, z, x) - Math.max(y, W.floor(w.lvl, z, x)) - .6)) : 5.45; };
/* clear line between two points on a level (for baked lamp light) */
const LS = { W: [] }; for (const l of ['0','1','2','A','H','M','P','S','Q','T','V','X','K','Z','Y','N','G','J']) LS[l] = [];
for (const w of W.walls) { if (w.em || w.fr) continue; const at = t => [w.a[0] + (w.b[0]-w.a[0]) * t / w.L, w.a[1] + (w.b[1]-w.a[1]) * t / w.L]; let t = 0; for (const o of w.open.filter(o => !o.win && o.open).sort((p, q) => p.t0 - q.t0)) { if (o.t0 > t + .01) LS[w.l].push([at(t), at(o.t0)]); t = Math.max(t, o.t1); } if (t < w.L - .01) LS[w.l].push([at(t), w.b, w.hull]); }
W.clear = (l, z0, x0, z1, x1) => { const lo = Math.min(z0, z1), hi = Math.max(z0, z1); for (const [a, b, hull] of LS[l]) { if (hull || (a[0] < lo && b[0] < lo) || (a[0] > hi && b[0] > hi)) continue; const d1 = (b[0]-a[0]) * (x0-a[1]) - (b[1]-a[1]) * (z0-a[0]), d2 = (b[0]-a[0]) * (x1-a[1]) - (b[1]-a[1]) * (z1-a[0]); if (d1 * d2 >= 0) continue; const d3 = (z1-z0) * (a[1]-x0) - (x1-x0) * (a[0]-z0), d4 = (z1-z0) * (b[1]-x0) - (x1-x0) * (b[0]-z0); if (d3 * d4 < 0) return false; } return true; };
/* ---------------- ceiling lamps, spread evenly in every room (assumed positions) ---------------- */
W.lamps = [];
const distWall = (l, z, x) => { let m = 9; for (const [a, b] of LS[l]) { const dz = b[0]-a[0], dx = b[1]-a[1], t = Math.max(0, Math.min(1, ((z-a[0]) * dz + (x-a[1]) * dx) / (dz*dz + dx*dx))); m = Math.min(m, Math.hypot(z - a[0] - dz * t, x - a[1] - dx * t)); } return m; };
W.distWall = distWall;
for (const l of ['0','1','2','A','H','P','S','Q','T','V','X','K','Z','Y','N','G','J']) for (const r of D.rooms[l]) {
  const cic = l === '2' && r[2] === 'A-0203-C', ph = r[1] === 'Pilot House', sp = l === 'H' ? 13 : D.plat[l] ? 8 : 9.5, mine = [];
  for (let i = 3; i < r.length; i++) { const q = r[i], cand = []; for (let z = q[0] + .8; z < q[1]; z += 1) for (let x = q[2] + .8; x < q[3]; x += 1) if (W.roomAt(l, z, x) === r) { const d = distWall(l, z, x); if (d > .9) cand.push([z, x, d]); } cand.sort((a, b) => Math.min(b[2], 4) - Math.min(a[2], 4)); for (const c of cand) if (mine.every(m => Math.hypot(m.z - c[0], m.x - c[1]) > sp)) { const m = { l, z: c[0], x: c[1], y: W.ceil(l, c[0], c[1]) - .55, c: cic ? [.16, .26, .55] : ph ? [.3, .05, .03] : [1, .95, .84] }; mine.push(m); W.lamps.push(m); } }
}
/* machinery spaces: a row of lamps under the deck beams and one under the grating (assumed) */
W.mclear = (m, a, b) => { for (const o of m.occ) { let t0 = 0, t1 = 1, hit = true; const lo = [o.x - o.hx, o.y0, o.z - o.hz], hi = [o.x + o.hx, o.y1, o.z + o.hz]; for (let i = 0; i < 3; i++) { const d = b[i] - a[i]; if (Math.abs(d) < 1e-6) { if (a[i] <= lo[i] || a[i] >= hi[i]) { hit = false; break; } continue; } let u = (lo[i] - a[i]) / d, v = (hi[i] - a[i]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 >= t1) { hit = false; break; } } if (hit) return false; } return true; };
D.mach.forEach((m, i) => { m.i = i; m.occ = boxes.filter(b => b.big && b.z > m.z0 && b.z < m.z1).map(b => b.tag === 'boiler' ? b : { ...b, hz: b.hz - 1.7, hx: b.hx - 1.5, y0: b.y0 + .8, y1: b.y1 - 1.5 }); m.lamps = [];
  const add = (z, x, y, r) => { if (m.occ.some(b => Math.abs(z - b.z) < b.hz + .4 && Math.abs(x - b.x) < b.hx + .4 && y < b.y1 + .4 && y > b.y0 - .4)) return; const q = { l: 'M', m: i, z, x, y, r, c: [1, .93, .78] }; m.lamps.push(q); W.lamps.push(q); };
  const n = Math.round((m.z1 - m.z0) / 7.5); for (let a = 0; a < n; a++) for (const x of [-11, -3.4, 4.2, 11.8]) { const z = m.z0 + (a + .5) * (m.z1 - m.z0) / n + (x > 0 ? .9 : -.9); if (!D.hatches.some(h => Math.hypot(h[0] - z, h[1] - x) < 2)) add(z, x, D.h0(x, z) - 1.6); if (Math.abs(x) < tankX(m, z) - 1) add(z, x, m.up - .75); }
  if (m.edge) for (const z of [m.z0 + 1.4, m.z1 - 1.4]) for (const x of [-7, 5]) { add(z, x, D.h0(x, z) - 1.6); add(z, x, m.up - .75); }
  for (const b of D.blowers) if (b[0] > m.z0 && b[1] < m.z1) add((b[0] + b[1]) / 2, b[3] * (b[2] + 1.6), 8.6, b[4]); });
/* manholes: put each one as near to its place on the drawing as the furniture above and the framing below allow */
W.manholes = [];
const spots = (R, st) => { const o = []; for (let a = -R; a <= R + .01; a += st) for (let c = -R; c <= R + .01; c += st) { const d = Math.hypot(a, c); if (d <= R + .01) o.push([a, c, d]); } return o.sort((p, q) => p[2] - q[2]); }, SP = { 0: [[0, 0, 0]], 5: spots(5, .25), 1.2: spots(1.2, .15), 2.2: spots(2.2, .15), 2.6: spots(2.6, .15) };
for (const t of TK) for (const [mz, mx, l, side] of t.at) {
  const lv = l[0] === 'M' ? 'M' : l, dy = (z, x) => W.deckY(t, l, z, x), ok = (z, x, y, R) => { const c = W.collide(z, x, y, R); return Math.hypot(c[0] - z, c[1] - x) < .02; };
  const inside = (z, x) => t.R.find(r => { if (z < r.z0 + .6 || z > r.z1 - .6 || r.l !== l && !side) return false; const L = tLim(r, z); return x > L[0] + .55 && x < L[1] - .55; });
  const near = (z, x, R, f) => { for (const [a, c] of SP[R]) if (f(z + a, x + c)) return [z + a, x + c]; return null; };
  const up = (z, x) => { const y = dy(z, x); return Math.abs(W.ground(z, x, y + .3) - y) < .15 && ok(z, x, y + .02) && !W.tankAt(z, x, y); };
  let best = null, bd = 99; const R = side ? 0 : 5; for (const [a, c, d] of SP[R]) { const z = mz + a, x = side ? mx + .75 : mx + c; if (!side && (!inside(z, x) || !ok(z, x, dy(z, x) + .02, .5) || W.manholes.some(h => Math.hypot(h.z - z, h.x - x) < 1.9) || D.maghatch.some(h => h.l === l && Math.abs(h.z - z) < h.rz + 1 && Math.abs(h.x - x) < h.rx + 1))) continue;
    const top = side ? near(mz, mx - 1.3, 1.2, up) : near(z, x, 2.2, (p, q) => Math.hypot(p - z, q - x) > .95 && up(p, q) && W.clear(lv, p, q, z, x)); if (!top) continue; const y = dy(z, x), r = t.R.find(r => z > r.z0 && z < r.z1 && x > tSide(r, z, y - 2)[0] && x < tSide(r, z, y - 2)[1]); if (!r) continue;
    const foot = gap => near(z, x, 2.6, (p, q) => { if (Math.hypot(p - z, q - x) < gap || gap && (p - z) * (z - top[0]) + (q - x) * (x - top[1]) > 0) return false; const f = tFloor(r, p, q), k = W.tankAt(p, q, f); return k && k.t === t && ok(p, q, f); }), bot = foot(side ? 0 : .7) || foot(0); if (bot) { bd = d; best = { z, x, y, l, side, t, r, top: [...top, dy(...top)], bot: [...bot, tFloor(r, ...bot)] }; break; } }
  if (!best) { W.manholes.bad = (W.manholes.bad || []).concat(t.no + ' ' + mz + ',' + mx); continue; }
  best.moved = bd; W.manholes.push(best); W.vl.push({ bot: best.bot, top: best.top, via: [best.z, best.x], m: 1, tk: t });
}
D.teleT = TK.map(t => { const h = W.manholes.find(h => h.t === t); if (!h) return null; const L = tLim(h.r, h.bot[0]), far = [[h.bot[0] - t.z0, 0], [t.z1 - h.bot[0], 180], [h.bot[1] - L[0], 90], [L[1] - h.bot[1], -90]].sort((a, b) => b[0] - a[0])[0]; return [t.zh + ' ' + t.no, ...h.bot, far[1]]; }).filter(Boolean);
if (typeof module !== 'undefined') module.exports = W; else root.W = W;
})(typeof window !== 'undefined' ? window : globalThis);
