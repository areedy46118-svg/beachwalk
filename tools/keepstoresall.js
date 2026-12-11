/* EVERYTHING THE OWNER HAS SAID ABOUT THE PIER'S CRATES AND BARRELS, IN ONE RUN (2026-11-28: "THE NEW CRATES AND BARRELS OUTSIDE THE TAVERN
 * HAVE BEEN CUASING ENDLESS ISSUES FIX EVERYTHING IVE SAID ABOUT THEM"). The keep placed as a sail leaves you; for every store (the eight
 * and the spliff crate):
 *   CLIMB  — from 1.2 m off, walk-up and run-up jumps: on top and whole? (he: "jump up these barrels again and they wont break")
 *   BUMP   — run into it 1 s, no jump: did it break, did the eye go into it?
 *   KICK   — the real kick until it breaks (`startKick`), the frame's cost that frame;
 * then, all broken, 4 s on: BOARDS — any floating (bottom > 6 cm over the floor under it) or under it ("THE BOARDS FLOAT"); and WALK —
 * across every footprint both ways, walking and running: a stop with the key held (blocked: "WHY IS THIS STILL BLOCKED"), a drop of the
 * feet on the ground or a fall ("i fall through the ground here"), and frames over 33 ms ("serious lag").
 *   PB_PORT=4360 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/keepstoresall.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = new URLSearchParams(location.search).get('dev') === '1'; b.fallbackLook = true;   // (dev off unless &dev=1: as a game)
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !(b.JROOMS && b.JROOMS().keep && b.JROOMS().keep.ready); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
const C = b.camera, T = b.THREE, KX = -6000, KZ = 6000, KY = 800;
const all = b.keepStoresS().slice(); if (b.keepCrateS() && !b.keepCrateS().dead) all.push(b.keepCrateS());
const idOf = (S) => (S.D ? S.D.id : 'spliffCrate');
const eye = () => (b.playerEyeS ? b.playerEyeS() : 1.7);
const feetNow = () => b.camBaseY - eye();
const keysOff = () => { for (const k of ['KeyW', 'Space', 'ShiftLeft', 'KeyC']) b.keys[k] = false; };
const besideOf = (S, d = 1.25) => { const B = S.box, cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2, out = [];
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, st = b.keepStandAtS(x, z, B.min.y + 0.3, 0.3); if (st && Math.abs(st.f - B.min.y) < 0.35 && !st.sea) out.push({ x, z, f: st.f, a }); }
  return out; };
const put = (p) => { keysOff(); C.position.set(p.x, p.f + 1.7, p.z); b.camBaseY = C.position.y; for (let i = 0; i < 10; i++) w.__adv(1); };
const res = {};
// CLIMB and BUMP, while whole
for (const S of all) {
  const r = res[idOf(S)] = { kind: S.D ? S.D.kind : 'crate' };
  if (!S.mesh && !S.prop) { r.note = 'not placed'; continue; }
  const B = S.box, cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2, top = B.max.y, sides = besideOf(S);
  r.top = +(top - B.min.y).toFixed(2); r.sides = sides.length;
  if (!sides.length) { r.note = 'no floor beside it'; continue; }
  let on = 0, tries = 0, broke = false, peak = -9;
  for (const from of sides.slice(0, 3)) for (const run of [false, true]) for (const jAt of [6, 12, 18]) {
    if (S.dead) { broke = true; break; }
    tries++; put(from); b.look(Math.atan2(-(cx - from.x), -(cz - from.z)), -0.1);
    for (let i = 0; i < 70; i++) { b.keys.KeyW = i < 36; b.keys.ShiftLeft = run; b.keys.Space = i === jAt; w.__adv(1); peak = Math.max(peak, feetNow()); }
    keysOff(); for (let i = 0; i < 20; i++) w.__adv(1);
    if (Math.abs(feetNow() - top) < 0.25 && Math.hypot(C.position.x - cx, C.position.z - cz) < 0.9 && !S.dead) on++;
  }
  r.climb = `${on}/${tries} on top`; r.peak = +(peak - B.min.y).toFixed(2); r.brokeClimbing = broke || !!S.dead;
  if (S.dead) continue;
  // BUMP: a run straight into it for a second
  const from = sides[0]; put(from); b.look(Math.atan2(-(cx - from.x), -(cz - from.z)), 0);
  let inside = 0; for (let i = 0; i < 60; i++) { b.keys.KeyW = true; b.keys.ShiftLeft = true; w.__adv(1); const p = C.position; if (p.x > B.min.x + 0.05 && p.x < B.max.x - 0.05 && p.z > B.min.z + 0.05 && p.z < B.max.z - 0.05 && p.y < top) inside++; }
  keysOff(); r.brokeBumped = !!S.dead; r.eyeInside = inside;
}
// KICK each until it breaks
const kickMs = [];
for (const S of all) {
  const r = res[idOf(S)]; if (S.dead) { r.kick = 'already broken'; continue; }
  const B = S.box, cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2, sides = besideOf(S, 1.0);
  let k = 0;
  for (const from of sides) { if (S.dead || k > 6) break; k++;
    put(from); b.lookAt(cx, from.f + 0.4, cz); b.KICK.cd = 0; b.stamina = 1; b.startKick();
    for (let i = 0; i < 30; i++) { const t0 = performance.now(); w.__adv(1); const dt = performance.now() - t0; kickMs.push(dt); if (dt > 33) r.slow = (r.slow || []).concat([Math.round(dt)]); } }
  r.kick = S.dead ? `broke on kick ${k}` : `NOT BROKEN after ${k} kicks`;
}
for (const S of all) if (!S.dead) b.smashKeepStoreS(S, 9);
for (let i = 0; i < 240; i++) w.__adv(1);
// BOARDS: floating / under
const boards = (b.shBoardsS || []).filter((d) => Math.abs(d.pos.x - KX) < 120 && Math.abs(d.pos.z - KZ) < 120);
let floatN = 0, underN = 0, worstF = 0; const fl = [];
for (const d of boards) {
  const lo = d.pos.y - Math.min(d.h.x, d.h.y, d.h.z);
  const st = b.keepStandAtS(d.pos.x, d.pos.z, d.pos.y + 0.3, 1.0); if (!st || st.sea) continue;
  const dh = b.worldDrawnHit(new T.Vector3(d.pos.x, lo - 0.01, d.pos.z), new T.Vector3(0, -1, 0), 2, 0.0); const drawnY = dh ? lo - 0.01 - dh.t : st.f;
  d._gridGap = lo - st.f; const gap = Math.min(lo - drawnY, d._gridGap);   // (the drawn ray can miss a one-sided plank: the nearer of the two)
  if (gap > 0.06) { floatN++; worstF = Math.max(worstF, gap); if (fl.length < 5) fl.push([+(d.pos.x - KX).toFixed(1), +(d.pos.z - KZ).toFixed(1), +gap.toFixed(2), 'grid ' + d._gridGap.toFixed(2), d.jb ? 'jolt' : 'old', d.awake ? 'awake' : 'still']); }
  if (gap < -0.08) underN++;
}
log(`BOARDS: ${boards.length} | floating over 6 cm ${floatN} (worst ${worstF.toFixed(2)} m) ${JSON.stringify(fl)} | under the floor ${underN} | on Jolt ${boards.filter((d) => d.jb).length}`);
// WALK across every footprint
const ms = []; let stops = 0, drops = 0, falls = 0, walks = 0; const stopAt = [], dropAt = [];
for (const S of all) {
  const B = S.box, cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2;
  for (const from of besideOf(S, 2.2)) for (const run of [false, true]) {
    const tx = cx * 2 - from.x, tz = cz * 2 - from.z; walks++;
    put(from); let still = 0, prevF = feetNow(), lowF = feetNow(), px = C.position.x, pz = C.position.z;
    for (let i = 0; i < 110; i++) {
      const dl = Math.hypot(tx - C.position.x, tz - C.position.z); if (dl < 0.35) break;
      b.look(Math.atan2(-(tx - C.position.x), -(tz - C.position.z)), -0.05); b.keys.KeyW = true; b.keys.ShiftLeft = run;
      const t0 = performance.now(); w.__adv(1); ms.push(performance.now() - t0);
      const mv = Math.hypot(C.position.x - px, C.position.z - pz); px = C.position.x; pz = C.position.z;
      const nearFp = C.position.x > B.min.x - 0.7 && C.position.x < B.max.x + 0.7 && C.position.z > B.min.z - 0.7 && C.position.z < B.max.z + 0.7;
      still = mv < 0.01 ? still + 1 : 0; if (still === 12 && nearFp) { stops++; if (stopAt.length < 8) stopAt.push([idOf(S), +(C.position.x - KX).toFixed(1), +(C.position.z - KZ).toFixed(1)]); }
      const f = feetNow(); if (nearFp && b.state().onGround && prevF - f > 0.05) { drops++; if (dropAt.length < 8) dropAt.push([idOf(S), +(prevF - f).toFixed(2), +(C.position.x - KX).toFixed(1), +(C.position.z - KZ).toFixed(1)]); } if (nearFp) lowF = Math.min(lowF, f); prevF = f;
    }
    keysOff(); if (from.f - lowF > 1.0) falls++;
  }
}
ms.sort((a, c) => a - c); kickMs.sort((a, c) => a - c);
for (const [id, r] of Object.entries(res)) log(`${id} (${r.kind}, top ${r.top}, feet peak ${r.peak}): ${r.note || ''} climb ${r.climb} | broke climbing ${r.brokeClimbing} | bumped: broke ${r.brokeBumped}, eye in it ${r.eyeInside} frames | ${r.kick}${r.slow ? ' | SLOW kick frames ' + JSON.stringify(r.slow) : ''}`);
log(`WALK across the footprints: ${walks} walks, blocked stops ${stops} ${JSON.stringify(stopAt)} | drops on the ground ${drops} ${JSON.stringify(dropAt)} | falls over 1 m ${falls} | frames median ${ms[ms.length >> 1].toFixed(1)} ms, worst ${ms[ms.length - 1].toFixed(0)}, over 33 ms ${ms.filter((x) => x > 33).length} | kick frames worst ${kickMs[kickMs.length - 1].toFixed(0)} ms`);
log('DONE');
