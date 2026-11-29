/* PICKED UP, HELD, THROWN — DOES IT BREAK TOO SOON? (2026-11-28, the owner: "props keep breaking when picking them up and when throwing
 * mid air they break"). In the first castle (`&where=fort`, its Jolt props) or on the beach (`&where=beach`, the loose things): each of
 * `&n=` props picked up (`grabS`), held 1 s while the view turns (as a player looks round), thrown (`throwHeldS`) — and when it broke:
 * while held, in the air (before anything under or in front of it), or on landing, with the speed it had.
 *   PB_PORT=4840 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/grabthrow.js&where=fort' <out> */
const Q = new URLSearchParams(location.search), WHERE = Q.get('where') || 'fort', N = +(Q.get('n') || 8);
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const T = b.THREE, C = b.camera;
let list = [];
if (WHERE === 'fort') {
  w.eval(await (await fetch('/tools/fortboot.js?' + Date.now())).text()); log('boot', JSON.stringify(await w.__fortBoot()).slice(0, 120));
  for (let i = 0; i < 300 && !(b.JPH && b.JPH.propsMade); i++) { b.frame(1); await sleep(30); }
  for (const u of b.mutants || []) { try { u.g.visible = false; u.st.alive = false; u.g.position.y -= 300; } catch (e) {} }   // (the fight out of the way)
  const site = b.cpSitesS().fort;
  list = site.props.filter((P) => !P.dead && P.prop && P.jdyn && P.jb).sort((a, c) => Math.hypot(a.x - C.position.x, a.z - C.position.z) - Math.hypot(c.x - C.position.x, c.z - C.position.z)).slice(0, N).map((P) => ({ P, pr: P.prop, name: P.kind && P.kind.name }));
} else {
  b.tp(9, 1.7, -40); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(16); }
  list = b.physPropsS().filter((p) => p.mesh && p.mesh.parent === b.scene && !p.dead && !p.held && p.radius < 0.5 && Math.hypot(p.mesh.position.x - C.position.x, p.mesh.position.z - C.position.z) < 80).slice(0, N).map((pr) => ({ pr, name: pr.name || pr.label }));
}
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
log(`${WHERE}: ${list.length} props to lift`);
const dead = (it) => it.P ? !!it.P.dead : !!it.pr.dead;
const out = []; let heldBroke = 0, airBroke = 0, landBroke = 0, whole = 0;
for (const it of list) {
  const pr = it.pr, pos = it.P ? new T.Vector3(it.P.x, it.P.y, it.P.z) : pr.mesh.position.clone();
  C.position.set(pos.x + 1.6, (it.P ? it.P.y : pos.y) + 1.6, pos.z); b.camBaseY = C.position.y; b.lookAt(pos.x, pos.y + 0.3, pos.z); for (let i = 0; i < 6; i++) w.__adv(1);
  if (dead(it)) continue;
  try { b.grabS(pr); } catch (e) { out.push(`${it.name}: grab threw ${e.message}`); continue; }
  for (let i = 0; i < 3; i++) w.__adv(1);
  if (!pr.held) { out.push(`${it.name}: not held after grab`); continue; }
  let when = '';
  for (let i = 0; i < 60 && !when; i++) { b.look(Math.PI / 2 + Math.sin(i / 10) * 0.8, 0.1); w.__adv(1); if (dead(it)) when = `WHILE HELD at ${(i / 60).toFixed(2)} s`; }
  if (!when) { b.look(Math.PI / 2 + 0.3, 0.15); b.throwHeldS(); let y0 = null;
    for (let i = 0; i < 180 && !when; i++) { w.__adv(1); const p = it.P ? new T.Vector3(it.P.x, it.P.y, it.P.z) : pr.mesh.position; const sp = pr.vel ? pr.vel.length() : 0;
      if (dead(it)) when = `${i < 4 ? 'AT THE THROW' : 'after the throw'} at ${(i / 60).toFixed(2)} s (y ${p.y.toFixed(2)}, ${sp.toFixed(1)} m/s)`; } }
  if (when.startsWith('WHILE')) heldBroke++; else if (when.startsWith('AT THE')) airBroke++; else if (when) landBroke++; else whole++;
  out.push(`${it.name}: ${when || 'whole after 3 s'}`);
}
log(`${WHERE} ${w.__jholdOld ? 'OLD' : 'NOW'}: broke while held ${heldBroke}, at the throw ${airBroke}, later (landing) ${landBroke}, whole ${whole}`);
for (const r of out) log('   ' + r);
log('DONE');
