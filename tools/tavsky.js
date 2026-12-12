/* THE TAVERN'S HIGH WINDOWS (2026-12-12, the owner: "make sure the ceiling tavern windows look good too they should look real and seamless"):
 * the keep's sky captured as on the way in (`tavVistaCaptureS`), then each skylight in the vault from the floor under it — a long lens on
 * the glass and its edges, and a wide view — and the vault from the window's sill. &nocap=1: without the capture (the painted sky).
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavsky.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
const Q = new URLSearchParams(location.search);
if (!Q.get('nocap')) b.tavVistaCaptureS();
b.settings.devMode = true; w.__clockOn();
const T = b.THREE, C = b.camera, X = -6000, Y = 800, Z = 12000, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, Y + 10), fl = typeof fl0 === 'number' ? fl0 : fl0.f, R = b.renderer;
const G = b.scene.getObjectByName('tavMoon'); const skies = [];
G.updateMatrixWorld(true); G.traverse((o) => { if (o.isMesh && o.renderOrder === 1) { o.geometry.computeBoundingSphere(); skies.push(o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)); } });
log('skylights', skies.length, skies.map((v) => [(v.x - X).toFixed(1), (v.y - fl).toFixed(1), (v.z - Z).toFixed(1)].join(',')).join(' | '), '| captured', b.tavVistaS ? 'y' : '-');
w.requestAnimationFrame = () => 0;
const look = (nm, px, py, pz, t, fov) => { C.fov = fov; C.updateProjectionMatrix(); C.position.set(px, py, pz); C.lookAt(t.x, t.y, t.z); C.updateMatrixWorld(true); w.__adv && 0; R.render(b.scene, C); shot(nm, 560, 1.0); };
skies.forEach((v, i) => { look('sky' + i + '_tele', v.x + 1.5, fl + 1.7, v.z + 2.0, v, 24); look('sky' + i + '_wide', v.x + 3.0, fl + 1.7, v.z + 4.5, v, 75); });
if (skies[0]) {   // the first one again: without its shaft, without its glass, without its halo
  const v = skies[0], hideBy = (ro, on) => G.traverse((o) => { if (o.isMesh && o.renderOrder === ro) o.visible = on; });
  for (const [nm, ro] of [['noshaft', 5], ['noglass', 1], ['nohalo', 3]]) { hideBy(ro, false); look('sky0_' + nm, v.x + 1.5, fl + 1.7, v.z + 2.0, v, 24); hideBy(ro, true); }
  const ros = new Set(); G.traverse((o) => { if (o.isMesh) ros.add(o.renderOrder + ':' + o.material.type + (o.material.side === 1 ? 'B' : '')); }); log('tavMoon meshes', [...ros].join(' '));
}
if (skies[0]) look('vault_from_sill', X - 1.4, fl + 1.9, Z - 13.3, skies[0], 75);
log('DONE');
