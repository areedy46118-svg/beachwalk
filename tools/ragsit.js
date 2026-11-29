/* "MAKE THE DEATH RAGDOLLS NOT BE SITTING UP EVERYTIME LIKE THIS IT HAPPENS ALOT" (2026-11-29, a still of a body propped upright on the
 * crates by a wall). The first castle's street: men killed by a kick at the nearest wall from 1.2-2 m off it, eight of them, one at a
 * time; 6 s on, each body's head over its hips (sitting > 0.35 m) and whether it is asleep. `&off=1` the old way (`__jragSitOff`).
 *   PB_PORT=4949 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/ragsit.js' <out> */
const Q = new URLSearchParams(location.search);
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
if (Q.get('off')) w.__jragSitOff = true;
w.__clockOn(); b.settings.devMode = true;
const C = b.camera, T = b.THREE, rows = []; let sitting = 0, n = 0;
const base = C.position.clone();
const N = +(Q.get('n') || 8);
for (let k = 0; k < N; k++) {
  // a wall: from the player's spot, rays round to the nearest drawn face 2.5-7 m off
  const a0 = k / N * Math.PI * 2 + k * 0.37; let best = null;
  for (let j = 0; j < 24; j++) { const a = a0 + j / 24 * Math.PI * 2, d = new T.Vector3(Math.sin(a), 0, Math.cos(a)); const h = b.worldDrawnHit(new T.Vector3(base.x, base.y - 0.7, base.z), d, 8, 0); if (h && h.t > 2.5 && (!best || h.t < best.t)) best = { t: h.t, d }; }
  if (!best) continue;
  const off = 1.3 + (k % 3) * 0.35, ux = base.x + best.d.x * (best.t - off), uz = base.z + best.d.z * (best.t - off);
  const fy = b.groundUnderS ? b.groundUnderS(ux, uz) : base.y - 1.7;
  const u = b.mutSpawnTest(ux, uz, 'farmer' + (k % 8), fy);
  for (let i = 0; i < 400 && !(u.model && u.mixer); i++) { w.__adv(1); if (i % 20 === 0) await sleep(5); }
  u.st.awake = false; for (let i = 0; i < 10; i++) w.__adv(1);
  u.st.hp = 1; try { b.hurtMutantS(u, 99, 0.7); } catch (e) {} try { b.kickRagStartS(u, best.d.x, best.d.z, 0.8 + (k % 4) * 0.25); } catch (e) {}
  for (let i = 0; i < 60 * (+(Q.get('secs') || 6)); i++) w.__adv(1);
  const jr = u.rag && u.rag.jr; let up = null;
  if (u.rag) { const hp = u.rag.byName && (u.rag.byName['Character1_Hips'] || u.rag.parts[0]), hd = u.rag.byName && (u.rag.byName['Character1_Head']); if (hp && hd) up = hd.p.y - hp.p.y; }
  n++; if (up !== null && up > 0.35) sitting++;
  rows.push(`${k}: ${off.toFixed(2)} m off the wall | head over hips ${up === null ? '?' : up.toFixed(2)} | jolt ${!!jr} tips ${jr ? jr.tipN || 0 : '-'} | asleep ${u.rag ? !!u.rag.asleep : '-'}`);
  try { u.g.visible = false; } catch (e) {}
}
for (const r of rows) log(r);
log(`SITTING UP after ${Q.get('secs') || 6} s: ${sitting} of ${n} ${Q.get('off') ? '(OLD WAY)' : ''} | tips given ${b.JPH.sitTips || 0}`);
log('DONE');
