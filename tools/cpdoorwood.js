/* THE FIRST CASTLE'S "DOOR" WOOD (2026-12-12): its props are kept 1.5 m off anything in the farmers' doors' own materials from 0.3 to
 * 2.3 m up (`cpFeatNear` in `CP_SITE_DEFS.fort.avoid`), and the map (`cpMap`) shows that refusing the wall strip all round the street.
 * Every vertex of those materials, in the castle's frame: its height over the court's floor at that spot (histogram), how many meshes,
 * the meshes by name and height span; and a map — gold the farmers' doors (`farmDoors`), wood under 1.0 m over the floor cyan (a door
 * reaches the floor), wood that starts higher magenta (a window, a shutter, a sign).
 *   PB_PORT=4266 PB_WAIT=360 sh tools/probe.sh 'evalFile&f=/tools/cpdoorwood.js' <out> */
const T = b.THREE;
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.introDone = true; b.started = true; b.loadCastleProps(); b.loadFort();
for (let i = 0; i < 1500 && !b.fortState().ready; i++) { b.frame(1); await sleep(30); } b.placeInFort();
let site = null; for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(16); site = b.CP.sites.fort; if (site && site.built) break; }
const D = b.CP_SITE_DEFS.fort, Wd = D.group(), X = D.X(), Y = D.Y(), Z = D.Z(), mats = b.CP.fortDoorMats;
log('door mats', mats && [...mats].join(','));
Wd.updateMatrixWorld(true);
const inv = new T.Matrix4().copy(Wd.matrixWorld).invert(), v = new T.Vector3(), M = new T.Matrix4();
const hist = {}, meshes = [], pts = [];
Wd.traverse((o) => {
  if (!o.isMesh || !o.material || !mats || !mats.has(o.material.name) || !o.geometry.attributes.position) return;
  M.copy(inv).multiply(o.matrixWorld);
  const P = o.geometry.attributes.position; let lo = 1e9, hi = -1e9, n = 0;
  for (let i = 0; i < P.count; i += 3) {
    v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);
    const f = D.floor(v.x, v.z); const fl = f === null ? D.nominal() : f; const h = v.y - fl;
    lo = Math.min(lo, h); hi = Math.max(hi, h); n++;
    const k = Math.max(-1, Math.min(8, Math.floor(h * 2) / 2)); hist[k] = (hist[k] || 0) + 1;
    if (i % 9 === 0) pts.push([v.x - X, v.z - Z, h]);
  }
  meshes.push((o.name || '?') + ' ' + o.material.name + ' n' + n + ' h ' + lo.toFixed(1) + '..' + hi.toFixed(1));
});
log('meshes', meshes.length, '|', meshes.slice(0, 40).join(' ; '));
log('height over the floor (0.5 m bins): ', Object.keys(hist).sort((a, c) => a - c).map((k) => k + ':' + hist[k]).join(' '));
const W = D.walk(), sc = 6, cw = Math.ceil(W.gw * W.cell * sc), ch = Math.ceil(W.gh * W.cell * sc);
const c = w.document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
const px = (lx) => (lx - W.x0) * sc, pz = (lz) => (lz - W.z0) * sc;
for (let lz = W.z0; lz < W.z0 + W.gh * W.cell; lz += 0.5) for (let lx = W.x0; lx < W.x0 + W.gw * W.cell; lx += 0.5) {
  if (!D.open(X + lx, Z + lz, false)) continue; g.fillStyle = D.open(X + lx, Z + lz, true) ? '#3a4a3a' : '#2a2a35'; g.fillRect(px(lx), pz(lz), 0.5 * sc, 0.5 * sc);
}
for (const [lx, lz, h] of pts) { if (h < -0.5 || h > 3) continue; g.fillStyle = h < 1.0 ? '#22ddff' : '#ff33cc'; g.fillRect(px(lx) - 1, pz(lz) - 1, 2, 2); }
const fd = b.fortDbg && b.fortDbg.farmDoors; if (fd) for (const d of fd) { g.strokeStyle = '#ffcc33'; g.beginPath(); g.arc(px(d.cx), pz(d.cz), 1.2 * sc, 0, 7); g.stroke(); }
const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', 'doorwood', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
log('DONE');
