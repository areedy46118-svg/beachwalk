/* THE FIRST CASTLE ON JOLT (2026-11-27, `JPH`). In the first castle (`fortboot.js`), the farmers' fight off, the loop on a fixed clock:
 *   0  the build: triangles, ms, how many props became bodies (dynamic / fixed), any error;
 *   1  STILL: 3 s with nothing touching them — how many dynamic props are awake, and the most any moved (a stack that shivers or
 *      slides is a failure);
 *   2  PICKED UP: the nearest light prop, you 1.4 m off looking at it; held 1.2 s while you turn 90° — how near the hold point it
 *      stayed; then THROWN at the nearest wall — where it went, whether it broke, how many pieces;
 *   3  BROKEN: the nearest crate or barrel broken where it stands; 5 s on — pieces that are Jolt bodies, any whose middle went under
 *      the drawn floor (> 3 cm) or crossed a drawn wall on its path, and how many are asleep at the end;
 *   4  COST: the Jolt step's time per frame through 3 and 4 (worst and mean).
 *   PB_PORT=4289 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/joltfort.js' <out> */
if (new URLSearchParams(location.search).get('oldboards')) w.__fortBoardOld = true;   // (the castle's boards the old way, to compare)
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
for (let i = 0; i < 1500 && !(b.CP.sites.fort && b.CP.sites.fort.built && b.JPH.propsMade); i++) { b.frame(1); await sleep(20); }
const J = b.JPH, site = b.CP.sites.fort, T = b.THREE, C = b.camera;
const dyn = site.props.filter((P) => P.jdyn && !P.dead), fixed = site.props.filter((P) => P.jb && !P.jdyn);
log('0 BUILD: jolt', !!J.J, 'failed', J.failed, '| castle mesh', J.built, 'triangles in', (J.buildMs || 0).toFixed(0), 'ms | props', site.props.length, '→ dynamic', dyn.length, 'fixed', fixed.length, '| errors', JSON.stringify((w.__fortErrs || []).slice(0, 3)));
if (!J.site) { log('DONE'); throw 0; }
w.__clockOn();
const sandy = (h) => { const o = h && h.hit && h.hit.object; if (!o) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !!(m && m.map && m.map.image && /sand-diff/.test(m.map.image.src || '')); };
// 1 STILL
{ const p0 = dyn.map((P) => [P.x, P.y, P.z]); let awakeMax = 0;
  C.position.set(site.props[0].x + 3, site.props[0].y + 1.7, site.props[0].z + 3); b.camBaseY = C.position.y;
  for (let f = 0; f < 180; f++) { w.__adv(1); awakeMax = Math.max(awakeMax, dyn.filter((P) => P.jb && J.bi.IsActive(P.jb.GetID())).length); }
  let mv = 0, who = ''; dyn.forEach((P, i) => { const d = Math.hypot(P.x - p0[i][0], P.y - p0[i][1], P.z - p0[i][2]); if (d > mv) { mv = d; who = P.kind.name; } });
  log(`1 STILL: 3 s, awake at most ${awakeMax} of ${dyn.length}, the most any moved ${mv.toFixed(3)} m (${who})`); }
// 2 PICKED UP, THROWN
let costs = [];
const stepT = () => { const t = performance.now(); w.__adv(1); costs.push(performance.now() - t); };
{ const P = dyn.filter((q) => !q.dead && /barrel|crate|box|bucket|pot|stool|keg/.test(q.kind.name)).sort((a, c) => a.kind.h - c.kind.h)[0];
  if (!P) log('2 nothing light to pick up');
  else {
    const fy = P.fy ?? P.y; let ax = 1, az = 0;
    // stand 1.4 m off it on the side with open floor (a ray from it, the farthest clear way of 8)
    let best = -1; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, d = new T.Vector3(Math.sin(a), 0, Math.cos(a)); const h = b.worldDrawnHit(new T.Vector3(P.x, fy + 1.0, P.z), d, 4, 0.1); const t = h && !sandy(h) ? h.t : 4; if (t > best) { best = t; ax = d.x; az = d.z; } }
    C.position.set(P.x + ax * 1.4, fy + 1.7, P.z + az * 1.4); b.camBaseY = C.position.y; b.lookAt(P.x, fy + P.kind.h * 0.5, P.z);
    for (let i = 0; i < 10; i++) w.__adv(1);
    b.grabS(P.prop); let far = 0;
    for (let f = 0; f < 72; f++) { b.look(Math.atan2(-ax, -az) + (f / 72) * Math.PI / 2, -0.1); stepT(); if (f > 30) { const d = new T.Vector3(); C.getWorldDirection(d); const tgt = C.position.clone().addScaledVector(d, P.prop.holdDist); far = Math.max(far, tgt.distanceTo(P.proxy.position)); } }
    // the nearest wall from here: throw at it
    let wd = 99, wa = 0; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, d = new T.Vector3(Math.sin(a), 0, Math.cos(a)); const h = b.worldDrawnHit(C.position.clone(), d, 12, 0.1); if (h && !sandy(h) && h.t > 2 && h.t < wd) { wd = h.t; wa = a; } }
    b.look(wa, -0.05); w.__adv(1);
    const at0 = P.proxy.position.clone(); b.throwHeldS(); const n0 = b.CP.bodies.length, nb0 = b.shBoardsS.length;
    for (let f = 0; f < 120 && !P.dead; f++) stepT();
    log(`2 PICKED UP ${P.kind.name}: held while turning 90°, its middle at most ${far.toFixed(2)} m off the hold point | THROWN at a wall ${wd.toFixed(1)} m off: ${P.dead ? 'BROKE' : 'did not break'}, ${b.CP.bodies.length - n0} pieces + ${b.shBoardsS.length - nb0} boards, ${P.dead ? '' : 'it went ' + at0.distanceTo(P.proxy.position).toFixed(2) + ' m'}`);
  }
}
// 3 BROKEN
{ const P = dyn.filter((q) => !q.dead && /crate|barrel|keg|box/.test(q.kind.name))[0];
  if (!P) log('3 nothing to break');
  else {
    C.position.set(P.x + 2.2, (P.fy ?? P.y) + 1.7, P.z + 0.3); b.camBaseY = C.position.y; b.lookAt(P.x, P.y + 0.5, P.z);
    const n0 = b.CP.bodies.length, nb0 = b.shBoardsS.length; b.cpBreakS(P, 9);
    const mine = b.CP.bodies.slice(n0).map((q) => ({ q, pos: () => q.m.position, on: () => !!q.m.parent, jb: q.jb })).concat(b.shBoardsS.slice(nb0).map((q) => ({ q, pos: () => q.pos, on: () => b.shBoardsS.includes(q), jb: q.jb })));
    const last = new Map(mine.map((e) => [e, e.pos().clone()]));
    let under = 0, thru = 0, underMax = 0, what = '';
    for (let f = 0; f < 300; f++) {
      stepT();
      if (f % 3) continue;
      for (const e of mine) {
        if (!e.on()) continue;
        const c = e.pos(), o = last.get(e), d = new T.Vector3().subVectors(c, o), L = d.length();
        if (L > 0.01 && L < 3) { d.multiplyScalar(1 / L); const h = b.worldDrawnHit(o, d, L, 0.0); if (h && !sandy(h)) { const ny = h.hit.face ? h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld).y : 0; if (Math.abs(ny) < 0.55) { thru++; if (!what) what = h.hit.object.name || 'mesh'; } } }
        const dn = b.worldDrawnHit(new T.Vector3(c.x, c.y + 0.5, c.z), new T.Vector3(0, -1, 0), 2, 0.0);
        if (dn && !sandy(dn)) { const s = dn.point.y - c.y; if (s > 0.03) { under++; if (s > underMax) { underMax = s; w.__uAt = `(${c.x.toFixed(2)}, ${c.y.toFixed(2)}, ${c.z.toFixed(2)}) under ${dn.hit.object.name || dn.hit.object.type}<${(dn.hit.object.parent && (dn.hit.object.parent.name || dn.hit.object.parent.type)) || ''} at ${dn.point.y.toFixed(2)}, normal-y ${dn.hit.face ? dn.hit.face.normal.clone().transformDirection(dn.hit.object.matrixWorld).y.toFixed(2) : '?'}, jolt ${!!e.q.jb}`; } } }
        o.copy(c);
      }
    }
    const asleep = mine.filter((e) => e.q.jb && !J.bi.IsActive(e.q.jb.GetID())).length;
    log(`3 BROKEN ${P.kind.name}: ${mine.length} pieces, Jolt bodies ${mine.filter((e) => e.q.jb).length} | samples under the drawn floor ${under} (deepest ${underMax.toFixed(3)} m: ${w.__uAt || '-'}) | path crossings through a wall ${thru}${what ? ' (' + what + ')' : ''} | asleep at 5 s ${asleep} of ${mine.length}`);
  }
}
costs.sort((a, c) => a - c);
log(`4 COST: frames ${costs.length}, the whole frame mean ${(costs.reduce((a, c) => a + c, 0) / Math.max(1, costs.length)).toFixed(2)} ms, worst ${(costs[costs.length - 1] || 0).toFixed(1)} ms, Jolt steps ${J.steps}`);
log('errors', JSON.stringify((w.__fortErrs || []).slice(0, 5)));
log('DONE');
