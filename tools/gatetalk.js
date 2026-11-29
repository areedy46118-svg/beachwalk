/* THE GATE FARMERS WHILE ONE ASKS (2026-11-27, the owner: "he hold the axe sideways and moves his are too much while talking"): walked up
 * to them until the nearer asks "Is this your place?", then stills of the two over 3 s (a long lens from where you stand) and the clips.
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/gatetalk.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true; for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
w.__clockOn();
const G = b.GATE_FARMS, C = b.camera;
const at = (x, z) => { C.position.set(x, 1.7, z); b.camBaseY = 1.7; };
for (let i = 0; i < 1500 && !(G.built && G.units.length === 2 && G.units.every((u) => u.model && Object.keys(u.clips || {}).length)); i++) { at(6, -467); w.__adv(1); await sleep(20); }
// up to them: 5.5 m in front of the gate's axe man, on the sand
const A = G.units[0], P = A.g.position;
for (let i = 0; i < 400 && !G.talked; i++) { at(P.x - 5.6, P.z + 1.0); b.lookAt(P.x, 1.2, P.z); w.__adv(1); await sleep(10); }
log('talked', G.talked, '| speaker', G.speaker === A ? 'axe man' : G.speaker === G.units[1] ? 'rake man' : '-');
w.requestAnimationFrame = () => 0;
for (let f = 0; f < 180; f++) {
  at(P.x - 5.6, P.z + 1.0); w.__adv(1); await sleep(4);
  if (f % 45 === 20) { const m = G.units[1].g.position; C.fov = 32; C.updateProjectionMatrix(); C.lookAt((P.x + m.x) / 2, 1.05, (P.z + m.z) / 2); C.updateMatrixWorld(true); shot('talk_' + f, 360, 1.4); }
}
log('CLIPS', G.units.map((u) => (u === G.speaker ? 'speaker ' : 'other ') + (u.cur ? u.cur.getClip().name : '-')).join(' | '));
log('DONE');
