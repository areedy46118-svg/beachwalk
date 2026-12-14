/* HENRY ON THE BUNKER'S MONITOR (2026-12-13, the owner: "show henry sitting in his cell on camera right here then add a little camera in
 * the cell. make it top corner of the cell like a surveillance cam"). Into the bunker by its own hatch; &stage=survey lists its screen
 * meshes (the TV materials) with their world middles and sizes; &stage=shot stands where the owner stood and stills the monitor.
 *   PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/henrycam.js&stage=survey' <out> */
const Q = new URLSearchParams(location.search), STAGE = Q.get('stage') || 'survey';
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
for (let i = 0; i < 600 && !b.state().introDone; i++) { b.frame(1); await sleep(20); }
b.enterBunker();
for (let i = 0; i < 900 && !b.state().inBunker; i++) { b.frame(1); await sleep(15); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(10); }
const shots = [];
const T = b.THREE, G = b.bunkerHome.group; G.updateMatrixWorld(true);
log('in the bunker', !!b.state().inBunker, 'cam', b.camera.position.toArray().map((v) => v.toFixed(2)).join(','));
if (STAGE === 'survey') {
  const rows = [];
  G.traverse((o) => { if (!o.isMesh) return; const ms = [].concat(o.material).map((m) => m && m.name).join('+'); if (!/TV|Screen|Comput|Pult/i.test(ms)) return;
    const bb = new T.Box3().setFromObject(o), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()), lc = G.worldToLocal(c.clone());
    rows.push(`${o.name} [${ms}] local ${lc.x.toFixed(2)},${lc.y.toFixed(2)},${lc.z.toFixed(2)} size ${sz.x.toFixed(2)}x${sz.y.toFixed(2)}x${sz.z.toFixed(2)} tris ${o.geometry.index ? o.geometry.index.count / 3 : 0}`); });
  for (const r of rows) log(r);
  log('group rot', G.rotation.y.toFixed(3), 'pos', G.position.toArray().map((v) => v.toFixed(2)).join(','));
}
const SW = +(Q.get('w') || 480);
const still = (lab) => { b.renderer.render(b.scene, b.camera); const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = SW; c.height = Math.round(SW * src.height / src.width); const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height); if (!Q.get('clean')) { g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(lab, 6, 15); } shots.push(c); };
const faceOf = (name) => { const o = G.getObjectByName(name); if (!o) return null; o.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(o), c = bb.getCenter(new T.Vector3()); const nA = o.geometry.attributes.normal, n = new T.Vector3();
  for (let i = 0; i < nA.count; i++) n.add(new T.Vector3().fromBufferAttribute(nA, i)); n.transformDirection(o.matrixWorld).normalize(); return { o, c, n, bb }; };
if (STAGE === 'cam') {
  let H = null; for (let i = 0; i < 1500; i++) { b.frame(1); await sleep(15); H = b.henryCamS(); if (H && H.n > 3) break; }
  if (!Q.get('clean')) { const rt = H.rt, W2 = rt.width, H2 = rt.height, px = new Uint8Array(W2 * H2 * 4); b.renderer.readRenderTargetPixels(rt, 0, 0, W2, H2, px);
    let mx = 0, sum = 0; for (let i = 0; i < px.length; i += 4) { const l = (px[i] + px[i + 1] + px[i + 2]) / 3; mx = Math.max(mx, l); sum += l; }
    log('raw feed: mean', (sum / (W2 * H2)).toFixed(1), 'max', mx, '| cam fov', H.cam.fov, 'pos', H.cam.getWorldPosition(new T.Vector3()).toArray().map((v) => v.toFixed(1)).join(','));
    const c = w.document.createElement('canvas'); c.width = W2; c.height = H2; const g = c.getContext('2d'), im = g.createImageData(W2, H2);
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const si = ((H2 - 1 - y) * W2 + x) * 4, di = (y * W2 + x) * 4; for (let k = 0; k < 3; k++) im.data[di + k] = Math.min(255, px[si + k] * 4); im.data[di + 3] = 255; }
    g.putImageData(im, 0, 0); const big = w.document.createElement('canvas'); big.width = 480; big.height = 360; const g2 = big.getContext('2d'); g2.imageSmoothingEnabled = false; g2.drawImage(c, 0, 0, 480, 360); g2.fillStyle = '#ff0'; g2.fillText('raw feed x4', 6, 14); shots.push(big); }
  log('feed frames', H && H.n, '| screen', !!(H && H.screen), '| camera in the cell', !!(H && H.model), '| dungeon ready', b.dunS().ready, '| errors?', H && H.err);
}
if (STAGE === 'shot' || STAGE === 'cam') {
  w.requestAnimationFrame = () => 0;
  for (const nm of (Q.get('names') || (STAGE === 'cam' ? 'henryCamScreen' : 'TvArmored2_TvScreens_0,TVAVG01_01_TvScreens_0,TVScreenBig01_1_TvScreens_0')).split(',')) {
    const F = faceOf(nm); if (!F) { log('no', nm); continue; }
    log(nm, 'middle', F.c.toArray().map((v) => v.toFixed(2)).join(','), 'normal', F.n.toArray().map((v) => v.toFixed(2)).join(','));
    for (const dd of (Q.get('dd') ? Q.get('dd').split(',').map(Number) : STAGE === 'cam' ? [0.9, 1.6, 2.8] : [1.3, 2.6])) { b.camera.position.copy(F.c).addScaledVector(F.n, dd); b.camera.position.y += +(Q.get('dy') || 0.15); b.lookAt(F.c.x, F.c.y, F.c.z); b.camera.updateMatrixWorld(true); still(nm + ' ' + dd); }
  }
  if (STAGE === 'cam' && !Q.get('clean')) { const D = b.dunS(), W = D.w, H = b.henryCamS(); W.visible = true; W.updateMatrixWorld(true);
    const lp = b.lightPool; b.dunLampsS && b.dunLampsS().forEach((d, i) => { if (i < 2) { d.L.getWorldPosition(lp[i].position); lp[i].color.copy(d.L.color); lp[i].intensity = d.base * 1.5; lp[i].distance = d.L.distance; lp[i].decay = d.L.decay; } });
    for (const [px, py, pz, lx, ly, lz] of [[-1.4, 0.3, 0.6, 0.48, 1.47, -3.07], [-0.9, 1.2, -1.2, -2.1, -0.72, 1.25]]) { const at = W.localToWorld(new T.Vector3(px, py, pz)), lk = W.localToWorld(new T.Vector3(lx, ly, lz)); b.camera.position.copy(at); b.camera.lookAt(lk); b.camera.updateMatrixWorld(true); still('in the cell ' + px + ',' + pz); } }
  if (shots.length) { const cols = Q.get('clean') ? 1 : 2, tw = shots[0].width, th = shots[0].height, cv = w.document.createElement('canvas'); cv.width = cols * tw; cv.height = Math.ceil(shots.length / cols) * th;
    const g = cv.getContext('2d'); shots.forEach((c, i) => g.drawImage(c, (i % cols) * tw, ((i / cols) | 0) * th));
    const d = cv.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000);
    for (let i = 0; i < n; i++) console.log('[PBIMG]', 'hc', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); }
}
log('DONE');
