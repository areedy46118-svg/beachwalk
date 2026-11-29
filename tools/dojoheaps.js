/* THE DOJO'S SHUT STAIRS (2026-11-28, the owner, a still of a flight between two hedged walls: "these paths that were blocked should always
 * be blocked"). In the dojo: how many mouths and blocks, then for every blocking wall in `dojoBlocks` (the heap's collider box): from 4 m
 * in front of it on the courtyard side, a walk at it for 3 s by the keys (and a jump at it) — did you get past it? — and a still from
 * there looking at it.
 *   PB_PORT=4422 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/dojoheaps.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.dojo; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 300; i++) { b.frame(1); await sleep(16); }
log('dojo', JSON.stringify(b.dojoArenaInfo()));
const T = b.THREE, C = b.camera, walls = [];
b.scene.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry' && o.geometry.parameters && Math.abs(o.geometry.parameters.height - 3.0) < 1e-3) { const p = o.getWorldPosition(new T.Vector3()); walls.push({ o, p, yaw: o.getWorldQuaternion(new T.Quaternion()) }); } });
log('blocking walls found', walls.length, JSON.stringify(walls.map((q) => [+q.p.x.toFixed(1), +q.p.y.toFixed(1), +q.p.z.toFixed(1), q.o.visible])));
w.__clockOn();
const key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
let k = 0;
for (const W of walls) {
  const n = new T.Vector3(0, 0, 1).applyQuaternion(W.yaw); n.y = 0; n.normalize();
  for (const side of [1, -1]) {
    const sx = W.p.x + n.x * 4 * side, sz = W.p.z + n.z * 4 * side, g = b.dojoGridAt(sx, sz);
    if (!g || g.f < -90 || g.s) continue;
    const fy = b.DOJO_Y !== undefined ? b.DOJO_Y : 0;
    C.position.set(sx, (g.f + (b.DOJO_YS ? b.DOJO_YS() : 0)) + 1.7, sz);
    const st = b.dojoFloorAt ? b.dojoFloorAt(sx, sz, C.position.y) : null;
    b.camBaseY = C.position.y; for (let i = 0; i < 10; i++) { C.position.x = sx; C.position.z = sz; w.__adv(1); }
    const yaw = Math.atan2(-(W.p.x - sx), -(W.p.z - sz));
    const d0 = (C.position.x - W.p.x) * n.x + (C.position.z - W.p.z) * n.z;
    let past = false, minS = 9;
    for (let i = 0; i < 180; i++) { b.look(yaw, 0); key('KeyW', true); if (i % 40 === 20) key('Space', true); if (i % 40 === 24) key('Space', false); w.__adv(1);
      const d = (C.position.x - W.p.x) * n.x + (C.position.z - W.p.z) * n.z; if (Math.sign(d) !== Math.sign(d0) && Math.abs(d) > 0.6) past = true; minS = Math.min(minS, Math.abs(d)); }
    key('KeyW', false);
    log(`wall ${k} side ${side}: started ${d0.toFixed(1)} m off, closest ${minS.toFixed(2)} m | ${past ? 'GOT PAST IT' : 'held'}`);
    if (side === 1 || !past) { w.requestAnimationFrame = () => 0; C.position.set(sx, C.position.y, sz); b.look(yaw, -0.05); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('heap' + k + '_' + (side > 0 ? 'a' : 'b'), 600, 1); w.requestAnimationFrame = (f) => setTimeout(f, 16); }
    break;
  }
  k++;
}
log('DONE');
