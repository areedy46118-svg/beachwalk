/* HOLES THAT STAY DUG (2026-11-29, the owner: "try the holes you dig staying dug"): 70 marks struck down the beach (z -30 → -168),
 * the pool draws the 48 nearest (all of them at the near end), you walk 130 m on and the nearest are the ones there; a mark ten
 * minutes old still reads (its strength by the shader's own rule); a checkpoint carries them (`digs`) and a load puts every one
 * back where it was, old ones still old. Stills: fresh and old marks at your feet.
 *   PB_PORT=4791 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/digkeep.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
b.settings.devMode = true; b.clearRoomFlags();
const D = b.digS(), C = b.camera, T = w.THREE || null;
const at = (z) => { C.position.set(9, 1.7, z); b.camBaseY = 1.7; b.look(0, -0.9); };
at(-30); D.recs.length = 0; D.show();
for (let i = 0; i < 70; i++) { const z = -30 - i * 2; D.stamp(8 + (i % 3) * 0.6, z - 1.2, 0, -1, { P: 0.6, blade: i % 4 === 0 }); }
const drawn = () => { const m = D.holes.instanceMatrix.array, out = []; for (let i = 0; i < D.pool; i++) { const o = i * 16; if (Math.abs(m[o]) + Math.abs(m[o + 1]) + Math.abs(m[o + 2]) > 0.01) out.push(+m[o + 14].toFixed(1)); } return out; };
const near = drawn(); const nearOk = near.length === 48 && Math.max(...near) > -32.5 && Math.min(...near) > -130;
log(`70 marks kept ${D.recs.length} | drawn at z -30: ${near.length}, z ${Math.max(...near)} … ${Math.min(...near)}`);
at(-160); b.frame(2); await sleep(30); b.frame(2);
const far = drawn(); const farOk = far.length === 48 && Math.min(...far) < -165 && far.some((z) => Math.abs(z - -161.2) < 0.6);
log(`walked to z -160: drawn ${far.length}, z ${Math.max(...far)} … ${Math.min(...far)} | ${farOk ? 'the ones there' : 'WRONG ONES'}`);
const strOf = (age) => 1 - 0.1 * Math.min(1, Math.max(0, (age - 150) / 270)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (age - 150) / 270)));
// a mark ten minutes old: age the second half
const now = b.oceanUniforms ? b.oceanUniforms.uTime.value : null;
for (let i = 35; i < 70; i++) D.recs[i][7] -= 600;
D.show();
at(-30); b.frame(1); shot && shot('dig_fresh');
at(-130); b.frame(1); shot && shot('dig_old');
log(`an old mark's strength ${strOf(600).toFixed(2)} (was ${(1 - 0.75).toFixed(2)} by the old rule)`);
// the checkpoint
let saved = null; try { D.checkpoint(); saved = JSON.parse(w.localStorage.getItem('beachwalk.save') || 'null'); } catch (e) { log('save', e && e.message); }
const find = (o) => { if (!o || typeof o !== 'object') return null; if (Array.isArray(o.digs)) return o.digs; for (const k in o) { const r = find(o[k]); if (r) return r; } return null; };
const digs = find(saved), json = JSON.stringify(digs || []);
log(`checkpoint: digs ${digs ? digs.length : 'MISSING'} (${(json.length / 1024).toFixed(1)} KB) | ages ${digs ? digs[0][7] + ', ' + digs[69][7] : '-'}`);
const before = D.recs.map((r) => [r[0], r[2]]);
D.recs.length = 0; D.show(); const gone = drawn().length;
D.load(digs);
const after = D.recs.map((r) => [r[0], r[2]]);
const same = after.length === before.length && after.every((p, i) => Math.abs(p[0] - before[i][0]) < 0.01 && Math.abs(p[1] - before[i][1]) < 0.01);
const t = D.attr.array; const nowT = (b.state && b.state().t) || 0;
log(`cleared: drawn ${gone} | loaded back: ${D.recs.length}, same places ${same}, drawn ${drawn().length}`);
const bad = D.load([[1, 2], 'x', [NaN, 0, 0, 0, 0, 0, 1, 0, 0.2, 0.1, 3, 0, 0, 0]]); const junkOk = D.recs.length === 0;
D.load(digs);
const ok = D.recs.length === 70 && nearOk && farOk && digs && digs.length === 70 && same && gone === 0 && junkOk && digs[69][7] >= 590;
log(`junk in a save refused ${junkOk} | HOLES STAY DUG: ${ok ? 'ok' : 'WRONG'}`);
log('DONE');
