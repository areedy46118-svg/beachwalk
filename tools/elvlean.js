/* ELVÉDOR'S LEAN IN HIS IDLE (2026-12-11, the owner: "elvedor is leaning back way too much he should stand a little straighter when
 * idle"). One made on the sand, idle: his head over his hips in his own frame (rad, + forward) over 3 s with the correction off and on
 * (`__elvLeanOff`), and a still from his side each way.   PB_PORT=4227 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/elvlean.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.tp(9, 1.7, -60); for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
const u = b.mutSpawnTest(9, -63.5, 'elvedor', b.groundUnderS(9, -63.5));
for (let i = 0; i < 1200 && !(u.model && u.mixer && u.clips); i++) { b.frame(1); await sleep(8); }
for (let i = 0; i < 200; i++) { b.lookAt(u.g.position.x, u.g.position.y + 1.2, u.g.position.z); b.frame(1); await sleep(8); }
const T = b.THREE, C = b.camera;
const MODE = new URLSearchParams(location.search).get('mode') || '';
if (MODE.includes('hip')) w.__elvHipOff = true; if (MODE.includes('arm')) w.__elvArmOff = true;
for (const off of [true, false]) {
  w.__elvLeanOff = off; const L = [];
  for (let i = 0; i < 180; i++) { b.lookAt(u.g.position.x, u.g.position.y + 1.2, u.g.position.z); b.frame(1); await sleep(8); u.model.updateMatrixWorld(true); const l = b.elvLeanS(u); if (l !== null) L.push(l); }
  // his hands against his shoulders, along his facing (m, + forward): the owner, "elvedor hangs his arms back too far"
  { const bn = (n) => { let o = null; u.model.traverse((q) => { if (!o && q.isBone && (q.name === 'Character1_' + n || q.name.endsWith(':' + n) || q.name === n)) o = q; }); return o; };
    const F = new T.Vector3(Math.sin(u.g.rotation.y), 0, Math.cos(u.g.rotation.y)), a = new T.Vector3(), c = new T.Vector3();
    const arm = (sd) => { const S = bn(sd + 'Arm'), H = bn(sd + 'Hand'); if (!S || !H) return 'none'; S.getWorldPosition(a); H.getWorldPosition(c); return c.sub(a).dot(F).toFixed(3); };
    log(off ? 'OFF' : 'ON ', 'hand ahead of shoulder: left', arm('Left'), 'right', arm('Right'));
    { const fl = bn('LeftFoot'), fr = bn('RightFoot'), hd = bn('Head'); fl.getWorldPosition(a); fr.getWorldPosition(c); a.add(c).multiplyScalar(0.5); hd.getWorldPosition(c); c.sub(a);
      log(off ? 'OFF' : 'ON ', 'head over feet rad', Math.atan2(c.dot(F), c.y).toFixed(3), '| feet y', (a.y - u.g.position.y).toFixed(3)); } }
  L.sort((a, c) => a - c);
  log(off ? 'OFF' : 'ON ', 'lean rad min', L[0].toFixed(3), 'median', L[L.length >> 1].toFixed(3), 'max', L[L.length - 1].toFixed(3), 'playing mElvIdle', !!(u.clips.mElvIdle && u.clips.mElvIdle.isRunning()));
  const ry = u.g.rotation.y, R = new T.Vector3(Math.cos(ry), 0, -Math.sin(ry)), P = u.g.position;
  const save = w.requestAnimationFrame; w.requestAnimationFrame = () => 0;
  C.position.set(P.x + R.x * 2.4, P.y + 1.0, P.z + R.z * 2.4); C.lookAt(P.x, P.y + 0.95, P.z); C.fov = 55; C.updateProjectionMatrix(); C.updateMatrixWorld(true);
  b.renderer.render(b.scene, C); shot(off ? 'side_off' : 'side_on', 480, 1.4);
  w.requestAnimationFrame = save;
}
log('DONE');
