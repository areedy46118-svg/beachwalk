/* STONES AT THE DOORS (2026-11-28, "do 1": doors solid to Jolt while they stand — `JDOORS`, `jdoorsTick`). Per room (`&room=tav|dun|pav`):
 * entered, its doors' bodies waited for; at every door, from 2.6 m off on both sides (where the line to its middle meets the door first),
 * a stone thrown hard at its middle (the game's own throw): did it end on the far side? `&off=1` without the door bodies (`__jdoorsOff`).
 *   PB_PORT=4431 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/jdoortest.js&room=tav' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'tav';
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true; if (Q.get('off')) w.__jdoorsOff = true;
const idle = async (n, ms = 30) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
if (ROOM === 'tav') { const R = b.ROOM_BACK.tav; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); }
if (ROOM === 'dun') { b.loadDungeon(); await idle(200); b.placeInDungeon(); }
if (ROOM === 'pav') { b.tp(b.MUSH_XS() - 8, 1.7, b.MUSH_ZS()); for (let i = 0; i < 90; i++) { try { b.gateFarmProvokeS(true); } catch (e) {} b.frame(1); await sleep(25); } for (const u of (b.GATE_FARMS && b.GATE_FARMS.units) || []) { u.g.visible = false; u.st.alive = false; } }
await idle(200, 20);
await waitFor(() => b.JROOMS()[ROOM] && b.JROOMS()[ROOM].ready, 900);
w.__clockOn(); for (let i = 0; i < 60; i++) w.__adv(1);
const D = b.JDOORSS ? b.JDOORSS() : [];
log(ROOM, 'doors', D.map((d) => `${d.room}:${d.name} body ${d.body}`).join(' | '));
const T = b.THREE, C = b.camera;
const stone = b.physPropsS().filter((p) => p.mesh && p.mesh.parent === b.scene && !p.dead && !p.onImpact && !p.drift && !p.room && !p.floorAt && p.radius < 0.25).sort((a, c) => a.radius - c.radius)[0];
let through = 0, n = 0;
for (const d of D) {
  if (d.room !== ROOM || !d.obj) continue;
  const box = new T.Box3().setFromObject(d.obj), mid = box.getCenter(new T.Vector3());
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * Math.PI * 2, from = new T.Vector3(mid.x + Math.sin(a) * 2.6, mid.y + 0.2, mid.z + Math.cos(a) * 2.6), dir = mid.clone().sub(from).normalize();
    const h = b.worldDrawnHit(from, dir, 3.2, 0.05); if (!h || !h.hit) continue;
    let mine = false; for (let o = h.hit.object; o; o = o.parent) if (o === d.obj) { mine = true; break; } if (!mine) continue;
    C.position.copy(from); b.camBaseY = from.y; stone.mesh.position.copy(from).addScaledVector(dir, 0.6); stone.vel.set(0, 0, 0); stone.asleep = false;
    b.grabS(stone); for (let i = 0; i < 8; i++) { C.position.copy(from); b.lookAt(mid.x, mid.y, mid.z); w.__adv(1); }
    b.throwHeldS(); let cross = 0; const prev = stone.mesh.position.clone();
    for (let i = 0; i < 60; i++) { C.position.copy(from); w.__adv(1); const p = stone.mesh.position, L = p.distanceTo(prev);
      if (L > 0.002 && L < 3) { const dd = p.clone().sub(prev).multiplyScalar(1 / L); stone.mesh.visible = false; const hh = b.worldDrawnHit(prev, dd, L, 0.001); stone.mesh.visible = true;
        if (hh && hh.hit) for (let o = hh.hit.object; o; o = o.parent) if (o === d.obj) { cross++; break; } }
      prev.copy(p); }
    const past = cross > 0; n++; if (past) through++;
    log(`  ${d.name} from ${(a * 57.3).toFixed(0)}°: ${past ? 'THROUGH its faces' : 'never crossed it'} (ended ${stone.mesh.position.clone().sub(from).dot(dir).toFixed(2)} m along, the door at ${from.distanceTo(mid).toFixed(2)})`);
  }
}
log(`${ROOM}${Q.get('off') ? ' (no door bodies)' : ''}: ${n} throws at doors, ${through} through`);
log('DONE');
