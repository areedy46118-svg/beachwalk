/* THE FLAME BLADE, SEEN (2026-11-28, "enhance the flame artifacts flames visually" — never looked at in a still): the Artifact of the
 * Flame on the katana in the tavern, the blade held up and wound (`startWind`), stills at three points of the wind and one in the swing.
 *   PB_PORT=4730 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/flamestill.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/flametest.js?' + Date.now())).text());
const ok = await w.__flSetup(); log('flame blade on: ' + ok + ' | have: ' + ['katanaItem', 'flameArtItem', 'attachArtifact', 'flameWeapon', 'devGrantWeapons', 'toggleEquip'].map((k) => k + '=' + typeof b[k]).join(' ') + ' | equipped ' + b.state().equipped + ' | in pack ' + (b.katanaItem ? b.keysTestS().inventory.includes(b.katanaItem) : '?') + ' | art on ' + (b.katanaItem && b.katanaItem.artifact && b.katanaItem.artifact.name));
const step = (n) => w.__c13Step(n);
// (the probe's still draws the world only: the held weapon is its own scene over it — drawn the game's way, both, then copied out)
const shot2 = async (nm) => { const R = b.renderer; R.autoClear = true; R.render(b.scene, b.camera); R.autoClear = false; R.clearDepth(); R.render(b.vmScene, b.vmCamera); R.autoClear = true;
  const src = R.domElement, c = w.document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', nm, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
{ const K = b.katanaItem, inv = b.keysTestS().inventory; if (!inv.includes(K)) b.addToInventory(K); if (!inv.includes(b.flameArtItem)) b.addToInventory(b.flameArtItem);
  if (b.state().equipped !== K.name) b.toggleEquip(K); step(5); b.attachArtifact(b.flameArtItem, K); step(10);
  log('after the fix-up: flame weapon ' + !!b.flameWeapon() + ' | katana in pack ' + inv.includes(K) + ' | its artifact ' + (K.artifact && K.artifact.name)); }
b.look(Math.PI * 0.5, 0.05); step(30);
await shot2('flame_idle');
b.startWind(); b.windOverhead = true; const marks = [0.5, 1.1]; let i = 0, g = 0;
while (i < marks.length && g++ < 400) { b.look(Math.PI * 0.5, 0.05); if (b.windT >= marks[i]) { await shot2('flame_wind' + i); i++; continue; } step(1); }
b.releaseWind(); step(4); await shot2('flame_swing');
log('k ' + (b.flame && b.flame.k));
log('DONE');
