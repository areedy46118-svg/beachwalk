/* (the well man's zoom: does walking away let it go? 2026-11-28, "make it unzoom when you walk from the well man zoomed") */
b.settings.devMode = false; b.fallbackLook = true;
const u = b.wellU(); for (let i = 0; i < 300 && !(u && u.model && u.mixer); i++) { b.frame(1); await sleep(40); } log("well man ready", !!(u && u.model));
b.setWellPhase(1); b.wellLook.on = true; b.wellLook.phase = 'black'; b.wellLook.t = 1.89; b.wellLook.to.copy(b.camera.position);
for (let i = 0; i < 40; i++) { b.frame(1); await sleep(5); }
log('revealed: cine', JSON.stringify(b.cineS()), 'pos', b.camera.position.toArray().map((v) => v.toFixed(2)).join(','));
const p0 = b.camera.position.clone(); const tr = [];
for (let i = 0; i < 90; i++) { b.keys.KeyS = true; b.frame(1); if (i % 10 === 0) tr.push(`${Math.hypot(b.camera.position.x - p0.x, b.camera.position.z - p0.z).toFixed(2)}m fov ${b.camera.fov.toFixed(0)}${b.cineS().hold ? ' held' : ''} frozen ${b.frozen()} look ${b.wellLook.on} ${b.wellLook.phase}`); await sleep(5); }
b.keys.KeyS = false;
log('walking back:', tr.join(' | '));
log('DONE');
