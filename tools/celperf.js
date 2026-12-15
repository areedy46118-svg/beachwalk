/* THE CELLAR'S FRAME (2026-12-14, the owner: "THE CELLAR WAS LAGGING HORRIBLY FIX THIS IT USED TO BE FINE"). A game (dev off), into
 * Elvédor's cellar as `celfreeze.js` goes, the washer kicking; then 600 whole frames on the fake clock turning slowly round the room,
 * each timed to the GPU's finish (a 1-pixel read): median / p95 / worst ms, the update alone, draw calls and triangles, Jolt's body
 * count. A/B switches: &gib=0 (`__cpGibJoltOff`), &more=0 (`__jroomMoreOff`: no Jolt copy of the cellar), &wash=0.
 *   PB_PORT=4266 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/celperf.js' <out> */
const Q = new URLSearchParams(location.search), C = b.camera, T = b.THREE;
if (Q.get('gib') === '0') w.__cpGibJoltOff = true;
if (Q.get('more') === '0') w.__jroomMoreOff = true;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = false;
C.position.set(10, 1.7, -690); b.camBaseY = 1.7;
await sleep(6000);
try { b.placeInCellar(); } catch (e) { log('placeInCellar threw', e.message); }
await sleep(4000);
if (Q.get('wash') !== '0') b.setCelWash(1);
await sleep(2500);
log('in the cellar: inCel', b.celS().inCel);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const gl = b.renderer.getContext(), px = new Uint8Array(4), R = b.renderer;
const ms = [], up = []; let calls = 0, tris = 0; const y0 = b.state().yaw || 0;
for (let i = 0; i < 600; i++) {
  b.look(y0 + i * 0.0105, -0.08);
  const t0 = performance.now(); w.__adv(1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.now() - t0);
  calls = Math.max(calls, R.info.render.calls); tris = Math.max(tris, R.info.render.triangles);
  if (i % 60 === 0) await sleep(5);
}
// what one frame draws, by its top-level group, looking four ways
{ const G = new Map(); const orig = R.renderBufferDirect.bind(R);
  R.renderBufferDirect = (cam, sc, geo, mat, obj, grp) => { let t = obj; const path = []; while (t.parent && t.parent !== b.scene) { path.push(t.name || t.type); t = t.parent; } const k = (t.name || t.type) + (t.name ? '' : ' {' + path.slice(-3).reverse().join(' > ') + '} @' + t.position.x.toFixed(0) + ',' + t.position.y.toFixed(0) + ',' + t.position.z.toFixed(0)) + (obj.isSkinnedMesh ? ' [skin]' : '') + (obj.isInstancedMesh ? ' [inst]' : '');
    const n = geo.index ? geo.index.count / 3 : (geo.attributes.position ? geo.attributes.position.count / 3 : 0); const e = G.get(k) || [0, 0, new Set()]; e[0]++; e[1] += n * (obj.isInstancedMesh ? obj.count : 1); e[2].add(mat.type + (mat.transparent ? 'T' : '')); G.set(k, e); return orig(cam, sc, geo, mat, obj, grp); };
  for (let k = 0; k < 4; k++) { b.look(y0 + k * Math.PI / 2, -0.08); w.__adv(1); }
  R.renderBufferDirect = orig;
  const L = [...G.entries()].sort((a, c) => c[1][1] - a[1][1]);
  log('drawn over 4 views: calls', L.reduce((a, e) => a + e[1][0], 0), 'tris', Math.round(L.reduce((a, e) => a + e[1][1], 0)), '\n  ' + L.slice(0, 22).map((e) => e[0] + ': ' + e[1][0] + ' calls ' + Math.round(e[1][1]) + ' tris ' + [...e[1][2]].join('/')).join('\n  ')); }
// the update alone
for (let i = 0; i < 120; i++) { const t0 = performance.now(); b.step(1 / 60); up.push(performance.now() - t0); }
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1); };
let jb = '?'; try { jb = b.JPH && b.JPH.ps ? b.JPH.ps.GetNumBodies() : '?'; } catch (e) {}
log('frames: median', q(ms, 0.5), 'p95', q(ms, 0.95), 'worst', q(ms, 1), 'ms | update alone median', q(up, 0.5), 'p95', q(up, 0.95), '| draw calls', calls, 'tris', tris, '| jolt bodies', jb,
  '| canvas', R.domElement.width + 'x' + R.domElement.height, '| spans over 16 ms:', b.lag(16).slice(0, 8).map((s) => s[2] + ' ' + s[1]).join(' | '));
log('DONE');
