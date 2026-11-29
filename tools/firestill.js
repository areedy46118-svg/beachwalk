/* THE FIRE, SEEN (2026-11-28, the owner: "DRASTICLY IMPROVE THE FIRE VFXS FOR THE ARTIFACT AND BRAZIERS"). In the first castle at night,
 * the loop on a fixed clock: a brazier from 2.6 m and from 6 m, and a farmer set burning (`flameBurn`) from 2.4 m, each after 1.5 s of
 * its fire running; stills at the game's own resolution, and the flame pool's live count and the frame's cost.
 *   PB_PORT=4327 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/firestill.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
b.settings.devMode = true; w.__clockOn();
const C = b.camera, T = b.THREE, ms = [];
const adv = (n) => { for (let i = 0; i < n; i++) { const t = performance.now(); w.__adv(1); ms.push(performance.now() - t); } };
const tag = new URLSearchParams(location.search).get('tag') || '';
const B = b.fortBraziersS().find((x) => x.up);
if (B) {
  const G = b.fortGeoS(), wp = new T.Vector3(G.X + B.x, G.Y + B.g.position.y + (B.fireY || 0.9) - 1.0, G.Z + B.z);   // (the fire's own spot, its bowl ~1 m over `wp`)
  log('brazier fire at', wp.toArray().map((v) => v.toFixed(1)).join(','));
  for (const [d, nm] of [[2.6, 'bz_near'], [6, 'bz_far']]) {
    let best = null; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, x = wp.x + Math.sin(a) * d, z = wp.z + Math.cos(a) * d;
      const from = new T.Vector3(x, wp.y + 1.7, z), to = new T.Vector3(wp.x, wp.y + 1.1, wp.z), dir = to.clone().sub(from), L = dir.length(); dir.normalize();
      const h = b.worldDrawnHit(from, dir, L - 0.5, 0.05); const side = b.worldDrawnHit(from, new T.Vector3(Math.sin(a), 0, Math.cos(a)), 1.2, 0.05); if (!h && !side) { best = [x, z]; break; } }
    if (!best) continue;
    C.position.set(best[0], wp.y + 1.7, best[1]); b.camBaseY = C.position.y; b.lookAt(wp.x, wp.y + 1.1, wp.z);
    adv(90); C.position.set(best[0], wp.y + 1.7, best[1]); C.lookAt(wp.x, wp.y + 1.1, wp.z); C.updateMatrixWorld(true); shot(nm + tag, 900, 1.0);
  }
} else log('no brazier');
// a farmer set burning
{ const u = b.mutants.find((x) => x.st.alive && x.kind.fortBody && x.g.visible && x.model); if (u) { try { b.artImmobilizeS(u); } catch (e) {} }
  if (u) { const p = u.g.position; C.position.set(p.x + 2.4, p.y + 1.6, p.z + 0.3); b.camBaseY = C.position.y; b.lookAt(p.x, p.y + 1.0, p.z); adv(5);
    u.st.hp = 99; u.st.burn = { t: 3.6, acc: 0 }; const tl = []; for (let i = 0; i < 6; i++) { adv(15); tl.push(u.st.burn ? +u.st.burn.t.toFixed(2) : null); }
    log('burn over 1.5 s', JSON.stringify(tl), 'alive', u.st.alive, 'retired', !!u.retired);
    const q = u.g.position; C.position.set(q.x + 2.4, q.y + 1.6, q.z + 0.3); C.lookAt(q.x, q.y + 1.0, q.z); C.updateMatrixWorld(true); shot('burn' + tag, 900, 1.0);
    log('burning', JSON.stringify(u.st.burn && { t: +u.st.burn.t.toFixed(2) })); } }
ms.sort((a, c) => a - c);
log(`COST: median ${ms[ms.length >> 1].toFixed(2)} ms, p95 ${ms[Math.floor(ms.length * 0.95)].toFixed(2)} | live flames ${b.flameWorldS ? b.flameWorldS().geo.instanceCount : '?'}`);
log('DONE');
