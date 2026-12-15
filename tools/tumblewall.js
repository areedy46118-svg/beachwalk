/* `jproptumble.js&room=beach` with each pile stone's place logged, and &toe=0 for the sand wall's foot off (`__cliffToeOff`): which
 * stone rests under the ground, where, and what the ground there says (2026-12-13, the quick suite's `stones` after `cliffToeAt`). */
const Q0 = new URLSearchParams(w.parent.location.search);
if (Q0.get('toe') === '0') w.__cliffToeOff = true;
const src = await (await fetch('/tools/jproptumble.js?' + Date.now())).text();
const patched = src.replace(/log\(`\$\{ROOM\} PILE/, "for (const s of stones) { const p = s.mesh.position; log('  stone at x', p.x.toFixed(2), 'z', p.z.toFixed(2), 'y', p.y.toFixed(2), '| sink', sinkOf(s).toFixed(2), '| ground', b.groundUnderS(p.x, p.z).toFixed(2), 'toe', b.cliffToeAtS(p.x, p.z).toFixed(2), 'beachGround', b.beachGroundAt(p.x, p.z).toFixed(2), 'jbsSand', (b.jbsSandAtS ? b.jbsSandAtS(p.x, p.z) : NaN)); }\n  log(`${ROOM} PILE");
await (async function () { return eval('(async () => {' + patched + '\n})()'); })();
