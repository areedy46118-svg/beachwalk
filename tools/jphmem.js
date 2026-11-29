/* JOLT'S HEAP (2026-11-28): the build has a fixed heap (no growth: OOM aborts). Total and free at each build, in MB.
 *   PB_PORT=4295 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/jphmem.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
const mem = () => { const J = b.JPH.J; if (!J) return 'no jolt'; const I = J.JoltInterface.prototype; return `total ${(I.sGetTotalMemory() / 1048576).toFixed(0)} free ${(I.sGetFreeMemory() / 1048576).toFixed(1)}`; };
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
log('after boot', mem(), 'ship', !!b.JPH.ship);
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('fort boot', JSON.stringify(await w.__fortBoot()));
for (let i = 0; i < 600 && !(b.JPH.site); i++) { b.frame(1); await sleep(20); }
log('after castle', mem(), 'built', b.JPH.built, 'drawn', !!b.JPH.siteDrawn, 'ms', (b.JPH.buildMs || 0).toFixed(0), 'ship', !!b.JPH.ship, b.JPH.ship ? b.JPH.ship.nTris : '');
log('DONE');
