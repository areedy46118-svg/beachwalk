/* THE PACING FARMER AT THE PAVILION'S GATE (2026-11-27, the owner: "make the pacing farmer idle stance more natural have him pacing more
 * natural too"): the rake man watched from 13 m (outside the 11 m where he stops to glare) for 14 s — his clips, his kind's anim set,
 * a trace of where he is, which clip, its rate and his speed every 0.25 s, and stills (a long lens) through it.
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/pacer.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true; for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
w.__clockOn(); w.requestAnimationFrame = () => 0;
const G = b.GATE_FARMS, C = b.camera, T = b.THREE;
const at = (x, z) => { C.position.set(x, 1.7, z); b.camBaseY = 1.7; };
for (let i = 0; i < 1500 && !(G.built && G.units.length === 2 && G.units[1].model && G.units[1].clips && Object.keys(G.units[1].clips).length); i++) { at(-4, -481); w.__adv(1); await sleep(20); }
const u = G.units[1]; if (!u) { log('no pacer'); log('DONE'); throw 0; }
log('CLIPS', Object.keys(u.clips).join(' '));
log('ANIM', JSON.stringify(u.kind.anim), '| clipSpeed', JSON.stringify(u.clipSpeed || {}).slice(0, 300));
const rows = []; let last = u.g.position.clone();
for (let f = 0; f < 20 * 60; f++) {
  at(6.0, -467.0); b.lookAt(7.2, 1.0, -481); w.__adv(1);
  if (f % 15 === 0) { const p = u.g.position, sp = p.distanceTo(last) * 4; last = p.clone(); rows.push(`${(f / 60).toFixed(2)} ${u.gf.q && u.gf.q[0] ? u.gf.q[0].k : '-'} x${p.x.toFixed(2)} z${p.z.toFixed(2)} ${u.cur ? u.cur.getClip().name : '-'} r${u.cur ? u.cur.timeScale.toFixed(2) : ''} v${sp.toFixed(2)} yaw${u.g.rotation.y.toFixed(2)}`); }
  if (f % 50 === 0 && f < 1000) { C.fov = 26; C.updateProjectionMatrix(); C.lookAt(u.g.position.x, u.g.position.y + 0.9, u.g.position.z); C.updateMatrixWorld(true); shot('pace_' + f, 300, 1.3); }
}
log('TRACE\n' + rows.join('\n'));
log('DONE');
