/* "THE DOOR AS SOON AS YOU STEP IN THE CELLAR AND LOOK LEFT … I PEAKED THROUGH IT AND SAW TO THE BASEMENT" (2026-11-29, his still: CELLAR
 * feet -5.24, 0.00, -1.36, look -2.24, aim -0.32, 0.91, 2.55 at 6.9 m). In the cellar, his eye and view: a still, and every face along
 * the line to his aim (`&all=1`: hidden ones too) with what it is.   PB_PORT=4893 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/celdoor.js' <out> */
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
const Q = new URLSearchParams(location.search);
const FX = -5.24, FZ = -1.36, AX = -0.32, AY = 0.91, AZ = 2.55;
const E = new T.Vector3(X + FX, Y + 1.7, Z + FZ), A = new T.Vector3(X + AX, Y + AY, Z + AZ);
C.position.copy(E); b.camBaseY = E.y; b.lookAt(A.x, A.y, A.z); for (let i = 0; i < 20; i++) { C.position.x = E.x; C.position.z = E.z; b.lookAt(A.x, A.y, A.z); w.__adv(1); }
const nm = (o) => { let s = ''; for (let q = o, k = 0; q && k < 4; q = q.parent, k++) s += (q.name || q.type) + (q.visible ? '' : '(H)') + '<'; return s; };
const dir = A.clone().sub(C.position).normalize(), rc = new T.Raycaster(C.position.clone(), dir, 0, 12);
let hs = []; b.scene.traverse((o) => { if (o.isMesh && (Q.get('all') || o.visible)) { try { hs.push(...rc.intersectObject(o, false)); } catch (e) {} } });
hs = hs.sort((a, c) => a.distance - c.distance).slice(0, 10);
log('along his look: ' + hs.map((h) => `${h.distance.toFixed(2)} m ${nm(h.object)} [${(Array.isArray(h.object.material) ? h.object.material[0] : h.object.material).name || ''}] side ${(Array.isArray(h.object.material) ? h.object.material[0] : h.object.material).side}`).join(' | '));
{ const h = hs.find((x) => /concrete_wall$/.test(x.object.name)); if (h) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); log(`the near wall: normal (${n.x.toFixed(2)}, ${n.y.toFixed(2)}, ${n.z.toFixed(2)}) · look ${n.dot(dir).toFixed(2)} (negative: its front toward you) | at (${(h.point.x - X).toFixed(2)}, ${(h.point.y - Y).toFixed(2)}, ${(h.point.z - Z).toFixed(2)}) | mesh visible ${h.object.visible} frustumCulled ${h.object.frustumCulled} | material side ${h.object.material.side} transparent ${h.object.material.transparent} opacity ${h.object.material.opacity} colorWrite ${h.object.material.colorWrite} depthWrite ${h.object.material.depthWrite} | renderOrder ${h.object.renderOrder} | tris ${h.object.geometry.index ? h.object.geometry.index.count / 3 : 0}`); } }
{ // the opening in the wall at x ≈ -2.45: for z across it, a ray along +x at three heights through the wall's line — open where nothing is hit
  const ms = []; b.scene.traverse((o) => { if (o.isMesh && o.visible && /kelley|cellar/i.test((o.parent && o.parent.name) + (o.parent && o.parent.parent && o.parent.parent.name)) && !/blueDoor/.test(o.name)) ms.push(o); });
  const row = (y) => { let out = ''; for (let z = -1.5; z <= 3.0; z += 0.1) { const r = new T.Raycaster(new T.Vector3(X - 3.0, Y + y, Z + z), new T.Vector3(1, 0, 0), 0, 1.1); out += r.intersectObjects(ms, false).length ? '#' : '.'; } return out; };
  log('z -1.5 .. 3.0 by 0.1, # wall / . open, rays along +x through x -3.0..-1.9');
  for (const y of [0.3, 1.0, 1.8, 2.05, 2.2, 2.35]) log(`  y ${y.toFixed(2)}: ${row(y)}`);
  // the wall's face: where the ray meets it at the middle of a closed stretch
  for (const z of [-0.5, 2.5]) { const r = new T.Raycaster(new T.Vector3(X - 3.0, Y + 1.0, Z + z), new T.Vector3(1, 0, 0), 0, 1.5); const h = r.intersectObjects(ms, false)[0]; log(`  wall face at z ${z}: x ${h ? (h.point.x - X).toFixed(3) : 'none'} ${h ? h.object.name : ''}`); }
}
{ // a plan from above: '#' a wall at chest height between this cell and the next (x or z), 'O' his feet, 'B' the blue door, 'P' a puppet, 'W' the washer
  const ms = []; b.scene.traverse((o) => { if (o.isMesh && o.visible && !o.isSkinnedMesh && /kelley|cellar/i.test(((o.parent && o.parent.name) || '') + ((o.parent && o.parent.parent && o.parent.parent.name) || '')) && !/blueDoor/.test(o.name)) ms.push(o); });
  const hit = (x0, z0, x1, z1) => { const d = new T.Vector3(x1 - x0, 0, z1 - z0), L = d.length(); d.normalize(); const r = new T.Raycaster(new T.Vector3(X + x0, Y + 1.2, Z + z0), d, 0, L); return r.intersectObjects(ms, false).length > 0; };
  const pups = b.cpUnitsS().map((u) => [u.g.position.x - X, u.g.position.z - Z]);
  log('plan, x -7.6 → 4.2 left to right, z +3.2 at the top, 0.2 m cells');
  for (let z = 3.2; z >= -3.9; z -= 0.2) { let row = ''; for (let x = -7.6; x <= 4.2; x += 0.2) {
    let c = (hit(x, z, x + 0.2, z) || hit(x, z, x, z + 0.2)) ? '#' : '.';
    if (Math.abs(x - FX) < 0.1 && Math.abs(z - FZ) < 0.1) c = 'O';
    if (x > -3.36 && x < -2.44 && z > -3.36 && z < -3.12) c = 'B';
    for (const [px, pz] of pups) if (Math.abs(x - px) < 0.1 && Math.abs(z - pz) < 0.1) c = 'P';
    row += c; } log('  ' + (z >= 0 ? '+' : '') + z.toFixed(1) + ' ' + row); }
}
{ // the arrival: the top step (`CEL_SPAWN` 2.6, -2.805, facing -x), looking left (+z) and half left; and what is along each look
  let kd = []; b.scene.traverse((o) => { if (o.isMesh && /^kitchenDoor_/.test(o.name)) kd.push(o); });
  for (const o of kd) { const bb = new T.Box3().setFromObject(o); const m = o.material; log(`kitchen door ${o.name}: (${(bb.min.x - X).toFixed(2)}..${(bb.max.x - X).toFixed(2)}, ${(bb.min.y - Y).toFixed(2)}..${(bb.max.y - Y).toFixed(2)}, ${(bb.min.z - Z).toFixed(2)}..${(bb.max.z - Z).toFixed(2)}) side ${m.side} visible ${o.visible}`); }
  const ey = 3.06 + 1.7;
  for (const [nm, tx, tz] of [['left', 2.6, 2.0], ['halfleft', -1.0, 1.0]]) {
    const dir = new T.Vector3(tx - 2.6, 0, tz + 2.805).normalize(), rc = new T.Raycaster(new T.Vector3(X + 2.6, Y + ey, Z - 2.805), dir, 0, 12);
    let hs = []; b.scene.traverse((o) => { if (o.isMesh && o.visible) { try { hs.push(...rc.intersectObject(o, false)); } catch (e) {} } });
    hs = hs.sort((a, c) => a.distance - c.distance).slice(0, 5);
    log(`from the top step, ${nm}: ` + hs.map((h) => `${h.distance.toFixed(2)} m ${h.object.name}`).join(' | '));
    snap('top_' + nm, 2.6, ey, -2.805, tx, ey - 0.3, tz, 75, 2.6);
  }
}
{ // the kitchen door from the stairwell: a ray from the top step at its middle, its faces' normals, and a still at it
  let kd = null; b.scene.traverse((o) => { if (o.isMesh && /^kitchenDoor_/.test(o.name)) kd = o; });
  if (kd) { const E2 = new T.Vector3(X + 2.4, Y + 3.06 + 1.7, Z - 2.805), D2 = new T.Vector3(X + 3.12, Y + 4.1, Z - 1.78);
    const rc = new T.Raycaster(E2, D2.clone().sub(E2).normalize(), 0, 4); const front = rc.intersectObject(kd, false).length;
    const m0 = kd.material.side; kd.material.side = T.DoubleSide; const both = rc.intersectObject(kd, false); kd.material.side = m0;
    const n = both[0] ? both[0].face.normal.clone().transformDirection(kd.matrixWorld) : null;
    let behind = []; b.scene.traverse((o) => { if (o.isMesh && o.visible && o !== kd) { try { behind.push(...rc.intersectObject(o, false)); } catch (e) {} } }); behind.sort((a, c) => a.distance - c.distance);
    log(`kitchen door from the stairwell: hit as drawn ${front} | hit two-sided ${both.length}, first face normal ${n ? n.toArray().map((v) => v.toFixed(2)).join(',') : '-'} | what is behind it: ${behind.slice(0, 3).map((h) => h.distance.toFixed(2) + ' ' + h.object.name).join(' | ') || 'NOTHING'}`);
    snap('kitchen_door', 2.2, 3.06 + 1.7, -2.805, 3.12, 4.1, -1.78, 75, 2.6); }
}
{ // walked and jumped into the kitchen door from the top step: the eye's nearest to its leaf (z -1.82); then a peek through it
  const B0 = []; b.scene.traverse((o) => { if (o.name === 'celKitchenBack') B0.push(o); }); log('the cupboard behind it: ' + (B0.length ? 'built' : 'MISSING'));
  let near = 9; const keyW = (on) => { b.keys.KeyW = on; };
  for (const [yaw, jump] of [[Math.PI * 0.98, false], [Math.PI * 0.85, true], [Math.PI * 1.1, true]]) {
    C.position.set(X + 3.0, Y + 3.06 + 1.7, Z - 2.6); b.camBaseY = C.position.y; for (let i = 0; i < 10; i++) w.__adv(1);
    for (let i = 0; i < 150; i++) { b.look(yaw, 0); keyW(true); b.keys.Space = jump && i % 30 < 2; w.__adv(1); if (C.position.x - X > 2.6 && C.position.x - X < 3.7) near = Math.min(near, -1.82 - (C.position.z - Z)); }
    keyW(false); b.keys.Space = false;
  }
  log(`the eye's nearest to the kitchen door's leaf, walking and jumping into it: ${near.toFixed(3)} m (the lens's near plane is 0.13)`);
  snap('kitchen_peek', 3.12, 3.06 + 1.6, -1.70, 3.12, 3.06 + 1.4, 0.5, 75, 2.6);
}
let bd = null; b.scene.traverse((o) => { if (o.isMesh && /^blueDoor_/.test(o.name)) bd = o; });
if (bd) { bd.material = bd.material.clone(); bd.material.emissive && bd.material.emissive.setHex(0xff0000); const bb = new T.Box3().setFromObject(bd); log(`the blue door: (${(bb.min.x - X).toFixed(2)}..${(bb.max.x - X).toFixed(2)}, ${(bb.min.y - Y).toFixed(2)}..${(bb.max.y - Y).toFixed(2)}, ${(bb.min.z - Z).toFixed(2)}..${(bb.max.z - Z).toFixed(2)})`); } else log('no blueDoor_ mesh');
snap('celdoor', FX, 1.7, FZ, AX, AY, AZ, 75, 2.6);
snap('celplan', -0.5, 2.6, -0.5, -0.5, 0, -0.49, 100, 2.6);
log('DONE');