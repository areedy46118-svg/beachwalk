/* ELVÉDOR KILLED WITH THE PUPPET ON HIS HAND (2026-12-11, the owner, a still on the beach: "elvedors body just glitched and made this in
 * the air" — long blue polygons over his body). Him on the beach, the puppet given to him, killed with a hard blow toward the sea; for 3 s
 * every bone's length to its parent against its length before (the worst ratio, and which bone), whether he is a Jolt ragdoll, his left
 * hand's scale, and stills.   PB_PORT=4227 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/elvragdead.js' <out> */
w.eval(await (await fetch('/tools/elvtest.js?' + Date.now())).text());
await w.__elvBoot();
await w.__elvTo('beach');
if (new URLSearchParams(location.search).get('noclamp') === '1') w.__jragNoClamp = true;
const M = b.elvManS(), u = M.u, T = b.THREE, C = b.camera;
for (let i = 0; i < 200 && !(u.model && u.clips); i++) await sleep(50);
let pupOn = false; try { b.elvGiveToMan(true); pupOn = true; } catch (e) { log('give', e.message); }
await sleep(1200);
const p = u.g.position;
C.position.set(p.x + 2.2, p.y + 1.7, p.z + 0.4); b.camBaseY = p.y + 1.7; b.lookAt(p.x, p.y + 1.2, p.z); await sleep(400);
const len0 = new Map(); u.model.traverse((o) => { if (o.isBone && o.parent && o.parent.isBone) len0.set(o, o.position.length()); });
log('before: puppet on', pupOn, !!M.pup, '| left hand scale', M.B && M.B.LeftHand ? M.B.LeftHand.scale.x.toFixed(3) : '?', '| bones', len0.size);
for (let k = 0; k < 6 && u.st.alive; k++) { b.hurtMutantS(u, 400, 3); await sleep(80); }
let worst = 1, wb = '', jolt = false;
for (let f = 0; f < 60; f++) {
  await sleep(50); u.model.updateMatrixWorld(true);
  if (u.rag && u.rag.jr) jolt = true;
  for (const [o, l0] of len0) { if (l0 < 1e-4) continue; const r = o.position.length() / l0; if (r > worst || !Number.isFinite(r)) { worst = r; wb = o.name; } }
  if (f === 8 || f === 30) { b.lookAt(p.x, p.y + 0.5, p.z); await sleep(60); shot('dead_' + f, 560, 1.4); }
}
log('dead: alive', u.st.alive, '| rag', !!u.rag, 'jolt', jolt, '| worst bone length ratio', worst.toFixed(2), wb, '| left hand scale', M.B && M.B.LeftHand ? M.B.LeftHand.scale.x.toFixed(3) : '?');
log('DONE');
