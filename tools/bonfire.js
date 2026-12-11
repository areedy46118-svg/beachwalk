/* THE BONFIRE MODEL IN BOTH FIRES (2026-12-11). Each fire: is the model in, the hand-made wood gone; stills at 2.4 m and 6 m.
 * `&old=1` stills the hand-made wood instead (the model left out).   PB_PORT=4227 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/bonfire.js' <out> */
const Q = new URLSearchParams(location.search);
w.eval(await (await fetch('/tools/elvtest.js?' + Date.now())).text());
await w.__elvBoot();
const C = b.camera, E = b.ELV_CAMP;
const TR = b.tribeFireS();
for (const [name, x, z] of [['elv', E.x, E.z], ['tribe', TR.x, TR.z]]) {
  C.position.set(x, 1.7, z + 6); b.camBaseY = 1.7;
  const getF = () => name === 'elv' ? b.elvCampS() && b.elvCampS().F : b.tribeFireS().F;
  for (let i = 0; i < 120; i++) { await sleep(100); const F = getF(); if (F && F.model) break; }
  const F = getF(); if (F) log(name, 'sunk', F.sink);
  log(name, 'fire', !!F, 'model', !!(F && F.model), 'children', F ? F.g.children.length : 0, 'procWood left', F ? F.g.children.filter((o) => o.userData.procWood).length : -1);
  if (!F) continue;
  if (Q.get('old') && F.model) F.model.visible = false;
  const y0 = F.C.y;
  for (const [tag, d, h, a] of [['near', 2.4, 1.5, 0.4], ['far', 6, 1.7, -0.5], ['low', 1.6, 0.9, 2.2]]) {
    C.position.set(x + Math.sin(a) * d, y0 + h, z + Math.cos(a) * d); b.camBaseY = y0 + h; b.lookAt(x, y0 + 0.3, z);
    await sleep(500); shot(name + '_' + tag, 640, 1);
  }
}
log('DONE');
