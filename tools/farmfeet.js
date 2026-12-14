/* the farmers' feet through their clips (2026-12-13, "add new knights feet in game and log"): on the log's likeness of `&k=`, each clip
 * of the live stand-in sampled 24 times — the heel-to-ball pitch (and its rest pitch, the bind) and the ball's height under the heel.
 *   PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/farmfeet.js&k=farm_ka' <out> */
const Q = new URLSearchParams(location.search), k = Q.get('k') || 'farm_ka', E = b.elogS, T = b.THREE;
let u = null;
for (let i = 0; i < 500 && !E.snap(k); i++) { E.ensure(k); const p = E.pend(k); if (p && typeof p === 'object') u = p; b.frame(1); await sleep(60); }
const S = E.snap(k); if (!S || !u) log('no snap or unit', !!S, !!u); else {
  w.__elogFeetOff = true;
  const root = S.root, tgt = root.children[0] && root.type === 'Group' && root.children.length === 1 ? root.children[0] : root;
  const bone = (re) => { let x = null; root.traverse((o) => { if (!x && o.isBone && re.test(o.name)) x = o; }); return x; };
  const Fs = [[bone(/LeftFoot(_|$)/), bone(/LeftToeBase(_|$)/)], [bone(/RightFoot(_|$)/), bone(/RightToeBase(_|$)/)]];
  log('rest pitch', S.feet ? S.feet.map((f) => (f.pitch0 * 180 / Math.PI).toFixed(0)).join(' ') : '-', '| clips', Object.keys(u.clips || {}).length);
  const wp = (o) => o.getWorldPosition(new T.Vector3());
  for (const nm of Object.keys(u.clips || {})) {
    const a = u.clips[nm], clip = a && a.getClip && a.getClip(); if (!clip) continue;
    const m = new T.AnimationMixer(tgt); m.clipAction(clip).play(); let mn = 99, mx = -99;
    for (let i = 0; i < 24; i++) { m.setTime(clip.duration * i / 24); root.updateMatrixWorld(true);
      for (const [f, t] of Fs) { const d = wp(t).sub(wp(f)); const p = Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180 / Math.PI; mn = Math.min(mn, p); mx = Math.max(mx, p); } }
    m.stopAllAction(); m.uncacheRoot(tgt);
    log(nm.padEnd(10), clip.name.padEnd(12), 'pitch', mn.toFixed(0), '..', mx.toFixed(0));
  }
}
log('DONE');
