/* HELD, AND KICKED: HE SHATTERS (2026-11-27, `kickShatter`): in the first castle, a farmer put in the gold (`artImmobilize`) and kicked
 * (`kickManS` along the camera's line): how many shards, is he dead and his body hidden, the shards' state over 4 s (moving / at rest,
 * the highest and lowest over the floor), every error; stills at 0.1, 0.5 and 2 s.
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/glass.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.__clockOn(); b.settings.devMode = true;
const T = b.THREE, C = b.camera;
const u = b.mutants.find((x) => x.st.alive && x.kind.fortBody && x.g.visible && x.model);
if (!u) { log('no farmer'); }
const p = u.g.position, ax = p.x + 2.2, az = p.z + 0.4;
const hold = () => { C.position.set(ax, p.y + 1.65, az); b.camBaseY = C.position.y; b.lookAt(p.x, p.y + 1.1, p.z); };
hold(); w.__adv(2);
b.artImmobilizeS(u); for (let i = 0; i < 20; i++) { hold(); w.__adv(1); }
log('held', u.st.immob > 0);
w.__glassDbg = [];
const d = new T.Vector3(p.x - ax, 0, p.z - az).normalize(); b.kickDirS(d.x, d.z); b.kickManS(u);
log('after kick | alive', u.st.alive, 'struck', u.st.struck, '| shards', b.GLASSS().shards.length, JSON.stringify(w.__glassDbg), '| a mesh of him drawn', (() => { let n = 0; u.model.traverse((o) => { if (o.isMesh && o.visible) n++; }); return n; })());
w.requestAnimationFrame = () => 0;
for (let f = 0; f < 240; f++) { hold(); w.__adv(1);
  if (f === 6 || f === 30 || f === 120) { b.renderer.render(b.scene, C); shot('glass_' + f, 560, 1.0); }
  if (f % 60 === 59) { const L = b.GLASSS().shards; let lo = 9, hi = -9, rest = 0; for (const q of L) { const y = q.m.position.y - q.base; lo = Math.min(lo, y); hi = Math.max(hi, y); if (q.rest) rest++; } log('  t', ((f + 1) / 60).toFixed(0), 's | shards', L.length, 'at rest', rest, '| over floor', lo.toFixed(2), '..', hi.toFixed(2)); } }
log('errors', JSON.stringify((w.__fortErrs || []).slice(0, 4)));
log('DONE');
