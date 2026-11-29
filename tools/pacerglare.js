/* THE PACER'S GLARE AT THE GATE AND HIS FIRST BEAT, CLOSE (2026-11-27, `gatePace`): Math.random held low so his plan is the glare
 * (`rShake` at the gate) — the trace of his steps, and stills from 13 m with a long lens through the first 6 s.
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/pacerglare.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true; for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
w.__clockOn(); w.requestAnimationFrame = () => 0;
const G = b.GATE_FARMS, C = b.camera;
const at = (x, z) => { C.position.set(x, 1.7, z); b.camBaseY = 1.7; };
for (let i = 0; i < 1500 && !(G.built && G.units.length === 2 && G.units[1].model && Object.keys(G.units[1].clips || {}).length); i++) { at(6, -467); w.__adv(1); await sleep(20); }
const u = G.units[1]; u.gf.q = null; u.gf.st = null;
const R0 = w.Math.random; w.Math.random = () => 0.1;
const rows = [];
for (let f = 0; f < 6 * 60; f++) {
  at(6.0, -467.0); w.__adv(1);
  if (f === 2) w.Math.random = R0;
  if (f % 15 === 0) rows.push(`${(f / 60).toFixed(2)} ${u.gf.q && u.gf.q[0] ? u.gf.q[0].k + (u.gf.q[0].clip ? ':' + u.gf.q[0].clip : '') : '-'} ${u.cur ? u.cur.getClip().name : '-'} yaw${u.g.rotation.y.toFixed(2)}`);
  if (f % 40 === 20) { C.fov = 18; C.updateProjectionMatrix(); C.lookAt(u.g.position.x, u.g.position.y + 0.95, u.g.position.z); C.updateMatrixWorld(true); shot('glare_' + f, 260, 1.4); }
}
log('TRACE ' + rows.join(' | '));
log('DONE');
