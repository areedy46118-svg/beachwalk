/* "i cant enter the pavillion or go up the steps" (2026-11-28): the player put on the sand in front of the pavilion's door and walked
 * in by the real keys (W), as a game (dev mode off), from three spots — every half second where he is, his feet's height, whether the
 * pavilion's walk has him (`mushWhere`), and who is near (the gate farmers). `&dev=1` the same in dev mode; `&w___jroomMoreOff=1` with
 * none of the places' Jolt copies.   PB_PORT=4610 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/paventer.js' <out> */
const Q = new URLSearchParams(location.search);
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = !!Q.get('dev'); b.fallbackLook = true;
const C = b.camera, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const [, MX, MZ] = b.jwalkinS().find((r) => r[0] === 'pav');
b.tp(7, 1.7, MZ + 30); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(16); }
// the farmers: provoked (their question ends) and killed, their bodies taken away — the way is the pavilion's own
try { b.gateFarmProvokeS(true); } catch (e) { log('provoke', e.message); }
for (let i = 0; i < 30; i++) { b.frame(1); await sleep(16); }
try { if (b.endDialogS) b.endDialogS(); } catch (e) {}
for (const u of (b.GATE_FARMS.units || [])) { try { u.st.hp = 1; b.hurtMutantS(u, 999, 0.6); } catch (e) {} }
for (let i = 0; i < 400; i++) { b.frame(1); await sleep(16); }
for (const u of (b.GATE_FARMS.units || [])) { u.g.visible = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } u.g.position.y -= 300; }
if (Q.get('open')) { log('gate opened: ' + b.openPavGate()); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(16); } }
log('farmers: ' + (b.GATE_FARMS.units || []).map((u) => u.kindName + ' alive ' + u.st.alive).join(', ') + ' | dialog ' + b.state().dialogOpen);
for (const [sx, sz] of [[6, MZ], [5, MZ + 1.5], [6.5, MZ - 1.2]]) {
  b.tp(sx, 1.7, sz); if (Q.get('w3')) { const t = b.camera.position.clone(); key('KeyW', true); for (let i = 0; i < 30; i++) { b.frame(1); await sleep(16); } key('KeyW', false); log('test walk on open sand moved ' + b.camera.position.distanceTo(t).toFixed(2)); }
  for (let i = 0; i < 40; i++) { b.look(-Math.PI / 2, 0); b.frame(1); await sleep(16); }
  const yaw = Math.atan2(-(MX - sx), -(MZ - sz)); const rows = [];
  key('KeyW', true);
  for (let i = 0; i < +(Q.get('frames') || 180); i++) { b.look(yaw, 0); b.frame(1); await sleep(16);
    if (i % 20 === 19) { const st = b.state(); rows.push(`(${C.position.x.toFixed(2)}, ${(b.camBaseY - 1.7).toFixed(2)}, ${C.position.z.toFixed(2)}) ${st.mushWhere || ''}`); } }
  key('KeyW', false); for (let i = 0; i < 10; i++) { b.frame(1); await sleep(16); }
  const G = b.GATE_FARMS, near = (G && G.units || []).map((u) => `${u.kindName} ${Math.hypot(u.g.position.x - C.position.x, u.g.position.z - C.position.z).toFixed(1)} m${u.st && u.st.alive ? '' : ' (dead)'}`);
  let why = '?'; try { why = JSON.stringify(b.frozenWhyS ? b.frozenWhyS() : null); } catch (e) { why = 'err ' + e.message; }
  log(`from (${sx}, ${(sz - MZ).toFixed(1)}): ${rows.join(' → ')} | frozen: ${why} | dialog ${JSON.stringify(b.state().dialogOpen ?? null)} | gate open ${b.gateOpenS ? b.gateOpenS() : '?'} | the farmers: ${near.join(', ')}`);
}
log('DONE');
