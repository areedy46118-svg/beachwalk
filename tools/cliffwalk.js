/* (walking into the sand wall at 12 places along it: how close you get, the eye's nearest drawn face, your feet against the slope — 2026-11-28) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, T = b.THREE, rows = []; let close = 0, worst = 9;
const DIRS = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; DIRS.push(new T.Vector3(Math.sin(a), 0, Math.cos(a))); } DIRS.push(new T.Vector3(0.7, 0.7, 0), new T.Vector3(0.7, -0.5, 0));
for (let k = 0; k < 12; k++) {
  const z = -40 - k * 37.3;
  C.position.set(10, 1.7, z); b.camBaseY = 1.7; for (let i = 0; i < 10; i++) w.__adv(1);
  b.look(-Math.PI / 2, 0); // facing +x (the wall)
  for (let i = 0; i < 150; i++) { b.keys.KeyW = true; w.__adv(1); let n = 9; for (const D of DIRS) { const h = b.worldDrawnHit(C.position.clone(), D.clone().normalize(), 0.3, 0); if (h && h.t < n) n = h.t; } if (n < 0.13) close++; worst = Math.min(worst, n); }
  b.keys.KeyW = false;
  rows.push(`z ${z.toFixed(0)}: x ${C.position.x.toFixed(2)} (line ${b.CLIFF_BLOCK_XS().toFixed(1)}), feet ${(b.camBaseY - 1.7).toFixed(2)}`);
}
log(rows.join(' | '));
log('eye nearer than 0.13 m to a drawn face on', close, 'frames of', 12 * 150, '| nearest', worst.toFixed(3));
log('DONE');
