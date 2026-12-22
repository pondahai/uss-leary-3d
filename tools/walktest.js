/* node tools/walktest.js : can a person really walk into every room, starting on the forecastle? */
const W = require('../js/world.js'), D = W.D;
let fail = 0; const bad = m => { fail++; console.log('FAIL', m); };
W.doors.filter(d => d.bad).forEach(d => bad('door not on a wall ' + JSON.stringify([d.l, d.d])));
W.doors.forEach(d => { if (!d.bad) { d.was = d.open; d.open = true; } });
const S = .5, seen = new Set(), k = (i, j, y) => i + ',' + j + ',' + Math.round(y / 2);
const roomHit = new Map(), q = []; const push = (z, x, y) => { const i = Math.round(z / S), j = Math.round(x / S), kk = k(i, j, y); if (seen.has(kk)) return; seen.add(kk); q.push([i * S, j * S, y]); };
push(38, -7, W.ground(38, -7, 25)); let falls = 0; const used = new Set(); const lv = {};
while (q.length) {
  const [z, x, y] = q.pop(); const w = W.where(z, x, y); lv[w.lvl] = (lv[w.lvl] || 0) + 1; if (w.room) roomHit.set(w.room[1] + '|' + w.room[2] + '|' + w.lvl, 1);
  for (const v of W.vl) if (v.m) for (const [a, b] of [[v.bot, v.top], [v.top, v.bot]]) if (Math.hypot(z - a[0], x - a[1]) < 1.6 && Math.abs(y - a[2]) < 1) { const g = W.ground(b[0], b[1], b[2]), c = W.collide(b[0], b[1], b[2]); if (Math.abs(g - b[2]) > .1) bad('hatch ladder ends in the air ' + b + ' ' + g); if (Math.hypot(c[0] - b[0], c[1] - b[1]) > .1) bad('hatch ladder end blocked ' + b + ' -> ' + c); used.add(v); push(...b); }
  for (const v of D.vladders) if (Math.hypot(z - v[0], x - v[1]) < 2.2) { const z2 = v[0] + v[2], x2 = v[1] + v[3], y2 = v[5] === '3' ? D.Y03 : v[5] === 'R' ? D.YHR : D.h1(x2, z2); if (y < y2 - 3) { const g = W.ground(z2, x2, y2); if (Math.abs(g - y2) > .1) bad('vertical ladder top has no deck ' + v); const c = W.collide(z2, x2, y2); if (Math.hypot(c[0] - z2, c[1] - x2) > .3) bad('vertical ladder top blocked ' + v); push(z2, x2, y2); } }
  for (const [dz, dx] of [[S, 0], [-S, 0], [0, S], [0, -S]]) {
    const nz = z + dz, nx = x + dx, g = W.ground(nz, nx, y); const c = W.collide(nz, nx, Math.max(g, y - 1.2)); if (Math.hypot(c[0] - nz, c[1] - nx) > .12) continue;
    if (g < y - 2.2) { if (g < -20) { falls++; if (falls < 8) console.log('  open edge -> sea at', nz.toFixed(1), nx.toFixed(1), y.toFixed(1)); } else if (falls++ < 25) console.log('  drop at', nz.toFixed(1), nx.toFixed(1), y.toFixed(1), '->', g.toFixed(1)); continue; }
    push(nz, nx, g);
  }
}
for (const l of ['0', '1', '2', 'A', 'H', 'P', 'S', 'Q', 'T', 'V', 'X', 'K', 'Z', 'Y', 'N', 'G', 'J']) for (const r of D.rooms[l]) if (r[2] === 'A-301-1T' || r[2] === 'C-306¾-A') continue; else if (/Uptake/.test(r[1])) console.log('  sealed on the drawing, not enterable:', r[0]); else if (!roomHit.has(r[1] + '|' + r[2] + '|' + l)) bad('cannot reach room ' + l + ' ' + r[0] + ' ' + r[1]);
for (const m of W.manholes.bad || []) bad('no room for manhole ' + m);
for (const t of D.tanks) if (!roomHit.has(t.en + '|' + t.no + '|W')) bad('cannot reach tank ' + t.no + ' ' + t.zh);
for (const m of D.mach) for (const l of ['U', 'L']) if (!roomHit.has(m.en + '|' + m.no + '|' + l)) bad('cannot reach ' + m.zh + ' ' + l);
for (const r of D.rooms.M) if (!roomHit.has(r[1] + '|' + r[2] + '|U')) bad('cannot reach ' + r[0]);
/* standing anywhere beside a hatch, above or below, must offer its ladder; and the ladder must not stand inside furniture */
{ let spots = 0; for (const h of D.maghatch) { const c = [h.z, h.x], F = W.ladFoot(h); for (const f of D.furn[h.d] || []) { const r = (f[6] || 0) * Math.PI / 180, dz = F[0] - f[1], dx = F[1] - f[2], u = dz * Math.cos(r) + dx * Math.sin(r), w = dx * Math.cos(r) - dz * Math.sin(r); if (Math.abs(u) < f[3] / 2 && Math.abs(w) < f[4] / 2) bad('ladder foot inside ' + f.slice(0, 3) + ' at ' + F); }
  for (const [l, k, R] of [[h.d, 'up', 3.3], [h.l, 'dn', 2.9]]) { const y0 = W.floor(l, ...c); let miss = 0; for (const s of seen) { const [i, j, yy] = s.split(',').map(Number), z = i * S, x = j * S; if (Math.hypot(z - c[0], x - c[1]) > R || Math.abs(yy * 2 - y0) > 1.6 || !W.clear(l, z, x, ...c)) continue; const y = W.ground(z, x, y0 + .8); if (Math.abs(y - y0) > 1.2 || W.where(z, x, y).lvl !== l) continue; spots++; const a = W.ladders(z, x, y); if (!a.up && !a.dn) miss++; } if (miss) bad('no ladder offered at ' + miss + ' spots beside ' + l + ' ' + c + ' ' + k); } } console.log('spots beside hatches, all offer the ladder:', spots); }
for (const v of W.vl) if (v.m && !used.has(v)) bad('hatch ladder never reached ' + v.top);
for (const t of D.teleM) { const g = W.ground(t[1], t[2], t[3]), c = W.collide(t[1], t[2], t[3]); if (Math.abs(g - t[3]) > .1 || Math.hypot(c[0] - t[1], c[1] - t[2]) > .1) bad('teleport blocked ' + t[0] + ' ' + g + ' ' + c); }
for (const [l, a, b, n] of [['S', 31, 57.9, 18], ['S', 57.9, 84, 18], ['S', 84, 105, 48], ['Q', 289.1, 311.6, 69], ['Q', 311.6, 332.6, 42], ['Q', 332.6, 357.1, 60]]) { let c = 0; for (const f of D.furn[l]) if (/^bunk/.test(f[0]) && f[1] > a && f[1] < b) c += +f[0][4]; if (c !== n) bad('berths ' + a + ': built ' + c + ', drawing says ' + n); else console.log('  berths', l, a + '-' + b, c, '= drawing'); }
for (const l of ['P', 'S', 'Q', 'T', 'Z', 'K', 'Y', 'N']) for (const f of D.furn[l]) { const hz = f[3] / 2, hx = f[4] / 2, r = (f[6] || 0) * Math.PI / 180; for (const u of [-1, 1]) for (const v of [-1, 1]) { const z = f[1] + u * hz * Math.cos(r) - v * hx * Math.sin(r), x = f[2] + u * hz * Math.sin(r) + v * hx * Math.cos(r); if (Math.abs(x) > D.hb(z, W.floor(l, z, x)) - .2) bad('through the hull ' + l + ' ' + f.slice(0, 3) + ' by ' + (Math.abs(x) - D.hb(z, W.floor(l, z, x)) + .2).toFixed(2)); } }
for (const t of [...D.teleB.map(t => [t[0], t[1], t[2], W.floor(t[3], t[1], t[2])]), ...D.teleG, ...D.teleC, ...D.teleD]) { const ok = [-1, 0, 1].some(a => [-1, 0, 1].some(b => [-1, 0, 1].some(c => seen.has((Math.round(t[1] / S) + a) + ',' + (Math.round(t[2] / S) + b) + ',' + (Math.round(t[3] / 2) + c))))); if (!ok) bad('cannot walk to shortcut ' + t[0]); }
for (const t of [...D.teleG, ...D.teleC, ...D.teleD, ...D.teleT]) { const g = W.ground(t[1], t[2], t[3]), c = W.collide(t[1], t[2], t[3]); if (Math.abs(g - t[3]) > .1 || Math.hypot(c[0] - t[1], c[1] - t[2]) > .1) bad('teleport blocked ' + t[0] + ' ' + g + ' -> ' + c.map(v => v.toFixed(1))); }
for (const t of D.teleB) { const y = W.floor(t[3], t[1], t[2]), g = W.ground(t[1], t[2], y), c = W.collide(t[1], t[2], y); if (Math.abs(g - y) > .1 || Math.hypot(c[0] - t[1], c[1] - t[2]) > .1) bad('teleport blocked ' + t[0] + ' -> ' + c.map(v => v.toFixed(1))); }
for (const t of D.tele) { const y0 = { P: 30.6, C: 30, 0: 20, 1: 22, H: 20, 3: 37.6 }[t[3]], g = W.ground(t[1], t[2], t[3] === '0' ? D.h0(t[2], t[1]) : y0), c = W.collide(t[1], t[2], g); if (g < 5 || Math.hypot(c[0] - t[1], c[1] - t[2]) > .3) bad('teleport blocked ' + t[0] + ' ' + g + ' ' + c); }
console.log('cells walked', seen.size, 'per level', JSON.stringify(lv), 'rooms', roomHit.size, 'lamps', W.lamps.length, 'doors', W.doors.length, 'edge drops', falls, fail ? 'FAILED ' + fail : 'OK');
process.exit(fail ? 1 : 0);
