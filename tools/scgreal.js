/* THE LAST FIGHT IN REAL TIME (2026-12-14, the owner: "THE FRAMES IN THE FINAL FIGHT WERE AWFUL IT WAS LAGGING SO BAD … NO HITCHES NO
 * LAG"). Dev mode off, on the page's own rAF and clock: the temple, walked into the ring (his descent and its cut), the fight stood in
 * (healed), struck down to half (his run up the pillar, the slam, the ring of fire, the sky), on, then killed (his fall, the burst).
 * Every frame over 25 ms is logged with his move and the game's named spans; frame times per move at the end.
 *   PB_PORT=4266 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/scgreal.js' <out>   (&big=1: the canvas at 2x) */
const qs = new URLSearchParams(location.search), C = b.camera;
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = false;
if (qs.get('big') === '1') b.renderer.setPixelRatio(b.renderer.getPixelRatio() * 2);
if (qs.get('warm') === '1') { const vis = []; for (const id of ['keep', 'tav', 'cat', 'dojo', 'uc', 'bunker', 'c13', 'thr', 'dun', 'cel', 'sewer']) { const R = b.ROOM_BACK[id]; if (!R) continue;
    try { R.load(); for (let i = 0; i < 600 && !R.ready(); i++) { b.heal(); await sleep(50); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 40; i++) { b.heal(); await sleep(50); } vis.push(id + (R.ready() ? '' : '?')); } catch (e) { vis.push(id + '!' + e.message); } }
  b.clearRoomFlags(); log('rooms visited first:', vis.join(' '), '| programs', b.renderer.info.programs.length, 'textures', b.renderer.info.memory.textures, 'geoms', b.renderer.info.memory.geometries); }
b.devTeleportTemple();
for (let i = 0; i < 600 && !(b.KING.u && b.KING.u.ready && b.state().inTemple !== false); i++) { b.heal(); await sleep(50); }
await sleep(3000);
const K = b.KING, u = K.u, X = b.TMP_X, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0), Y = b.TMP_Y + F;
log('temple: king ready', !!(u && u.ready), 'mode', K.mode, 'canvas', b.renderer.domElement.width + 'x' + b.renderer.domElement.height);
const rows = {}, slow = []; let last = 0, T0 = performance.now(), phase = 'walk in', stop = false;
const mark = (p) => { phase = p; let jb = '?'; try { jb = b.JPH.ps.GetNumBodies() + '/' + b.JPH.ps.GetNumActiveBodies(b.JPH.J.EBodyType_RigidBody); } catch (e) {} const I = b.renderer.info.render; log('  @' + ((performance.now() - T0) / 1000).toFixed(1) + 's', p, '| mode', K.mode, '| draws', I.calls, 'tris', I.triangles, '| jolt', jb); };
const tick = (t) => { if (stop) return; if (last) { const d = t - last, k = phase + '/' + K.mode; (rows[k] || (rows[k] = [])).push(d);
    if (d > 25) slow.push([((t - T0) / 1000).toFixed(1), Math.round(d), k]); } last = t; b.heal(); w.requestAnimationFrame(tick); };
w.requestAnimationFrame(tick);
// walk in from the ring's edge to its middle, 3 m/s, as the game moves you (the camera; the loop re-runs the walk)
{ const r0 = 22; for (let i = 0; i <= 120 && K.mode === 'wait'; i++) { const r = r0 * (1 - i / 120); C.position.set(X + r, Y + 1.7, Z); b.camBaseY = C.position.y; b.lookAt(X, Y + 2, Z); await sleep(1000 / 30); } }
mark('descent');
for (let i = 0; i < 400 && K.mode !== 'fight' && K.mode !== 'stalk' && K.mode !== 'hunt'; i++) await sleep(50);
mark('fight');
const look = () => { try { const p = u.g.position; b.lookAt(p.x, p.y + 1.6, p.z); } catch (e) {} };
for (let s = 0; s < (qs.get('warm') ? 6 : 25); s++) { for (let k = 0; k < 10; k++) { look(); await sleep(100); } if (s % 3 === 2) try { b.hurtMutant(u, 6, 0.9); } catch (e) {} }
mark('to half');
u.st.hp = Math.min(u.st.hp, (u.kind.hp || 520) * 0.48); try { b.hurtMutant(u, 4, 0.9); } catch (e) {}
for (let s = 0; s < 30; s++) { for (let k = 0; k < 10; k++) { look(); await sleep(100); } if (K.mode === 'fight' && s % 4 === 3) try { b.hurtMutant(u, 6, 0.9); } catch (e) {} }
mark('fire on: ' + JSON.stringify({ lit: b.KINF && b.KINF.lit, built: b.KINF && b.KINF.built }));
for (let s = 0; s < (qs.get('long') ? 70 : 15); s++) { const p0 = b.renderer.info.programs.length, t0 = performance.now(), wt0 = w.performance.now(); for (let k = 0; k < 10; k++) { look(); await sleep(100); }
  const I = b.renderer.info; log('   fire s' + s, 'wall', ((performance.now() - t0) / 1000).toFixed(1) + 's', '| programs', p0, '->', I.programs.length, '| draws', I.render.calls, 'tris', I.render.triangles, '| scene kids', b.scene.children.length, 'gibs', (b.gibsS ? b.gibsS().length : '?'), 'heap MB', (w.performance.memory ? (w.performance.memory.usedJSHeapSize / 1048576).toFixed(0) : '?'), 'cam-ring', (Math.hypot(C.position.x - X, C.position.z - Z)).toFixed(1), '| lights in scene', (() => { let n = 0; b.scene.traverse((o) => { if (o.isLight && o.visible) n++; }); return n; })(), '| lag', b.lag(30).filter((e) => e[0] > wt0 - 50).slice(0, 5).map((e) => e[2] + ' ' + Math.round(e[1])).join(', ')); }
mark('kill');
u.st.hp = 3; for (let i = 0; i < 40 && u.st.alive; i++) { try { b.hurtMutant(u, 10, 0.9); } catch (e) {} await sleep(250); }
for (let s = 0; s < 120 && K.mode !== 'gone'; s++) await sleep(100);
await sleep(4000); stop = true;
mark('end');
const q = (a) => { const v = a.slice().sort((x, y) => x - y); return v.length + 'f med ' + v[v.length >> 1].toFixed(1) + ' p95 ' + v[Math.floor(v.length * 0.95)].toFixed(1) + ' max ' + v[v.length - 1].toFixed(0); };
log('FRAMES BY MOVE:\n  ' + Object.entries(rows).map(([k, v]) => k + ': ' + q(v)).join('\n  '));
log('SLOW FRAMES (>25 ms):', slow.length, '\n  ' + slow.slice(0, 60).map((s) => s[0] + 's ' + s[1] + 'ms ' + s[2]).join('\n  '));
log('LAG SPANS (>=20 ms, worst first):', b.lag(20).slice(0, 30).map((s) => s[2] + ' ' + Math.round(s[1])).join(' | '));
log('DONE');
