/* "MAKE THE PALADIN DROP 3 JARS" (2026-11-29): the first castle, the paladin (the dark knight's slot) killed; the jars to take that
 * appear round him within 3 s, and where they came to rest.   PB_PORT=4921 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/paljars.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot()));
w.__clockOn();
const jars = () => b.interactables.filter((x) => /Take the jar/.test(typeof x.label === 'function' ? x.label() : x.label));
let U = null; for (let i = 0; i < 900 && !(U = b.dkS().u) ; i++) { w.__adv(1); if (i % 30 === 0) await sleep(5); }
for (let i = 0; i < 600 && !(U && U.model && U.mixer); i++) { w.__adv(1); if (i % 30 === 0) await sleep(5); }
if (!U) { log('no paladin'); log('DONE'); throw 0; }
const n0 = jars().length; U.st.hp = 1; b.hurtMutant(U, 99, 0.8);
for (let i = 0; i < 180; i++) w.__adv(1);
const after = jars(), mine = after.slice(n0);
log(`paladin dead ${!U.st.alive} | jars to take before ${n0}, after ${after.length} | new: ${mine.map((x) => { const p = x.root.position; return `(${(p.x - U.g.position.x).toFixed(2)}, ${(p.y - U.g.position.y).toFixed(2)}, ${(p.z - U.g.position.z).toFixed(2)})`; }).join(' ')}`);
log(`PALADIN JARS: ${mine.length}`);
log('DONE');
