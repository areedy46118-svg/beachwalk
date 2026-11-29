/* THE FIRST CRATE LIFTED AND THROWN (2026-11-28, the owner: "why cant i pick up the first crate in the game and throw it to reveal the
 * glow stick"): looked at, its prompt; picked up (`grabS` on its `PhysProp`), its wall gone, carried a second, thrown at the sand — does
 * it break where it lands, and is the glowstick there; then a second run where it is set down gently (`dropHeld`) and then swung at.
 *   PB_PORT=4850 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/cratelift.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
for (let i = 0; i < 100; i++) { b.frame(1); await sleep(20); }
const c = b.cratesS()[0], pr = c.prop, C = b.camera, T = b.THREE;
log(`crate: a prop ${!!pr} | castle look ${!!c.cp} | at (${c.x.toFixed(1)}, ${c.z.toFixed(1)})`);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
C.position.set(c.x + 1.6, 1.7, c.z); b.camBaseY = 1.7; b.lookAt(c.x, 0.4, c.z); for (let i = 0; i < 8; i++) w.__adv(1);
log('prompt: ' + (w.document.getElementById('prompt') ? w.document.getElementById('prompt').textContent.trim() : '?'));
b.grabS(pr); for (let i = 0; i < 30; i++) { b.look(Math.PI / 2, 0); w.__adv(1); }
log(`held ${pr.held} | its wall ${c.collider ? 'still there' : 'gone'} | crate at y ${c.group.position.y.toFixed(2)}`);
b.look((new URLSearchParams(location.search).get('inland') ? -Math.PI / 2 : Math.PI / 2) + 0.2, 0.35); b.throwHeldS();
let broke = -1; for (let i = 0; i < 240 && broke < 0; i++) { w.__adv(1); if (c.broken) broke = i; }
const gs = b.scene.children.filter((o) => o.name === 'glowstick' || (o.userData && o.userData.glow)).length;
const gl = b.scene.children.filter((o) => /glow/i.test(o.name || '') || (o.children || []).some((k) => k.name === 'hitProxy' && Math.abs(o.position.x - c.x) < 6 && Math.abs(o.position.z - c.z) < 1.5)).map((o) => `${o.name || 'obj'}@(${o.position.x.toFixed(1)},${o.position.y.toFixed(2)},${o.position.z.toFixed(1)})`);
log(`thrown: broke ${broke >= 0 ? 'after ' + (broke / 60).toFixed(2) + ' s at (' + c.x.toFixed(1) + ', ' + c.z.toFixed(1) + ')' : 'NO'} | things lying where it broke: ${gl.join(' ') || 'none'} | the sea there? ${b.submersionAtS ? b.submersionAtS(c.x, c.z) : '?'}`);
log('DONE');
