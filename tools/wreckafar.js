/* THE WRECK FROM A LONG WAY OFF (2026-12-10, the owner, a still from the spawn with her on the horizon: "make sure the ships
 * textures dont look all weird from afar i feel like they stick out too much its not a natural sight of a boat"). From
 * `&d=` metres up the beach from her (default 170,120,80,45): the view as you walk (the game's own frame), the same through a
 * long lens, and the long lens again with the far detail off (`lodOn(false)`) — and her mean colour against the sea and sky
 * beside her, which is what "sticks out" is. `&tag=`.
 * PB_PORT=4227 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/wreckafar.js&tag=before' <out> */
const Q = new URLSearchParams(location.search), TAG = Q.get('tag') || 'wk';
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
await sleep(4000);
b.settings.devMode = true;
const C = b.camera, cv = b.renderer.domElement, rq = w.requestAnimationFrame.bind(w);
const hold = async (z, ms, fov) => { let on = true; const f = () => { if (!on) return; C.position.set(10, 1.7, z); b.camBaseY = 1.7; b.lookAt(b.SHIP_X, 2.6, b.SHIP_Z); if (fov) { C.fov = fov; C.updateProjectionMatrix(); } rq(f); }; rq(f); await sleep(ms); on = false; };
const patch = (x0, y0, x1, y1) => { const c = w.document.createElement('canvas'); c.width = 48; c.height = 32; const g = c.getContext('2d'); g.drawImage(cv, cv.width * x0, cv.height * y0, cv.width * (x1 - x0), cv.height * (y1 - y0), 0, 0, 48, 32); const d = g.getImageData(0, 0, 48, 32).data; let r = 0, gg = 0, bb = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; } const n = d.length / 4; return [r / n, gg / n, bb / n].map((v) => v.toFixed(0)).join(','); };
for (const d of (Q.get('d') || '170,120,80,45').split(',').map(Number)) {
  const z = b.SHIP_Z + d;
  await hold(z, 2500, 0); shot(`${TAG}-${d}-walk`, 640);
  await hold(z, 1200, 22);
  // her hull in the middle of the lens, and the sea / sky / sand just off her
  shot(`${TAG}-${d}-lens`, 640);
  if (b.lodOn) { b.lodOn(false); await hold(z, 500, 22); shot(`${TAG}-${d}-lens-nolod`, 640); b.lodOn(true); }
  const L = b.lodS && b.lodS(); if (L) { const lv = {}; for (const e of L.list) { let o = e.m, ship = false; while (o) { if (o === b.shipwreck) ship = true; o = o.parent; } if (ship) lv[e.cur] = (lv[e.cur] || 0) + 1; } log('   her meshes by far level', JSON.stringify(lv)); }
  C.fov = b.settings.fov; C.updateProjectionMatrix();
}
