/* "THE AMBUSH OF FARMERS DOES NOT LOAD IN AFTER THIS" (2026-11-30). Castle XIII in a fresh game, the gargoyles' fight woken, two of them
 * broken as a live fight breaks them, and then — every second for eight — the four men: made, their models in, visible, awake, where.
 *   PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/raidlive.js' <out> */
// (as a game: a fresh start, the menu's XIII teleport, then into the east court by XIII's door — `placeInC13`)
for (let k = 0; k < 3000 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { /* */ } b.frame(3); await sleep(20); }
b.skipTakes(); b.settings.devMode = false;
w.document.getElementById('m-c13').click();
for (let i = 0; i < 2400; i++) { b.frame(1); if (i % 4 === 0) await sleep(20); const S = b.stkS(); if (S && S.u && S.u.model && +getComputedStyle(w.document.getElementById('blackout')).opacity < 0.5 && b.state().inC13) break; }
b.placeInC13();
{ w.requestAnimationFrame = () => 0; const real = w.performance.now.bind(w.performance), base = real(); let off = 0, creep = 0;
  w.performance.now = () => base + off + (creep += 0.01); w.__c13Adv = (k) => { for (let i = 0; i < k; i++) { off += 16.7; b.frame(1); } }; }   // (the game's clock moved a frame a frame, as c13look does)
for (let i = 0; i < 600 && !(b.gargDoorS() && b.gargDoorS().models === b.gargDoorS().n && b.gargDoorS().n); i++) { w.__c13Adv(1); if (i % 10 === 0) await sleep(15); }
log('teleported, at XIII door; gargoyles', JSON.stringify(b.gargDoorS()));
b.settings.devMode = false;
const G = b.GARG;
log('gargoyles', G.units.length, 'phase', G.phase);
b.gargWakeS ? b.gargWakeS() : null;
for (let i = 0; i < 60 * 12 && G.units.filter((u) => u.gp && !['perch', 'wake', 'drop', 'script'].includes(u.gp.mode)).length < 2; i++) { w.__c13Adv(1); if (i % 30 === 0) await sleep(5); }
log('woken: phase', G.phase, 'modes', G.units.map((u) => u.gp && u.gp.mode).join(','));
let n = 0;
for (const u of G.units) { if (n >= 2) break; if (!u.st.alive || ['perch', 'wake', 'drop', 'script'].includes(u.gp && u.gp.mode)) continue; b.hurtMutantTest(u, 999, 1); n++; for (let i = 0; i < 10; i++) w.__c13Adv(1); }
log('two down: dead', G.units.filter((u) => !u.st.alive).length, 'raid', !!b.gargRaidS());
{ const t0 = w.__realNow ? w.__realNow() : Date.now(); let allAt = null;
  for (let i = 0; i < 60 * 40 && allAt === null; i++) { w.__c13Adv(1); if (i % 4 === 0) await sleep(15); const R = b.gargRaidS(), U = R ? R.units : []; if (U.length && U.every((u) => u.model && u.model.visible && u.g.visible)) allAt = Date.now() - t0; }
  log('ALL FOUR DRAWN after', allAt === null ? 'NEVER (40 s)' : (allAt / 1000).toFixed(1) + ' s real'); }
const cam = b.camera.position;
for (let s = 1; s <= 12; s++) {
  for (let i = 0; i < 60; i++) { w.__c13Adv(1); if (i % 20 === 0) await sleep(10); }
  const R = b.gargRaidS(), U = R ? R.units : [];
  log(`   who: ` + U.map((u) => `${u.kindName}:g${+u.g.visible}m${u.model ? +u.model.visible : '-'}${u.parLate ? ' late' : ''}${u.texW ? ' tex' + +!!u.texW.compiled : ''}${u.retired ? ' RET' : ''} y${(u.g.position.y - b.camera.position.y).toFixed(1)}`).join(' | '));
  log(`${s} s: raid ${!!R} men ${U.length} | model ${U.filter((u) => u.model).length} | clips ${U.filter((u) => u.model && !(u.clipsPending > 0)).length} | visible ${U.filter((u) => u.g.visible && (!u.model || u.model.visible)).length} | alive ${U.filter((u) => u.st.alive).length} | awake ${U.filter((u) => u.st.awake).length} | from me ${U.map((u) => Math.hypot(u.g.position.x - cam.x, u.g.position.z - cam.z).toFixed(1)).join(',')} | said ${R && R.said}`);
}
log('DONE');
