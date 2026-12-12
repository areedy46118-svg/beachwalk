/* "FARMERS BODIES ARE STRETCHING WEIRD NOW" (2026-12-11, a still on the beach, readout feet 5.35, 0.00, -465.40: a dead farmer lying as a
 * long flat slab). On the open beach a fresh man of each kind (`&k=` a list, default every farmer kind in MUT_KINDS), killed by a heavy
 * mace blow and a kick: for 6 s the worst bone stretch (a bone's distance to its parent over its bind length), the skin's longest side,
 * and a still of him lying. `&w___jragNoClamp=1` etc. set window flags.
 *   PB_PORT=4227 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/farmstretch.js' <out> */
const Q = new URLSearchParams(location.search);
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = v === '1' ? true : v;
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
const C = b.camera, T = b.THREE || b.TB3;
const kinds = Q.get('k') ? Q.get('k').split(',') : Object.keys(b.MUT_KINDS || {}).filter((k) => /farm/i.test(k)).slice(0, 8);
log('kinds', kinds.join(','));
let X = 8, Z = -60;
for (let z = -60; z > -400; z -= 3) { let ok = true; for (let dx = -3; dx <= 3 && ok; dx += 0.5) for (let dz = -4; dz <= 4 && ok; dz += 0.5) if (b.beachGroundAt(8 + dx, z + dz) > 0.002) ok = false; if (ok) { Z = z; break; } }
w.__clockOn();
let prev = null, n = 0;
const v = new T.Vector3(), pw = new T.Vector3(), cw = new T.Vector3();
for (const KIND of kinds) for (const how of ['mace', 'kick']) {
  if (prev) { prev.g.visible = false; if (prev.rag && prev.rag.parts) for (const q of prev.rag.parts) { q.p.y -= 300; q.pp && (q.pp.y -= 300); } }
  let u; try { u = b.mutSpawnTest(X, Z - 1.75, KIND, 0); } catch (e) { log(KIND, 'spawn failed', e.message); continue; }
  prev = u;
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { C.position.set(X, 1.7, Z); b.camBaseY = 1.7; w.__adv(1); await sleep(10); }
  for (let i = 0; i < 20; i++) w.__adv(1);
  let sk = null; u.model.traverse((o) => { if (!sk && o.isSkinnedMesh) sk = o; });
  const bones = sk.skeleton.bones, bindL = bones.map((bn) => bn.position.length());
  const p = u.g.position, f = new T.Vector3(0.6, 0, 0.8).normalize();
  u.st.hp = 1; u.st.awake = true; u.lastHitMine = true;
  const put = () => { C.position.set(p.x + f.x * 1.6, p.y + 1.7, p.z + f.z * 1.6); b.camBaseY = C.position.y; b.lookAt(p.x, p.y + 1.1, p.z); };
  for (let i = 0; i < 10; i++) { put(); w.__adv(1); }
  if (how === 'mace') { const it = b.maceItem; b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it); for (let i = 0; i < 90 && u.st.alive; i++) { put(); if (i === 2) b.startDig(1); w.__adv(1); } }
  else { b.kickDirS(-f.x, -f.z); b.kickManS(u); }
  for (let i = 0; i < 120 && !u.rag; i++) w.__adv(1);
  let worst = 0, wn = '', ext = 0;
  for (let i = 0; i < 360; i++) {
    w.__adv(1);
    if (i % 10) continue;
    sk.updateMatrixWorld(true);
    bones.forEach((bn, k) => { if (!bn.parent || !bn.parent.isBone || bindL[k] < 1e-4) return; bn.getWorldPosition(cw); bn.parent.getWorldPosition(pw);
      const sc = bn.parent.getWorldScale(v).x; const r = cw.distanceTo(pw) / (bindL[k] * sc); if (r > worst) { worst = r; wn = bn.name.replace(/mixamorig|_\w+$/g, ''); } });
    const P = sk.geometry.attributes.position; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let q = 0; q < P.count; q += 23) { v.fromBufferAttribute(P, q); sk.applyBoneTransform(q, v); v.applyMatrix4(sk.matrixWorld); lo = [Math.min(lo[0], v.x), Math.min(lo[1], v.y), Math.min(lo[2], v.z)]; hi = [Math.max(hi[0], v.x), Math.max(hi[1], v.y), Math.max(hi[2], v.z)]; }
    ext = Math.max(ext, Math.hypot(hi[0] - lo[0], hi[2] - lo[2]));
  }
  log(`${KIND} ${how}: rag ${!!u.rag} jolt ${!!(u.rag && u.rag.jr)} | worst bone ${worst.toFixed(2)}x (${wn}) | skin span ${ext.toFixed(2)} m`);
  { const P = sk.geometry.attributes.position, m = new T.Vector3(); let c = 0; for (let q = 0; q < P.count; q += 23) { v.fromBufferAttribute(P, q); sk.applyBoneTransform(q, v); v.applyMatrix4(sk.matrixWorld); m.add(v); c++; } v.copy(m.multiplyScalar(1 / c)); }
  log('  lies at', v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(2));
  C.position.set(v.x + 1.4, v.y + 1.9, v.z + 1.4); b.camBaseY = C.position.y; b.lookAt(v.x, v.y, v.z); w.__adv(1);
  if (n < 6) { w.requestAnimationFrame = w.requestAnimationFrame; b.renderer.render(b.scene, C); shot(`fs_${KIND}_${how}`, 480, 1.4); }; n++;
}
log('DONE');
