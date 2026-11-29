/* NO PUPPET THROUGH A WALL (2026-11-29, the owner: "make sure no puppets are clipping through walls"). The cellar entered, the injection, then
 * the whole fight (the first, the rest off their strings) with you circling the room and kicking them at the walls, 50 s on the game clock:
 * every frame, every awake puppet: hips off the cellar floor (`cpLegal`), and head, hands and feet whose line from the hips crosses a
 * drawn wall (`keepHitsWall` on `CEL_SITE`). Run: PB_PORT=4891 PB_WAIT=900 sh tools/probe.sh evalFile&f=/tools/pupwalls.js <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const T = b.THREE, C = b.camera, HX = b.HOUSE_X, HY = b.HOUSE_Y, HZ = b.HOUSE_Z, f2 = (v) => (+v).toFixed(2);
b.elvLandSet(true); C.position.set(HX + 7.5, HY + 1.9, HZ); b.camBaseY = C.position.y;
for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(15); const s = b.celS(), p = b.cpS(); if (s.out && s.ready && p.models === 8 && p.ready === 8 && i > 60) break; }
log('made:', JSON.stringify(b.cpS()));
b.startCellar(1);
for (let i = 0; i < 400 && (b.celS().celBusy || !b.celS().inCel); i++) { b.frame(1); await sleep(10); }
for (let i = 0; i < 30; i++) { b.frame(1); await sleep(10); }
log('in:', JSON.stringify(b.cpS()));
w.__clockOn();
const U0 = () => b.cpUnitsS();
const X = b.CEL_X, Y = b.CEL_Y, Z = b.CEL_Z;
const snap = (nm, px, py, pz, tx, ty, tz, fov = 62, g = 1.6) => { const q = C.quaternion.clone(), pp = C.position.clone(), f0 = C.fov; C.fov = fov; C.updateProjectionMatrix(); C.position.set(X + px, Y + py, Z + pz); C.lookAt(X + tx, Y + ty, Z + tz); C.updateMatrixWorld(true); shot(nm, 560, g); C.fov = f0; C.updateProjectionMatrix(); C.position.copy(pp); C.quaternion.copy(q); };
let at0 = null;
// (placed once — teleported every frame the walk read the feet off the ceiling's storey and every blow was 'too high' — then only turned)
const stand = (lx, lz, tx, tz) => { if (!at0 || at0[0] !== lx || at0[1] !== lz) { at0 = [lx, lz]; C.position.set(X + lx, Y + 1.7, Z + lz); b.camBaseY = C.position.y; b.setCelLast && b.setCelLast(X + lx, Z + lz, Y); } b.lookAt(X + tx, Y + 1.0, Z + tz); };
for (let i = 0; i < 10; i++) { stand(-1.6, -0.6, 1, 1); w.__adv(1); }
b.gainJar(1);
for (let i = 0; i < 6; i++) { stand(-0.4, 1.3, -0.4, 2.3); w.__adv(1); }
b.cpInject();
for (let i = 0; i < 60 * 6; i++) { stand(-0.4, 1.0, -0.4, 2.3); w.__adv(1); }
b.settings.devMode = false; b.setHp(4);
const WS = b.cpWallS(), T2 = b.THREE, V2 = (o) => o.getWorldPosition(new T2.Vector3());
let frames = 0, offFloor = 0, limbWall = 0, bodies = new Set(); const ex = [];
const JTS = ['head', 'handL', 'handR', 'footL', 'footR'];
for (let i = 0; i < 60 * 50; i++) {
  const a = i / 60 * 0.6, lx = Math.cos(a) * 1.6 - 0.2, lz = Math.sin(a) * 1.4 + 0.1;
  const live = U0().filter((u) => u.st && u.st.alive && u.st.awake && u.model && u.cpB);
  const tgt = live.sort((p, q) => p.g.position.distanceTo(C.position) - q.g.position.distanceTo(C.position))[0];
  C.position.x = X + lx; C.position.z = Z + lz; if (tgt) b.lookAt(tgt.g.position.x, C.position.y - 0.5, tgt.g.position.z);
  b.setHp(4);
  if (tgt && i % 90 === 45 && tgt.g.position.distanceTo(C.position) < 2.4) { const dx = tgt.g.position.x - C.position.x, dz = tgt.g.position.z - C.position.z, dl = Math.hypot(dx, dz) || 1; try { b.kickRagStartS(tgt, dx / dl, dz / dl, 1.3); } catch (e) { try { b.hurtMutant(tgt, 0.5, 0.9); } catch (e2) {} } }
  if (i % 600 === 300) { const k = live.find((u) => u.cpBench) || live[0]; if (k) { try { b.hurtMutant(k, 99, 0.9); } catch (e) {} } }
  w.__adv(1); frames++;
  for (const u of U0()) { if (!u.st || !u.st.alive || !u.st.awake || !u.cpB || !u.cpB.hips) continue;
    const H = V2(u.cpB.hips);
    if (!WS.cpLegal(H.x, H.z) && !u.cpAir) { offFloor++; bodies.add(u.kindName + '#' + U0().indexOf(u)); if (ex.length < 6) ex.push(`f${i} hips off floor (${(H.x - X).toFixed(2)}, ${(H.z - Z).toFixed(2)})`); }
    for (const j of JTS) { if (!u.cpB[j]) continue; const P = V2(u.cpB[j]); if (P.y < Y + 0.34) continue;
      if (b.keepHitsWall(H.x, H.z, P.x, P.z, P.y, b.CEL_SITE)) { limbWall++; bodies.add(U0().indexOf(u)); if (ex.length < 12) ex.push(`f${i} ${j} through a wall (${(P.x - X).toFixed(2)}, ${(P.y - Y).toFixed(2)}, ${(P.z - Z).toFixed(2)})`); break; } }
  }
}
log(`${frames} frames | hips off the floor ${offFloor} | a limb through a wall ${limbWall} | puppets involved ${bodies.size} | fight ${JSON.stringify(b.cpS())}`);
for (const e of ex) log('  ' + e);
log(`PUPPETS IN WALLS: ${offFloor + limbWall === 0 ? 'none' : offFloor + limbWall}`);
log('DONE');
