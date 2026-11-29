/* EACH EFFECT'S FIRST TIME (2026-11-27, the owner: "tuning every cutscene and artifact effects so they are way better … make it so
 * there is no lag"). On the open beach, the loop frozen, each effect triggered once (twice: the second is the warm number) in front of
 * a farmer: the frame it fires and the 12 after, on the REAL clock — the slowest frame, and what was compiled (programs) and
 * uploaded (textures, geometries) across them. `&only=` comma list.
 *   PB_PORT=4281 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/fxhitch.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1500);
w.requestAnimationFrame = () => 0;
b.settings.devMode = true;
const R = b.renderer, T = b.THREE, C = b.camera, F = b.fxS, Q = new URLSearchParams(location.search), ONLY = Q.get('only') ? Q.get('only').split(',') : null;
const info = () => [R.info.programs ? R.info.programs.length : 0, R.info.memory.textures, R.info.memory.geometries];
const X = 8, Z = -120; C.position.set(X + 3, 1.7, Z); b.camBaseY = 1.7; b.lookAt(X, 1.0, Z);
for (let i = 0; i < 120; i++) { b.frame(1); await sleep(5); }
const fresh = async () => { const u = b.mutSpawnTest(X, Z, 'farmer1', 0); for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { b.frame(1); await sleep(10); } for (let i = 0; i < 20; i++) b.frame(1); u.st.awake = false; return u; };
const at = () => new T.Vector3(X, 1.1, Z), dirTo = () => new T.Vector3(-1, 0, 0);
const FX = {
  zap: async () => { F.zapArc(new T.Vector3(X, 1.8, Z), new T.Vector3(X + 0.4, 0.4, Z + 0.3), 0.012, 0.2); F.zapFlash(at(), 1); },
  worldSparks: async () => F.worldSparks(at(), 24, 1, 0),
  vmSparks: async () => F.spawnSparks(14, 1),
  skSparks: async () => F.skSparks(at(), dirTo(), false, 1),
  parry: async () => F.skSparks(at(), dirTo(), true, 1),
  mace: async () => F.maceShockwave(1),
  trader: async () => F.traderFlash(),
  sewFlash: async () => F.sewFlash(0.5),
  artFlash: async () => F.artFlash(1),
  immobilize: async (u) => b.artImmobilize(u),
  glass: async (u) => { b.artImmobilize(u); for (let i = 0; i < 40; i++) { b.frame(1); await sleep(25); } const t = performance.now(); F.kickShatter(u, new T.Vector3(-1, 0, 0)); log('  the kick itself', (performance.now() - t).toFixed(1), 'ms'); },
};
const NEEDS_U = { immobilize: 1, glass: 1 };
for (const [k, fn] of Object.entries(FX)) {
  if (ONLY && !ONLY.includes(k)) continue;
  const row = [];
  for (let rep = 0; rep < 2; rep++) {
    let u = null; if (NEEDS_U[k]) u = await fresh();
    C.position.set(X + 3, 1.7, Z); b.camBaseY = 1.7; b.lookAt(X, 1.0, Z);
    for (let i = 0; i < 20; i++) { b.frame(1); }
    await sleep(50);
    const i0 = info(); let worst = 0, sum = 0; let err = '';
    const t0 = performance.now();
    try { await fn(u); } catch (e) { err = e.message; }
    const tTrig = performance.now() - t0;
    for (let i = 0; i < 13; i++) { const s = performance.now(); b.frame(1); R.render(b.scene, C); const d = performance.now() - s; worst = Math.max(worst, d); sum += d; }
    R.getContext().finish && R.getContext().finish();
    const i1 = info();
    row.push(`${rep ? 'again' : 'first'}: call ${tTrig.toFixed(1)} ms, worst frame ${worst.toFixed(1)} ms (mean ${(sum / 13).toFixed(1)}), +prog ${i1[0] - i0[0]} +tex ${i1[1] - i0[1]} +geo ${i1[2] - i0[2]}${err ? ' ERR ' + err : ''}`);
    if (u) { u.g.visible = false; u.st.alive = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } }
    for (let i = 0; i < 90; i++) b.frame(1);
  }
  log(k.padEnd(12), row.join(' | '));
}
// a quiet baseline
{ let worst = 0, sum = 0; for (let i = 0; i < 30; i++) { const s = performance.now(); b.frame(1); R.render(b.scene, C); const d = performance.now() - s; worst = Math.max(worst, d); sum += d; } log('baseline     30 frames: worst', worst.toFixed(1), 'mean', (sum / 30).toFixed(1)); }
log('DONE');
