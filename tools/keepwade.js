/* THE WADE'S WALL ON THE ISLAND (2026-12-12, the owner: "put an invisible wall like you did for the actual beach walk. So the player
 * can only walk out literally like 1 foot in the water"). From `&n=` points round the island (24) walk out for `&secs=` (6): straight,
 * ±40°, and sprinting; the deepest the floor the walk itself stood you on (`__kgDbg`) went under the sea's mean and how far past the waterline. The wall is KEEP_WADE_MAX 0.32.
 *   PB_PORT=4265 PB_WAIT=1200 sh tools/probe.sh 'evalFile&f=/tools/keepwade.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const R0 = b.ROOM_BACK.keep; R0.load(); for (let i = 0; i < 1500 && !R0.ready(); i++) { b.frame(1); await sleep(30); }
b.clearRoomFlags(); R0.place(); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(15); }
w.__clockOn();
const KX = -6000, KY = 800, KZ = 6000, SEA = KY - 1.074, C = b.camera, P = C.position;
const top = (x, z) => { const s = b.keepStandableS(x, z, KY + 60, 0.5); return s ? s.f : null; };
const rows = []; let worst = 0, worstAt = '';
const SEC = +(Q.get('secs') || 6), N = +(Q.get('n') || 24);
for (let i = 0; i < N; i++) {
  const a = i / N * Math.PI * 2, ux = Math.cos(a), uz = Math.sin(a);
  let rs = null; let noneAll = 0; for (let r = 45; r > 1; r -= 0.2) { const f = top(KX + ux * r, KZ + uz * r); if (f !== null && f >= SEA + 0.05 && f < KY + 4) { rs = r; break; } }
  if (rs === null) { rows.push(`a${(a * 57.3).toFixed(0)} no shore`); continue; }
  for (const [nm, turn, run] of [['out', 0, false], ['slant+', 0.7, false], ['slant-', -0.7, false], ['run', 0, true]]) {
    const r0 = Math.max(1, rs - 1.5), x0 = KX + ux * r0, z0 = KZ + uz * r0, f0 = top(x0, z0);
    if (f0 === null) continue;
    P.set(x0, f0 + 1.62, z0); b.keys.KeyW = false; b.keys.ShiftLeft = false; w.__adv(20);
    const dx = Math.cos(a + turn), dz = Math.sin(a + turn);
    b.look(Math.atan2(-dx, -dz), -0.2); b.keys.KeyW = true; if (run) b.keys.ShiftLeft = true;
    let md = 0, mx = 0, none = 0, kg = null; w.__kgDbg = (o) => { kg = o; };
    for (let f = 0; f < SEC * 60; f++) { kg = null; w.__adv(1); if (!kg || kg.f == null) { none++; continue; } const fl = KY + kg.f; const d = SEA - fl; if (d > md) md = d; const rr = Math.hypot(P.x - KX, P.z - KZ) - rs; if (rr > mx) mx = rr; }
    b.keys.KeyW = false; b.keys.ShiftLeft = false; w.__kgDbg = null;
    if (md > worst) { worst = md; worstAt = `a${(a * 57.3).toFixed(0)} ${nm}`; }
    rows.push(`a${(a * 57.3).toFixed(0)} ${nm}: deepest ${md.toFixed(2)} m, past the line ${mx.toFixed(1)} m${none ? ', NO FLOOR ' + none : ''}`);
  }
}
for (let i = 0; i < rows.length; i += 6) log(rows.slice(i, i + 6).join(' | '));
log(`WORST depth ${worst.toFixed(2)} m at ${worstAt} (the wall ${0.32})`);
