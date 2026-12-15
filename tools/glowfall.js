/* (2026-12-13) a thrown crate breaking high up: its glowstick falls to the floor under it, and its boards land on the ground.
 * The first crate is lifted (a prop), put 3.2 m up against the cliff's foot, broken; real frames run; where the light and the boards end.
 *   PB_PORT=4247 PB_WAIT=240 sh tools/glowfall.js — run: sh tools/probe.sh 'evalFile&f=/tools/glowfall.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
const c = b.crates[0], C = b.camera;
log('crate', !!c, 'prop', !!(c && c.prop), 'at', c.x.toFixed(2), c.y.toFixed(2), c.z.toFixed(2));
const before = new Set(b.scene.children);
const p = c.group.position; const hx = c.x + 1.0, hy = 3.2;
C.position.set(hx - 3, 1.7, c.z + 3); b.camBaseY = 1.7; b.lookAt(hx, 1, c.z);
p.set(hx, hy, c.z); c.x = hx; c.y = hy; c.z = p.z;
b.breakCrate(c, 1);
const g = b.scene.children.find((o) => !before.has(o) && o.children.some((k) => k.name === 'hitProxy'));
log('glowstick', !!g, 'start y', g && g.position.y.toFixed(2), 'falls', b.glowFallsS().length, 'floor', b.glowFallsS()[0] && b.glowFallsS()[0].floor.toFixed(3));
const ys = [];
for (let i = 0; i < 120; i++) { b.frame(1); await sleep(16); if (i % 10 === 0 && g) ys.push(g.position.y.toFixed(2)); }
log('glow y over 2 s', ys.join(' '), '| final', g && g.position.y.toFixed(3), 'x', g && g.position.x.toFixed(2), 'still falling', b.glowFallsS().length);
const gb = b.gibs ? b.gibs : null;
const boards = b.scene.children.filter((o) => !before.has(o) && o.isMesh);
const by = boards.map((m) => m.position.y); log('boards in scene', boards.length, 'max y', by.length ? Math.max(...by).toFixed(2) : '-', 'over 0.5 m:', by.filter((y) => y > 0.5).length);
log('DONE');
