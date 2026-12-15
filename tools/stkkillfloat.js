/* After the strong knight's scene, fought and killed as a game (dev off): what is left off the floor (2026-12-14, the owner's screenshot:
 * "make sure nothing is floating after killing him").
 *   PB_PORT=4266 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/stkkillfloat.js' <out> */
const Q = new URLSearchParams(location.search);
b.settings.devMode = false; b.fallbackLook = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
const step = w.__c13Step, cam = b.camera.position, black = (W) => +W.document.getElementById('blackout').style.opacity;
const grabW = (B, W, name, Wd = 480) => { const cc = B.stkS().cut && B.stkCamS() ? B.stkCamS() : B.camera; B.renderer.render(B.scene, cc); const src = B.renderer.domElement, c = W.document.createElement('canvas'); c.width = Wd; c.height = Math.round(Wd * src.height / src.width);
  const g = c.getContext('2d'); g.drawImage(src, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
w.document.getElementById('m-c13m').click();
let f = 0; for (; f < 60 * 90 && !(f > 5 && black(w) === 0); f++) { step(1); if (f % 4 === 0) await sleep(15); }
const u = b.stkS().u, P = u && u.g.position;
if (!u) { log('no knight'); log('DONE'); }
else {
  f = 0; b.keys.KeyW = true;
  for (; f < 60 * 25 && !b.stkS().cut; f++) { b.lookAt(P.x, P.y + 1.8, P.z); step(1); if (f % 4 === 0) await sleep(10); }
  b.keys.KeyW = false;
  log('scene', b.stkS().cut ? 'began' : 'NEVER BEGAN');
  let mi = 0; while (b.stkS().cut && mi < 60 * 60) { step(1); mi++; if (mi % 3 === 0) await sleep(6); }
  log('scene over after', (mi / 60).toFixed(1), 's; Myles killed', b.MINO.killed, '| snapshot', JSON.stringify(b.stkLaughSnapS ? b.stkLaughSnapS() : null));
  try {
  for (let i = 0; i < 60 * 8; i++) { step(1); b.heal(); if (i % 4 === 0) await sleep(8); }   // (his laugh, and he comes for you)
  // THE FIGHT, as `stkFight` lands it: your blows on his plate piece by piece, you healed; then him finished
  const T = b.THREE, A = b.stkS().arm, order = [1, 0, 6, 5, 4];
  let mine = 0, cd = 0, tgt = 0;
  for (let f2 = 0; f2 < 60 * 90 && u.st.alive; f2++) {
    cd -= 1 / 60; const d = Math.hypot(P.x - cam.x, P.z - cam.z);
    if (d > 2.9) { const nx = cam.x + (P.x - cam.x) / d * 3.0 / 60, nz = cam.z + (P.z - cam.z) / d * 3.0 / 60; if (b.c13CourtAt(nx, nz) !== null) { cam.x = nx; cam.z = nz; } }
    b.lookAt(P.x, P.y + 1.8, P.z);
    if (cd <= 0 && d < 3.3 && u.st.atk < 0) {
      while (tgt < order.length && A.gone[order[tgt]]) tgt++;
      if ((tgt >= order.length || f2 > 60 * 45) && u.st.hp > 4) u.st.hp = 4;
      const i = tgt < order.length ? order[tgt] : 1, at = b.stkMidS(i, new T.Vector3());
      u.blow = u.blow || { off: new T.Vector3(), d: new T.Vector3(1, 0, 0), at: 0 }; u.blow.off.copy(at).sub(P); u.blow.at = performance.now(); u.blow.P = 0.3;
      b.lookAt(at.x, at.y, at.z); b.hurtMutantTest(u, 2, 0.3); mine++; cd = 0.6;
    }
    step(1); b.heal(); if (f2 % 6 === 0) await sleep(4);
  }
  log('fight: your blows', mine, '| alive', u.st.alive, '| pieces gone', A.gone.map((g) => (g ? 1 : 0)).join(''), '| Myles', b.MINO.killed ? 'dead' : 'ALIVE');
  const P0 = P.clone(), floor = (x, z) => { const f = b.c13CourtAt(x, z); return f === null ? P0.y : f; };
  const survey = (lab) => {
    b.scene.updateMatrixWorld(true); const out = [], bx = new T.Box3(), c = new T.Vector3();
    b.scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.name === 'hitProxy' || /cpropProxy/.test(o.name)) return;
      for (let q = o; q; q = q.parent) if (!q.visible) return;
      const mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && mt.transparent && mt.opacity < 0.05) return; if (mt && mt.blending === T.AdditiveBlending) return;
      try { if (o.isSkinnedMesh) { o.computeBoundingBox(); bx.copy(o.boundingBox).applyMatrix4(o.matrixWorld); } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); } } catch (e) { return; }
      bx.getCenter(c); if (!(Math.abs(c.x) < 1e7) || Math.hypot(c.x - P0.x, c.z - P0.z) > 10) return;
      const sz = bx.getSize(new T.Vector3()); if (Math.max(sz.x, sz.z) > 5 || sz.y > 4) return;
      const gap = bx.min.y - floor(c.x, c.z); if (gap < 0.12) return;
      const path = []; for (let q = o; q && q !== b.scene && path.length < 6; q = q.parent) path.push(q.name || q.type);
      out.push({ gap, o, c: c.clone(), s: gap.toFixed(2) + ' m  ' + path.join(' < ') + '  @' + (c.x - P0.x).toFixed(1) + ',' + (c.z - P0.z).toFixed(1) + (o.isSkinnedMesh ? ' SKINNED' : '') + ' ' + sz.toArray().map((v) => v.toFixed(2)).join('x') });
    });
    out.sort((a, c2) => c2.gap - a.gap);
    log(lab, '| off the floor within 10 m:', out.length, '\n    ' + out.slice(0, 25).map((r) => r.s).join('\n    '));
    return out;
  };
  for (let i = 0; i < 60 * 3; i++) { step(1); b.heal(); if (i % 6 === 0) await sleep(4); }
  survey('3 s dead');
  for (let i = 0; i < 60 * 6; i++) { step(1); b.heal(); if (i % 6 === 0) await sleep(4); }
  const out = survey('9 s dead');
  // stills: from you, and at each of the highest
  const G = cam.clone(); grabW(b, w, 'kf_you');
  const seen = []; for (const r of out) { if (seen.some((q) => q.distanceTo(r.c) < 1.2) || seen.length >= 4) continue; seen.push(r.c);
    cam.set(r.c.x + 2.2, floor(r.c.x, r.c.z) + 1.5, r.c.z + 2.2); b.lookAt(r.c.x, r.c.y, r.c.z); step(1); grabW(b, w, 'kf_float' + (seen.length - 1)); }
  cam.copy(G); b.lookAt(P0.x, P0.y, P0.z); step(1); grabW(b, w, 'kf_him');
  // his bones, highest first, and every skinned mesh's vertices near him by height (a raised arm, the maul held up, on a body lying down)
  { const bh = []; u.model.traverse((o) => { if (o.isBone) { const v = o.getWorldPosition(new T.Vector3()); bh.push([v.y - floor(v.x, v.z), o.name, v]); } });
    bh.sort((x, y) => y[0] - x[0]); log('his bones, highest:', bh.slice(0, 8).map((x) => x[1] + ' ' + x[0].toFixed(2) + ' @' + (x[2].x - P0.x).toFixed(1) + ',' + (x[2].z - P0.z).toFixed(1)).join(' | '));
    const hi = []; b.scene.traverse((o) => { if (!o.isSkinnedMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return;
      const Pa = o.geometry.attributes.position, v = new T.Vector3(); let top = -9, at = null;
      for (let i = 0; i < Pa.count; i += 2) { v.fromBufferAttribute(Pa, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (Math.hypot(v.x - P0.x, v.z - P0.z) > 6) continue; const g = v.y - floor(v.x, v.z); if (g > top) { top = g; at = v.clone(); } }
      if (at) hi.push((o.name || '?') + ' < ' + (o.parent && o.parent.name) + ' top ' + top.toFixed(2) + ' @' + (at.x - P0.x).toFixed(1) + ',' + (at.z - P0.z).toFixed(1)); });
    log('skinned meshes within 6 m, highest vertex above the floor:', hi.join(' | ')); }
  const hc = new T.Vector3(); { const hb = u.model.getObjectByName('mixamorigHips') || u.model.getObjectByName('Hips'); (hb || u.g).getWorldPosition(hc); }
  for (const [k, a2] of [[0, 0], [1, 1.57], [2, 3.14], [3, 4.71]]) { cam.set(hc.x + Math.sin(a2) * 3.4, floor(hc.x, hc.z) + 1.3, hc.z + Math.cos(a2) * 3.4); b.lookAt(hc.x, floor(hc.x, hc.z) + 0.6, hc.z); step(1); grabW(b, w, 'kf_round' + k); }
  log('DONE');
  } catch (e) { log('FAILED here', String(e.stack).slice(0, 600)); log('DONE'); }
}
