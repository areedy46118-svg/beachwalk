/* A KICKED MAN, DOWN AND UP, FRAME BY FRAME (2026-11-28, the owner: "the farmers getting up is so glitchy they fly around everywhere
 * and lag this is the single biggest thing just fix it"). The first castle, the fight off; a farmer made 1.8 m ahead, alive (hp 99),
 * kicked by the real kick `&n=` times (4) from a new heading each; 5 s each, every frame: his hips BONE in the world (what you see),
 * his group, whether he is a ragdoll / a Jolt one / rising, and the frame's cost. Per kick: how long down; the biggest one-frame jump
 * of the hips (a pop) in each phase — the flight, the hand-over from the ragdoll to the rise, the rise, standing; the hips' highest
 * after the first 0.35 s (flying about); the worst frame's ms; his lowest foot over the floor 1 s after standing.
 *   PB_PORT=4297 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/riseglitch.js&n=4' <out> */
const Q = new URLSearchParams(location.search), N = +(Q.get('n') || 4);
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
for (let i = 0; i < 1500 && !(b.JPH && b.JPH.site); i++) { b.frame(1); await sleep(20); }
w.__clockOn();
const T = b.THREE, C = b.camera;
const x0 = C.position.x, z0 = C.position.z, feet = b.camBaseY - 1.7;
for (let k = 0; k < N; k++) {
  const a = k * Math.PI / 2 + 0.3, fx = Math.sin(a), fz = Math.cos(a);
  b.tp ? b.tp(x0, feet + 1.7, z0) : C.position.set(x0, feet + 1.7, z0); b.camBaseY = feet + 1.7;
  const u = b.mutSpawnTest(x0 + fx * 1.8, z0 + fz * 1.8, 'farmer1', feet);
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { w.__adv(1); await sleep(8); }
  for (let i = 0; i < 20; i++) w.__adv(1);
  u.st.awake = true; u.st.cool = 99; u.st.hp = 99; u.lastHitMine = true;
  b.lookAt(u.g.position.x, feet + 1.0, u.g.position.z); for (let i = 0; i < 4; i++) w.__adv(1);
  b.KICK.cd = 0; b.stamina = 1; b.startKick();
  let hips = null; const bones = []; u.model.traverse((o) => { if (o.isSkinnedMesh) bones.push(...o.skeleton.bones); else if (o.isBone) bones.push(o); }); hips = bones.find((o) => /Hips(_hd)?$/.test(o.name)) || null; if (!hips) { log('no hips: bones', bones.length, bones.slice(0, 5).map((o) => o.name).join(','), 'model kids', u.model.children.map((o) => o.type + ':' + o.name).join(',')); break; } const hp = new T.Vector3(), last = new T.Vector3(); let haveLast = false;
  const R = { flight: [0, ''], hand: [0, ''], rise: [0, ''], stand: [0, ''] }; let downT = 0, upAt = -1, ragAt = -1, wasRag = false, high = 0, worst = 0, jolt = false, footMin = 9, gJump = 0; const gl = new T.Vector3(); let gOk = false;
  for (let f = 0; f < 300; f++) {
    const t0 = performance.now(); w.__adv(1); const ms = performance.now() - t0; if (f > 2) worst = Math.max(worst, ms);
    const t = f / 60, rag = !!u.rag; if (rag) { jolt = jolt || !!u.rag.jr; if (ragAt < 0) ragAt = t; downT = t - ragAt; }
    hips.getWorldPosition(hp);
    const ph = rag ? 'flight' : (wasRag && upAt < 0) ? (upAt = t, 'hand') : upAt >= 0 && t - upAt < 1.6 ? 'rise' : 'stand';
    if (haveLast) { const d = hp.distanceTo(last); if (d > R[ph][0]) R[ph] = [d, `${t.toFixed(2)} s`]; }
    if (gOk && !rag) gJump = Math.max(gJump, gl.distanceTo(u.g.position)); gl.copy(u.g.position); gOk = true;
    const fl = b.groundUnderS ? b.groundUnderS(hp.x, hp.z, hp.y) : feet; if (t > 0.35 && rag) high = Math.max(high, hp.y - (fl ?? feet));
    if (upAt >= 0 && t - upAt > 1.6 && t - upAt < 3.0) { for (const re of [/LeftFoot(_hd)?$/, /RightFoot(_hd)?$/]) { const ft = bones.find((o) => re.test(o.name)); if (ft) { const p = ft.getWorldPosition(new T.Vector3()); const g = b.groundUnderS ? b.groundUnderS(p.x, p.z, p.y + 0.5) : feet; footMin = Math.min(footMin, p.y - (g ?? feet)); } } }
    last.copy(hp); haveLast = true; wasRag = wasRag || rag;
  }
  log(`KICK ${k}: ragdoll ${wasRag} jolt ${jolt} | down ${downT.toFixed(2)} s, up at ${upAt.toFixed(2)} s | the biggest one-frame hips move: flight ${R.flight[0].toFixed(3)} m (${R.flight[1]}), hand-over ${R.hand[0].toFixed(3)}, rise ${R.rise[0].toFixed(3)} (${R.rise[1]}), standing ${R.stand[0].toFixed(3)} | group one-frame jump off the ragdoll ${gJump.toFixed(3)} | hips highest over the floor after 0.35 s ${high.toFixed(2)} m | lowest foot 1.6-3 s after up ${footMin.toFixed(3)} | worst frame ${worst.toFixed(1)} ms | alive ${u.st.alive}`);
  try { b.mutRemoveS ? b.mutRemoveS(u) : (u.g.visible = false, u.st.alive = false); } catch (e) { u.g.visible = false; }
  for (let i = 0; i < 10; i++) w.__adv(1);
}
log('DONE');
