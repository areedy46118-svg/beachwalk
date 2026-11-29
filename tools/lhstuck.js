/* "i get stuck at the lighthouse right here" (2026-11-28, the owner's still: its corner read FEET -0.36, 13.87, -1164.10, LOOK -0.19 rad):
 * the player put there as a game would have him (dev mode off), and walked 1.5 s each of 8 ways by the real keys — how far each got,
 * his feet, and whether the isle's walk has him; then with a jump.   PB_PORT=4800 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/lhstuck.js' <out> */
const Q = new URLSearchParams(location.search), X = +(Q.get('x') || -0.36), Y = +(Q.get('y') || 13.87), Z = +(Q.get('z') || -1164.10);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = !!Q.get('dev'); b.fallbackLook = true;
const C = b.camera, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const eye = 1.7, put = () => { C.position.set(X, Y + eye, Z); b.camBaseY = Y + eye; };
put(); for (let i = 0; i < 400; i++) { put(); b.frame(1); await sleep(10); }   // (the island loads and builds round him)
log(`at the spot: feet ${(b.camBaseY - eye).toFixed(2)} | onIsle ${b.state().onIsle} | isle ready ${JSON.stringify(b.isleState ? b.isleState() : null).slice(0, 120)}`);
{ const T = b.THREE, rc = new T.Raycaster(new T.Vector3(X, Y + 12, Z), new T.Vector3(0, -1, 0), 0, 30); let hs = []; for (const ch of b.scene.children) { try { if (ch.visible) hs.push(...rc.intersectObject(ch, true)); } catch (e) {} }
  hs = hs.filter((h) => h.object.visible).sort((a, c) => a.distance - c.distance).slice(0, 8);
  const nm = (o) => { let s = ''; for (let q = o, k = 0; q && k < 5; q = q.parent, k++) s += (q.name || q.type) + '<'; return s; };
  log('drawn down through the spot: ' + hs.map((h) => `y ${h.point.y.toFixed(2)} ${nm(h.object)} [${(Array.isArray(h.object.material) ? h.object.material[0] : h.object.material).name || ''}]`).join(' | ')); }
const rows = [];
for (const jump of [false, true]) for (let k = 0; k < 8; k++) {
  put(); for (let i = 0; i < 6; i++) { b.frame(1); await sleep(10); }
  const yaw = k / 8 * Math.PI * 2 - 0.19, p0 = C.position.clone();
  key('KeyW', true); if (jump) key('Space', true);
  for (let i = 0; i < 90; i++) { b.look(yaw, 0); if (jump && i === 3) key('Space', false); b.frame(1); await sleep(10); }
  key('KeyW', false); key('Space', false); for (let i = 0; i < 6; i++) { b.frame(1); await sleep(10); }
  rows.push(`${jump ? 'jump ' : ''}${(yaw).toFixed(2)}: ${Math.hypot(C.position.x - p0.x, C.position.z - p0.z).toFixed(2)} m, feet ${(b.camBaseY - eye).toFixed(2)}`);
}
log(rows.join(' | '));
log('DONE');
