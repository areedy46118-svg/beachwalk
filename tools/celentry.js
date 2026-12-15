/* GOING INTO THE CELLAR, AS A GAME (2026-12-14, "THE CELLAR WAS LAGGING HORRIBLY … IT USED TO BE FINE"): the house reached, down the
 * stairs (`startCellar(1)`, the real way) on the page's own rAF, every frame over 30 ms for 12 s logged with the game's spans; then
 * (fake clock) the render with the puppets hidden and shown, at 1x and 2x the canvas.
 *   PB_PORT=4266 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/celentry.js' <out> */
const C = b.camera, T = b.THREE;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = false;
b.elvLandSet && b.elvLandSet(true); C.position.set(b.HOUSE_X + 7.5, b.HOUSE_Y + 1.9, b.HOUSE_Z); b.camBaseY = C.position.y;
for (let i = 0; i < 300; i++) { await sleep(50); const s = b.celS(), p = b.cpS(); if (s.out && s.ready && p.ready === 8 && i > 40) break; }
log('house: cellar ready', b.celS().ready, 'puppets', JSON.stringify(b.cpS()));
const t0 = w.performance.now(); b.startCellar(1);
const slow = []; let last = 0, n = 0, worst = 0;
await new Promise((res) => { const f = (t) => { if (last) { const d = t - last; n++; worst = Math.max(worst, d); if (d > 30) slow.push([Math.round(t - t0), Math.round(d)]); } last = t; if (t - t0 > 12000) { res(); return; } w.requestAnimationFrame(f); }; w.requestAnimationFrame(f); });
const spans = b.lag(12).filter((r) => r[0] >= t0);
log('INTO THE CELLAR: inCel', b.celS().inCel, '|', n, 'frames in 12 s, over 30 ms', slow.length, 'worst', Math.round(worst), '|', slow.slice(0, 14).map((s) => s[0] + 'ms:' + s[1]).join(' '));
log('  spans:', spans.slice(0, 14).map((s) => s[2] + ' ' + s[1]).join(' | '));
let jb = '?'; try { jb = b.JPH.ps.GetNumBodies() + ' active ' + b.JPH.ps.GetNumActiveBodies(b.JPH.J.EBodyType_RigidBody); } catch (e) {}
log('  jolt bodies', jb);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const gl = b.renderer.getContext(), px = new Uint8Array(4), R = b.renderer, pr0 = R.getPixelRatio();
const PU = []; b.scene.traverse((o) => { if (o.name === 'cpTurn') { let t = o; while (t.parent && t.parent !== b.scene) t = t.parent; if (!PU.includes(t)) PU.push(t); } });
const rms = () => { const a = []; for (let i = 0; i < 40; i++) { b.look(i * 0.157, -0.08); const t = performance.now(); w.__adv(1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t); } a.sort((x, y) => x - y); return a[20].toFixed(1) + '/' + a[38].toFixed(1); };
for (const k of [1, 2]) { R.setPixelRatio(pr0 * k); const all = rms(); const vis = PU.map((g) => g.visible); PU.forEach((g) => { g.visible = false; }); const none = rms(); PU.forEach((g, i) => { g.visible = vis[i]; });
  log('canvas', R.domElement.width + 'x' + R.domElement.height, '| frame median/p95 with the', PU.length, 'puppets', all, '| without', none); }
R.setPixelRatio(pr0);
log('DONE');
