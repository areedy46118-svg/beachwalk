/* HOW HARD THE STRONG KNIGHT PRESSES (2026-12-14, the owner: "MAKE STRONG KNIGHT MORE AGGRESSIVE"). Castle XIII as a game, his scene
 * seen; you stand `&d` m in front of him, health held up, and either stand (`&walk=0`) or drift side to side and back. `&secs` of fight:
 * his swings started, the time to the first, the gaps between them, how long he is within 2.5 m, and his time by mode.
 *   PB_PORT=4266 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/stkpace.js&secs=40' <out> */
const Q = new URLSearchParams(location.search);
w.eval(await (await fetch('/tools/minotaur.js?' + Date.now())).text());
await w.__mnGate(4.5);
w.eval(await (await fetch('/tools/c13shot.js?' + Date.now())).text());
for (let i = 0; i < 120 && !b.c13State().ready; i++) { await sleep(300); w.__c13Step(2); }
b.skipTakes(); await w.__c13Go(); b.skipTakes();
b.settings.devMode = false;
const ready = () => { const K = b.knUnitsS(); return K.length >= 1 && K.every((k) => k.model && !(k.clipsPending > 0) && k.natDone) && b.stkS().arm; };
for (let i = 0; i < 1500 && !ready(); i++) { w.__c13Step(1); if (i % 4 === 0) await sleep(30); }
const u = b.stkS().u, P = u.g.position, cam = b.camera.position;
b.stkSeenSet(true);
const D = +(Q.get('d') || 6), SECS = +(Q.get('secs') || 40), WALK = Q.get('walk') !== '0';
const fx = Math.sin(u.g.rotation.y), fz = Math.cos(u.g.rotation.y), rx = fz, rz = -fx;
const c0 = { x: P.x + fx * D, z: P.z + fz * D };
cam.set(c0.x, P.y + 1.7, c0.z); b.camBaseY = P.y + 1.7;
let swings = [], last = '', near = 0, modes = {}, hpLost = 0;
for (let f = 0; f < 60 * SECS; f++) {
  if (WALK) { const t = f / 60, s = Math.sin(t * 0.9) * 3.2, back = (Math.sin(t * 0.37) * 0.5 + 0.5) * 2.0; cam.x = c0.x + rx * s + fx * back; cam.z = c0.z + rz * s + fz * back; }
  b.lookAt(P.x, P.y + 1.6, P.z);
  const h0 = b.state().hp; w.__c13Step(1); if (f % 6 === 0) await sleep(4);
  const h1 = b.state().hp; if (h1 < h0) hpLost += h0 - h1; if (h1 < 40) b.setHp(100);
  const sw = u.st.swing || ''; if (sw && sw !== last) swings.push([+(f / 60).toFixed(2), sw]); last = sw;
  if (Math.hypot(cam.x - P.x, cam.z - P.z) < 2.5) near++;
  const m = u.st.mode || u.st.state || (sw ? 'swing' : 'other'); modes[m] = (modes[m] || 0) + 1;
}
const gaps = swings.slice(1).map((s, i) => s[0] - swings[i][0]);
log('swings', swings.length, 'in', SECS, 's | first at', swings[0] ? swings[0][0] : '-', '| mean gap', gaps.length ? (gaps.reduce((a, c) => a + c, 0) / gaps.length).toFixed(2) : '-', '| near', (near / 60).toFixed(1), 's | health taken', hpLost.toFixed(0));
log('list', swings.map((s) => s[0] + ' ' + s[1]).join(' | '));
log('modes', JSON.stringify(modes));
log('errors', JSON.stringify((w.__pbErrs || []).slice(0, 5)));
log('DONE');
