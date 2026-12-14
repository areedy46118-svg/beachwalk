/* WHERE THE ROUND WENT IN (2026-12-13, the owner: "if i shoot a farmer in the leg … theyre leg should get blown off or they receive the
 * impact from where they are shot"). On the open beach (`gunfeel.js`'s way), a fresh farmer 6 m off for each target bone: one round
 * he lives through (the bone the round read, the turn it put on that part, his hips' drop) and a still at the flinch's height; then
 * a round that kills (what came off: `u.gone`) and a still of the throw.  &old=1: `__gunWoundOff`.
 *   PB_PORT=4247 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/gunwound.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
const C = b.camera, T = b.THREE, Q = new URLSearchParams(w.parent.location.search), KIND = Q.get('k') || 'farmer1';
if (Q.get('old')) w.__gunWoundOff = true;
let X = 8, Z = -60;
for (let z = -60; z > -400; z -= 3) { let ok = true; for (let dx = -3; dx <= 3 && ok; dx += 0.5) for (let dz = -8; dz <= 4 && ok; dz += 0.5) if (b.beachGroundAt(8 + dx, z + dz) > 0.002) ok = false; if (ok) { Z = z; break; } }
w.__clockOn();
const SG = Q.get('gun') === 'sg', DIST = +(Q.get('d') || 6);
const it = SG ? b.shotgunItem : b.magnumItem; b.addToInventory(it); if (SG) { b.sgCh = [1, 1]; b.sgSpare = 40; } if (b.state().equipped !== it.name) b.toggleEquip(it);
for (let i = 0; i < 60; i++) w.__adv(1);
const hemi = new T.HemisphereLight(0xdfe6ff, 0x40362c, 2.2); b.scene.add(hemi);
const TARGETS = (Q.get('t') || 'LeftLeg,RightForeArm,LeftUpLeg,RightArm,Spine2,Head').split(',');
let prev = null;
const bone = (u, nm) => { let x = null; u.model.traverse((o) => { if (!x && o.isBone && new RegExp('(^|[_:]|rig)' + nm + '(_[a-z]+)?$').test(o.name)) x = o; }); return x; };
const mid = (bn) => { const a = bn.getWorldPosition(new T.Vector3()), ch = bn.children.find((c) => c.isBone); return ch ? a.lerp(ch.getWorldPosition(new T.Vector3()), 0.5) : a; };
const still = (name, u) => { const p = u.rag ? (u.rag.parts[0].p) : u.g.position; const c0 = C.position.clone(), q0 = C.quaternion.clone(); C.position.set(p.x - 2.0, 1.25, p.z + 1.6); C.lookAt(p.x, Math.max(0.5, p.y + 0.55), p.z); C.updateMatrixWorld(true); shot(name, 560, 1.3); C.position.copy(c0); C.quaternion.copy(q0); };
for (const tg of TARGETS) {
  if (prev) { prev.g.visible = false; if (prev.rag) for (const q of prev.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } }
  const u = b.mutSpawnTest(X, Z - DIST, KIND, 0); prev = u;
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { C.position.set(X, 1.7, Z); b.camBaseY = 1.7; w.__adv(1); await sleep(10); }
  for (let i = 0; i < 20; i++) w.__adv(1);
  u.st.awake = true; u.st.cool = 99; u.st.hp = 40; u.st.block = 0;
  const bn = bone(u, tg); if (!bn) { log(tg, 'no bone'); continue; }
  const fire = () => { if (SG) { b.sgCh = [1, 1]; for (let i = 0; i < 70; i++) w.__adv(1); C.position.set(X, 1.7, Z); b.camBaseY = 1.7; u.model.updateMatrixWorld(true); const m = mid(bn); b.lookAt(m.x, m.y, m.z); b.magAiming = true; b.magAim = 1; b.sgFire(); return; }
    b.magAmmo = 6; for (let i = 0; i < 60 && b.magAmmoS().busy; i++) w.__adv(1); C.position.set(X, 1.7, Z); b.camBaseY = 1.7; u.model.updateMatrixWorld(true); const m = mid(bn); b.lookAt(m.x, m.y, m.z); b.magAiming = true; b.magAim = 1; b.magFire(); };   // (down the sights: no spread)
  // 1. a round he lives through
  const hips = bone(u, 'Hips'); const hy0 = hips.getWorldPosition(new T.Vector3()).y;
  fire();
  const W = b.gunWoundsS().find((x) => x.u === u);
  let maxTurn = 0, maxDrop = 0, headDrop = 0, hitBack = 0;
  const head = bone(u, 'Head'), D = new T.Vector3(u.g.position.x - X, 0, u.g.position.z - Z).normalize();
  const h0 = head.getWorldPosition(new T.Vector3()), b0 = bn.getWorldPosition(new T.Vector3()), g0 = u.g.position.clone();
  const side = (name) => { const p = u.g.position; const c0 = C.position.clone(), q0 = C.quaternion.clone(); const f0 = C.fov; C.fov = 42; C.updateProjectionMatrix(); C.position.set(p.x + D.z * 3.4, 1.0, p.z - D.x * 3.4); C.lookAt(p.x, 0.95, p.z); C.updateMatrixWorld(true); shot(name, 300, 1.4); C.fov = f0; C.updateProjectionMatrix(); C.position.copy(c0); C.quaternion.copy(q0); };
  for (let i = 0; i < 50; i++) {
    w.__adv(1);
    if (W) for (const [bb, r] of W.wrote) if (bb === W.turns[0].b) { const a = 2 * Math.acos(Math.min(1, Math.abs(r.oq.dot(r.wq)))); maxTurn = Math.max(maxTurn, a); }
    maxDrop = Math.max(maxDrop, hy0 - hips.getWorldPosition(new T.Vector3()).y);
    if (W && W.hips && W.hw && i === 10) log('   hips', W.hips.name, 'local', W.hy.toArray().map((x) => x.toFixed(2)).join(','), '->', W.hw.toArray().map((x) => x.toFixed(2)).join(','), 'now', W.hips.position.toArray().map((x) => x.toFixed(2)).join(','));
    const dg = u.g.position.clone().sub(g0);
    headDrop = Math.max(headDrop, h0.y - head.getWorldPosition(new T.Vector3()).y);
    hitBack = Math.max(hitBack, bn.getWorldPosition(new T.Vector3()).sub(b0).sub(dg).dot(D));
    if (Q.get('strip') && [1, 4, 8, 14, 24, 40].includes(i)) side('seq_' + tg + '_' + String(i).padStart(2, '0'));
    if (i === 3) still('flinch_' + tg, u);
  }
  log(tg, '| round 1: alive', u.st.alive, 'hp', u.st.hp, '| wounds', W ? W.turns.filter((t) => t.at && t.at.bone).map((t) => t.b.name).slice(0, 1).join() + ' (' + W.turns.length + ' turns' + (W.drop ? ', leg: hips ' + (W.drop * 100).toFixed(0) + ' cm' : '') + ')' : 'none', '| head down', (headDrop * 100).toFixed(1), 'cm | hit part back', (hitBack * 100).toFixed(1), 'cm', '| turn at the first bone', (maxTurn * 57.3).toFixed(0) + '°', '| hips down at most', (maxDrop * 100).toFixed(1), 'cm');
  // 2. the round that kills: a fresh one, so the aim is on the bone (the first round's reel carried him off it)
  u.g.visible = false;
  const u2 = b.mutSpawnTest(X, Z - DIST, KIND, 0); prev = u2;
  for (let i = 0; i < 600 && !(u2.model && u2.mixer); i++) { C.position.set(X, 1.7, Z); b.camBaseY = 1.7; w.__adv(1); await sleep(10); }
  for (let i = 0; i < 20; i++) w.__adv(1);
  u2.st.awake = true; u2.st.cool = 99; u2.st.block = 0; u2.st.hp = 1;
  const bn2 = bone(u2, tg);
  { if (SG) { b.sgCh = [1, 1]; for (let i = 0; i < 70; i++) w.__adv(1); } else { b.magAmmo = 6; for (let i = 0; i < 60 && b.magAmmoS().busy; i++) w.__adv(1); } C.position.set(X, 1.7, Z); b.camBaseY = 1.7; u2.model.updateMatrixWorld(true); const m = mid(bn2); b.lookAt(m.x, m.y, m.z); b.magAiming = true; b.magAim = 1; if (SG) b.sgFire(); else b.magFire(); }
  { const u = u2;
  for (let i = 0; i < 14; i++) w.__adv(1);
  still('kill_' + tg, u);
  for (let i = 0; i < 90; i++) w.__adv(1);
  log(tg, '| round 2: alive', u.st.alive, '| read', u.st.gunKillPart, '| came off:', Object.keys(u.gone || {}).join(',') || 'nothing', '| head burst', !!u.st.gunHead || !!u.headGone);
  }
}
log('DONE');
