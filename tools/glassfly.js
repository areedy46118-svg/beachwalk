/* (a farmer kicked in the gold flies frozen and breaks where he lands, 2026-11-28): the first castle, a farmer held, kicked; each 6th
 * frame his height, how far, whether shattered — and a still mid-flight */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
w.__clockOn();
const C = b.camera, feet = b.camBaseY - 1.7, x = C.position.x, z = C.position.z - 1.6;
const u = b.mutSpawnTest(x, z, 'farmer1', feet);
for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { w.__adv(1); await sleep(8); }
for (let i = 0; i < 10; i++) w.__adv(1);
u.st.awake = true; u.st.cool = 99;
const MODE = new URLSearchParams(location.search).get('mode') || 'held';
if (MODE === 'held') { b.artImmobilizeS ? b.artImmobilizeS(u) : b.artImmobilize(u); }
else {   // ('into': the whale's artifact on the weapon in hand, two blows already in its chain: the kick is the third, and holds him)
  try { b.devGrantWeapons(); } catch (e) {}
  let W = b.inventory.find((it) => it && it.onDig && !it.gun); if (W && b.state().equipped !== W) b.toggleEquip(W);
  if (!b.inventory.includes(b.whaleArtItem)) b.addToInventory(b.whaleArtItem);
  const ok = b.attachArtifact(b.whaleArtItem, W); log('artifact on', W && W.name, ok, '| equipped', b.state().equipped && (b.state().equipped.name || '?'));
  b.art.count = 2; b.art.lastHit = performance.now() / 1000; b.art.cd = 0; u.st.hp = 50;
}
log('mode', MODE, '| held before the kick', u.st.immob > 0);
for (let i = 0; i < 4; i++) w.__adv(1);
b.lookAt(x, feet + 1.1, z); b.KICK.cd = 0; b.stamina = 1; b.startKick();
const p0 = u.g.position.clone(); let shot1 = false, rows = [];
for (let f = 0; f < 120; f++) { w.__adv(1); if (u.glassFly) w.__gfFlew = true; if (f % 6 === 0) rows.push(`${f}:${(u.g.position.y - feet).toFixed(2)}/${Math.hypot(u.g.position.x - p0.x, u.g.position.z - p0.z).toFixed(2)}${u.shattered ? 'X' : ''}`);
  if (!shot1 && f === 9) { shot1 = true; w.requestAnimationFrame = () => 0; const q = u.g.position; C.position.set(q.x + 3.5, feet + 1.9, q.z + 1.5); C.lookAt(q.x, q.y + 0.9, q.z); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('glassfly', 560, 1.3); C.position.set(x, feet + 1.7, z + 1.6); } }
log(MODE.toUpperCase(), '| held after the kick', u.st.immob > 0, '| flew frozen', !!w.__gfFlew, '| flight (frame: height over the floor / distance, X = broken):', rows.join(' '), '| shattered', !!u.shattered, 'alive', u.st.alive);
log('DONE');
