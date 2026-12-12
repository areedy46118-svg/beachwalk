/* The strong knight's court as a text map (2026-12-11): open paving, solids, the heap, him, the arch, the throne door.
 *   PB_PORT=4227 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/stkmap.js' <out> */
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(4.5);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
for (let i = 0; i < 120 && !b.c13State().ready; i++) { await sleep(300); w.__c13Step(2); }
b.skipTakes(); await w.__c13Go(); b.skipTakes();
for (let i = 0; i < 400 && !(b.stkCtS && b.stkCtS().spot && b.stkVicS().placed); i++) { w.__c13Step(1); if (i % 4 === 0) await sleep(20); }
const M = b.stkMapS();
log('info', JSON.stringify(M.info));
for (const row of M.rows) log(row);
log('DONE');
