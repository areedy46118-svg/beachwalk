/* THE TOWER'S PAINT BY DISTANCE (2026-12-13): the island's tower at the game's lens from a spread of distances and sides, the
 * tower cropped out of each still and blown up to one size, so what changes from spot to spot is all that differs. Logs every
 * island texture's filters and size. &d=25,40,… &bear=90 &y=21 &fix=1 (try a filter in place: &min=ll|ln|nl|nn) */
const Q = new URLSearchParams(w.parent.location.search), TAG = Q.get('tag') || 'lt';
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true;
for (let i = 0; i < 90 * 60 && !b.state().introDone; i++) { b.frame(1); if (i % 20 === 0) await sleep(1); }
w.requestAnimationFrame = () => 0;
const C = b.camera, T = b.THREE || w.THREE;
C.position.set(4, 1.7, -1100); b.loadIsle();
for (let i = 0; i < 600 && !b.isleS().ready; i++) { b.frame(1); await sleep(100); }
const seen = new Set();
b.scene.traverse((o) => { if (!o.isMesh || !/^isle_(tower|gallery|house|Island)/.test(o.name)) return; for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap']) { const t = m[k]; if (!t || seen.has(t)) continue; seen.add(t); const im = t.image || {}; log('tex', o.name, k, (im.width || '?') + 'x' + (im.height || '?'), 'min', t.minFilter, 'mag', t.magFilter, 'mips', t.generateMipmaps, 'aniso', t.anisotropy); } });
const MIN = { ll: 1008, ln: 1007, nl: 1005, nn: 1004 }[Q.get('min')];
if (MIN) for (const t of seen) { t.minFilter = MIN; t.needsUpdate = true; }
if (Q.get('aniso')) for (const t of seen) { t.anisotropy = +Q.get('aniso'); t.needsUpdate = true; }
const AX = { x: -4.5, y: 32, z: -1275 };
const ims = [];
for (const bear of (Q.get('bear') || '90,140').split(',').map(Number)) for (const d of (Q.get('d') || '22,30,40,55,75,100,140').split(',').map(Number)) {
  const a = bear * Math.PI / 180, x = AX.x + Math.sin(a) * d, z = AX.z + Math.cos(a) * d, y = +(Q.get('y') || 22);
  for (let i = 0; i < 30; i++) { C.position.set(x, y, z); C.lookAt(AX.x, AX.y, AX.z); C.updateMatrixWorld(true); b.frame(1); if (i % 10 === 0) await sleep(5); }
  C.position.set(x, y, z); C.lookAt(AX.x, AX.y, AX.z); C.updateMatrixWorld(true);
  b.lodBegin(); b.renderer.render(b.scene, C); b.lodEnd();
  // the tower's box on screen
  const v = new T.Vector3(); let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
  for (const [px, py, pz] of [[-3, 22, 0], [3, 22, 0], [-3, 44, 0], [3, 44, 0], [0, 22, -3], [0, 44, 3]]) { v.set(AX.x + px, py, AX.z + pz).project(C); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
  const cv = b.renderer.domElement, W = cv.width, H = cv.height;
  const sx = (x0 + 1) / 2 * W, sw = (x1 - x0) / 2 * W, sy = (1 - y1) / 2 * H, sh = (y1 - y0) / 2 * H;
  const o = document.createElement('canvas'); o.width = 160; o.height = 300; const g = o.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(cv, sx, sy, sw, sh, 0, 0, 160, 300); g.fillStyle = '#ff0'; g.font = '11px monospace'; g.fillText(bear + '° ' + d + 'm', 2, 12); g.fillText(Math.round(sh) + 'px', 2, 296);
  ims.push(o); log('view', bear, d, 'tower', Math.round(sw) + 'x' + Math.round(sh), 'px of', W + 'x' + H);
}
const S = document.createElement('canvas'); const per = 7; S.width = 160 * per; S.height = 300 * Math.ceil(ims.length / per); const sg = S.getContext('2d');
ims.forEach((o, i) => sg.drawImage(o, (i % per) * 160, Math.floor(i / per) * 300));
{ const d = S.toDataURL('image/jpeg', 0.9).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', TAG, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); }
log('DONE');
