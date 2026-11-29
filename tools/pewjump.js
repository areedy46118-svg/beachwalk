/* JUMPING THE CHURCH'S PEWS (2026-11-28, the owner: "i should be able to jump through the church benches"): in the undercroft's church,
 * for `&n=` pews, the player stood 1.6 m off a pew's long side, square to it, and run at it with a jump at 0.9 m out (the real keys:
 * W, Shift, Space) — where he ends 1.5 s on, how high he got, whether he crossed the pew's line, landed on it, stopped against it, broke it.
 *   PB_PORT=4770 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/pewjump.js' <out> */
const Q = new URLSearchParams(location.search), N = +(Q.get('n') || 6), RUN = +(Q.get('run') || 0.85), SPRINT = Q.get('sprint') !== '0';
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
try { b.enterUndercroft && b.enterUndercroft(); } catch (e) { log('enter', e.message); }
for (let i = 0; i < 1500 && !(b.ucState().ready); i++) { b.frame(1); await sleep(20); }
try { b.placeInUndercroft(); } catch (e) { log('place', e.message); }
for (let i = 0; i < 200; i++) { b.frame(1); await sleep(16); }
const T = b.THREE, C = b.camera, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const benches = b.UC.benches.filter((x) => x.mesh && x.mesh.parent && x.mesh.visible);
{ const U = b.UC, wk = U.church && U.church.walk, B0 = U.benches[0];
  let info = `church walk ${!!wk}${wk ? ' cell ' + wk.cell + ' x0 ' + wk.x0 + ' z0 ' + wk.z0 + ' gw ' + wk.gw + ' gh ' + wk.gh + ' off ' + JSON.stringify(wk.off) + ' keys ' + Object.keys(wk).join(',') : ''} | bench0 box ${JSON.stringify(B0 && B0.box)}`;
  if (wk && B0 && B0.box) { const [x0, , z0, x1, , z1] = B0.box, cx = (x0 + x1) / 2 - wk.off.x, cz = (z0 + z1) / 2 - wk.off.z, i = Math.floor((cx - wk.x0) / wk.cell), j = Math.floor((cz - wk.z0) / wk.cell);
    info += ` | its middle cell floor ${wk.floor[j] && wk.floor[j][i]} bare ${wk.floor0[j] && wk.floor0[j][i]} solid ${wk.solid[j] && wk.solid[j][i]}`; }
  const pp = b.physPropsS().filter((p) => p.mesh && /bench/.test(p.mesh.name || '')); info += ` | bench props ${pp.length}` + (pp[0] ? ` (collider ${!!pp[0].collider}, pinned ${pp[0].pinned}, solidForYou ${pp[0].blocks || pp[0].solid || ''})` : '');
  log(info); }
log(`in the undercroft ${b.ucState().in} | ${benches.length} pews standing | pew cells lowered ${b.UC._pewsLow}`);
w.__clockOn(); for (let i = 0; i < 60; i++) w.__adv(1);
const rows = []; let crossed = 0, stopped = 0, broke = 0, onTop = 0;
for (const B of benches.slice(0, N)) {
  B.mesh.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(B.mesh), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
  const across = sz.x < sz.z ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1), half = (sz.x < sz.z ? sz.x : sz.z) / 2;
  for (const sg of [1, -1]) {
    const st = c.clone().addScaledVector(across, -sg * (half + RUN)), dir = across.clone().multiplyScalar(sg);
    C.position.set(st.x, b.camBaseY, st.z); for (let i = 0; i < 4; i++) w.__adv(1);
    const fy = b.camBaseY - 1.7; C.position.set(st.x, fy + 1.7, st.z); b.camBaseY = fy + 1.7; for (let i = 0; i < 10; i++) { b.look(Math.atan2(-dir.x, -dir.z), 0); w.__adv(1); }
    if (Math.abs((b.camBaseY - 1.7) - bb.min.y) > 0.6) continue;   // (not on the pew's floor)
    if (Q.get('break')) { try { b.breakBench(B, 1); } catch (e) { try { b.breakBench(B.n, 1); } catch (e2) { log('break', e2.message); } } for (let i = 0; i < 30; i++) w.__adv(1); }
    const y0 = b.camBaseY, alive0 = !B.dead; let top = 0, jumped = false;
    key('KeyW', true); if (SPRINT) key('ShiftLeft', true);
    for (let i = 0; i < 90; i++) { b.look(Math.atan2(-dir.x, -dir.z), 0); const along = (C.position.x - st.x) * dir.x + (C.position.z - st.z) * dir.z;
      if (!jumped && !Q.get('nojump') && along > RUN - 0.55) { key('Space', true); jumped = true; } else if (jumped) key('Space', false);
      w.__adv(1); top = Math.max(top, b.camBaseY - y0); }
    key('KeyW', false); key('ShiftLeft', false); key('Space', false); for (let i = 0; i < 20; i++) w.__adv(1);
    const along = (C.position.x - st.x) * dir.x + (C.position.z - st.z) * dir.z, line = RUN + half * 2;
    const dead = !!B.dead || !B.mesh.parent;
    const res = along > line + 0.2 ? 'CROSSED' : (b.camBaseY - y0 > 0.3 ? 'ON IT' : 'STOPPED');
    if (res === 'CROSSED') crossed++; else if (res === 'ON IT') onTop++; else stopped++; if (dead && alive0) broke++;
    rows.push(`pew ${B.n} side ${sg}: ${res} (went ${along.toFixed(2)} of ${line.toFixed(2)} m to clear it, rose ${top.toFixed(2)} m)${dead && alive0 ? ', BROKE it' : ''}`);
    if (dead) break;
  }
}
log(`RUN-JUMPS AT PEWS: crossed ${crossed}, ended on top ${onTop}, stopped ${stopped}, broke ${broke}`);
for (const r of rows) log('   ' + r);
log('DONE');
