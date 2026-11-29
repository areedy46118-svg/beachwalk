/* THE PACER'S CANDIDATE CLIPS (2026-11-27): each played on the rake man where he stands, the group held still — its length, how far
 * the clip itself turns his hips (yaw) and moves them, and a still at its middle from 4 m (a lit side view).
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/pacerclips.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true; for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
w.__clockOn();
const G = b.GATE_FARMS, C = b.camera, T = b.THREE;
const at = (x, z) => { C.position.set(x, 1.7, z); b.camBaseY = 1.7; };
for (let i = 0; i < 1500 && !(G.built && G.units.length === 2 && G.units[1].model && Object.keys(G.units[1].clips || {}).length); i++) { at(6, -467); w.__adv(1); await sleep(20); }
const u = G.units[1]; w.requestAnimationFrame = () => 0;
{ const L = new T.AmbientLight(0xffffff, 1.6); b.scene.add(L); const D = new T.DirectionalLight(0xffffff, 1.2); D.position.set(5, 8, 3); b.scene.add(D); }
G.talked = true; G.angry = true;                       // (so the loop leaves him alone: `updateGateFarmers` returns)
const hips = (() => { let h = null; u.model.traverse((o) => { if (!h && o.isBone && /Hips/.test(o.name)) h = o; }); return h; })();
const yawOf = (q) => { const e = new T.Euler().setFromQuaternion(q, 'YXZ'); return e.y; };
const list = (new URLSearchParams(location.search).get('clips') || 'mSwIdle,mHIdle,mIdle,mIdleB,idle,idleB,idleC,idleD,mIdleK,calm,rShake,mHTurnL,mHTurnR,mHWalk,mWalkC').split(',');
u.g.rotation.y = -Math.PI / 2; u.g.updateMatrixWorld(true);
const p = u.g.position;
for (const nm of list) {
  const a = u.clips[nm]; if (!a) { log(nm, 'none'); continue; }
  u.mixer.stopAllAction(); const act = u.mixer.clipAction(a.getClip()); act.reset(); act.play(); act.setLoop(T.LoopRepeat); act.timeScale = 1; act.weight = 1;
  const dur = a.getClip().duration;
  u.mixer.update(0); u.model.updateMatrixWorld(true);
  const q0 = hips.getWorldQuaternion(new T.Quaternion()), p0 = hips.getWorldPosition(new T.Vector3());
  u.mixer.update(dur * 0.5); u.model.updateMatrixWorld(true);
  at(p.x - 4.0, p.z + 1.2); C.position.y = p.y + 1.25; C.fov = 30; C.updateProjectionMatrix(); C.lookAt(p.x, p.y + 0.95, p.z); C.updateMatrixWorld(true); shot('clip_' + nm, 240, 1.3);
  u.mixer.update(dur * 0.499); u.model.updateMatrixWorld(true);
  const q1 = hips.getWorldQuaternion(new T.Quaternion()), p1 = hips.getWorldPosition(new T.Vector3());
  log('CLIP', nm, '| len', dur.toFixed(2), 's | hips turn', ((yawOf(q1) - yawOf(q0)) * 57.3).toFixed(0), 'deg | hips move', p1.distanceTo(p0).toFixed(2), 'm');
}
log('DONE');
