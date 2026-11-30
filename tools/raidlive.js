/* "THE AMBUSH OF FARMERS DOES NOT LOAD IN AFTER THIS" (2026-11-30). Castle XIII in a fresh game, the gargoyles' fight woken, two of them
 * broken as a live fight breaks them, and then — every second for eight — the four men: made, their models in, visible, awake, where.
 *   PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/raidlive.js' <out> */
w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text());
log('c13', await w.__c13LookBoot());
for (let i = 0; i < 400 && !(b.gargDoorS() && b.gargDoorS().models === b.gargDoorS().n && b.gargDoorS().n); i++) { w.__c13Adv(1); await sleep(15); }
b.settings.devMode = false;
const G = b.GARG;
log('gargoyles', G.units.length, 'phase', G.phase);
b.gargWakeS ? b.gargWakeS() : null;
for (let i = 0; i < 60 * 12 && G.units.filter((u) => u.gp && !['perch', 'wake', 'drop', 'script'].includes(u.gp.mode)).length < 2; i++) { w.__c13Adv(1); if (i % 30 === 0) await sleep(5); }
log('woken: phase', G.phase, 'modes', G.units.map((u) => u.gp && u.gp.mode).join(','));
let n = 0;
for (const u of G.units) { if (n >= 2) break; if (!u.st.alive || ['perch', 'wake', 'drop', 'script'].includes(u.gp && u.gp.mode)) continue; b.hurtMutantTest(u, 999, 1); n++; for (let i = 0; i < 10; i++) w.__c13Adv(1); }
log('two down: dead', G.units.filter((u) => !u.st.alive).length, 'raid', !!b.gargRaidS());
const cam = b.camera.position;
for (let s = 1; s <= 8; s++) {
  for (let i = 0; i < 60; i++) { w.__c13Adv(1); if (i % 20 === 0) await sleep(10); }
  const R = b.gargRaidS(), U = R ? R.units : [];
  log(`${s} s: raid ${!!R} men ${U.length} | model ${U.filter((u) => u.model).length} | clips ${U.filter((u) => u.model && !(u.clipsPending > 0)).length} | visible ${U.filter((u) => u.g.visible && (!u.model || u.model.visible)).length} | alive ${U.filter((u) => u.st.alive).length} | awake ${U.filter((u) => u.st.awake).length} | from me ${U.map((u) => Math.hypot(u.g.position.x - cam.x, u.g.position.z - cam.z).toFixed(1)).join(',')} | said ${R && R.said}`);
}
log('DONE');
