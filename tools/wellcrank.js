/* THE WELL'S CRANK AS IT TURNS (2026-12-12, the owner, his shot from under the roof after the bucket is let down: "fix this rope
 * after its let down" — the coil hanging in the air over the axle). The crank turned as the let-down turns it, step by step: where
 * the drum's centre is (model frame), against the coil's and the hanging rope's top; and stills from under the roof, as in his shot.
 *   PB_PORT=4243 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/wellcrank.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
for (let i = 0; i < 300 && !(b.state && b.state().started); i++) { b.frame(1); await sleep(50); }
const G = b.wellGS(), T = b.THREE, C = b.camera, P0 = G.getWorldPosition(new T.Vector3());
C.position.set(P0.x + 4, 1.7, P0.z); b.camBaseY = 1.7;
for (let i = 0; i < 900 && !b.wellPartsS().crank; i++) { b.frame(1); await sleep(30); }
const W = b.wellPartsS();
w.requestAnimationFrame = () => 0;
const root = G.children.find((c) => { let f = false; c.traverse((o) => { if (o === W.rope) f = true; }); return f; });
const M = new T.Matrix4(), v = new T.Vector3();
const centre = (obj, near) => { root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(); let sy = 0, sz = 0, n = 0, x0 = 1e9, x1 = -1e9;
  obj.traverse((o) => { if (!o.isMesh) return; M.multiplyMatrices(inv, o.matrixWorld); const P = o.geometry.attributes.position, ix = o.geometry.index, ids = ix ? Array.from(new Set(ix.array)) : [...Array(P.count).keys()];
    for (const i of ids) { v.fromBufferAttribute(P, i).applyMatrix4(M); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); if (near === undefined || Math.abs(v.x - near) < 0.06) { sy += v.y; sz += v.z; n++; } } });
  return n ? { y: sy / n, z: sz / n, x0, x1, n } : null; };
const coil = centre(W.rope), xm = (coil.x0 + coil.x1) / 2;
log('coil centre y', coil.y.toFixed(3), 'z', coil.z.toFixed(3), 'x', coil.x0.toFixed(3) + '..' + coil.x1.toFixed(3));
const rot0 = W.crank.rotation.x, rows = [];
for (const a of [0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 6.0, 9.0]) { W.crank.rotation.x = rot0 + a; const c = centre(W.crank, xm); rows.push('turn ' + a.toFixed(1) + ': drum y ' + c.y.toFixed(3) + ' z ' + c.z.toFixed(3)); }
log(rows.join(' | '));
log('crank pivot (model): node pos', W.crank.position.toArray().map((x) => x.toFixed(3)).join(','), 'child0 pos', W.crank.children[0] && W.crank.children[0].position.toArray().map((x) => x.toFixed(3)).join(','), 'rot', W.crank.rotation.toArray().slice(0, 3).map((x) => (+x).toFixed(2)).join(','), 'parent', W.crank.parent && W.crank.parent.name);
log('WELL_CRANK turn as the let-down turns it', (2.4 * (b.WELL_CRANK_TS || 0)).toFixed(2));
const tile = (lab, W0 = 200) => { const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W0; c.height = Math.round(W0 * src.height / src.width);
  const g = c.getContext('2d'); g.filter = 'brightness(1.8)'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none';
  g.fillStyle = '#ff0'; g.font = '10px monospace'; g.fillText(lab, 3, 11); return c; };
const sheet = (name, tiles, cols) => { const tw = tiles[0].width, th = tiles[0].height, c = document.createElement('canvas'); c.width = cols * tw; c.height = Math.ceil(tiles.length / cols) * th;
  const g = c.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, ((i / cols) | 0) * th));
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };

/* stills from under the roof, as in his shot: before the let-down, and after it (the crank 14.4 rad round, the rope let down) */
const shots = [];
for (let o = W.crank; o; o = o.parent) o.visible = true;
const under = (lab) => { G.updateMatrixWorld(true); const cw = W.crank.getWorldPosition(new T.Vector3());
  log('still', lab, 'crank at', cw.toArray().map((x) => x.toFixed(2)).join(','), 'well at', P0.toArray().map((x) => x.toFixed(2)).join(','), 'cam was', C.position.toArray().map((x) => x.toFixed(1)).join(','));
  C.position.set(cw.x + 0.9, cw.y - 0.55, cw.z + 0.6); C.lookAt(cw.x, cw.y, cw.z); C.updateMatrixWorld(true); C.fov = 60; C.updateProjectionMatrix();
  b.renderer.render(b.scene, C); shots.push(tile(lab, 400)); };
W.crank.rotation.x = rot0; under('before');
if (b.wellBucketDown) b.wellBucketDown();
W.crank.rotation.x = rot0 + 14.4; under('let down');
W.crank.rotation.x = rot0 + 14.4 + 1.3; under('let down +1.3');
sheet('rope', shots, 3);
W.crank.rotation.x = rot0;
log('DONE');
