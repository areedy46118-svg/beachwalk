/* THE STRONG KNIGHT'S VICTIM (2026-12-11): what a farmer kind is made of (its fields, its bones), and the knight's bones; then the
 * entrance as it plays, stills.   PB_PORT=4227 PB_WAIT=900 PB_Q='&dump=1' sh tools/probe.sh 'evalFile&f=/tools/stkvictim.js' <out> */
const Q = new URLSearchParams(location.search);
const P = await import('/tools/probes.js?' + Date.now());
if (Q.get('dump')) {
  const k = b.MUT_KINDS.farmer1; log('farmer1 keys', Object.keys(k).join(' '));
  log('weapon fields', JSON.stringify(Object.fromEntries(Object.entries(k).filter(([n]) => /weap|tool|arm|shield|hold|carry/i.test(n)).map(([n, v]) => [n, typeof v === 'object' ? (v && v.constructor && v.constructor.name) : v]))));
}
