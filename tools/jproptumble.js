/* LOOSE THINGS TUMBLE ON JOLT (2026-11-28, "do … 3": `jphPropTake`, `jphPropFollow`, `jphPropGive`). A stone thrown hard along the ground
 * (&room=beach|tav|keep): taken by Jolt at its first landing?, how much it turned while Jolt had it (tumbling), how far it went on, where it
 * came to rest against the ground under it (the game's own floor, and the drawn one), when it was handed back. Then several stones
 * thrown at one spot: do they lie on each other (any resting over the ground by more than its radius)? `&off=1`: `__jpropOff`.
 *   PB_PORT=4445 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/jproptumble.js&room=beach' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'beach';
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;   // (`&w___jhfOff=1`: any switch of the page's, set from the query)
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true; if (Q.get('off')) w.__jpropOff = true;
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
let X = 9, Z = -60, Y = 0;
if (ROOM === 'beach') { for (let z = -60; z > -400; z -= 3) { let ok = true; for (let dx = -3; dx <= 3 && ok; dx += 0.5) for (let dz = -6; dz <= 6 && ok; dz += 0.5) if (b.beachGroundAt(9 + dx, z + dz) > 0.002) ok = false; if (ok) { Z = z; break; } } b.tp(X, 1.7, Z); }
else { const R = b.ROOM_BACK[ROOM]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); await waitFor(() => b.JROOMS()[ROOM] && b.JROOMS()[ROOM].ready, 900); X = b.camera.position.x; Z = b.camera.position.z; }
for (let i = 0; i < 200; i++) { b.frame(1); await sleep(15); }
w.__clockOn(); for (let i = 0; i < 60; i++) w.__adv(1);
const C = b.camera, T = b.THREE, eye = C.position.clone(), yaw = +(Q.get('yaw') || 0);
const stones = b.physPropsS().filter((p) => p.mesh && p.mesh.parent === b.scene && !p.dead && !p.onImpact && !p.drift && !p.room && !p.floorAt && !p.inside && p.radius < 0.3).slice(0, 5);
if (!stones.length) { log('no stones'); log('DONE'); throw 0; }
const fwd = new T.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
const floorUnder = (p) => { if (ROOM === 'beach') return b.groundUnderS(p.x, p.z); const h = b.worldDrawnHit(new T.Vector3(p.x, p.y + 1.0, p.z), new T.Vector3(0, -1, 0), 4, 0); return h ? p.y + 1.0 - h.t : null; };   // (the beach: the sand's own height — a drawn ray met something over it)
/* (on the beach: every corner of the stone against the sand under THAT corner — its lowest box corner against the sand under its middle
 * read a stone resting on a slope, or turned, as sunk: -0.06 for a stone lying on the sand, 2026-11-28) */
const sinkOf = (s) => { let m = 9; const v = new T.Vector3(); s.mesh.updateMatrixWorld(true);
  s.mesh.traverse((o) => { if (!o.isMesh || o.name === 'hitProxy' || !o.visible) return; const P = o.geometry.attributes.position; const st = Math.max(1, Math.floor(P.count / 400));
    for (let i = 0; i < P.count; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const g = b.groundUnderS(v.x, v.z); if (Number.isFinite(g)) m = Math.min(m, v.y - g); } });
  return m; };
const lowOf = (s) => { const B = new T.Box3(), b2 = new T.Box3(); s.mesh.updateMatrixWorld(true); s.mesh.traverse((o) => { if (o.isMesh && o.name !== 'hitProxy' && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); B.union(b2.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); return B.min.y; };   // (the stone, not its aim sphere)
const throwOne = (s, pitch) => {
  for (let i = 0; i < 3; i++) { C.position.copy(eye); w.__adv(1); }
  s.mesh.position.copy(eye).addScaledVector(fwd, 0.7); s.vel.set(0, 0, 0); s.asleep = false; s.dead = false;
  b.grabS(s); for (let i = 0; i < 8; i++) { C.position.copy(eye); b.look(yaw, pitch); w.__adv(1); }
  b.throwHeldS();
};
// one stone along the ground
{ const s = stones[0]; throwOne(s, -0.12); let taken = -1, given = -1, turn = 0; const q0 = new T.Quaternion(); let qPrev = s.mesh.quaternion.clone();
  for (let i = 0; i < 600; i++) { C.position.copy(eye); w.__adv(1); if (s.jb && taken < 0) taken = i; if (taken >= 0 && !s.jb && given < 0) given = i; if (s.jb) turn += qPrev.angleTo(s.mesh.quaternion); qPrev.copy(s.mesh.quaternion); }
  const p = s.mesh.position, f = floorUnder(p), lo = lowOf(s);
  log(`${ROOM}${Q.get('off') ? ' OFF' : ''} ONE: taken at frame ${taken}, given back at ${given} | turned ${(turn * 57.3).toFixed(0)}° on Jolt | went ${Math.hypot(p.x - eye.x, p.z - eye.z).toFixed(1)} m | its bottom ${f === null ? '?' : (lo - f).toFixed(3)} m over the drawn ground`); }
// five at one spot
{ const spot = eye.clone().addScaledVector(fwd, 2.2); let n = 0;
  for (const s of stones) { s.mesh.position.set(spot.x + (Math.random() - 0.5) * 0.1, eye.y + 0.6 + n * 0.35, spot.z + (Math.random() - 0.5) * 0.1); s.vel.set(0, -3, 0); s.asleep = false; s.dead = false; n++; for (let i = 0; i < 6; i++) { C.position.copy(eye); w.__adv(1); } }
  for (let i = 0; i < 420; i++) { C.position.copy(eye); w.__adv(1); }
  const rows = stones.map((s) => [+(ROOM === 'beach' ? sinkOf(s) : (() => { const lo = lowOf(s), f = floorUnder(s.mesh.position); return f === null ? 0 : lo - f; })()).toFixed(2), !!s.jb]);
  log(`${ROOM} PILE of ${stones.length}: bottoms over the drawn ground ${JSON.stringify(rows.map((r) => r[0]))} | still on Jolt ${rows.filter((r) => r[1]).length} | under the ground ${rows.filter((r) => r[0] < -0.03).length}`); }
log('takes', b.JPH.propTakes || 0);
log('DONE');
