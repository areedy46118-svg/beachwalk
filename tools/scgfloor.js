/* THE SCOURGER THROUGH THE FLOOR (2026-12-11, the owner: "make sure the knockdown and get up hes not clipping through the ground"):
 * the dev teleport to the temple, him stood on its floor, each move posed on the clip alone (what plays while he is down: his layers
 * are off then) at 40 moments, his skinned body's lowest point (every 3rd vertex, skinned on the CPU) and the axe's, against the
 * floor under him (m, minus = under it). The owner's saved clip and his own (`_scgOrig`) side by side. `&clips=sKnock,sRise` */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready && b.KING.u.kgMeasured); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u, M = u.model, T = b.THREE; b.setKingDown(true); window.requestAnimationFrame = () => 0;
const CL = (new URLSearchParams(location.search).get('clips') || 'idle,knockOut,getUp').split(',');
const p = u.g.position, fl = b.kFloorS ? b.kFloorS(p.x, p.z) : p.y; p.y = fl; u.g.updateMatrixWorld(true);
const body = [], axe = []; M.traverse((o) => { if (o.isSkinnedMesh) body.push(o); else if (o.isMesh && /axe/i.test(o.name)) axe.push(o); });
const all = [...new Set(Object.values(u.clips))], v = new T.Vector3();
const low = (list, skinned) => { let m = Infinity; for (const o of list) { const n = o.geometry.attributes.position.count; for (let i = 0; i < n; i += 3) { if (skinned) o.getVertexPosition(i, v); else v.fromBufferAttribute(o.geometry.attributes.position, i); v.applyMatrix4(o.matrixWorld); if (v.y < m) m = v.y; } } return m; };
log('floor', fl.toFixed(3), '| his y', p.y.toFixed(3), '| body meshes', body.length, '| axe', axe.length, axe.map((o) => o.name).join(','));
for (const nm of CL) {
  const a = u.clips[nm]; if (!a) { log(nm, 'none'); continue; }
  for (const [tag, clip] of [['saved', a.getClip()], ['his own', a.getClip()._scgOrig]]) {
    if (!clip) { log(nm, tag, '-'); continue; }
    const act = u.mixer.clipAction(clip), N = 40, B = [], X = [], HY = [];
    for (let k = 0; k <= N; k++) { for (const x of all) { x.enabled = false; x.setEffectiveWeight(0); } act.play(); act.enabled = true; act.setEffectiveWeight(1); act.time = clip.duration * k / N;
      for (const bd of u.mixer._bindings) { bd.buffer.fill(0, bd.valueSize, bd.valueSize * 2); bd.buffer.fill(1, bd.valueSize * 2, bd.valueSize * 3); }
      u.mixer.rawUpdate(0); M.updateMatrixWorld(true); for (const o of body) o.skeleton.update();
      B.push(Math.round((low(body, true) - fl) * 100)); if (k % 10 === 0) HY.push(Math.round((M.getObjectByName('Character1_Hips').getWorldPosition(v).y - fl) * 100)); X.push(Math.round((low(axe, false) - fl) * 100)); }
    act.stop(); if (tag !== 'saved') u.mixer.uncacheAction(clip);
    log(nm, '(' + clip.name + ')', tag, clip.duration.toFixed(2) + 's | body cm off the floor:', B.join(' '), '| lowest', Math.min(...B), '| axe lowest', Math.min(...X), '| hips cm up', HY.join(' '));
  }
}
