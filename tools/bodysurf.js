/* WHAT A BODY LANDS ON IS WHAT YOU HEAR (2026-11-27, `sfxBodyLand`, `ragSurf`): in the first castle, a farmer thrown onto the paving and one
 * thrown into the nearest wall; the recordings started (`sampleLog`) over the next 2.5 s for each, and every error.
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/bodysurf.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.__clockOn(); b.settings.devMode = true;
const men = b.mutants.filter((u) => u.st.alive && u.kind.fortBody && u.g.visible);
log('farmers', men.length);
const run = (nm, u, dx, dz, P) => {
  const n0 = b.sampleLogS().length;
  b.camera.position.set(u.g.position.x - dx, u.g.position.y + 1.6, u.g.position.z - dz); b.camBaseY = b.camera.position.y; b.lookAt(u.g.position.x, u.g.position.y + 1.2, u.g.position.z);
  b.hurtMutantS(u, 999, P);
  w.__psaLog = []; let minY = 9, r0 = u.rag;
  for (let f = 0; f < 150; f++) { w.__adv(1); if (u.rag) for (const q of u.rag.parts) minY = Math.min(minY, q.p.y - q.floor); }
  const r = u.rag || r0;
  log(nm, '| placed sounds', JSON.stringify(w.__psaLog.slice(0, 14)), '| rag', !!u.rag, 'keys', r ? Object.keys(r).filter((k) => /land|flop|t$|asleep|sleep/.test(k)).map((k) => k + '=' + (typeof r[k] === 'number' ? r[k].toFixed(2) : r[k])).join(',') : '-', '| lowest part over its floor', minY.toFixed(2));
};
if (men[0]) { const u = men[0]; run('onto the paving', u, 1.6, 0.4, 1.0); }
if (men[1]) { const u = men[1]; let best = null; for (let a = 0; a < 16; a++) { const dx = Math.cos(a * Math.PI / 8), dz = Math.sin(a * Math.PI / 8); for (let d = 0.3; d < 4; d += 0.2) if (b.keepWallNearS(u.g.position.x + dx * d, u.g.position.z + dz * d, 0.1, u.g.position.y + 0.5, u.g.position.y + 1.6)) { if (d > 0.9 && (!best || d < best[2])) best = [dx, dz, d]; break; } }
  log('nearest wall', best && best[2].toFixed(1)); if (best) run('into a wall', u, best[0] * 1.6, best[1] * 1.6, 1.0); }
log('errors', JSON.stringify((w.__fortErrs || []).slice(0, 4)));
log('DONE');
