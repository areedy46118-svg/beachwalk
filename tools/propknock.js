/* KNOCKED OFF A TABLE (2026-11-28, "do 5": things that topple, roll, tumble): in `&room=` (the tavern) the loose things standing on
 * something (more than 0.45 m over the floor), each shot level across the table (`propShot`, a round's push) — then 3 s: did it go on
 * Jolt, how far it turned, did it come to rest on the floor (not hanging in the air, not in the table), how far it went.
 * `&w___jstrikeOff=1` is the old way (Jolt only at the first hard landing).
 *   PB_PORT=4390 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/propknock.js&room=tav' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'tav';
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const R = b.ROOM_BACK[ROOM]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place();
for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
await waitFor(() => b.JROOMS()[ROOM] && b.JROOMS()[ROOM].ready, 900);
w.__clockOn(); for (let i = 0; i < 120; i++) w.__adv(1);
const T = b.THREE, C = b.camera, eye = C.position.clone(), dn = new T.Vector3(0, -1, 0);
const floorAt = (p) => { const h = b.worldDrawnHitS(new T.Vector3(p.x, p.y - 0.02, p.z), dn, 6, 0.0); return h ? h.point.y : null; };
const lowOf = (pr) => { const B = new T.Box3(), b2 = new T.Box3(); pr.mesh.updateMatrixWorld(true); pr.mesh.traverse((o) => { if (o.isMesh && o.name !== 'hitProxy' && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); B.union(b2.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } }); return B.min.y; };
const ground = (x, z, y) => { const h = b.worldDrawnHitS(new T.Vector3(x, y + 0.1, z), dn, 8, 0.0); let last = h; let o = new T.Vector3(x, y + 0.1, z);
  for (let k = 0; k < 6 && last; k++) { o = last.point.clone().add(new T.Vector3(0, -0.02, 0)); const n = b.worldDrawnHitS(o, dn, 8, 0.0); if (!n) break; last = n; } return last ? last.point.y : null; };   // (the lowest drawn face under it: the floor, past the table)
const props = b.physPropsS().filter((p) => p.mesh && p.mesh.parent === b.scene && !p.dead && !p.held && p.radius < 0.3 && p.mesh.position.distanceTo(eye) < 30);
const onTop = props.filter((p) => { const g = ground(p.mesh.position.x, p.mesh.position.z, p.mesh.position.y); return g !== null && lowOf(p) - g > 0.45; }).slice(0, 6);
log(`${ROOM}: ${props.length} loose things near, ${onTop.length} standing on something`);
log('   flags of the first: ' + (onTop[0] ? ['floorAt', 'inside', 'confine', 'settle', 'drift', 'floats', 'pinned', 'held', 'asleep', 'jbNo'].map((k) => k + '=' + (typeof onTop[0][k] === 'function' ? 'fn' : onTop[0][k])).join(' ') + ' isStill=' + !!(onTop[0].step && onTop[0].step.isStill) + ' parentIsScene=' + (onTop[0].mesh.parent === b.scene) : '-'));
const rows = []; let n = 0, onJ = 0, floorN = 0, airN = 0;
for (const p of onTop) {
  const P0 = p.mesh.position.clone(), q0 = p.mesh.quaternion.clone(), g = ground(P0.x, P0.z, P0.y);
  const a = n * 2.1, d = new T.Vector3(Math.sin(a), 0, Math.cos(a)); n++;
  const s0 = b.JPH.strikes || 0; p._giveWhy = null; b.propShotS(p, d, 0.6);
  let maxTurn = 0, took = false;
  let gaveAt = -1, gaveP = null, onJf = 0;
  for (let i = 0; i < 180; i++) { const was = !!p.jb; C.position.copy(eye); w.__adv(1); if (p.jb) { took = true; onJf++; } if (was && !p.jb && gaveAt < 0) { gaveAt = i; gaveP = p.mesh.position.clone(); p._why0 = p._giveWhy; } maxTurn = Math.max(maxTurn, p.mesh.quaternion.angleTo(q0)); }
  const P = p.mesh.position, gEnd = ground(P.x, P.z, P.y + 0.3), lo = lowOf(p), off = gEnd === null ? null : lo - gEnd;
  p.mesh.visible = false; const fh = b.worldDrawnHitS(new T.Vector3(P.x, lo + 0.25, P.z), dn, 3, 0.0); p.mesh.visible = true; const gap = fh ? lo - fh.point.y : null; const jw = gap !== null && gap > 0.08 ? b.jphWhoUnderS(P.x, lo + 0.05, P.z) : null; let anyUnder = null; if (gap !== null && gap > 0.08) { const rc = new T.Raycaster(new T.Vector3(P.x, lo + 0.05, P.z), dn, 0, 1.5); p.mesh.visible = false; let hs = []; for (const ch of b.scene.children) { try { if (ch.visible) hs.push(...rc.intersectObject(ch, true)); } catch (e) { } } hs = hs.filter((h) => h.object.visible && h.object.name !== 'hitProxy').sort((x, y) => x.distance - y.distance); p.mesh.visible = true; if (hs[0]) { let nm = ''; for (let o = hs[0].object, k = 0; o && k < 4; o = o.parent, k++) nm += (o.name || o.type) + '<'; anyUnder = (lo - hs[0].point.y).toFixed(2) + ' m over ' + nm; } }
  const onFloor = off !== null && Math.abs(off) < 0.06 && Math.abs(gEnd - g) < 0.2;
  if (took || (b.JPH.strikes || 0) > s0) onJ++; if (onFloor) floorN++; if (gap !== null && gap > 0.08) airN++;
  rows.push(`${(p.name || p.label || 'thing').toString().slice(0, 14)}: on Jolt ${took} | turned ${(maxTurn * 57.3).toFixed(0)}° | went ${P.distanceTo(P0).toFixed(2)} m | rests ${off === null ? '?' : off.toFixed(2)} m over the floor, ${gap === null ? '?' : gap.toFixed(2)} m over the first thing under it${jw ? ' — JOLT HAS ' + JSON.stringify(jw) : ''}${anyUnder ? ' — ANYTHING DRAWN: ' + anyUnder : ''} | dead ${!!p.dead}, in the scene ${p.mesh.parent === b.scene}, drawn ${p.mesh.visible} | on Jolt ${onJf} frames, given back at ${gaveAt} (${p._why0 || '?'})${gaveP ? ' ' + gaveP.distanceTo(P).toFixed(2) + ' m from where it ended, ' + (gaveP.y - P.y).toFixed(2) + ' higher' : ''}${onFloor ? ' (the floor)' : (gEnd !== null && gEnd > g + 0.2 ? ' (still up, on something)' : '')}`);
}
log(`${w.__jstrikeOff ? 'OLD' : 'KNOCKED ONTO JOLT'}: ${onTop.length} knocked off, on Jolt ${onJ}, came down to the floor ${floorN}, resting in the air ${airN}`);
for (const r of rows) log('   ' + r);
log('DONE');
