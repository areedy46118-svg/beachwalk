/* "THE BRAZIERS SHOULD BE ABLE TO BE HIT WITH WEAPONS AND PROJECTILES TOO IN THE DIRECTION THEY ARE HIT … HAVE THEM DO FIRE DAMAGE TO
 * WHOEVER CATCHES ON FIRE" (2026-11-29). In the first castle: a katana cut at one brazier (it goes over ACROSS, the way the edge went,
 * and its jet lights a farmer stood off its side), and a magnum round into another (over along the round). For each: up or over, the
 * direction it fell against the blow's, the jet, and the farmer's burn and health lost.
 *   PB_PORT=4911 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/bzhit.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
for (let i = 0; i < 900 && !(b.CP.sites.fort && b.CP.sites.fort.built); i++) { b.frame(1); await sleep(20); }
w.__clockOn(); b.settings.devMode = true;
const C = b.camera, T = b.THREE, BZ = b.fortBraziersS().filter((B) => B.up);
const openSide = (wp, r) => { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const h = b.worldDrawnHit(new T.Vector3(wp.x, wp.y + 1.0, wp.z), new T.Vector3(Math.sin(a), 0, Math.cos(a)), r + 0.6, 0); if (!h) return a; } return null; };
const rows = [];
// 1: a katana cut
{ const B = BZ[0], wp = B.g.getWorldPosition(new T.Vector3()), a = openSide(wp, 2.0);
  const kat = b.katanaItemS(); if (!b.state().inv.includes(kat.name)) b.addToInventory(kat); if (b.state().equipped !== kat.name) b.toggleEquip(kat);
  C.position.set(wp.x + Math.sin(a) * 1.6, wp.y + 1.7, wp.z + Math.cos(a) * 1.6); b.camBaseY = C.position.y;
  // a farmer two metres off the brazier, to the side of the line you stand on
  const sx = Math.cos(a), sz = -Math.sin(a), f0 = b.groundUnderS ? b.groundUnderS(wp.x - sx * 2.0, wp.z - sz * 2.0) : wp.y;
  const u = b.mutSpawnTest(wp.x - sx * 2.0, wp.z - sz * 2.0, 'farmer0', wp.y);
  for (let i = 0; i < 400 && !(u.model && u.mixer); i++) { w.__adv(1); if (i % 20 === 0) await sleep(5); }
  u.st.awake = false; const hp0 = u.st.hp;
  for (let i = 0; i < 10; i++) { b.lookAt(wp.x, wp.y + 0.9, wp.z); w.__adv(1); }
  const before = B.up; let tries = 0;
  for (let k = 0; k < 4 && B.up; k++) { tries++; b.startDig(0); for (let i = 0; i < 50; i++) { b.lookAt(wp.x, wp.y + 0.9, wp.z); w.__adv(1); } }
  for (let i = 0; i < 60; i++) w.__adv(1);
  const fall = new T.Vector3(B.dx || 0, 0, B.dz || 0), toB = new T.Vector3(wp.x - C.position.x, 0, wp.z - C.position.z).normalize();
  rows.push(`KATANA: ${B.up ? 'STOOD' : 'over'} after ${tries} cut(s) | fell ${(Math.acos(Math.max(-1, Math.min(1, fall.dot(toB)))) * 57.3).toFixed(0)}° off straight-away | jet ${!!B.jet || 'done'} | the farmer at the side: burn ${u.st.burn ? u.st.burn.t.toFixed(1) : 0} s, health ${hp0.toFixed(2)} → ${u.st.hp.toFixed(2)}`);
  try { u.st.alive = false; u.g.visible = false; u.g.position.y -= 300; } catch (e) {} }
// 2: a magnum round
{ const B = BZ[1], wp = B.g.getWorldPosition(new T.Vector3()), a = openSide(wp, 4.0);
  const g = b.magnumItem; if (!b.state().inv.includes(g.name)) b.addToInventory(g); if (b.state().equipped !== g.name) b.toggleEquip(g);
  C.position.set(wp.x + Math.sin(a) * 3.5, wp.y + 1.7, wp.z + Math.cos(a) * 3.5); b.camBaseY = C.position.y;
  const u = b.mutSpawnTest(wp.x - Math.sin(a) * 2.2, wp.z - Math.cos(a) * 2.2, 'farmer2', wp.y);
  for (let i = 0; i < 400 && !(u.model && u.mixer); i++) { w.__adv(1); if (i % 20 === 0) await sleep(5); }
  u.st.awake = false; const hp0 = u.st.hp;
  for (let i = 0; i < 40; i++) { b.lookAt(wp.x, wp.y + 0.8, wp.z); w.__adv(1); }
  b.loadGunsTest(); log(`gun: equipped ${b.state().equipped} | ammo ${JSON.stringify(b.magAmmoS ? b.magAmmoS() : '?')} | held ${b.state().held}`);
  for (let k = 0; k < 3 && B.up; k++) { b.magFire(); for (let i = 0; i < 40; i++) { b.lookAt(wp.x, wp.y + 0.8, wp.z); w.__adv(1); } }
  for (let i = 0; i < 60; i++) w.__adv(1);
  const fall = new T.Vector3(B.dx || 0, 0, B.dz || 0), toB = new T.Vector3(wp.x - C.position.x, 0, wp.z - C.position.z).normalize();
  rows.push(`MAGNUM: ${B.up ? 'STOOD' : 'over'} | fell ${(Math.acos(Math.max(-1, Math.min(1, fall.dot(toB)))) * 57.3).toFixed(0)}° off the round's line | the farmer behind it: burn ${u.st.burn ? u.st.burn.t.toFixed(1) : 0} s, health ${hp0.toFixed(2)} → ${u.st.hp.toFixed(2)}`); }
for (const r of rows) log(r);
log('DONE');
