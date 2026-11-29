/* (after the keep's stores break, is anything left standing where they stood? 2026-11-28, "the old colliders have me stuck here") */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 400 && !(b.keepStoresS().every((S) => S.mesh || S.dead) && b.JROOM.keep && b.JROOM.keep.ready); i++) { b.frame(1); await sleep(30); }
w.__clockOn(); const C = b.camera, T = b.THREE;
const L = b.keepStoresS(); const boxes = L.map((S) => S.box.clone()); const st = b.spliffState(); 
for (const S of L) if (!S.dead) b.smashKeepStoreS(S, 6);
// and the spliff's crate, kicked
C.position.set(-6004.03 + 1.3, 801.9, 6032.70 + 0.4); b.camBaseY = C.position.y; b.lookAt(-6004.03, 800.4, 6032.70); for (let i = 0; i < 6; i++) w.__adv(1); b.KICK.cd = 0; b.stamina = 1; b.startKick(); for (let i = 0; i < 40; i++) w.__adv(1);
boxes.push(new T.Box3(new T.Vector3(-6004.65, 799.6, 6032.05), new T.Vector3(-6003.4, 800.6, 6033.4)));
for (let i = 0; i < 120; i++) w.__adv(1);
// walk straight across each footprint from 2 m off, both ways
let rows = [];
for (const B of boxes) {
  const c = B.getCenter(new T.Vector3());
  for (const [dx, dz] of [[1, 0], [0, 1]]) {
    const fl = b.keepStandAtS(c.x - dx * 2, c.z - dz * 2, c.y + 1, 2); if (!fl) { rows.push('no floor to start'); continue; }
    C.position.set(c.x - dx * 2, fl.f + 1.7, c.z - dz * 2); b.camBaseY = C.position.y; for (let i = 0; i < 6; i++) w.__adv(1);
    b.look(Math.atan2(-dx, -dz), 0); const p0 = C.position.clone();
    for (let i = 0; i < 70; i++) { b.keys.KeyW = true; w.__adv(1); } b.keys.KeyW = false;
    const along = (C.position.x - p0.x) * dx + (C.position.z - p0.z) * dz;
    let why = '';
    if (along < 3.5) { const O = C.position.clone(); O.y -= 1.2; const D = new T.Vector3(dx, 0, dz); const jt = b.jphRayStillS(O, D, 0.8); const dh = b.worldDrawnHitS(O.clone(), D, 0.8, 0); const fl2 = b.keepStandAtS(C.position.x + dx * 0.5, C.position.z + dz * 0.5, b.camBaseY - 1.7 + 0.5, 0.4);
      why = `[jolt ${jt === null ? '-' : jt.toFixed(2) + ' ' + b.jphRayWhoS()} drawn ${dh ? dh.t.toFixed(2) + ' ' + (dh.hit.object.name || dh.hit.object.type) : '-'} floor ahead ${fl2 ? fl2.f.toFixed(2) + (fl2.sea ? ' sea' : '') : 'none'}]`; }
    if (along < 3.5 && why.includes('drawn -') && why.includes('room')) { const O = C.position.clone(); O.y -= 1.2; const jt = b.jphRayStillS(O, new T.Vector3(dx, 0, dz), 0.8); const P = O.clone().add(new T.Vector3(dx * jt, 0, dz * jt)); const KW = b.scene.getObjectByName('keepWorld') || b.scene.children.find((o) => o.name === 'keep'); const found = []; b.scene.traverse((o) => { if (!o.isMesh || !o.geometry) return; o.geometry.computeBoundingBox && !o.geometry.boundingBox && o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox ? o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(0.06) : null; if (bb && bb.containsPoint(P) && bb.getSize(new T.Vector3()).length() < 40) { const chain = []; for (let a = o, k = 0; a && k < 4; a = a.parent, k++) chain.push((a.name || a.type) + (a.visible ? '' : '(H)')); const m = Array.isArray(o.material) ? o.material[0] : o.material; found.push(chain.join('<') + ' [' + (m && m.name) + ' side ' + (m && m.side) + ' op ' + (m && m.opacity) + ' tr ' + (m && m.transparent) + ' ghost ' + !!o.userData.bwGhost + ']'); } }); why += ' AT ' + P.toArray().map((v) => v.toFixed(2)).join(',') + ' :: ' + found.slice(0, 5).join(' || '); }
    rows.push(along.toFixed(2) + why);
  }
}
log('jolt', b.jroomOn('keep'), '| crate broken', b.spliffState().crateBroken, '| metres walked across each footprint (want ~3.9):', rows.join(' '));
log('DONE');
