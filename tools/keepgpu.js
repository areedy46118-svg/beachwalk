/* THE ISLAND'S SKY ON THE GPU (2026-12-12, the owner: "it is lagging very bad on the island"). At the owner's 3440×1440 (`&w=&h=`),
 * the loop frozen, each camera (`&cams=name:x:y:z:yaw:pitch;…`, keep-local) timed whole and without the storm dome, interleaved
 * seven times (a 1-pixel readPixels syncs the GPU; medians) — a single hide-and-time is noise. `&shot=tag` a still looking up.
 *   PB_PORT=4261 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/keepgpu.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 400; i++) { b.frame(1); await sleep(15); }
const KX = -6000, KY = 800, KZ = 6000, C = b.camera, R = b.renderer, gl = R.getContext(), px = new Uint8Array(4);
const W = +(Q.get('w') || 3440), H = +(Q.get('h') || 1440);
R.setPixelRatio(0.62); R.setSize(W, H, false); C.aspect = W / H; C.updateProjectionMatrix();
log('buffer', gl.drawingBufferWidth, 'x', gl.drawingBufferHeight);
window.requestAnimationFrame = () => 0;
const time = (n = 24) => { R.render(b.scene, C); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const ts = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); R.render(b.scene, C); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ts.push(performance.now() - t0); } ts.sort((a, c) => a - c); return ts[n >> 1]; };
const big = []; b.scene.traverse((o) => { if (o.visible && (o.isMesh || o.isPoints) && o.parent === b.scene) big.push(o); });
const kw = b.keepWorld; const kid = []; kw.traverse((o) => { if (o.isMesh && o.visible) kid.push(o); });
const byMat = new Map(); for (const o of kid) { const k = (Array.isArray(o.material) ? o.material[0] : o.material).name || o.name || '?'; if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(o); }
{ const o = byMat.get('Object_24'); if (o) { const m = o[0]; log('Object_24:', m.type, m.material.type, 'isKeepWater', m === (b.keepWaterG && b.keepWaterG()), 'verts', m.geometry.attributes.position.count, 'parent', m.parent && m.parent.name, 'uniforms', Object.keys(m.material.uniforms || {}).slice(0, 12).join(',')); } }
{ const odd = []; b.scene.traverse((o) => { if (!(o.isMesh || o.isPoints || o.isLine) || !o.material) return; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) { vis = false; break; } if (!vis) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m.transparent && (!m.depthWrite || o.renderOrder > 0)) odd.push((o.name || o.type) + '[' + (m.name || m.type) + ' dw ' + m.depthWrite + ' ro ' + o.renderOrder + ']'); });
  log('OPAQUE without depth or ordered late:', odd.length, odd.slice(0, 30).join(' ')); 
  const ks = b.keepSky; ks.geometry.computeBoundingSphere(); log('keepSky r', ks.geometry.boundingSphere.radius.toFixed(0), 'scale', ks.getWorldScale(new b.THREE.Vector3()).x.toFixed(2), 'far', C.far, 'depthTest', ks.material.depthTest);
  const kw2 = b.keepWaterG && b.keepWaterG(); if (kw2) log('keep sea transparent', kw2.material.transparent, 'depthWrite', kw2.material.depthWrite, 'ro', kw2.renderOrder); }
const cams = (Q.get('cams') || 'dock:-4:1.9:33:0:-0.05;beach:-6:1.6:20:1.5708:-0.1;sea:-8:1.7:30:2.4:-0.15').split(';').map((c) => c.split(':'));
for (const [nm, x, y, z, yaw, pit] of cams) {
  C.position.set(KX + +x, KY + +y, KZ + +z); b.look(+yaw, +pit); C.updateMatrixWorld(true);
  const ks = b.keepSky, on = [], off = [];
  for (let r = 0; r < 7; r++) { ks.visible = true; on.push(time(10)); ks.visible = false; off.push(time(10)); }
  ks.visible = true; const md = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  log(`CAM ${nm}: whole ${md(on).toFixed(2)} ms, without the sky ${md(off).toFixed(2)} ms -> the sky ${(md(on) - md(off)).toFixed(2)} ms`);
}
if (Q.get('shot')) { C.position.set(KX - 8, KY + 1.7, KZ + 30); b.look(2.4, 0.25); C.updateMatrixWorld(true); R.setSize(1280, 720, false); C.aspect = 1280 / 720; C.updateProjectionMatrix(); R.render(b.scene, C); await shot('sky_' + Q.get('shot')); }
