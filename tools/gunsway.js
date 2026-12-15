/* HOW FAR THE GUN TRAILS A TURN (2026-12-13, the owner: "make the gun move around less when looking around it should feel like a good
 * shooter like call of duty"). The .44, then the shotgun, then the katana (untouched), at the hip: a quick flick of 40° over 0.1 s
 * and a slow pan of 90° over 1.5 s (the fake clock, 60 frames a second); the arm's yaw off its rest — its peak and where it is 0.25 s
 * after the flick stops. &old=1 sets the gun's share back to a club's (`__vmGunLagOld`).
 *   PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/gunsway.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true;
for (let i = 0; i < 90 * 60 && !b.state().introDone; i++) { b.frame(1); if (i % 20 === 0) await sleep(1); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
if (new URLSearchParams(w.parent.location.search).get('old')) w.__vmGunLagOld = true;
const A = b.armRig, deg = (r) => (r * 57.3).toFixed(1);
for (const it of [b.magnumItem, b.shotgunItem, b.katanaItem]) {
  if (!it) continue; b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
  let yaw = 0.4; b.look(yaw, -0.05); for (let i = 0; i < 90; i++) w.__adv(1);
  const rest = A.rotation.y; let pk = 0;
  for (let i = 0; i < 6; i++) { yaw += (40 / 57.3) / 6; b.look(yaw, -0.05); w.__adv(1); pk = Math.max(pk, Math.abs(A.rotation.y - rest)); }
  for (let i = 0; i < 15; i++) { w.__adv(1); pk = Math.max(pk, Math.abs(A.rotation.y - rest)); }
  const after = Math.abs(A.rotation.y - rest);
  for (let i = 0; i < 60; i++) w.__adv(1);
  let pan = 0; for (let i = 0; i < 90; i++) { yaw += (90 / 57.3) / 90; b.look(yaw, -0.05); w.__adv(1); pan = Math.max(pan, Math.abs(A.rotation.y - rest)); }
  log(it.name, '| flick 40° in 0.1 s: arm off rest at its peak', deg(pk) + '°', ', 0.25 s after', deg(after) + '° | slow pan 90° in 1.5 s: peak', deg(pan) + '°');
}
log('DONE');
