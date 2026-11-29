/* (do the gate farmers stand there, drawn, when you WALK up from the start at a run without waiting on loads — 2026-11-28 "didnt spawn") */
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, t0 = performance.now();
// at 8 m/s down the beach from where you start to the gate (the real loop running, no waiting on the far rest)
let z = C.position.z;
while (z > -470) { z -= 8 / 30; C.position.set(9, 1.7, z); b.camBaseY = 1.7; await sleep(33); }
for (let i = 0; i < 60; i++) await sleep(33);
const G = b.GATE_FARMS;
log(`walked to the gate in ${((performance.now() - t0) / 1000).toFixed(1)} s | built ${G.built} | ${G.units.map((u) => u.kindName + ': model ' + !!u.model + ' clips ' + (u.clips ? Object.keys(u.clips).length : 0) + ' visible ' + u.g.visible + ' tool ' + !!u.farmTool).join(' | ')}`);
// (2026-11-28, the third at the wall: where he stands, and a still from 16 m up the beach as you come — does he read as part of the place)
{ const u = G.units[2]; if (u) { const p = u.g.position; log('third:', u.kindName, 'at', p.x.toFixed(2), p.y.toFixed(2), p.z.toFixed(2), 'clip', u.cur && u.cur.getClip().name, 'awake', u.st.awake);
  w.requestAnimationFrame = () => 0; C.position.set(8.5, 1.7, p.z + 15); b.camBaseY = 1.7; b.lookAt(p.x, 1.2, p.z); for (let i = 0; i < 3; i++) b.step(1 / 60); b.lookAt(p.x, 1.2, p.z); b.renderer.render(b.scene, C); shot('third_far', 900, 1.4);
  C.position.set(p.x - 4, 1.7, p.z + 10.5); b.lookAt(p.x, 1.2, p.z); for (let i = 0; i < 3; i++) b.step(1 / 60); b.lookAt(p.x, 1.2, p.z); b.renderer.render(b.scene, C); shot('third_near', 900, 1.4); } }
log('DONE');
