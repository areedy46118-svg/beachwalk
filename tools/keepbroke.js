/* WHAT A SWING MEETS WHERE A BROKEN STORE STOOD (2026-12-10, the owner on the keep's pier, readout feet −3.54, 0.57, 33.19, aim
 * −3.01, −0.21, 34.31: "i am still hitting something on the dock that is invisible … ive asked you a million times"). As a game (dev
 * off): the keep placed, every store standing; from his spot the blade's own wall test (`siteBladeHit`, through `__bw.siteBladeHitS`)
 * aimed at each store's middle — then every store broken by a kick and the same aims again. A broken store must give nothing (or what
 * is behind it, further off). `&x= &z= &fy=` move the spot.
 *   PB_PORT=4227 PB_WAIT=600 PB_Q='&f=/tools/keepbroke.js' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = false; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 300 && !(b.keepStoresS().length && b.keepStoresS().every((S) => S.mesh || S.dead)); i++) { b.frame(1); await sleep(30); }
w.__clockOn();
const KX = -6000, KY = 800, KZ = 6000, C = b.camera, T = await import('/vendor/three/three.module.js');
const fx = +(Q.get('x') || -3.54), fz = +(Q.get('z') || 33.19), fy = +(Q.get('fy') || 0.57);
const eye = fy + 1.7;
const aimAt = (S) => {
  const bx = S.box || (S.mesh && new T.Box3().setFromObject(S.mesh)); if (!bx) return null;
  const c = bx.getCenter(new T.Vector3());
  C.position.set(KX + fx, KY + eye, KZ + fz); C.lookAt(c); C.updateMatrixWorld(true); b.aimFromCam();
  const h = b.siteBladeHitS('keep');
  const dc = C.position.distanceTo(c);
  return `${S.D.id} (${(c.x - KX).toFixed(1)}, ${(c.y - KY).toFixed(1)}, ${(c.z - KZ).toFixed(1)}) ${dc.toFixed(1)} m away -> ` + (h ? `hit ${h.surface} at ${h.d} m (${(h.x - KX).toFixed(2)}, ${(h.y - KY).toFixed(2)}, ${(h.z - KZ).toFixed(2)})${Math.abs(h.d - dc) < 0.8 ? '  <- AT THE STORE' : ''}` : 'nothing');
};
const near = b.keepStoresS().filter((S) => { const bx = S.box || (S.mesh && new T.Box3().setFromObject(S.mesh)); if (!bx) return false; const c = bx.getCenter(new T.Vector3()); return Math.hypot(c.x - KX - fx, c.z - KZ - fz) < 6; });
log('stores within 6 m of the spot', near.map((S) => S.D.id).join(' '));
log('STANDING:'); for (const S of near) log('  ', aimAt(S));
for (const S of near) if (!S.dead) b.smashKeepStoreS(S, 6);
if (b.keepCrateS() && !b.keepCrateS().dead) b.smashKeepCrate(6);
for (let i = 0; i < 240; i++) w.__adv(1);
log('BROKEN:'); let bad = 0; for (const S of near) { const r = aimAt(S); if (/AT THE STORE/.test(r)) bad++; log('  ', r, S.dead ? '' : '(not dead!)'); }
log('broken stores the blade still meets:', bad, 'of', near.length);
