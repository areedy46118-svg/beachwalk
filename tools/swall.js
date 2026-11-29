/* THE BLADE MEETS THE WORLD (2026-11-27, "physics … like a triple A game"): in the first castle, the katana swung at a wall from 0.9 m
 * (it must stop there, `SWALL`), from 2.2 m (the drawn edge does not reach: it must not), and at open air (nothing). Per swing: what
 * the edge's lines met (`__swallDbg`: distance, surface, the reach asked, the swing's clock), whether it stopped, the hitstop, and the
 * weapon's centre on screen through the swing (it stops and kicks back, or crosses the whole frame).
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/swall.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
for (let i = 0; i < 1500 && !(b.CP.sites.fort && b.CP.sites.fort.built); i++) { b.frame(1); await sleep(20); }
b.settings.devMode = true; w.__clockOn();
const T = b.THREE, C = b.camera, G = b.fortGeoS();
const it = b.katanaItem; b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
// a wall: from the street's middle at z 0 walk east until the walk ends
const fy = b.cpSiteDefsS().fort.floor(G.X - 2.9, G.Z + 0);
let wx = null; for (let x = -2.9; x < 15; x += 0.05) { if (b.keepWallNearS(G.X + x, G.Z + 0, 0.05, fy + 0.5, fy + 1.9)) { wx = x; break; } }
log('wall at local x', wx && wx.toFixed(2), 'floor', fy && fy.toFixed(2), '| origin', G.X.toFixed(1), (b.FORT_SITE.Y||0).toFixed(2), G.Z.toFixed(1), 'windup end', b.windupEndS ? b.windupEndS() : '?');
const box = new T.Box3(), v = new T.Vector3(), vm = it.viewmodel;
async function swing(nm, lx, yaw) {
  C.position.set(G.X + lx, fy + 1.62, G.Z); b.camBaseY = C.position.y; b.look(yaw, 0.0); w.__adv(30);
  w.__swallDbg = []; const xs = []; let stopAt = -1, hs = 0;
  b.startDig(0);
  for (let f = 0; f < 46; f++) { C.position.set(G.X + lx, fy + 1.62, G.Z); w.__adv(1);
    if (b.swallS().on && stopAt < 0) stopAt = f; hs = Math.max(hs, b.state().hitstop || 0);
    vm.updateMatrixWorld(true); box.setFromObject(vm); box.getCenter(v); v.project(b.vmCamera || C); xs.push(+v.x.toFixed(2)); }
  log(nm, '| cam', (C.position.x - G.X).toFixed(2), C.position.y.toFixed(2), '| met', JSON.stringify(w.__swallDbg.slice(0, 2)), '| stopped at frame', stopAt, b.swallS().hard ? 'hard' : 'wood', '| x:', xs.slice(0, 24).join(' '));
  w.__adv(40);
}
if (wx !== null) {
  await swing('wall 0.9m', wx - 0.9, -Math.PI / 2);
  await swing('wall 2.2m', wx - 2.2, -Math.PI / 2);
}
await swing('open air', -2.9, 0);
log('DONE');
