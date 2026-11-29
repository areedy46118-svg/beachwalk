/* A SECOND BLOW ON A BODY LYING ON JOLT (2026-11-28): the game throws a body by seeds on its joints; a Jolt body read them once, at the
 * kill, so a round, the boot or a blade into a corpse stilled it (`ragBlowStart`) and threw nothing. Here (`&room=beach|tav|keep`): a man
 * killed, left to lie 4 s, then each blow in turn with 2.5 s after it — how far the hips went, and how long the body took to sleep again.
 * `&old=1` runs the same with `window.__jragSeedOld` (the first seed only).
 *   PB_PORT=4471 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/jragblow.js&room=tav' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'beach';
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;   // (`&w___jhfOff=1`: any switch of the page's, set from the query)
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const idle = async (n, ms = 30) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const RB = (id) => async () => { const R = b.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); };
const C = b.camera, T = b.THREE;
let at;
if (ROOM === 'beach') { b.tp(9, 1.7, -60); await idle(120, 20); at = { x: 9, z: -66, f: b.groundUnderS(9, -66) }; }
else { await RB(ROOM)(); await idle(200, 20); await waitFor(() => b.JROOMS()[ROOM] && b.JROOMS()[ROOM].ready, 600); at = { x: C.position.x, z: C.position.z + 0.01, f: b.camBaseY - 1.7 }; }
w.__clockOn(); for (let i = 0; i < 90; i++) w.__adv(1);
const eye = new T.Vector3(ROOM === 'beach' ? at.x : C.position.x, at.f + 1.7, ROOM === 'beach' ? at.z + 4 : C.position.z); const hold = () => { C.position.copy(eye); b.camBaseY = eye.y; };
/* (`&men=N`, the beach: N men killed and kicked one after another 7 m apart down the sand — how long each took to lie still (Jolt's own
 * sleep), how far he went, how deep his lowest joint lies in the drawn sand. The sand's shape judged: `&w___jhfOff=1` is the old mesh.) */
if (+(Q.get('men') || 0) > 0) {
  const out = [];
  for (let k = 0; k < +Q.get('men'); k++) {
    const x = 9 + (k % 3) * 2.5, z = at.z - 7 * k, f = b.groundUnderS(x, z); eye.set(x, f + 1.7, z + 4); hold(); for (let i = 0; i < 20; i++) { hold(); w.__adv(1); }
    const u = b.mutSpawnTest(x, z, 'farmer1', f);
    for (let i = 0; i < 900 && !(u.model && u.mixer); i++) { hold(); w.__adv(1); await sleep(8); }
    for (let i = 0; i < 20; i++) { hold(); w.__adv(1); }
    u.st.awake = false; u.st.hp = 1; for (let t = 0; t < 4 && u.st.alive && !u.st.struck; t++) { b.hurtMutantS(u, 99, 0.3 + (k % 3) * 0.35); if (!u.st.struck) for (let i = 0; i < 20; i++) { hold(); w.__adv(1); } }   // (a blow he blocks is not a kill: again, up to four)   // (killed, and the game's own death throws him: a kick on top of a dying man is two bodies, one after the other)
    let born = -1; for (let i = 0; i < 400 && !u.rag; i++) { hold(); w.__adv(1); born = i; }
    let slept = -1, p0 = null, went = 0, deep = 9, jolt = false, gone = -1, seen = false; let rag0 = null, bodies = 0;
    for (let i = 0; i < 360; i++) { hold(); w.__adv(1); const r = u.rag;
      if (!r) { if (seen && gone < 0) gone = i; continue; }
      seen = true; if (!p0) p0 = r.byName.Character1_Hips.p.clone(); if (r.jr && !r.jr.frozen) jolt = true;
      if (slept < 0 && i > 10 && r.asleep) slept = i;
      if (r !== rag0) { rag0 = r; bodies++; } went = r.byName.Character1_Hips.p.distanceTo(p0); deep = 9; for (const q of r.parts) deep = Math.min(deep, q.p.y - b.groundUnderS(q.p.x, q.p.z)); }
    out.push(!seen ? `no body (alive ${u.st.alive}, struck ${!!u.st.struck}, hp ${u.st.hp}, drawn ${u.g.visible}, clip ${u.st.deathClip || u.st.dieClip || '?'}, down at ${born} frames)` : `${slept < 0 ? 'never slept' : (slept / 60).toFixed(1) + ' s'}, went ${went.toFixed(1)} m, lowest joint ${deep.toFixed(2)}${jolt ? '' : ' (not Jolt)'}${gone >= 0 ? ', body let go at ' + (gone / 60).toFixed(1) + ' s' : ''}${bodies > 1 ? ', ' + bodies + ' bodies' : ''}, down ${((born + 1) / 60).toFixed(1)} s after the blow`);
    const r = u.rag || { parts: [] };
    u.g.visible = false; for (const q of r.parts) { q.p.y -= 300; q.pp.y -= 300; } u.st.alive = false; for (let i = 0; i < 20; i++) { hold(); w.__adv(1); }
  }
  log(`${Q.get('w___jhfOff') ? 'THE MESH' : 'THE HEIGHT FIELD'}: asleep after / went / lowest joint over the drawn sand — ` + out.join(' | '));
  log('laid to rest by the game ' + (b.JPH.laid || 0) + ' | Jolt bodies left ' + b.JRAGS.list.length);
  log('patches built ' + b.JBS.builds + ', the last ' + b.JBS.ms.toFixed(1) + ' ms');
}
else for (const old of (Q.get('old') ? [true, false] : [false])) {
  w.__jragSeedOld = old;
  const u = b.mutSpawnTest(at.x + (ROOM === 'beach' ? 0 : 1.2), at.z + (ROOM === 'beach' ? 0 : 1.2), 'farmer1', at.f);
  for (let i = 0; i < 900 && !(u.model && u.mixer); i++) { hold(); w.__adv(1); await sleep(8); }
  for (let i = 0; i < 30; i++) { hold(); w.__adv(1); }
  u.st.awake = false; u.st.hp = 1; const killed = b.hurtMutantS(u, 99, 0.6);
  log(`   the blow: returned ${killed} | hp ${u.st.hp} | struck ${!!u.st.struck} | alive ${u.st.alive} | a body at once ${!!u.rag}`);
  if (!u.rag) b.kickRagStartS(u, 0.3, -0.95, 0.6);
  for (let i = 0; i < 20 && !u.rag; i++) { hold(); w.__adv(1); }
  log(`   then: a body ${!!u.rag} | struck ${!!u.st.struck} | alive ${u.st.alive} | hp ${u.st.hp}`);
  for (let i = 0; i < 180; i++) { hold(); w.__adv(1); }
  if (!u.rag) { log(`he has no body after 3 s | alive ${u.st.alive} | struck ${!!u.st.struck} | hp ${u.st.hp} | drawn ${u.g.visible}`); continue; }
  { const rr = u.rag, H0 = rr && rr.byName.Character1_Hips.p.clone(); let vmax = 0, who = '';
    for (let i = 0; i < 60; i++) { const P0 = rr.parts.map((q) => q.p.clone()); hold(); w.__adv(1); rr.parts.forEach((q, k) => { const v = q.p.distanceTo(P0[k]) * 60; if (v > vmax) { vmax = v; who = q.name.replace('Character1_', ''); } }); }
    if (rr) log(`   the 4th second: hips drifted ${rr.byName.Character1_Hips.p.distanceTo(H0).toFixed(3)} m, the fastest joint ${vmax.toFixed(3)} m/s (${who}) | Jolt bodies awake ${rr.jr && rr.jr.segs ? rr.jr.segs.filter((s) => s.body && b.JPH.bi.IsActive(s.body.GetID())).length + '/' + rr.jr.segs.length : '-'}`); }
  const r = u.rag; if (!r) { log('no body'); continue; }
  log(`${ROOM} ${old ? 'FIRST SEED ONLY' : 'EVERY SEED'}: a Jolt body ${!!(r.jr && !r.jr.frozen)} | asleep after 4 s ${!!r.asleep}`);
  const H = r.byName.Character1_Hips, chest = r.byName.Character1_Spine1 || r.byName.Character1_Spine || H;
  const blows = [['round', () => b.magShootCorpseS(u, chest, new T.Vector3(0.6, 0, -0.8))], ['boot', () => b.ragKickS(u, H, -0.8, 0.6)], ['blade', () => b.ragHitS(u, chest, 0.8, 0.7, 0.7)], ['round again', () => b.magShootCorpseS(u, H, new T.Vector3(-1, 0, 0))]];
  for (const [nm, f] of blows) {
    const p0 = H.p.clone(); f(); let slept = -1, top = 0;
    for (let i = 0; i < 150; i++) { hold(); w.__adv(1); top = Math.max(top, H.p.y - p0.y); if (slept < 0 && i > 5 && r.asleep) slept = i; if (!u.rag) break; }
    log(`   ${nm}: hips moved ${Math.hypot(H.p.x - p0.x, H.p.z - p0.z).toFixed(2)} m along, rose ${top.toFixed(2)} | asleep again after ${slept < 0 ? 'never (2.5 s)' : (slept / 60).toFixed(2) + ' s'} | frozen ${!!(r.jr && r.jr.frozen)}`);
  }
  u.g.visible = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } u.st.alive = false;
  for (let i = 0; i < 30; i++) w.__adv(1);
}
log('DONE');
