/* JOLT FOR THE GAME'S OWN THINGS (2026-11-28, the owner: "DO 1 2 3 5" — `jphPropSweep`, `jragProps`, `jphFloatStep`, `magJoltSolid`).
 * One place a page (`&room=keep|tav|fort|c13|beach`), each part with Jolt's help and without (`__jpsOff`, `__jrpOff`, `__jflOff`, `__mjOff`):
 *   THROW (`&part=throw`): from `&n=` spots, a stone thrown hard (the game's own throw) at the nearest drawn wall each of 12 ways — every
 *          frame the stone's move crossing a DRAWN face is a pass through;
 *   ROUND (`&part=round`): 160 rounds' traces (`magTraceS`) from those spots, level and up and down — where the trace's stone is further
 *          than the drawn face on the line (`worldDrawnHit`), the round went through it;
 *   BODY  (`&part=body`): a man kicked into stones and a crate (the beach) or a store (the keep) — what moved, what broke;
 *   FLOAT (`&part=float`, the keep): a man kicked off the pier's end into the sea — held up, freed, how low.
 *   PB_PORT=4342 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/joltuse.js&room=keep&part=throw' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'keep', PART = Q.get('part') || 'throw', N = +(Q.get('n') || 4);
let rs = 11; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const idle = async (n, ms = 30) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const RB = (id) => async () => { const R = b.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); };
const ROOMS = { beach: async () => { b.tp(9, 1.7, -60); }, keep: RB('keep'), tav: RB('tav'), dojo: RB('dojo'), bunker: RB('bunker'), sew: RB('sewer'), whale: RB('whale'),
  tmp: async () => { b.loadTemple(); await idle(300); b.placeInTemple(); },
  fort: async () => { b.loadFort(); await waitFor(() => b.fortRdy() && b.fortWallsReady(), 400); for (let i = 0; i < 80 && !b.fortWallsReady(); i++) { b.fortWallsStep(1e9); await sleep(200); } b.placeInFort(); },
  c13: async () => { b.loadC13(); await waitFor(() => b.c13State().ready); b.placeInC13(); } };
try { await ROOMS[ROOM](); } catch (e) { log('ENTER FAILED', ROOM, e && e.message); }
await idle(240, 20);
if (['tav', 'keep', 'c13', 'dojo', 'bunker', 'sew', 'whale', 'tmp'].includes(ROOM)) { const J = () => b.JROOMS()[ROOM]; await waitFor(() => J() && J().ready, 900); log('jolt room', ROOM, !!(J() && J().ready), J() ? J().n + ' triangles in ' + J().bodies.length + ' slabs, ' + J().ms.toFixed(0) + ' ms' : ''); }
if (ROOM === 'fort') await waitFor(() => b.JPH && b.JPH.siteBodies && b.JPH.siteBodies.length, 900);
w.__clockOn(); for (let i = 0; i < 120; i++) w.__adv(1);
const C = b.camera, T = b.THREE, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const spots = [];
for (let t = 0; t < N; t++) {
  const yaw = rnd() * Math.PI * 2; key('KeyW', true); for (let i = 0; i < 50; i++) { b.look(yaw, 0); w.__adv(1); } key('KeyW', false); for (let i = 0; i < 20; i++) w.__adv(1);
  spots.push([C.position.x, C.position.y, C.position.z, b.camBaseY]);
}
const at = (S) => { C.position.set(S[0], S[1], S[2]); b.camBaseY = S[3]; };
const OFF = Q.get('offvar') || { throw: '__jpsOff', round: '__mjOff', body: '__jrpOff', float: '__jflOff' }[PART];

if (PART === 'throw') {
  const stone = b.physPropsS().filter((p) => p.mesh && p.mesh.parent === b.scene && !p.dead && !p.onImpact && !p.drift && !p.floorAt && !p.inside && !p.room && p.radius < 0.25).sort((a, c) => a.radius - c.radius)[0];
  if (!stone) log('no stone');
  for (const off of [true, false]) {
    w[OFF] = off; let thrown = 0, cross = 0, throws = 0; const where = [], sw0 = b.JPH.propSweeps || 0;
    for (const S of spots) for (let k = 0; k < 12; k++) {
      at(S); for (let i = 0; i < 3; i++) w.__adv(1); at(S);
      const a = k / 12 * Math.PI * 2, d = new T.Vector3(Math.sin(a), 0.06, Math.cos(a)).normalize();
      const wh = b.worldDrawnHit(C.position, d, 14, 0.3); if (!wh || wh.t < 1.2) continue;
      stone.mesh.position.copy(C.position).addScaledVector(d, 0.7); stone.vel.set(0, 0, 0); stone.asleep = false; stone.dead = false;
      b.grabS(stone); for (let i = 0; i < 8; i++) { at(S); b.lookAt(wh.point.x, wh.point.y, wh.point.z); w.__adv(1); }
      b.throwHeldS(); throws++;
      const prev = stone.mesh.position.clone(); let mine = 0;
      for (let i = 0; i < 100; i++) { at(S); w.__adv(1); const p = stone.mesh.position, L = p.distanceTo(prev);
        if (L > 0.002 && L < 3) { const dd = p.clone().sub(prev).multiplyScalar(1 / L); stone.mesh.visible = false; const h = b.worldDrawnHit(prev, dd, L, 0.001); stone.mesh.visible = true; if (h) { mine++; if (where.length < 6) { const o = h.hit && h.hit.object, m = o && (Array.isArray(o.material) ? o.material[0] : o.material); const jr = b.jphRaySolidS ? b.jphRaySolidS(prev, dd, L + 0.3) : null; where.push([+(h.point.y).toFixed(2), +L.toFixed(2), dd.y.toFixed(2), o && (o.name + '<' + (o.parent && o.parent.name)), m && m.name, 'jolt', jr]); } } }
        prev.copy(p); }
      if (mine) thrown++; cross += mine;
    }
    log(`THROW ${ROOM} ${off ? 'OLD' : 'JOLT'}: ${throws} throws, ${thrown} went through a drawn face (${cross} frames) ${JSON.stringify(where)} | Jolt corrections ${(b.JPH.propSweeps || 0) - sw0}`);
  }
}
if (PART === 'round') {
  for (const off of [true, false]) {
    w[OFF] = off; let n = 0, thru = 0, joltN = b.JPH.roundHits || 0; const ex = [];
    for (const S of spots) for (let k = 0; k < 40; k++) {
      at(S); const a = rnd() * Math.PI * 2, el = (rnd() - 0.6) * 1.2, d = new T.Vector3(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el));
      const h = b.magTraceS(d); n++;
      const wd = b.worldDrawnHit(C.position, d, 80, 0.15);
      if (!wd) continue;
      const ht = h ? h.t : 1e9;
      if (h && h.kind === 'foe') continue;
      if (wd.t < ht - 0.3) { thru++; if (ex.length < 5) ex.push([+wd.t.toFixed(2), h ? +h.t.toFixed(2) : null, h ? h.kind : null, +d.y.toFixed(2)]); }
    }
    log(`ROUND ${ROOM} ${off ? 'OLD' : 'JOLT'}: ${n} rounds, ${thru} past a drawn face (drawn t, trace t, kind, dir y) ${JSON.stringify(ex)} | Jolt's own hits ${(b.JPH.roundHits || 0) - joltN}`);
  }
}
if (PART === 'body') {
  for (const off of [true, false]) {
    w[OFF] = off;
    let X, Z, target = null, kind = '';
    if (ROOM === 'beach') { const cr = (b.cratesS() || []).find((c) => !c.broken && c.group.parent); if (!cr) { log('no crate'); break; } X = cr.x; Z = cr.z; target = cr; kind = 'crate'; }
    else { const S = b.keepStoresS().find((x) => !x.dead && x.box); if (!S) { log('no store'); break; } const c = S.box.getCenter(new T.Vector3()); X = c.x; Z = c.z; target = S; kind = 'store'; }
    const ang = rnd() * Math.PI * 2, ux = Math.sin(ang), uz = Math.cos(ang);
    const floor = (x, z) => (ROOM === 'beach' ? b.groundUnderS(x, z) : (b.keepStandAtS(x, z, 802, 3) || { f: 800 }).f);
    const sx = X - ux * 2.4, sz = Z - uz * 2.4, fy = floor(sx, sz);
    // stones between him and it
    const stones = b.physPropsS().filter((p) => p.mesh && p.mesh.parent === b.scene && !p.dead && !p.onImpact && !p.drift && !p.room && p.radius < 0.25).slice(0, 3);
    stones.forEach((p, i) => { const k = 0.35 + i * 0.3, x = sx + ux * k + uz * (i - 1) * 0.2, z = sz + uz * k - ux * (i - 1) * 0.2; p.mesh.position.set(x, floor(x, z) + p.restH + 0.01, z); p.vel.set(0, 0, 0); p.asleep = false; });
    for (let i = 0; i < 40; i++) w.__adv(1);
    const s0 = stones.map((p) => p.mesh.position.clone());
    const u = b.mutSpawnTest(sx, sz, 'farmer1', fy);
    for (let i = 0; i < 900 && !(u.model && u.mixer); i++) { C.position.set(sx - ux * 4, fy + 1.7, sz - uz * 4); b.camBaseY = C.position.y; w.__adv(1); await sleep(8); }
    for (let i = 0; i < 30; i++) { C.position.set(sx - ux * 4, fy + 1.7, sz - uz * 4); b.lookAt(X, fy + 1, Z); w.__adv(1); }
    u.st.awake = false; u.st.hp = 1; b.hurtMutantS(u, 99, 0.6); b.kickRagStartS(u, ux, uz, 1.4);
    if (u.rag && !u.rag.jr) log('  (not a Jolt body)');
    for (let i = 0; i < 1; i++) { /* the throw is read on the first step */ }
    for (let i = 0; i < 240; i++) { C.position.set(sx - ux * 4, fy + 1.7, sz - uz * 4); w.__adv(1); }
    const moved = stones.map((p, i) => +p.mesh.position.distanceTo(s0[i]).toFixed(2));
    log(`BODY ${ROOM} ${off ? 'OLD' : 'JOLT'}: jolt body ${!!(u.rag && u.rag.jr && !u.rag.jr.frozen)} | stones moved ${JSON.stringify(moved)} | the ${kind} ${kind === 'crate' ? (target.broken ? 'BROKE' : 'stood') : (target.dead ? 'BROKE' : 'stood')} | contacts ${b.JPH.ragProps || 0}`);
    u.g.visible = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } u.st.alive = false;
    for (let i = 0; i < 30; i++) w.__adv(1);
  }
}
if (PART === 'float') {
  for (const S of b.keepStoresS()) if (!S.dead) b.smashKeepStoreS(S, 0, true);
  const gx = -6000 - 3.2, gz = 6000 + 32.9, st0 = b.keepStandAtS(gx, gz, 800.5, 1.0), fy = st0 ? st0.f : 802;
  // the way to the water: the first heading from the pier's end whose ground 3 m on is the sea
  let ux = 0, uz = 1;
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = gx + Math.sin(a) * 3, z = gz + Math.cos(a) * 3, s = b.keepStandAtS(x, z, fy + 0.5, 6); if (!s || s.sea || s.f < fy - 1.5) { ux = Math.sin(a); uz = Math.cos(a); break; } }
  for (const off of [true, false]) {
    w[OFF] = off;
    const u = b.mutSpawnTest(gx, gz, 'farmer1', fy);
    for (let i = 0; i < 900 && !(u.model && u.mixer); i++) { C.position.set(gx - ux * 3, fy + 1.7, gz - uz * 3); b.camBaseY = C.position.y; w.__adv(1); await sleep(8); }
    for (let i = 0; i < 20; i++) { C.position.set(gx - ux * 3, fy + 1.7, gz - uz * 3); b.lookAt(gx, fy + 1, gz); w.__adv(1); }
    u.st.awake = false; u.st.hp = 1; b.hurtMutantS(u, 99, 0.6); b.kickRagStartS(u, ux, uz, 1.4);
    const jolt = !!(u.rag && u.rag.jr && !u.rag.jr.frozen);
    let low = 9, freed = false, wetF = 0; const tl = [];
    for (let i = 0; i < 360; i++) { C.position.set(gx - ux * 3, fy + 1.7, gz - uz * 3); w.__adv(1);
      if (!u.rag) break; const H = u.rag.byName.Character1_Hips.p, wl = b.keepWaterAtS ? b.keepWaterAtS(H.x, H.z) : 0;
      if (u.rag.jr && u.rag.jr.frozen) freed = true; if (u.rag.jr && u.rag.jr.wet) wetF++;
      low = Math.min(low, H.y - wl); if (i % 15 === 14) tl.push(+(H.y - wl).toFixed(2)); }
    log('  end: rag', !!u.rag, '| visible', u.g.visible, '| retired', !!u.retired, '| alive', u.st.alive, '| gone', !!u.gone, '| in mutants', b.mutants.includes(u), '| frames with a body', tl.length * 15);
    log(`FLOAT ${off ? 'OLD' : 'JOLT'}: kicked ${ux.toFixed(2)},${uz.toFixed(2)} | jolt body ${jolt} | hips under the surface at their lowest ${(-low).toFixed(2)} m, each second ${JSON.stringify(tl)} | in the water ${wetF} frames | freed ${freed}`);
    u.g.visible = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } u.st.alive = false;
    for (let i = 0; i < 30; i++) w.__adv(1);
  }
}
log('DONE');
