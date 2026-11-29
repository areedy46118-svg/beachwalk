/* A FARMER'S BODY IN THE SEA (2026-11-27, the owner: "THE FARMERS BODIES SHOULDNT FLOAT AWAY LIKE THAT IN THE WATER JUST HAVE THEM
 * REACT NATURAL"). On the beach, a farmer stood at the water's edge and in the surf (`&x=` list of x, the sea is toward -x), killed
 * by a kick out to sea; his hips followed for `&sec=` seconds: how far they went across the ground after he was down (each 2 s),
 * how high and low against the water's surface, and whether he is asleep / floating (`flK`).
 *   PB_PORT=4276 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/wetbody.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1000);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
const C = b.camera, Q = new URLSearchParams(location.search), XS = (Q.get('x') || '0,-2,-4,-6').split(',').map(Number), SEC = +(Q.get('sec') || 16), KIND = Q.get('k') || 'farmer1', HOW = Q.get('how') || 'kick';
const Z = +(Q.get('z') || -120);
w.__clockOn();
let prev = null;
for (const X of XS) {
  if (prev) { prev.g.visible = false; if (prev.rag) for (const q of prev.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } }
  const u = b.mutSpawnTest(X, Z, KIND, 0); prev = u;
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { C.position.set(X + 2.5, 1.7, Z); b.camBaseY = 1.7; w.__adv(1); await sleep(10); }
  for (let i = 0; i < 20; i++) w.__adv(1);
  u.st.awake = true; u.st.cool = 99; u.st.hp = 1; u.lastHitMine = true;
  C.position.set(X + 1.6, 1.7, Z); b.camBaseY = 1.7; b.lookAt(X, 1.0, Z); w.__adv(2);
  const sub0 = b.submersionAt ? b.submersionAt(X, Z) : '?', ws = b.waterSurfaceAt ? b.waterSurfaceAt(X, Z) : '?';
  if (HOW === 'kick') { b.kickDirS(-1, 0); b.kickManS(u); } else { u.st.hp = 0.5; b.hurtMutant(u, 1, 0.5); }
  for (let i = 0; i < 120 && !u.rag; i++) w.__adv(1);
  const r = u.rag; if (!r) { log(`x ${X}: no ragdoll`); continue; }
  const hip = () => (r.byName['Character1_Hips'] || r.parts[0]).p;
  let down = null; const marks = []; let ymin = 99, ymax = -99, wmin = 99, wmax = -99; const early = []; const h00 = hip().clone(); let bedMin = 99, dryMax = -99, depth = NaN;
  const OUT = Q.get('out') !== null ? +Q.get('out') : null;   // (&out=: the body carried out to that x a tenth of a second after the kill — deep water, where no man can be stood)
  for (let f = 0; f < SEC * 60; f++) {
    if (OUT !== null && f === 6) { const dx = OUT - hip().x; for (const q of r.parts) { q.p.x += dx; q.pp.x += dx; } }
    w.__adv(1);
    const h = hip(), wsH = b.waterSurfaceAt ? b.waterSurfaceAt(h.x, h.z) : 0;
    if (f < 150 && f % 10 === 0) { let vm = 0; for (const q of r.parts) vm = Math.max(vm, Math.hypot(q.p.x - q.pp.x, q.p.z - q.pp.z) * 180); early.push(`${(f / 60).toFixed(2)}:${(h.x - h00.x).toFixed(2)}/${h.y.toFixed(2)}/${(b.submersionAt(h.x, h.z)).toFixed(1)}/${vm.toFixed(1)}`); }
    if (!down && f >= 90) down = { p: h.clone(), f };   // (from 1.5 s after the kill: he is down by then)
    if (down && f > down.f + 30) { ymin = Math.min(ymin, h.y); ymax = Math.max(ymax, h.y); wmin = Math.min(wmin, h.y - wsH); wmax = Math.max(wmax, h.y - wsH); }
    if (down && f > down.f + 30) { let lo = 99, top = -99; for (const q of r.parts) { if (q.floor !== undefined) lo = Math.min(lo, q.p.y - q.r - q.floor); top = Math.max(top, q.p.y - (b.waterSurfaceAt(q.p.x, q.p.z))); } bedMin = Math.min(bedMin, lo); dryMax = Math.max(dryMax, top); const hb = (r.byName['Character1_Hips'] || r.parts[0]); depth = wsH - (hb.floor ?? NaN); }
    if (down && (f - down.f) % 120 === 0 && f > down.f) marks.push(`${((f - down.f) / 60).toFixed(0)}s:${Math.hypot(h.x - down.p.x, h.z - down.p.z).toFixed(2)}${r.asleep ? 'z' : ''}${(r.flK || 0) > 0.05 ? 'f' : ''}`);
  }
  const h = hip();
  log(`x ${X} alive ${u.st.alive} (sub ${typeof sub0 === 'number' ? sub0.toFixed(2) : sub0}, water ${typeof ws === 'number' ? ws.toFixed(2) : ws}): down at ${(down ? down.f / 60 : -1).toFixed(2)} s, at x ${down ? down.p.x.toFixed(2) : '?'} | drift after down every 2 s ${marks.join(' ')} | water depth at him ${depth.toFixed(2)} | hips y ${ymin.toFixed(2)}..${ymax.toFixed(2)}, hips against the surface ${wmin.toFixed(2)}..${wmax.toFixed(2)}, highest joint over the water ${dryMax.toFixed(2)}, lowest joint over the bed ${bedMin.toFixed(2)} | ended x ${h.x.toFixed(2)} z ${(h.z - Z).toFixed(2)} | asleep ${!!r.asleep} flK ${(r.flK || 0).toFixed(2)} fort ${!!r.fort}`);
}
log('DONE');
