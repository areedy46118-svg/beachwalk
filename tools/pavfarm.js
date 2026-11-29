/* THE GATE FARMERS IN THE GROUND AND THE WALLS (2026-11-27, the owner, with a picture of one in the pavilion's gate: "THESE FARMERS CLIP
 * ALL THROUGH THE GROUND AND WALLS FIX THIS"). On the fixed clock: the two made (walked up from 30 m), then `&calm=` s watched as they
 * are (the axe at the bars, the rake pacing), then provoked and `&chase=` s of them chasing you as you circle the pavilion's front and
 * the sand before it. Every frame, per man:
 *   SUNK   his feet more than 6 cm under what is DRAWN under him (a ray down `worldDrawnHit`, the sand strip counted — it is his floor);
 *   WALL   a hand, foot, the head or the hips moving through a drawn upright face since last frame, or lying past one from his own
 *          middle (the line from his hips at their height to the bone crosses a face).
 *   PB_PORT=4286 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/pavfarm.js&calm=8&chase=16' <out> */
const Q = new URLSearchParams(location.search), CALM = +(Q.get('calm') || 8), CHASE = +(Q.get('chase') || 16);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; w.__clockOn();
const T = b.THREE, C = b.camera, G = b.GATE_FARMS, MX = b.MUSH_X, MZ = b.MUSH_Z;
const put = (x, z, lx, lz) => { C.position.set(x, 1.7, z); b.camBaseY = 1.7; b.lookAt(lx, 1.2, lz); };
put(2, MZ + 30, 7, MZ);
for (let i = 0; i < 1500 && !(G.units.length >= 2 && G.units.every((u) => u.model && u.mixer)); i++) { w.__adv(1); if (i % 20 === 0) await sleep(15); if (i === 200) put(2, MZ + 16, 7, MZ); }
log('farmers', G.units.length, 'with models', G.units.filter((u) => u.model).length, '| pavilion at', MX.toFixed(1), MZ.toFixed(1));
const KEY = /(Hips|Head|Hand|Foot)$/;
const bonesOf = (u) => { const L = []; u.model.traverse((o) => { if (o.isBone && KEY.test(o.name) && !/Index|Thumb|Middle|Ring|Pinky|Toe|End/.test(o.name)) L.push(o); }); return L; };
const sandy = (h) => { const o = h && h.hit && h.hit.object; if (!o) return false; if (o === b.sand) return true; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !!(m && m.map && m.map.image && /sand-diff/.test(m.map.image.src || '')); };
const nm = (o) => { let s = ''; for (let q = o, k = 0; q && k < 3; q = q.parent, k++) s += (q.name || q.type) + (k < 2 ? '<' : ''); return s.slice(0, 50); };
const wallHit = (A, B) => { const d = new T.Vector3().subVectors(B, A), L = d.length(); if (L < 0.01 || L > 2.5) return null; d.multiplyScalar(1 / L); const h = b.worldDrawnHit(A, d, L, 0.0); if (!h || sandy(h)) return null; const ny = h.hit.face ? h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld).y : 0; return Math.abs(ny) < 0.55 ? h : null; };
const st = G.units.map((u) => ({ u, B: bonesOf(u), last: new Map(), sunk: 0, sunkMax: 0, sunkAt: '', wall: 0, wallAt: [], frames: 0 }));
const watch = (phase) => {
  for (const S of st) {
    const u = S.u; if (!u.model || !u.g.visible || !u.st.alive) continue; S.frames++;
    u.g.updateMatrixWorld(true);
    const p = u.g.position, dn = b.worldDrawnHit(new T.Vector3(p.x, p.y + 1.2, p.z), new T.Vector3(0, -1, 0), 3, 0.0);
    if (dn) { const s = dn.point.y - p.y; if (s > 0.06) { S.sunk++; if (s > S.sunkMax) { S.sunkMax = s; S.sunkAt = `${phase} at (${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}) on ${nm(dn.hit.object)}, floor ${dn.point.y.toFixed(2)}`; } } }
    const hipsB = S.B.find((o) => /Hips$/.test(o.name)), mid = new T.Vector3(); (hipsB || u.g).getWorldPosition(mid);
    const mid0 = new T.Vector3(p.x, mid.y, p.z);
    for (const bo of S.B) {
      const q = new T.Vector3(); bo.getWorldPosition(q);
      const o = S.last.get(bo); let h = o ? wallHit(o, q) : null, how = 'moved through';
      if (!h && bo !== hipsB) { h = wallHit(mid0, q); how = 'out past'; }
      if (h) { S.wall++; if (S.wallAt.length < 8) S.wallAt.push(`${phase} ${bo.name.replace(/^.*[:_]/, '')} ${how} ${nm(h.hit.object)} at (${q.x.toFixed(2)}, ${q.y.toFixed(2)}, ${q.z.toFixed(2)})`); }
      S.last.set(bo, q);
    }
  }
};
// calm: from 13 m, off to the side (inside 11 m they stop and glare)
put(MX - 12, MZ + 6, MX - 4, MZ);
for (let f = 0; f < CALM * 60; f++) { w.__adv(1); watch('calm'); if (f % 30 === 0) await sleep(5); }
// the chase: provoked, and you circle in front of the pavilion, 4-9 m off its gate side, on the sand
try { b.gateFarmProvokeS(G.units[0]); } catch (e) { log('provoke failed', e.message); }
for (let f = 0; f < CHASE * 60; f++) {
  const a = f / 60 * 0.55, r = 6.5 + 2.5 * Math.sin(f / 60 * 0.9);
  const x = Math.min((b.CLIFF_BLOCK_X ?? 14) - 0.5, MX - 3 - Math.abs(Math.cos(a)) * r), z = MZ + Math.sin(a) * 9;
  C.position.set(x, 1.7, z); b.camBaseY = 1.7; b.heal && b.heal();
  const nu = st.map((S) => S.u).find((u) => u.st.alive && u.model); if (nu) b.lookAt(nu.g.position.x, 1.2, nu.g.position.z);
  w.__adv(1); watch('chase'); if (f % 30 === 0) await sleep(5);
}
for (const S of st) {
  log(`${S.u.kindName}: frames ${S.frames} | feet under the drawn ground (>6 cm) ${S.sunk} frames, deepest ${S.sunkMax.toFixed(2)} m ${S.sunkAt} | a bone through or past a wall ${S.wall} frames`);
  for (const r of S.wallAt) log('    ', r);
}
log('DONE');
