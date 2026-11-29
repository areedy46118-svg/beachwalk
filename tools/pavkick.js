/* FARMERS KICKED INTO THE PAVILION'S YARD WALL (2026-11-28, the owner: "FARMERS ALSO GLITCH THROUGH PAVILLION CONCRETE WALL AND CLIP THROUGH
 * WHEN KICKED"). Round the sand side of the yard, a farmer stood just outside its wall, you behind him, the real kick straight at the middle:
 * on Jolt?, where his hips end (radius from the pavilion's axis — the wall's inner face is ~5.55), and the furthest in any joint got.
 * `&nomore=1` without the pavilion's Jolt copy. Then WALK: a farmer driven at the wall from outside by the fight (`flinchPush` toward the
 * middle) — inside after?
 *   PB_PORT=4404 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/pavkick.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true; if (Q.get('nomore')) w.__jroomMoreOff = true;
const MX = b.MUSH_XS(), MZ = b.MUSH_ZS(), C = b.camera;
b.tp(MX - 8, 1.7, MZ); for (let i = 0; i < 90; i++) { try { b.gateFarmProvokeS(true); } catch (e) {} b.frame(1); await sleep(25); }
for (const u of (b.GATE_FARMS && b.GATE_FARMS.units) || []) { u.g.visible = false; u.st.alive = false; }
w.__clockOn(); for (let i = 0; i < 120; i++) w.__adv(1);
for (let i = 0; i < 300 && !(b.JROOMS && (Q.get('nomore') || (b.JROOMS().pav && b.JROOMS().pav.ready))); i++) { w.__adv(1); await sleep(20); }
{ const G = b.MGATES && b.MGATES(); const cols = (G && G.cols) || []; log('the gate\'s bars at r', cols.map((c) => Math.hypot(c.x - MX, c.z - MZ).toFixed(2)).join(','), '| shut', !b.gateOpenS(), '| Jolt has it', !!(b.JROOMS().pav && b.JROOMS().pav.gateBody)); }
log('pavilion on Jolt', !!(b.JROOMS().pav && b.JROOMS().pav.ready), b.JROOMS().pav ? b.JROOMS().pav.n + ' triangles' : '');
const rad = (p) => Math.hypot(p.x - MX, p.z - MZ);
let through = 0, n = 0; const rows = [];
for (const deg of [120, 145, 165, 180, 195, 215, 240]) {
  const a = deg * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), fr = 6.9, sx = MX + ux * fr, sz = MZ + uz * fr;
  const g = b.groundUnderS ? b.groundUnderS(sx, sz) : 0;
  const u = b.mutSpawnTest(sx, sz, b.MUT_KINDS && b.MUT_KINDS.gateFarmer0 ? 'gateFarmer0' : 'farmer1', g);
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { w.__adv(1); await sleep(8); }
  const put = () => { C.position.set(MX + ux * (fr + 1.4), g + 1.7, MZ + uz * (fr + 1.4)); b.camBaseY = C.position.y; b.lookAt(sx, g + 1.3, sz); };
  for (let i = 0; i < 20; i++) { put(); w.__adv(1); }
  u.st.awake = true; u.st.cool = 99; u.st.hp = 1; b.KICK.cd = 0; b.stamina = 1; if (b.heal) b.heal();
  if (!b.startKick()) { rows.push(deg + '° kick refused'); continue; }
  for (let i = 0; i < 20 && !b.KICK.struck; i++) { put(); w.__adv(1); }
  let minR = 9, jolt = null;
  for (let i = 0; i < 240; i++) { put(); w.__adv(1); if (u.rag) { if (jolt === null) jolt = !!(u.rag.jr && !u.rag.jr.frozen); for (const q of u.rag.parts) minR = Math.min(minR, rad(q.p)); } }
  const H = u.rag ? u.rag.byName.Character1_Hips.p : u.g.position, hr = rad(H); n++;
  const thr = hr < 5.5; if (thr) through++;
  rows.push(`${deg}°: jolt ${jolt} | hips end r ${hr.toFixed(2)} | deepest joint r ${minR.toFixed(2)}${thr ? ' THROUGH' : ''}`);
  u.g.visible = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } u.st.alive = false; for (let i = 0; i < 10; i++) w.__adv(1);
}
for (const r of rows) log(r);
log(`KICKED: ${n}, hips inside the wall ${through}`);
// walking: a farmer pushed at the wall from outside for 1.5 s
let wIn = 0; const wr = [];
for (const deg of [150, 180, 210]) {
  const a = deg * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), sx = MX + ux * 6.6, sz = MZ + uz * 6.6, g = b.groundUnderS ? b.groundUnderS(sx, sz) : 0;
  const u = b.mutSpawnTest(sx, sz, b.MUT_KINDS && b.MUT_KINDS.gateFarmer0 ? 'gateFarmer0' : 'farmer1', g);
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { w.__adv(1); await sleep(8); }
  C.position.set(MX - 14, 1.7, MZ); b.camBaseY = 1.7;
  let minR = 9; for (let i = 0; i < 90; i++) { u.st.flinchPush = { x: -ux, z: -uz, v: 6, d: 6.5 }; w.__adv(1); minR = Math.min(minR, rad(u.g.position)); }
  if (minR < 5.5) wIn++; wr.push(`${deg}°: nearest the middle r ${minR.toFixed(2)}`);
  u.g.visible = false; u.st.alive = false;
}
log('WALKED at the wall:', wr.join(' | '), '| inside', wIn);
log('DONE');
