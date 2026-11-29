/* THE BEACH'S BODIES AND BOARDS ON JOLT (2026-11-28, `JBS`, `jbsEnsure`, `jragOK`, `debAdd`). On a flat stretch of dry sand:
 *   KICKED — a pale mutant thrown by a kick (`kickRagStartS`): on Jolt?, how far, off the line, feet over the head, the lowest joint
 *            against the sand under it, when he is up;
 *   KILLED — one killed (`hurtMutantS`): on Jolt?, the lowest joint against the sand over 4 s, how far it went, asleep at the end;
 *   BOARDS — the first crate broken (`breakCrate`): its boards, how many on Jolt, any under the sand over 4 s, asleep at the end;
 *   and the frame's cost through it all. `&off=1`: the old way (`__jbsOff`), to compare.
 *   PB_PORT=4324 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/jbeachbody.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1000);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; w.__clockOn(); if (Q.get('off')) w.__jbsOff = true;
const C = b.camera, T = b.THREE;
let X = 9, Z = -60;
for (let z = -60; z > -400; z -= 3) { let ok = true; for (let dx = -3; dx <= 3 && ok; dx += 0.5) for (let dz = -4; dz <= 4 && ok; dz += 0.5) if (b.beachGroundAt(9 + dx, z + dz) > 0.002) ok = false; if (ok) { Z = z; break; } }
for (let i = 0; i < 300 && !(b.JPH && b.JPH.ps); i++) { w.__adv(1); await sleep(20); }
log('spot', X, Z, '| jolt', !!(b.JPH && b.JPH.ps));
const ms = []; const adv = () => { const t = performance.now(); w.__adv(1); ms.push(performance.now() - t); };
const sand = (x, z) => b.groundUnderS(x, z);
const lowest = (u) => { let lo = 9; for (const q of u.rag.parts) { const d = q.p.y - (q.r || 0.05) - sand(q.p.x, q.p.z); if (d < lo) lo = d; } return lo; };
const body = async (how) => {
  const u = b.mutSpawnTest(X, Z - 1.6, 'pale', 0);
  for (let i = 0; i < 900 && !(u.model && u.mixer); i++) { C.position.set(X, 1.7, Z); b.camBaseY = 1.7; w.__adv(1); await sleep(8); }
  for (let i = 0; i < 20; i++) { C.position.set(X, 1.7, Z); b.lookAt(u.g.position.x, 1.2, u.g.position.z); adv(); }
  u.st.awake = false;
  if (how === 'kick') b.kickRagStartS(u, 0, -1, 1.2); else { u.st.hp = 1; b.hurtMutantS(u, 99, 0.6); }
  const p0 = u.g.position.clone(); let low = 9, far = 0, side = 0, flip = 0, up = -1, jolt = null;
  for (let i = 0; i < 260; i++) { C.position.set(X, 1.7, Z); adv();
    if (u.rag) { if (jolt === null) jolt = !!u.rag.jr && !u.rag.jr.frozen; const H = u.rag.byName.Character1_Hips; far = Math.max(far, Math.hypot(H.p.x - p0.x, H.p.z - p0.z)); side = Math.max(side, Math.abs(H.p.x - p0.x)); low = Math.min(low, lowest(u));
      const B = u.rag.byName; if (B.Character1_LeftFoot && B.Character1_Head && Math.max(B.Character1_LeftFoot.p.y, B.Character1_RightFoot.p.y) > B.Character1_Head.p.y + 0.2) flip++; }
    else if (up < 0 && how === 'kick') up = i / 60; }
  log(`${how.toUpperCase()}: on Jolt ${jolt} | flew ${far.toFixed(2)} m, off the line ${side.toFixed(2)} m | feet over head ${flip} frames | lowest joint ${low.toFixed(3)} m over the sand${how === 'kick' ? ' | up at ' + (up < 0 ? 'not yet' : up.toFixed(2) + ' s') : ''} | asleep ${u.rag ? !!u.rag.asleep : '-'}`);
  if (how === 'kill' && u.rag) { const H = u.rag.byName.Character1_Hips.p; w.requestAnimationFrame = () => 0; const sv = C.position.clone(); C.position.set(H.x + 2.6, 0.35, H.z + 0.4); b.lookAt(H.x, 0.15, H.z); b.renderer.render(b.scene, C); shot('dead_low' + (Q.get('off') ? '_old' : ''), 900, 2.2); C.position.copy(sv);
    let worst = 0, who = ''; for (const q of u.rag.parts) { const d = sand(q.p.x, q.p.z) - (q.p.y - (q.r || 0.05)); if (d > worst) { worst = d; who = q.name + ' r ' + (q.r || 0).toFixed(3) + ' y over sand ' + (q.p.y - sand(q.p.x, q.p.z)).toFixed(3); } } log('  deepest joint:', who); }
  u.g.visible = false;
};
if (!Q.get('boardsOnly')) { await body('kick'); await body('kill'); }
// the first crate, broken where it stands
{ const cr = (b.cratesS() || []).find((c) => !c.broken && c.group && c.group.parent);
  if (!cr) log('BOARDS: no crate');
  else { const cp = cr.group.position; C.position.set(cp.x + 1.5, 1.7, cp.z + 1.5); b.camBaseY = 1.7; b.lookAt(cp.x, 0.4, cp.z); for (let i = 0; i < 10; i++) adv();
    const n0 = b.shBoardsS.length; b.breakCrate(cr, 0.9); const mine = b.shBoardsS.slice(n0);
    let under = 0, worst = 0;
    for (let i = 0; i < 240; i++) { adv(); if (i % 4) continue; for (const d of mine) { if (!b.shBoardsS.includes(d)) continue; const s = sand(d.pos.x, d.pos.z), dd = s - (d.pos.y - Math.min(d.h.x, d.h.y, d.h.z)); if (dd > 0.03) { under++; worst = Math.max(worst, dd); } } }
    const fell = mine.filter((d) => d.pos.y < sand(d.pos.x, d.pos.z) - 0.5 || !b.shBoardsS.includes(d));
    log('  fell:', fell.length, JSON.stringify(fell.slice(0, 8).map((d) => ({ start: d.jb0, at: [+d.pos.x.toFixed(1), +d.pos.y.toFixed(1), +d.pos.z.toFixed(1)], kept: b.shBoardsS.includes(d) }))));
    log('  stayed (sample):', JSON.stringify(mine.filter((d) => !fell.includes(d)).slice(0, 3).map((d) => d.jb0)));
    log(`BOARDS at (${cp.x.toFixed(1)}, ${cp.z.toFixed(1)}), dry ${b.submersionAtS ? b.submersionAtS(cp.x, cp.z) : '?'}: ${mine.length} boards, on Jolt ${mine.filter((d) => d.jb).length} | samples a board's bottom under the sand ${under} (worst ${worst.toFixed(3)} m) | asleep at 4 s ${mine.filter((d) => !d.awake).length}`); } }
ms.sort((a, c) => a - c);
log(`COST: frames ${ms.length}, median ${ms[ms.length >> 1].toFixed(2)} ms, p95 ${ms[Math.floor(ms.length * 0.95)].toFixed(2)}, worst ${ms[ms.length - 1].toFixed(1)} | sand patches built ${b.JBS ? b.JBS.builds : '?'} (${b.JBS ? b.JBS.ms.toFixed(1) : '?'} ms the last) | Jolt ragdolls ${b.JRAGS ? b.JRAGS.list.length : '?'}`);
log('DONE');
