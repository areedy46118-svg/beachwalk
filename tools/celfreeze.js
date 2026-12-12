/* Out of Elvédor's cellar and on to the swing (2026-12-11, the owner: "i just froze coming out of elvedors cellar and walking towards the
 * swing"). A game (dev off): the house reached, into the cellar, the washer kicking, out of the cellar, then walked round the house to the
 * swing on the page's own rAF, every frame over 50 ms logged with the game's own spans (`lag()`) and where you were.
 *   PB_PORT=4227 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/celfreeze.js' <out>   (&wash=0: the washer never started; &dev=1) */
const Q = new URLSearchParams(location.search), C = b.camera, T = b.THREE;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = Q.get('dev') === '1';
C.position.set(10, 1.7, -690); b.camBaseY = 1.7;
await sleep(6000);
try { b.placeInCellar(); } catch (e) { log('placeInCellar threw', e.message); }
await sleep(3000);
if (Q.get('wash') !== '0') b.setCelWash(1);
log('in the cellar: inCel', b.celS().inCel, 'MAR', b.MAR.st);
await sleep(1500);
const tRun = w.performance.now();
if (Q.get('real') === '1') { const mk0 = !!(b.MAR.u); b.startCellar(-1); for (let i = 0; i < 400 && b.celS().celBusy; i++) await sleep(16); log('real exit: MAR.u before', mk0); }
else b.placeOutOfCellar();
log('out: MAR', b.MAR.st, 'at', C.position.x.toFixed(1), C.position.y.toFixed(1), C.position.z.toFixed(1));
const key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
let S = null; try { S = b.elvSwingS(); } catch (e) {}
const sw = S && S.g ? S.g.getWorldPosition(new T.Vector3()) : new T.Vector3(22, 2, C.position.z);
const o = C.position.clone();
const pts = [[o.x, o.z + 7.5], [sw.x + 6, o.z + 7.5], [sw.x + 6, sw.z + 1], [sw.x + 1.6, sw.z + 0.6]];
log('swing at', sw.x.toFixed(1), sw.z.toFixed(1), 'path', pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' → '));
const slow = []; let last = 0, n = 0, wp = 0, stuck = 0, lastP = C.position.clone(), worst = 0, done = false;
await new Promise((res) => {
  const f = (t) => {
    if (last) { const d = t - last; n++; if (d > 50) slow.push([Math.round(t), Math.round(d), C.position.x.toFixed(1) + ',' + C.position.z.toFixed(1), b.MAR.st]); worst = Math.max(worst, d); }
    last = t;
    const p = pts[wp]; if (!p) { key('KeyW', false); res(); return; }
    const dx = p[0] - C.position.x, dz = p[1] - C.position.z;
    if (Math.hypot(dx, dz) < 0.8) { wp++; } else { b.look(Math.atan2(-dx, -dz), -0.05); key('KeyW', true); }
    if (n % 30 === 0) { if (C.position.distanceTo(lastP) < 0.2) { stuck++; if (stuck > 3) { C.position.x += Math.sign(dx) * 0.6; C.position.z += Math.sign(dz) * 0.6; stuck = 0; } } lastP.copy(C.position); }
    if (n > 60 * 60) { key('KeyW', false); res(); return; }
    w.requestAnimationFrame(f);
  };
  w.requestAnimationFrame(f);
});
await sleep(4000);
const spans = b.lag().filter((r) => r[0] >= tRun);
log('MAR made', !!(b.MAR.u), 'model', !!(b.MAR.u && b.MAR.u.model)); log(`WALK: ${n} frames, waypoints ${wp}/${pts.length}, over 50 ms ${slow.length}, worst ${Math.round(worst)} ms, MAR ${b.MAR.st}, frozen ${b.state().frozen ?? '?'}`);
for (const [t, d, at, st] of slow.slice(0, 14)) { const near = spans.filter((s) => s[0] >= t - d - 5 && s[0] <= t + 5).map((s) => `${s[2]} ${s[1]}ms`).join(', '); log(`   ${at} (${st}): ${d} ms ← ${near || '(no named span)'}`); }
log('spans over 16 ms: ' + spans.sort((a, c) => c[1] - a[1]).slice(0, 15).map((s) => `${s[2]} ${s[1]}`).join(' | '));
log('DONE');
