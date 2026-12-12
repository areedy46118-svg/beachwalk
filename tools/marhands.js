/* The marionette's hands on the swing's ropes (2026-12-11, the owner: "make the marionettes hands hold the ropes on the swings better its off
 * a little"). Him on the swing (as `marswing.js`), then for each hand: the wrist's and the palm's (the middle finger's root) distance off its
 * rope's line, over a few seconds of swinging, and close stills of each hand.
 *   PB_PORT=4227 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/marhands.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = true;
const C = b.camera, T = b.THREE;
C.position.set(10, 1.7, -690); b.camBaseY = 1.7;
for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
try { b.placeInCellar(); } catch (e) {}
b.setCelWash(1); b.placeOutOfCellar(); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(20); }
C.position.set(22, 2.0, b.elvSwingS().g.getWorldPosition(new T.Vector3()).z + 4); b.camBaseY = C.position.y;
for (let i = 0; i < 400 && !(b.MAR.u && b.MAR.u.model && b.MAR.u.marBones); i++) { b.frame(1); await sleep(25); }
for (let i = 0; i < 120; i++) { b.frame(1); await sleep(5); }
const S = b.elvSwingS(), u = b.MAR.u;
const bones = []; u.model.traverse((o) => { if (o.isBone && /Hand/.test(o.name)) bones.push(o.name.replace('Character1_', '')); });
log('hand bones:', bones.join(' '));
const fing = (s) => { let f = null; u.model.traverse((o) => { if (!f && o.isBone && new RegExp('^Character1_' + (s === 'L' ? 'Left' : 'Right') + 'Hand(Middle|Index)1$').test(o.name)) f = o; }); return f; };
const ropeD = (p) => { const l = S.g.worldToLocal(p.clone()); const half = S.span / 2; return Math.min(Math.hypot(l.x, l.z - half), Math.hypot(l.x, l.z + half)); };
const acc = { L: [0, 0, 0, 0], R: [0, 0, 0, 0] };
for (let i = 0; i < 180; i++) {
  b.frame(1); if (i % 10) continue;
  for (const s of ['L', 'R']) { const H = u.marBones['hand' + s], E = u.marBones['fore' + s]; const hp = H.getWorldPosition(new T.Vector3()); const fl = E.getWorldPosition(new T.Vector3()).distanceTo(hp); const pm = hp.clone().addScaledVector(H.position.clone().normalize().applyQuaternion(H.getWorldQuaternion(new T.Quaternion())), fl * 0.36);
    const a = acc[s]; a[0] += ropeD(hp); a[1] += ropeD(pm); a[2] = Math.max(a[2], ropeD(pm)); a[3]++; }
  await sleep(5);
}
for (const s of ['L', 'R']) { const a = acc[s]; log(`hand ${s}: wrist off rope ${(a[0] / a[3] * 100).toFixed(1)} cm, palm off rope mean ${(a[1] / a[3] * 100).toFixed(1)} cm max ${(a[2] * 100).toFixed(1)} cm`); }
w.__clockOn && w.__clockOn();
const showAll = () => { for (let o = u.g; o; o = o.parent) o.visible = true; u.g.traverse((o) => { o.visible = o.name === 'hitProxy' ? false : o.visible || o.isMesh || o.isGroup || o.isBone; if (o.isMesh) o.frustumCulled = false; }); };
showAll(); log('marionette drawn', u.g.visible, 'meshes', (() => { let n = 0; u.g.traverse((o) => { if (o.isMesh && o.visible) n++; }); return n; })());
for (const s of ['L', 'R']) {
  const H = u.marBones['hand' + s]; const hp = H.getWorldPosition(new T.Vector3());
  for (const [k, off] of [['a', new T.Vector3(0.35, 0.1, 0.25)], ['b', new T.Vector3(-0.3, 0.15, 0.3)]]) {
    C.fov = 40; C.updateProjectionMatrix(); C.position.copy(hp).add(off.multiplyScalar(s === 'L' ? 1 : -1).setY(Math.abs(off.y))); C.lookAt(hp); C.updateMatrixWorld(true);
    showAll(); shot('hand' + s + k, 480, 2.2);
  }
}
C.fov = 60; C.updateProjectionMatrix(); const sp = S.seat.getWorldPosition(new T.Vector3()); C.position.set(sp.x + 2.2, sp.y + 0.9, sp.z + 0.6); C.lookAt(sp.x, sp.y + 0.4, sp.z); C.updateMatrixWorld(true); showAll(); shot('whole', 560, 2.0);
log('DONE');
