/* THE PIECES MEET EACH OTHER (2026-11-27, `cpContacts`): in the first castle, the market stall and everything within 3.5 m of it broken
 * at once, then 4 s: how many pieces, how many asleep, how many pairs still inside each other by more than 3 cm (capsules), how many
 * inside a standing prop, the cost of the contacts a frame; stills at 0.15, 1 and 4 s. &old=1 runs it with the contacts off, to compare.
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/cpstack.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
for (let i = 0; i < 1500 && !(b.CP.sites.fort && b.CP.sites.fort.built); i++) { b.frame(1); await sleep(20); }
const Q = new URLSearchParams(location.search);
w.__clockOn(); w.requestAnimationFrame = () => 0; b.settings.devMode = true;
{ const L = new b.THREE.AmbientLight(0xffffff, 1.2); b.scene.add(L); }
const site = b.CP.sites.fort, C = b.camera, T = b.THREE;
const S = site.props.find((q) => q.kind.name === 'mpStall' && !q.dead) || site.props.find((q) => !q.dead && !q.kind.K.fixed);
const near = site.props.filter((q) => !q.dead && !q.on && !q.kind.K.fixed && Math.hypot(q.x - S.x, q.z - S.z) < 3.5);
log('breaking', near.map((q) => q.kind.name).join(' '));
if (Q.get('old')) { w.__noContacts = 1; }
const WN = S.wn || [1, 0], cam = () => { C.position.set(S.x + WN[0] * 3.6 + WN[1] * 1.2, S.fy + 2.3, S.z + WN[1] * 3.6 - WN[0] * 1.2); C.lookAt(S.x, S.fy + 0.3, S.z); C.updateMatrixWorld(true); };
cam();
for (const P of near) b.cpBreakS(P, 9, new T.Vector3(S.x + (Math.random() - 0.5), S.fy + 1.2, S.z + (Math.random() - 0.5)));
let worst = 0, sum = 0, n = 0;
const caps = (x) => x._cap;
for (let f = 0; f < 240; f++) {
  const t0 = performance.now(); w.__adv(1); cam();
  if (f === 9 || f === 60 || f === 239) { b.renderer.render(b.scene, C); shot('pieces_' + f, 560, 1.0); }
}
// the cost of the contacts alone, on the settled heap and on a fresh one
{ const r = w.__realNow ? w.__realNow : performance.now.bind(performance); const a = Date.now(); for (let i = 0; i < 200; i++) b.cpContactsS(1 / 60); log('contacts on the heap: ', ((Date.now() - a) / 200).toFixed(3), 'ms a frame (wall clock)'); }
const B = b.CP.bodies.filter((x) => !x.fade);
let over = 0, inProp = 0;
for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const A = B[i]._cap, Bc = B[j]._cap; if (!A || !Bc) continue; const d = A.o.distanceTo(Bc.o); if (d < 0.6 * (A.r + Bc.r) - 0.03 && A.hl < 0.05 && Bc.hl < 0.05) over++; }
for (const x of B) { const c = x._cap; if (!c) continue; for (const P of site.props) { if (P.dead || P.kind.K.fixed) continue; const rr = Math.max(P.kind.hx, P.kind.hz) * 0.7; if (Math.hypot(c.o.x - P.x, c.o.z - P.z) < rr && c.o.y > P.y + 0.05 && c.o.y < P.y + P.kind.h - 0.1) inProp++; } }
log('RESULT pieces', B.length, '| asleep', B.filter((x) => x.sleep).length, '| ball pairs deep inside each other', over, '| pieces inside a standing prop', inProp, '| errors', JSON.stringify((w.__fortErrs || []).slice(0, 3)));
log('AWAKE', B.filter((x) => !x.sleep).slice(0, 8).map((x) => x.mat + ' v' + x.v.length().toFixed(2) + ' w' + x.w.length().toFixed(2) + ' g' + (x.ground ? 1 : 0) + (x.onBody ? 'B' : '') + ' age' + x.age.toFixed(1) + ' y' + (x.m.position.y - S.fy).toFixed(2)).join(' | '));
log('DONE');
