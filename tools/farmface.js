/* DOES THE FARMER'S WEAPON MEET YOUR FACE WHEN HIS BLOW LANDS (2026-11-28, the owner: "the farmers hits need to be tuned the final
 * bosses animations match up better with connection … i just need the weapon to actually look like its connecting to the player. one
 * of the farmers spin hits hits me early while he spins it should only be the last slash"). The first castle's fight on, you standing
 * where you came in (healed every frame, looking at the nearest man, nothing thrown back), `&secs=` (40). Every frame of every swing
 * the weapon — the fist to the tool's tip, 7 points — against the point 0.25 m ahead of your eye (the king's test, `kingLands`): its
 * least distance, and on screen or not. Per blow that LANDED: the swing, which contact (0 = its `hit`, 1+ = `more`), that distance on
 * the landing frame and the least over the window. Per contact that did NOT land: its least. The verdict a reader wants: landed
 * blows whose weapon was > 0.45 m off your face (a hit that did not visibly connect).
 *   PB_PORT=4299 PB_WAIT=1200 sh tools/probe.sh 'evalFile&f=/tools/farmface.js&secs=40' <out> */
const Q = new URLSearchParams(location.search), SECS = +(Q.get('secs') || 40);
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.__mutHitLog = [];
w.__clockOn();
const T = b.THREE, C = b.camera, here = C.position.clone(), eyeY = b.camBaseY;
const F = new T.Vector3(), E = new T.Vector3(), A_ = new T.Vector3(), B_ = new T.Vector3(), P = new T.Vector3(), prj = new T.Vector3();
const onScr = (p) => { prj.copy(p).project(C); return prj.z < 1 && Math.abs(prj.x) < 0.95 && Math.abs(prj.y) < 0.95; };
const faceD = (u) => {
  const H = u.bones && u.bones.hand, Tp = u.bones && u.bones.tip; if (!H) return [9, false];
  C.getWorldDirection(F); E.copy(C.position).addScaledVector(F, 0.25);
  H.getWorldPosition(A_); if (Tp) Tp.getWorldPosition(B_); else B_.copy(A_);
  let best = 9, scr = false;
  for (let k = 0; k <= 6; k++) { P.lerpVectors(A_, B_, k / 6); const d = P.distanceTo(E); if (d < best) { best = d; scr = onScr(P) && F.dot(P.clone().sub(C.position)) > 0.06; } }
  return [best, scr];
};
const landed = [], missed = []; const st = new Map();
const men = () => (b.mutants || []).filter((u) => u.st && u.st.alive && u.kind && u.kind.fortBody && u.g.visible && u.model);
for (let f = 0; f < SECS * 60; f++) {
  C.position.copy(here); b.camBaseY = eyeY;
  let nu = null, nd = 1e9; for (const u of men()) { const d = Math.hypot(u.g.position.x - here.x, u.g.position.z - here.z); if (d < nd) { nd = d; nu = u; } }
  if (nu) b.lookAt(nu.g.position.x, eyeY - 0.3, nu.g.position.z);
  try { b.heal && b.heal(); } catch (e) {}
  w.__adv(1);
  for (const u of men()) {
    const S = u.st, A = S.atk >= 0 && u.atk ? u.atk[S.swing] : null;
    let s = st.get(u); if (!s) st.set(u, s = { key: null });
    if (!A || S.foe) { s.key = null; continue; }   // (a blow at another man is not at you)
    const key = S.swing + '@' + (u.swingN || 0);
    if (s.key !== key || S.atk < s.lastT) { // a new swing
      if (s.win) for (const w0 of s.win) if (!w0.hit && w0.seen) missed.push({ sw: (A.name || A.clip || A.clipName || S.swing), c: w0.c, min: w0.min, dist: w0.dist });
      const cs = [A.wind].concat(A.moreT || []);
      w.__swN = (w.__swN || 0) + 1;
      s.win = cs.map((t0, c) => ({ t0, c, min: 9, hit: false, seen: false, dist: 9 })); s.key = key; s.ml = 0; s.landed0 = false;
    }
    s.lastT = S.atk;
    const [d, scr] = faceD(u), t = S.atk;
    for (const w0 of s.win) if (t >= w0.t0 - 0.05 && t < w0.t0 + A.strike + 0.06) { w0.seen = true; if (d < w0.min) w0.min = d; w0.dist = Math.hypot(u.g.position.x - here.x, u.g.position.z - here.z); }
    // a landing: the contact's own flag going true
    if (S.landed && !s.landed0) { const w0 = s.win[0]; w0.hit = true; const hp = u.hitPt && performance.now() - (u.hitAt || 0) < 40 ? +u.hitPt.distanceTo(E).toFixed(2) : -1; landed.push({ hp, sw: (A.name || A.clip || A.clipName || S.swing), c: 0, d: +d.toFixed(2), scr, ph: +((t - w0.t0) / Math.max(0.01, A.strike)).toFixed(2), dist: +w0.dist.toFixed(2) }); }
    s.landed0 = !!S.landed;
    const ML = S.moreLanded || [];
    for (let i = 0; i < (A.moreT || []).length; i++) { const w0 = s.win[i + 1]; if (ML[i] === true && !w0.hit) { w0.hit = true; const hp = u.hitPt && performance.now() - (u.hitAt || 0) < 40 ? +u.hitPt.distanceTo(E).toFixed(2) : -1; landed.push({ hp, sw: (A.name || A.clip || A.clipName || S.swing), c: i + 1, d: +d.toFixed(2), scr, ph: +((t - w0.t0) / Math.max(0.01, A.strike)).toFixed(2), dist: +w0.dist.toFixed(2) }); } }
  }
  if (f % 600 === 0) { log('  t', (f / 60).toFixed(0), 's, men', men().length, 'swings', w.__swN || 0, 'nearest', (nd < 1e8 ? nd.toFixed(1) : '-'), 'landed', landed.length, 'missed', missed.length); await sleep(0); }
}
const far = landed.filter((x) => x.d > 0.45);
{ const m = men()[0] || (b.mutants || []).find((u) => u.kind && u.kind.fortBody); log('kind', m && m.kindName, 'landFn', !!(m && m.kind.landFn), m && m.kind.landFn ? String(m.kind.landFn).slice(0, 60) : '', '| hit log', JSON.stringify((w.__mutHitLog || []).filter((x) => x.hit).slice(0, 8))); }
log(`LANDED ${landed.length}: weapon off your face at the landing — median ${(landed.map((x) => x.d).sort((a, c) => a - c)[landed.length >> 1] || 0).toFixed(2)} m, over 0.45 m: ${far.length}, off screen: ${landed.filter((x) => !x.scr).length}`);
const by = {}; for (const x of landed) { const k = x.sw + '#' + x.c; (by[k] = by[k] || []).push(x.d); }
log('hitPt to face at each landing', landed.map((x) => x.hp).join(' '));
for (const k in by) log(`   ${k}: ${by[k].length} landed, face distances ${by[k].map((v) => v.toFixed(2)).join(' ')}`);
const bm = {}; for (const x of missed) { const k = x.sw + '#' + x.c; (bm[k] = bm[k] || []).push(x.min); }
log(`NOT LANDED ${missed.length}:`); for (const k in bm) log(`   ${k}: ${bm[k].length}, nearest the weapon came ${bm[k].map((v) => v.toFixed(2)).join(' ')}`);
log('DONE');
