/* THE DOCK SHED'S WINDOWS BREAK (2026-12-11, the owner: "make the glass windows here break"). From outside each window, aimed at its
 * middle: the shovel's strike (`houseGlassStrike`), whether the pane broke and where its pieces came to rest; stills before and after.
 *   PB_PORT=4227 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/dockglass.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera, T = b.THREE, P = b.elvPanesS().filter((p) => p.dock);
log('dock panes', P.length, P.map((p) => { const c = p.box.getCenter(new T.Vector3()); return `(${c.x.toFixed(2)},${c.y.toFixed(2)},${c.z.toFixed(2)})`; }).join(' '));
let k = 0;
for (const p of P) {
  const c = p.box.getCenter(new T.Vector3()), s = p.box.getSize(new T.Vector3()), nx = s.x < s.z ? 1 : 0;
  // outside: away from the shed's middle (x 8.75, z -218.95)
  const out = nx ? Math.sign(c.x - 8.75) : 0, outz = nx ? 0 : Math.sign(c.z + 218.95);
  C.position.set(c.x + out * 1.1, c.y + 0.1, c.z + outz * 1.1); b.camBaseY = C.position.y;
  for (let i = 0; i < 40; i++) { b.lookAt(c.x, c.y, c.z); b.frame(1); await sleep(8); }
  shot('win' + k + '_before', 640, 1.3);
  // a real swing of the shovel at it (the swing's own aim, `startDig`): its blow lands some frames in
  b.holdShovelS(); for (let i = 0; i < 30; i++) { b.lookAt(c.x, c.y, c.z); b.frame(1); await sleep(8); }
  b.startDig(1); let hit = false;
  for (let i = 0; i < 90; i++) { if (!hit && p.broken) hit = i; b.lookAt(c.x, c.y - (hit ? 0.3 : 0), c.z); b.frame(1); await sleep(8); }
  log(`window ${k}: strike ${hit}, broken ${p.broken}, glass shown ${p.m.visible}`);
  shot('win' + k + '_after', 640, 1.3);
  k++;
}
log('DONE');
