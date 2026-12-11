/* ELVÉDOR'S FRIDGE AND TV (2026-12-11, the owner: "put a water in elvedors fridge. the insdie of the fridge should not have wallpaper like the
 * screenshot shows. it lags when turning on the tv in elvedors"). Walked into the house as `housetv2.js` does; the TV turned on twice
 * (the press and the frames after it, in ms), then the fridge opened and stills of its inside from in front and from the hinge side.
 *   PB_PORT=4227 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/housefridge.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, X = 37.37, Y = 4.19 + 1.7, Z = -712.34;
for (let z = -560; z >= -700; z -= 8) { b.tp(9.4, 1.7, z); for (let i = 0; i < 8; i++) { b.frame(1); await sleep(8); } }
const walkTo = async (x, z) => { for (let i = 0; i < 900; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.06, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 20 === 0) await sleep(1); } };
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 30; i++) b.frame(1);
for (const [x, z] of [[12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8], [27.0, -711.05], [29.6, -711.05], [32.0, -711.05], [34.5, -711.6], [X, Z]]) await walkTo(x, z);
for (let i = 0; i < 900 && !(b.HP && b.HP.tv); i++) { b.frame(1); await sleep(10); }
log(`walked in: (${C.position.x.toFixed(2)}, feet ${(b.camBaseY - 1.7).toFixed(2)}, ${C.position.z.toFixed(2)}) | land ${b.elvCarryDbg ? b.elvCarryDbg().land : '?'}`);
const put = () => { b.lookAt(39.43, 5.6, -711.13); };
const HW = b.houseS().world; HW.updateMatrixWorld(true);
const T = b.THREE, hp = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(HW.matrixWorld);
// THE TV: how long the press and the frames after it take
{ log('warm', b.HP.tv.warm); for (let i = 0; i < 200 && b.HP.tv.warm !== 2; i++) { b.frame(1); await sleep(20); } log('warm after wait', b.HP.tv.warm); await sleep(1500); for (let i = 0; i < 20; i++) { b.frame(1); await sleep(20); }
  const P0 = b.renderer.info.programs.length; const t0 = performance.now(); b.hpTvToggle(); const t1 = performance.now(); const fr = [];
  for (let i = 0; i < 40; i++) { const a = performance.now(); put(); b.frame(1); fr.push(performance.now() - a); await sleep(5); }
  const s = fr.slice().sort((a, c) => c - a); log('programs', P0, '->', b.renderer.info.programs.length, 'first frames', fr.slice(0, 4).map((v) => v.toFixed(0)).join(','));
  log(`TV on: the press ${(t1 - t0).toFixed(0)} ms; the frames after it, worst ${s.slice(0, 4).map((v) => v.toFixed(0)).join(', ')} ms, median ${s[s.length >> 1].toFixed(0)}`);
  b.hpTvToggle(); for (let i = 0; i < 10; i++) { b.frame(1); await sleep(5); }
  if (b.HP.tv.on) { b.hpTvToggle(); for (let i = 0; i < 10; i++) { b.frame(1); await sleep(5); } }
  const t2 = performance.now(); b.hpTvToggle(); const t3 = performance.now(); const fr2 = [];
  for (let i = 0; i < 40; i++) { const a = performance.now(); put(); b.frame(1); fr2.push(performance.now() - a); await sleep(5); }
  const s2 = fr2.slice().sort((a, c) => c - a);
  log(`TV on again: the press ${(t3 - t2).toFixed(0)} ms; worst frames ${s2.slice(0, 4).map((v) => v.toFixed(0)).join(', ')} ms`);
  while (b.HP.tv.on) { b.hpTvToggle(); b.frame(1); } }
// THE FRIDGE, open, from his still's spot
{ const F = b.HP.fridge; F.open = true; for (let i = 0; i < 90; i++) { b.frame(1); await sleep(8); }
  const c = hp(4.45, 1.9, -1.875);
  { const R = new T.Raycaster(); R.far = 1.2; const out = [];
    for (const [nm, d] of [['back', [1, 0, 0]], ['L', [0, 0, -1]], ['R', [0, 0, 1]], ['up', [0, 1, 0]], ['down', [0, -1, 0]], ['backL', [1, 0, -1.2]], ['backR', [1, 0, 1.2]], ['backUp', [1, 0.9, 0]]]) {
      for (const [lab, y0] of [['mid', 1.9], ['low', 1.25], ['hi', 2.6]]) {
        const o = hp(4.45, y0, -1.875), dd = new T.Vector3(...d).normalize().transformDirection(HW.matrixWorld);
        R.set(o, dd); const hs = R.intersectObject(HW, true).filter((h) => h.object.visible && h.object.material && !(h.object.material.transparent && h.object.material.opacity === 0));
        out.push(nm + '/' + lab + ': ' + hs.slice(0, 3).map((h) => (h.object.name || h.object.type) + '@' + h.distance.toFixed(3)).join(' ')); } }
    for (const l of out) log(l); }
  w.requestAnimationFrame = () => 0;
  C.position.set(37.90, 4.79 + 1.7, -717.97); b.camBaseY = 4.79 + 1.7;
  for (const [nm, p] of [['owner0', 0], ['owner1', -0.25]]) { b.look(-0.64, p); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot(nm, 640, 1.2); }
  for (const [nm, ox, oz] of [['fridge', -1.6, -0.9], ['fridge2', -1.4, 0.8], ['doorL', -1.2, -1.6], ['doorR', -1.2, 1.6]]) {
    const at = hp(4.45 + ox, 1.75, -1.875 + oz); C.position.copy(at); C.lookAt(c); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot(nm, 640, 1.2); }
}
log('DONE');
