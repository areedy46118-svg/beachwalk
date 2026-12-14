/* (2026-12-13) the young one in the catacombs, eating, close: the game's own unit (`babyUnit`), its leg (`babyHoldLeg`), its fingers
 * (`life.grip`). The camera put near it (dev mode: it never wakes to you), whole frames run, then stills from round it of the scene.
 *   PB_PORT=4247 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/babygame.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
const RB = b.ROOM_BACK.cat; RB.load();
for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
RB.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(15); }
const u = b.babyUnit, T = b.THREE, C = b.camera;
// go to it
for (let i = 0; i < 400 && !(u.model && u.baby && u.baby.leg); i++) { const p = u.g.position; C.position.set(p.x + 2.2, p.y + 1.5, p.z + 2.2); b.camBaseY = C.position.y; b.lookAt(p.x, p.y + 0.5, p.z); b.frame(1); await sleep(20); }
log('baby model', !!u.model, 'leg', !!(u.baby && u.baby.leg), 'mode', u.baby && u.baby.mode, 'mouth bones', u.baby && u.baby.mouth ? u.baby.mouth.length : 0, 'grip', u.life && u.life.grip, 'awake', u.st.awake);
w.__babyDbg = {};
const R = b.renderer, W = 420; const cv = document.createElement('canvas'); cv.width = W; cv.height = W; const g2 = cv.getContext('2d');
const pic = (name) => { g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, W); const d = cv.toDataURL('image/jpeg', 0.86).split(',')[1], n = Math.ceil(d.length / 6000);
  for (let i = 0; i < n; i++) log('[IMG] ' + name + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000)); };
for (const wait of [30, 70]) {
  for (let i = 0; i < wait; i++) { const p = u.g.position; C.position.set(p.x + 2.0, p.y + 1.5, p.z + 2.0); b.camBaseY = C.position.y; b.lookAt(p.x, p.y + 0.5, p.z); b.frame(1); await sleep(16); }
  w.requestAnimationFrame = () => 0;
  u.g.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(u.model), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
  const yaw = u.g.rotation.y, fw = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), sd = new T.Vector3(fw.z, 0, -fw.x);
  const D = w.__babyDbg; log('t+' + wait, 'D', D.D && D.D.map((x) => x.toFixed(2)).join(','), 'mouth', D.mouth && D.mouth.map((x) => x.toFixed(2)).join(','));
  const look = D.mouth ? new T.Vector3(...D.mouth).add(new T.Vector3(0, -0.12, 0)) : c.clone(); const r = 0.95;
  let vis = 0, nm = 0; u.model.traverse((o) => { if (o.isMesh) { nm++; o.frustumCulled = false; if (o.visible) vis++; } }); log('model meshes', nm, 'visible', vis, 'model visible', u.model.visible, 'g visible', u.g.visible, 'in scene', !!u.g.parent);
  const hl = new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.6); b.scene.add(hl);
  const cam = new T.PerspectiveCamera(40, 1, 0.02, 80);
  for (const [nm, d] of [['front', fw], ['side', sd], ['fq', fw.clone().add(sd).normalize()], ['side2', sd.clone().negate().add(fw.clone().multiplyScalar(0.4)).normalize()]]) {
    cam.position.copy(look).addScaledVector(d, r).add(new T.Vector3(0, 0.1, 0)); cam.lookAt(look); cam.updateMatrixWorld(true);
    R.render(b.scene, cam); pic('bg_' + wait + '_' + nm);
  }
  b.scene.remove(hl);
  w.requestAnimationFrame = (f) => setTimeout(f, 16); b.animate && b.animate();
}
log('DONE');
