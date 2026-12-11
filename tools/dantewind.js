/* THE FINAL BOSS'S BACKSWING, MEASURED (2026-12-09, the owner: "make the final boss animations feel better and look better to fight.
 * his backswing is too fast to read too"). Into the throne room (`thrgo.js`); Dante's two swing clips (`attack1` the smash, `attack2`
 * the backhand; `attack2m` its mirror) sampled 60 times each, posed by hand: each fist and his head in his own frame (x his right, y up,
 * z ahead), the fists' distance from where they are on the contact frame (`hit`), and the frame that distance peaks before the contact —
 * the backswing's furthest, which is the cock to hold. Then each of his five swings as the game plays it now (`mutClipTime`): seconds
 * to that cock, the cock to the contact, the contact to the end.
 *   PB_PORT=4245 PB_WAIT=400 PB_Q='&f=/tools/dantewind.js' sh tools/probe.sh evalFile <out> */
w.eval(await (await fetch('/tools/thrgo.js?' + Date.now())).text());
log('throne', JSON.stringify(await w.__thrGo()));
let u = null; for (let i = 0; i < 400 && !((u = b.danteU()) && u.model && u.clips && u.clips.attack1 && !(u.clipsPending > 0)); i++) { w.__c13Step(1); if (i % 5 === 0) await sleep(30); }
if (!u || !u.clips || !u.clips.attack1) { log('no Dante', !!u); } else {
  const V = () => new (b.camera.position.constructor)(), m = u.model, P = u.g.position, yaw = u.g.rotation.y, R = u.kind.rig;
  const rel = (o) => { const v = o.getWorldPosition(V()).sub(P); const c = Math.cos(-yaw), s = Math.sin(-yaw); return [v.x * c + v.z * s, v.y, -v.x * s + v.z * c]; };
  const hr = m.getObjectByName(R.hand), hl = m.getObjectByName(R.handL), hd = m.getObjectByName(R.head);
  const f3 = (p) => p.map((x) => x.toFixed(2)).join(',');
  const was = u.holdAnim; u.holdAnim = true;
  const found = {};
  for (const [clip, key] of [['attack1', 'dA1'], ['attack2', 'dA2'], ['attack2m', 'dA2m']]) {
    const a = u.clips[clip]; if (!a) { log(clip, 'MISSING'); continue; }
    const A = b.MUT_ATTACKS ? b.MUT_ATTACKS[key] : u.atk[key]; const hit = (u.atk[key] || A).hit;
    u.mixer.stopAllAction(); a.reset().play(); a.setEffectiveWeight(1); const d = a.getClip().duration, N = 60, rows = [];
    for (let i = 0; i <= N; i++) { a.time = d * i / N; u.mixer.update(0); m.updateMatrixWorld(true); rows.push({ f: i / N, r: rel(hr), l: rel(hl), h: rel(hd) }); }
    const at = rows.reduce((best, x) => (Math.abs(x.f - hit) < Math.abs(best.f - hit) ? x : best));
    const dist = (x) => Math.max(Math.hypot(x.r[0] - at.r[0], x.r[1] - at.r[1], x.r[2] - at.r[2]), Math.hypot(x.l[0] - at.l[0], x.l[1] - at.l[1], x.l[2] - at.l[2]));
    const pre = rows.filter((x) => x.f < hit - 0.02), cock = pre.reduce((best, x) => (dist(x) > dist(best) ? x : best), pre[0]);
    found[clip] = +(cock.f / hit).toFixed(2);
    log(`${clip} ${d.toFixed(2)} s, hit ${hit} | furthest back at ${cock.f.toFixed(3)} (= cockF ${(cock.f / hit).toFixed(2)}), ${dist(cock).toFixed(2)} m from the contact | fists then R ${f3(cock.r)} L ${f3(cock.l)} | at the contact R ${f3(at.r)} L ${f3(at.l)} head ${f3(at.h)}`);
    log('   the fists\' distance from the contact by tenths:', rows.filter((x, i) => i % 6 === 0).map((x) => x.f.toFixed(1) + ':' + dist(x).toFixed(2)).join(' '));
  }
  u.holdAnim = was;
  // each swing as the game plays it now: the clip time it shows at each moment of the swing (`mutClipTime` through `u.atk`)
  for (const k of ['dA1', 'dA2', 'dA2m', 'dA3', 'dA3m']) {
    const A = u.atk[k]; if (!A) { log(k, 'no atk'); continue; }
    const clip = u.kind.alias[k], a = u.clips[clip], d = a.getClip().duration, cf = found[clip] ?? 0.5, cockT = d * A.hit * cf, hitT = d * A.hit;
    let tC = null, t = 0; for (; t < A.wind + A.strike + A.recover + 1; t += 0.005) { const ct = b.mutClipTimeS ? b.mutClipTimeS(t, d, A) : null; if (ct === null) break; if (tC === null && ct >= cockT) tC = t; }
    const atHit = b.mutClipTimeS(A.wind, d, A), atEnd = b.mutClipTimeS(A.wind + A.strike + A.recover, d, A); let held = 0; for (let q = 0; q < A.wind; q += 0.005) { const ct = b.mutClipTimeS(q, d, A); if (ct >= cockT * 0.95 && ct <= cockT * 1.001) held += 0.005; }
    log(`   ${k}: on A.wind the clip shows ${(atHit / d).toFixed(3)} (its contact ${A.hit}) | within 5% of the cock for ${held.toFixed(2)} s | at the end ${(atEnd / d).toFixed(2)} of the clip`);
    log(`${k} (${clip}) as played: wind ${A.wind.toFixed(2)} s (the backswing to its furthest ${tC === null ? '?' : tC.toFixed(2)} s, its strike ${tC === null ? '?' : (A.wind - tC).toFixed(2)} s) | strike+recover ${(A.strike + A.recover).toFixed(2)} | rate ${A.rate} | real ${!!A.real} fluid ${!!A.fluid} natHold ${A.natHold || 0}`);
  }
}
// AND LIVE: him woken (the chain's scene skipped: `thrScene.phase` 2, `st.awake`), you 3 m in front of him and healed each frame, 40 s:
// every swing he throws, how long its clip sat within 5% of its furthest back (the hold, as drawn), when it landed, and a still at the
// first hold of each.
if (u && u.clips && u.clips.attack1 && new URLSearchParams(location.search).get('live') !== '0') {
  b.settings.devMode = false; b.fallbackLook = true;
  const S = b.thrSceneS(); if (S) S.phase = Math.max(S.phase || 0, 2);
  if (b.thrChainS && b.thrChainS()) { const C = b.thrChainS(); C.snapped = true; }
  u.st.awake = true; u.holdAnim = false;
  const cam = b.camera.position, P = u.g.position, yw = u.g.rotation.y;
  cam.set(P.x + Math.sin(yw) * 3.2, cam.y, P.z + Math.cos(yw) * 3.2); b.lookAt(P.x, P.y + 1.6, P.z);
  const seen = {}, log2 = []; let cur = null, landed = 0, lastHit = u.hitAt, thrown = 0, hurt = 0, hp0 = b.state().hp;
  for (let f = 0; f < 60 * 40 && u.st.alive; f++) {
    b.lookAt(P.x, P.y + 1.6, P.z); w.__c13Step(1);
    if (b.state().hp < hp0) hurt += hp0 - b.state().hp; b.heal(); hp0 = b.state().hp;
    const k = u.st.atk >= 0 ? u.st.swing : null;
    if (k && (!cur || cur.k !== k || u.st.atk < cur.last)) { if (cur) log2.push(cur); cur = { k, held: 0, t: 0, last: 0, shot: false }; thrown++; }
    if (!k && cur) { log2.push(cur); cur = null; }
    if (cur) {
      cur.t += 1 / 60; cur.last = u.st.atk;
      const A = u.atk[k], a = u.clips[u.kind.alias[k]], d = a.getClip().duration, cockT = d * A.hit * (A.cockF || 0.6);
      if (a.time >= cockT * 0.95 && a.time <= cockT * 1.01) { cur.held += 1 / 60;
        if (!seen[k] && cur.held > 0.08) { seen[k] = 1; const c0 = cam.clone(); cam.set(P.x + Math.sin(yw + 0.9) * 5, P.y + 1.8, P.z + Math.cos(yw + 0.9) * 5); b.lookAt(P.x, P.y + 1.5, P.z); b.camera.updateMatrixWorld(true); shot('hold_' + k, 560, 1.3); cam.copy(c0); b.lookAt(P.x, P.y + 1.6, P.z); } }
    }
    if (u.hitAt && u.hitAt !== lastHit) { lastHit = u.hitAt; landed++; if (cur) cur.hit = +cur.t.toFixed(2); }
    if (f % 30 === 0) await sleep(5);
  }
  if (cur) log2.push(cur);
  log('live: swings', thrown, '| landed on you', landed, '| health lost', hurt.toFixed(1), '| dante awake', u.st.awake, 'alive', u.st.alive);
  for (const r of log2.slice(0, 16)) log(`  ${r.k}: held ${r.held.toFixed(2)} s, lasted ${r.t.toFixed(2)} s${r.hit !== undefined ? ', landed at ' + r.hit + ' s' : ''}`);
}
