/* DO THE TAVERN'S WINDOWS FLICKER (2026-12-12, the owner: "not flickering textures"): from each view, the frame rendered, the camera nudged
 * 2-3 mm, rendered again (twice) — every pixel that changed by more than a fifth is white in a diff still; clumps inside a surface are
 * faces fighting (z) or a map shimmering, thin lines along edges are only edges. Per view: how many pixels changed, and in which part.
 * Views: the window from the hall, the rail left/right, the sill up/left/right, the facade from outside, under a skylight.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavflick.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
b.tavVistaCaptureS(); b.settings.devMode = true; w.__clockOn();
for (let i = 0; i < 30; i++) w.__adv(1);
w.requestAnimationFrame = () => 0;
const T = b.THREE, C = b.camera, X = -6000, Y = 800, Z = 12000, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, Y + 10), fl = typeof fl0 === 'number' ? fl0 : fl0.f, R = b.renderer;
const rail = b.tavRailS(); if (rail) rail.bays[0].dead = true;
const G = b.scene.getObjectByName('tavMoon'); let sky0 = null; G.updateMatrixWorld(true); G.traverse((o) => { if (!sky0 && o.isMesh && o.renderOrder === 1) { o.geometry.computeBoundingSphere(); sky0 = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); } });
const W = 480, H = Math.round(W * R.domElement.height / R.domElement.width);
const grab = () => { R.render(b.scene, C); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(R.domElement, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
const send = (name, c) => { const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
const at = (px, py, pz, tx, ty, tz, fov) => { C.fov = fov; C.updateProjectionMatrix(); C.position.set(px, py, pz); C.lookAt(tx, ty, tz); C.updateMatrixWorld(true); };
const views = [
  ['hall_window', X - 1.4, fl + 1.7, Z - 8.5, X - 1.4, fl + 2.0, Z - 14, 75],
  ['rail_left', X - 0.43, fl + 1.7, Z - 12.7, X - 5, fl + 1.8, Z - 16, 75],
  ['rail_right', X - 0.43, fl + 1.7, Z - 12.7, X + 4, fl + 1.8, Z - 16, 75],
  ['sill_up', X - 2.4, fl + 1.9, Z - 13.35, X - 2.4, fl + 8, Z - 16, 75],
  ['sill_left', X - 2.4, fl + 1.9, Z - 13.35, X - 6, fl + 1.9, Z - 14.5, 75],
  ['sill_right', X - 2.4, fl + 1.9, Z - 13.35, X + 2, fl + 1.9, Z - 14.5, 75],
  ['outside', X - 1.4, fl + 2.5, Z - 22, X - 1.4, fl + 2.0, Z - 13, 60],
  ['outside_far', X + 6, fl + 1, Z - 40, X - 1.4, fl + 2.0, Z - 13, 50],
];
if (sky0) views.push(['skylight', sky0.x + 1.5, fl + 1.7, sky0.z + 2.0, sky0.x, sky0.y, sky0.z, 30]);
for (const [nm, px, py, pz, tx, ty, tz, fov] of views) {
  at(px, py, pz, tx, ty, tz, fov); const A = grab();
  at(px + 0.003, py + 0.002, pz - 0.002, tx, ty, tz, fov); const B2 = grab();
  at(px - 0.002, py - 0.001, pz + 0.003, tx, ty, tz, fov); const C2 = grab();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const out = g.createImageData(W, H);
  let n = 0; const q = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < W * H; i++) { const k = i * 4, d1 = Math.abs(A[k] - B2[k]) + Math.abs(A[k + 1] - B2[k + 1]) + Math.abs(A[k + 2] - B2[k + 2]), d2 = Math.abs(A[k] - C2[k]) + Math.abs(A[k + 1] - C2[k + 1]) + Math.abs(A[k + 2] - C2[k + 2]);
    const hot = Math.max(d1, d2) > 150; const v = hot ? 255 : (A[k] + A[k + 1] + A[k + 2]) / 9;
    out.data[k] = v; out.data[k + 1] = hot ? 40 : v; out.data[k + 2] = hot ? 40 : v; out.data[k + 3] = 255;
    if (hot) { n++; const x = i % W, y = (i / W) | 0; q[Math.min(2, (y * 3 / H) | 0) * 3 + Math.min(2, (x * 3 / W) | 0)]++; } }
  g.putImageData(out, 0, 0); send('flick_' + nm, c);
  log('VIEW', nm, '| changed', n, 'px of', W * H, '(' + (100 * n / (W * H)).toFixed(2) + '%) | by ninth (top-left → bottom-right)', q.join(' '));
}
log('DONE');
