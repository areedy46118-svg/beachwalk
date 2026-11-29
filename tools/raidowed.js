/* "THE FARMERS DIDNT ATTACK AFTER THE GARGOYLES THIS SHOULD ALWAYS HAPPEN EVEN ON A RELOADED CHECKPOINT" (2026-11-29). Castle XIII as a
 * checkpoint written after the four gargoyles (`GARG.phase` 2) but before their four men: in the court a few seconds, then who came
 * through the east door, awake, on whom — and that a second pass does not send them again.
 *   PB_PORT=4937 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/raidowed.js' <out> */
w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text());
log('c13', await w.__c13LookBoot());
for (let i = 0; i < 400 && !(b.gargDoorS() && b.gargDoorS().models === b.gargDoorS().n && b.gargDoorS().n); i++) { w.__c13Adv(1); await sleep(15); }
b.GARG.phase = 2; for (const u of b.GARG.units) { u.st.alive = false; u.retired = true; u.g.visible = false; }
const raid = () => b.mutants.filter((u) => /^gargRaid/.test(u.kindName || ''));
log('before: raid men ' + raid().length);
for (let i = 0; i < 60 * 4; i++) { w.__c13Adv(1); if (i % 30 === 0) await sleep(5); }
const R = raid();
log(`after 4 s: raid men ${R.length} | awake ${R.filter((u) => u.st.awake).length} | on you ${R.filter((u) => u.st.mine).length} | alive ${R.filter((u) => u.st.alive).length}`);
for (let i = 0; i < 60 * 3; i++) w.__c13Adv(1);
log(`after 7 s: raid men ${raid().length} (not sent twice)`);
log(`RAID ON A RELOAD: ${R.length === 4 && raid().length === 4 ? 'yes' : 'NO'}`);
log('DONE');
