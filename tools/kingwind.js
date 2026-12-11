/* THE DESERT'S FINAL BOSS'S BACKSWING, MEASURED (2026-12-09, the owner: "make the final boss animations feel better and look better to
 * fight. his backswing is too fast to read too" — the Scourger, `MUT_KINDS.king`). The temple by its dev teleport, the descent let
 * through (as `kingstudy.js`), then:
 *  - each blow's clip posed by hand: the axe head (`u.kAxeTip`) in his own frame, its distance from where it is on the contact frame,
 *    and the frame that distance peaks before the contact — the real top of the backswing — against the `cockF` set;
 *  - a live fight (`&secs`, 40), you standing 3 m off and healed: every swing he throws, frame by frame — the draw (the swing's start
 *    to 95 % of its cock, in clip time), the hold (within 95-101 % of it), the strike (the hold left to the contact), the axe head's
 *    fastest through the draw — and a still from the side at the top of the first of each.
 *   PB_PORT=4246 PB_WAIT=500 PB_Q='&f=/tools/kingwind.js' sh tools/probe.sh evalFile <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const Q = new URLSearchParams(location.search), SECS = +(Q.get('secs') || 40);
b.settings.devMode = false; b.fallbackLook = true;
const errs = []; w.addEventListener('error', (e) => errs.push('uncaught ' + e.message));
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u, T = b.THREE, C = b.camera, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
w.__clockOn();
C.position.set(X - 20, Y + F + 1.7, Z); b.lookAt(X, Y + F + 2, Z);
for (let i = 0; i < 600 && b.kingS().mode !== 'descend'; i++) w.__adv(1);
for (let i = 0; i < 30; i++) w.__adv(1); w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' })); w.__adv(2);
for (let i = 0; i < 30; i++) w.__adv(1);
const tip = u.kAxeTip, P = u.g.position, V = () => new T.Vector3();
const rel = (o) => { const v = o.getWorldPosition(V()).sub(P), yw = u.g.rotation.y, c = Math.cos(-yw), s = Math.sin(-yw); return [v.x * c + v.z * s, v.y, -v.x * s + v.z * c]; };
const KEYS = ['kgPlunge', 'kgAtk', 'kgCutB', 'kgCutC', 'kgCombo'], found = {};
log('blows', b.kingBlowsS());
log('mode', b.kingS().mode, '| tip', !!tip, '| use', JSON.stringify(u.kind.use));
// 1) posed by hand
if (tip) {
  const was = u.holdAnim; u.holdAnim = true;
  for (const k of KEYS) {
    const A = u.atk[k], a = A && u.clips[u.kind.alias[k] || A.clip]; if (!a) { log(k, 'no clip'); continue; }
    const mix = u.mixer; mix.stopAllAction(); a.reset().play(); a.setEffectiveWeight(1); const d = a.getClip().duration, N = 80, rows = [];
    for (let i = 0; i <= N; i++) { a.time = d * i / N; mix.update(0); u.model.updateMatrixWorld(true); rows.push({ f: i / N, p: rel(tip) }); }
    const at = rows.reduce((q, x) => (Math.abs(x.f - A.hit) < Math.abs(q.f - A.hit) ? x : q)), dist = (x) => Math.hypot(x.p[0] - at.p[0], x.p[1] - at.p[1], x.p[2] - at.p[2]);
    const pre = rows.filter((x) => x.f < A.hit - 0.02), top = pre.reduce((q, x) => (dist(x) > dist(q) ? x : q), pre[0]);
    found[k] = +(top.f / A.hit).toFixed(2);
    log(`${k} (${a.getClip().name}) ${d.toFixed(2)} s, hit ${A.hit} | the backswing's top at ${top.f.toFixed(3)} = cockF ${(top.f / A.hit).toFixed(2)} (set ${A.cockF}) ${dist(top).toFixed(2)} m from the contact, head at ${top.p.map((v) => v.toFixed(2))} | natHold ${A.natHold} rate ${A.rate} | wind ${A.wind && A.wind.toFixed(2)} strike ${A.strike && A.strike.toFixed(2)} recover ${A.recover && A.recover.toFixed(2)}`);
    log('   the head from its contact place, by tenths of the clip:', rows.filter((x, i) => i % 8 === 0).map((x) => x.f.toFixed(1) + ':' + dist(x).toFixed(2)).join(' '));
  }
  u.holdAnim = was; u.mixer.stopAllAction();
}
// 2) live
if (Q.get('favour')) { const U = Object.assign({}, u.kind.use); U[Q.get('favour')] = 3; u.kind.use = U; }   // (`&favour=kgCombo`: that blow drawn far more often — alone (`only`) he threw nothing in 30 s)
const F0 = b.tmpFloorAt(0, 0);
C.position.set(P.x - 3.2, Y + F0 + 1.7, P.z);
const seen = {}, rows = [], traced = {}; let cur = null, hp0 = b.state().hp, hurt = 0, prevTip = null;
for (let f = 0; f < 60 * SECS; f++) {
  b.lookAt(P.x, P.y + 1.8, P.z); w.__adv(1);
  const lost = b.state().hp < hp0 ? hp0 - b.state().hp : 0; if (lost) hurt += lost; b.heal(); hp0 = b.state().hp;
  if (lost && cur) cur.hurt = (cur.hurt || 0) + lost;
  const k = u.st.atk >= 0 && KEYS.includes(u.st.swing) ? u.st.swing : null;
  if (k && (!cur || cur.k !== k || u.st.atk < cur.last)) { if (cur) { if (Q.get('trace')) traced[cur.k] = (traced[cur.k] || 0) + 1; rows.push(cur); } cur = { k, from: (u.mixer._actions.filter((x) => x.isRunning() && x.getEffectiveWeight() > 0.3).map((x) => x.getClip().name)[0]) || '', t: 0, last: 0, drawn: null, heldEnd: null, hitT: null, held: 0, fast: 0 }; prevTip = null; }
  if (!k && cur) { if (Q.get('trace')) traced[cur.k] = (traced[cur.k] || 0) + 1; rows.push(cur); cur = null; }
  if (cur) {
    cur.t += 1 / 60; cur.last = u.st.atk;
    const A = u.atk[k], a = u.clips[u.kind.alias[k] || A.clip], d = a.getClip().duration, cockT = d * A.hit * (A.cockF || 0.6), hitT = d * A.hit;
    const ct = a.time;
    if (cur.drawn === null && ct >= cockT * 0.95) cur.drawn = cur.t;
    if (ct >= cockT * 0.95 && ct <= cockT * 1.01) { cur.held += 1 / 60; cur.heldEnd = cur.t; }
    if (cur.hitT === null && ct >= hitT - 1e-3) cur.hitT = cur.t;
    if (tip) { u.model.updateMatrixWorld(true); const p = tip.getWorldPosition(V()); const sp = prevTip ? p.distanceTo(prevTip) * 60 : 0; if (prevTip && cur.drawn === null) cur.fast = Math.max(cur.fast, sp); prevTip = p;
      // (`&trace=kgCutC`: the first two of that blow, every frame to its contact — the clip's time, the head's speed, the actions mixed)
      if (Q.get('trace') && Q.get('trace').split(',').includes(k) && (traced[k] || 0) < 2 && cur.hitT === null) { const acts = u.mixer._actions.filter((x) => x.isRunning() && x.getEffectiveWeight() > 0.02).map((x) => x.getClip().name + ':' + x.getEffectiveWeight().toFixed(2)).join(' '); log(`    ${k}#${traced[k] || 0} +${cur.t.toFixed(3)} clip ${(ct / d).toFixed(3)} (cock ${(cockT / d).toFixed(3)}) head ${sp.toFixed(1)} m/s | atk ${u.st.atk.toFixed(2)} | ${acts}`); } }
    if (!seen[k] && cur.held > 0.06) { seen[k] = 1; const c0 = C.position.clone(), q0 = C.quaternion.clone(); const yw = u.g.rotation.y; C.position.set(P.x + Math.sin(yw + 1.4) * 6, P.y + 2.0, P.z + Math.cos(yw + 1.4) * 6); b.lookAt(P.x, P.y + 1.6, P.z); C.updateMatrixWorld(true); shot('top_' + k, 560, 1.2); C.position.copy(c0); C.quaternion.copy(q0); }
  }
  if (f % 30 === 0) await sleep(4);
}
if (cur) rows.push(cur);
log(`live ${SECS} s: swings ${rows.length} | health lost ${hurt.toFixed(1)} | errors ${errs.length} ${errs.slice(0, 2).join(' | ')}`);
const by = {};
for (const r of rows) { if (r.drawn === null || r.hitT === null) continue; (by[r.k] = by[r.k] || []).push(r); }
for (const k in by) { const R = by[k], avg = (f) => (R.reduce((s, r) => s + f(r), 0) / R.length).toFixed(2);
  log(`  ${k} x${R.length}: took ${R.reduce((q, r) => q + (r.hurt || 0), 0)} health in all, draw ${avg((r) => r.drawn)} s, held ${avg((r) => r.held)} s, strike ${avg((r) => r.hitT - (r.heldEnd ?? r.drawn))} s | the axe head's fastest in the draw ${avg((r) => r.fast)} m/s (each: ${R.map((r) => r.fast.toFixed(0) + (r.from ? ' from ' + r.from : '')).join(', ')})`); }
// (what the fight's own copies hold, and the clip time they give through the draw)
for (const k of ['kgAtk', 'kgCutC']) { const A = u.atk[k]; if (!A) continue; const d = u.clips[u.kind.alias[k] || A.clip].getClip().duration;
  log(`${k}: arc ${A.arc ? 'yes, half-way ' + b.mutArcInvS(A.arc, 0.5).toFixed(2) : 'NO'} holdT ${A.holdT} real ${A.real} fluid ${A.fluid} cock ${A.cock} wind ${A.wind.toFixed(2)} | same object as the measure's: ${u.atk === b.KING.u.atk} | clip by t: ` + [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((t) => t + ':' + (b.mutClipTimeS(t, d, A) / d).toFixed(3)).join(' ')); }
// (`&prof=sCombo`: that clip alone posed in his long grip, as `kingMeasureBlows` poses it — the axe head's height, reach and speed
// by clip time, 60 samples: where a slash inside it starts and ends)
if (Q.get('prof')) {
  const a = u.clips[Q.get('prof')]; const ws = []; for (const k in u.clips) { const x = u.clips[k]; ws.push([x, x.weight, x.enabled]); x.weight = 0; x.enabled = false; }
  a.play(); a.enabled = true; a.setEffectiveWeight(1); const d = a.getClip().duration, N = 60; let prev = null; const out = [];
  for (let i = 0; i <= N; i++) { a.time = d * i / N; (u.mixer.rawUpdate || u.mixer.update).call(u.mixer, 0); b.kingAxeHoldS(u, 1); u.model.updateMatrixWorld(true); const p = tip.getWorldPosition(V()), r = rel(tip), sp = prev ? p.distanceTo(prev) / (d / N) : 0; prev = p; out.push(`${(i / N).toFixed(3)} ${sp.toFixed(1)}m/s h${r[1].toFixed(1)} f${r[2].toFixed(1)} x${r[0].toFixed(1)}`); }
  log(Q.get('prof'), d.toFixed(2) + ' s:', out.join(' | '));
  for (const [x, wt, en] of ws) { x.weight = wt; x.enabled = en; }
}
