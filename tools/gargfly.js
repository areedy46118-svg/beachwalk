/* "MAKE THE GARGOYLES REACT TO HITS MORE THEY SHOULD FLY AND BANG INTO EACH OTHER" (2026-11-30). XIII, the four woken and flying; then
 * twelve blows, each on one of them from the side away from another of them (you stood behind it), a second apart: how far each blow
 * throws it, how many crashes into stone and into each other, and stills of the throw.
 *   PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/gargfly.js' <out> */
w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text());
log('c13', await w.__c13LookBoot());
for (let i = 0; i < 400 && !(b.gargDoorS() && b.gargDoorS().models === b.gargDoorS().n && b.gargDoorS().n); i++) { w.__c13Adv(1); await sleep(15); }
b.settings.devMode = true;   // (nothing kills you while you stand in the middle of them)
const G = b.GARG; b.gargWakeS();
for (let i = 0; i < 60 * 12 && G.units.filter((u) => u.gp && !['perch', 'wake', 'drop', 'script'].includes(u.gp.mode)).length < 4; i++) { w.__c13Adv(1); if (i % 30 === 0) await sleep(5); }
log('flying:', G.units.map((u) => u.gp.mode).join(','));
const cam = b.camera, live = () => G.units.filter((u) => u.st.alive && !['perch', 'wake', 'drop', 'script'].includes(u.gp.mode));
let nShot = 0, thrown = [];
for (let k = 0; k < 12; k++) {
  const L = live(); if (L.length < 2) break;
  // the pair nearest each other: stand 2.2 m behind the first, on the line from the second through it
  let best = null; for (const a of L) for (const c of L) if (a !== c) { const d = a.g.position.distanceTo(c.g.position); if (!best || d < best.d) best = { a, c, d }; }
  const A = best.a.g.position, C = best.c.g.position, dx = A.x - C.x, dz = A.z - C.z, l = Math.hypot(dx, dz) || 1;
  cam.position.set(A.x + dx / l * 2.2, A.y + 0.2, A.z + dz / l * 2.2); b.camBaseY = cam.position.y; b.lookAt(C.x, C.y, C.z);
  const p0 = A.clone(), imp0 = G.impacts || 0;
  b.hurtMutantTest(best.a, 3, 1.0);
  let far = 0;
  for (let i = 0; i < 60; i++) { cam.position.set(p0.x + dx / l * 2.2, p0.y + 0.2, p0.z + dz / l * 2.2); w.__c13Adv(1); far = Math.max(far, best.a.g.position.distanceTo(p0));
    if (nShot < 3 && i === 9) { cam.updateMatrixWorld(true); b.renderer.render(b.scene, cam); const src = b.renderer.domElement, c2 = document.createElement('canvas'); c2.width = 560; c2.height = Math.round(560 * src.height / src.width); c2.getContext('2d').drawImage(src, 0, 0, c2.width, c2.height); { const d = c2.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let q = 0; q < n; q++) console.log('[PBIMG] gargfly_' + nShot + ' ' + q + '/' + n + ' ' + d.slice(q * 8000, (q + 1) * 8000)); } nShot++; } }
  thrown.push(far.toFixed(1) + (((G.impacts || 0) > imp0) ? '*' : ''));
  for (let i = 0; i < 20; i++) w.__c13Adv(1);
}
log('thrown (m, * = a crash):', thrown.join(' '), '| crashes: stone', G.wallHits || 0, 'each other', G.bodyHits || 0, '| alive', G.units.filter((u) => u.st.alive).length);
log('DONE');
