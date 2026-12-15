/* THE ISLAND'S AIR (2026-12-14, the owner: "a low fog across all the water around the island … as you look out over the ocean there is a
 * cinematic low fog", "make sure you can see lightning in the skybox around the island … cinematic"). Stills from the owner's spots on the
 * island and out from the pier's end, each with and without the sea fog (`keepLife.seaFog`), and a strike put in front of you, caught at
 * its first pulse and at a restrike.
 *   PB_PORT=4215 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/keepviews.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 240; i++) { b.frame(1); await sleep(10); }
const T = b.THREE, KX = -6000, KY = 800, KZ = 6000, C = b.camera, R = b.renderer;
const W0 = +(Q.get('px') || 960);
const grab = (name) => { const src = R.domElement, c = w.document.createElement('canvas'); c.width = W0; c.height = Math.round(W0 * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
const L = b.keepLifeState(); log('seaFog', !!(L && L.seaFog), L && L.seaFog ? L.seaFog.geometry.instanceCount : 0);
C.aspect = 2000 / 1090; C.updateProjectionMatrix();
const spot = (x, y, z, yaw, pitch) => { C.position.set(KX + x, KY + y + 1.62, KZ + z); b.camBaseY = C.position.y; b.look(yaw, pitch); };
const views = [['spot3', -6.2, -0.14, 28.89, 1.52, -0.04], ['spot2', -2.4, -0.11, 33.88, -1.60, -0.06], ['pierOut', -5.4, -0.06, 34.4, Math.PI, -0.03], ['pierWest', -5.4, -0.06, 34.4, Math.PI / 2 + 0.4, -0.03]];
for (const [nm, x, y, z, yaw, p] of (Q.get('views') === '0' ? [] : views)) {
  spot(x, y, z, yaw, p);
  for (let i = 0; i < 6; i++) { b.frame(1); spot(x, y, z, yaw, p); }
  C.aspect = 2000 / 1090; C.updateProjectionMatrix(); R.render(b.scene, C); grab(nm);
  if (L && L.seaFog && Q.get('ab') !== '0') { L.seaFog.visible = false; R.render(b.scene, C); grab(nm + '_nofog'); L.seaFog.visible = true; }
}
// a strike in front, out at sea past the pier's end
spot(-5.4, -0.06, 34.4, Math.PI, 0.02);
for (const [lab, at] of (Q.get('bolts') === '0' ? [] : [['bolt0', 0.03], ['bolt1', 0.2]])) {
  b.frame(1);
  b.boltStrike(new T.Vector3(0.15, 0.13, 1), 0.35, 3.0);
  const t0 = performance.now(); let f = 0;
  while ((performance.now() - t0) / 1000 < at && f < 200) { b.frame(1); spot(-5.4, -0.06, 34.4, Math.PI, 0.02); f++; await sleep(4); }
  C.aspect = 2000 / 1090; C.updateProjectionMatrix(); R.render(b.scene, C); grab(lab);
  log(lab, 'line', b.skyUniforms ? b.skyUniforms.uBoltLine.value.toFixed(2) : '?', 'frames', f);
  for (let i = 0; i < 120; i++) { b.frame(1); await sleep(4); }
}
// (2026-12-14, the wisps) the fog cards alone over black, and how many lie at each range from the pier's end
if (Q.get('alone') === '1' && L && L.seaFog) {
  spot(-5.4, -0.06, 34.4, Math.PI, -0.03); for (let i = 0; i < 3; i++) b.frame(1); spot(-5.4, -0.06, 34.4, Math.PI, -0.03);
  const A = L.seaFog.geometry.attributes.aC, S2 = L.seaFog.geometry.attributes.aS, cam = C.position, bins = [0, 0, 0, 0, 0], hs = [];
  for (let i = 0; i < L.seaFog.geometry.instanceCount; i++) {
    const dx = KX + A.getX(i) - cam.x, dz = KZ + A.getZ(i) - cam.z, d = Math.hypot(dx, dz);
    bins[d < 30 ? 0 : d < 60 ? 1 : d < 100 ? 2 : d < 200 ? 3 : 4]++;
    const fwd = new T.Vector3(); C.getWorldDirection(fwd); if ((dx * fwd.x + dz * fwd.z) / d > 0.7 && d < 120) hs.push(d.toFixed(0) + 'm:h' + S2.getY(i).toFixed(1) + ':w' + S2.getX(i).toFixed(0));
  }
  log('CARDS <30', bins[0], '<60', bins[1], '<100', bins[2], '<200', bins[3], 'more', bins[4], '| ahead <120 m', hs.slice(0, 14).join(' '));
  const keep = new Set([L.seaFog, L.mist]), hid = [];
  b.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible && !keep.has(o)) { hid.push(o); o.visible = false; } });
  const bg = b.scene.background; b.scene.background = new T.Color(0); const fg = b.scene.fog; b.scene.fog = null;
  C.aspect = 2000 / 1090; C.updateProjectionMatrix(); R.render(b.scene, C); grab('alone');
  spot(-5.4, -0.06, 34.4, Math.PI / 2 + 0.4, -0.03); R.render(b.scene, C); grab('aloneWest');
  hid.forEach((o) => (o.visible = true)); b.scene.background = bg; b.scene.fog = fg;
}
