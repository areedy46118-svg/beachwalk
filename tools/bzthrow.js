/* (a prop thrown at a brazier knocks it over, 2026-11-28 "thrown props should hit braziers too") */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
for (let i = 0; i < 1500 && !(b.CP.sites.fort && b.CP.sites.fort.built && b.JPH.propsMade && b.CP.sites.fort.props.some((q) => q.jdyn)); i++) { b.frame(1); await sleep(20); }
log('state', 'propsMade', b.JPH.propsMade, 'site', !!b.CP.sites.fort, b.CP.sites.fort && b.CP.sites.fort.built, b.CP.sites.fort && b.CP.sites.fort.props.length, 'jolt site', !!b.JPH.site, 'inFort', b.state().inFort);
w.__clockOn();
const C = b.camera, T = b.THREE, BZ = b.fortBraziersS().filter((B) => B.up), site = b.CP.sites.fort;
const res = [];
for (const B of BZ.slice(0, 3)) {
  const wp = B.g.getWorldPosition(new T.Vector3());
  const P = site.props.filter((q) => q.jdyn && !q.dead && q.prop).sort((a, c) => Math.hypot(a.x - wp.x, a.z - wp.z) - Math.hypot(c.x - wp.x, c.z - wp.z))[0]; log('props jdyn', site.props.filter((q) => q.jdyn && !q.dead).length, 'with prop', site.props.filter((q) => q.prop).length);
  if (!P) { res.push('no prop'); break; }
  // stand 3 m off the brazier on its open side, holding the prop
  let best = null; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, x = wp.x + Math.sin(a) * 3, z = wp.z + Math.cos(a) * 3; const h = b.worldDrawnHit(new T.Vector3(wp.x, wp.y + 1.0, wp.z), new T.Vector3(Math.sin(a), 0, Math.cos(a)), 3.2, 0.3); if (!h) { best = [x, z]; break; } }
  if (!best) { res.push('no open side'); continue; }
  C.position.set(best[0], (P.fy ?? P.y) + 1.7, best[1]); b.camBaseY = C.position.y; for (let i = 0; i < 4; i++) w.__adv(1);
  b.grabS(P.prop); for (let i = 0; i < 20; i++) { b.lookAt(wp.x, wp.y + 0.8, wp.z); w.__adv(1); }
  b.lookAt(wp.x, wp.y + 0.9, wp.z); w.__adv(1); b.throwHeldS();
  for (let i = 0; i < 90 && B.up; i++) w.__adv(1);
  res.push(`brazier ${B.up ? 'STOOD' : 'KNOCKED OVER'} by a thrown ${P.kind.name}`);
}
log(res.join(' | '));
log('DONE');
