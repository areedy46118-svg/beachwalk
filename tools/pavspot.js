/* "I CANT WALK INTO THE PAVILLION THIS IS GAME BREAKING" (2026-11-29, his still: the yard gate open, the door's bore ahead; readout
 * feet 10.69, 0.40, -479.97, look -1.56). As a game (dev off): the gate opened, the farmers dead and gone (`&alive=1` left standing,
 * `&shut=1` the gate left shut), put at his feet facing his look, W held 4 s: every 10 frames where he is, feet, `mushWhere`, the yard.
 * Then the same from 1 m either side and from 2 m back.   PB_PORT=4841 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/pavspot.js' <out> */
const Q = new URLSearchParams(location.search);
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;   // (`&w___jcharOff=1`: a switch on the page)
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = false; b.fallbackLook = true;
const C = b.camera, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const X = +(Q.get('x') || 10.69), Z = +(Q.get('z') || -479.97), FY = +(Q.get('fy') || 0.40), YAW = +(Q.get('yaw') || -1.56);
b.tp(7, 1.7, Z + 30); for (let i = 0; i < 200; i++) { b.frame(1); await sleep(16); }
if (!Q.get('alive')) {
  try { b.gateFarmProvokeS(true); } catch (e) { log('provoke', e.message); }
  for (let i = 0; i < 30; i++) { b.frame(1); await sleep(16); } try { if (b.endDialogS) b.endDialogS(); } catch (e) {}
  for (const u of (b.GATE_FARMS.units || [])) { try { u.st.hp = 1; b.hurtMutantS(u, 999, 0.6); } catch (e) {} }
  for (let i = 0; i < 300; i++) { b.frame(1); await sleep(16); }
  for (const u of (b.GATE_FARMS.units || [])) { u.g.visible = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } u.g.position.y -= 300; }
}
if (!Q.get('shut')) { log('gate opened: ' + b.openPavGate()); for (let i = 0; i < 150; i++) { b.frame(1); await sleep(16); } }
if (Q.get('gone')) for (const u of (b.GATE_FARMS.units || [])) { try { u.st.alive = false; u.retired = true; } catch (e) {} u.g.visible = false; u.g.position.y -= 300; }
{ const M = b.MUSH, dx = X - b.MUSH_X, dz = Z - b.MUSH_Z; log(`MUSH (${b.MUSH_X}, ${b.MUSH_Z.toFixed(2)}) COL_R ${M.COL_R} WALL_R ${M.WALL_R} BORE ${M.BORE} DOOR_ANG ${M.DOOR_ANG.toFixed(3)} HALF ${M.DOOR_HALF.toFixed(3)} | his d ${Math.hypot(dx, dz).toFixed(2)} ang ${Math.atan2(dx, dz).toFixed(3)} | farmers at ` + (b.GATE_FARMS.units || []).map((u) => `${u.kindName} (${u.g.position.x.toFixed(2)}, ${u.g.position.z.toFixed(2)}) ${u.st.alive ? 'alive' : 'dead'}`).join(', ')); }
log('gate open ' + (b.gateOpenS ? b.gateOpenS() : '?') + ' | farmers ' + (b.GATE_FARMS.units || []).map((u) => u.kindName + (u.st.alive ? ' alive' : ' dead')).join(', '));
let inN = 0;
for (const [ox, oz, tag] of [[0, 0, 'his feet'], [0, 1, '1 m +z'], [0, -1, '1 m -z'], [-2, 0, '2 m back']]) {
  const sx = X + ox, sz = Z + oz;
  C.position.set(sx, FY + 1.7, sz); b.camBaseY = C.position.y; for (let i = 0; i < 20; i++) { C.position.x = sx; C.position.z = sz; b.look(YAW, 0); b.frame(1); await sleep(16); }
  const rows = []; let last = C.position.clone(), stopN = 0;
  key('KeyW', true);
  for (let i = 0; i < 240; i++) { b.look(YAW, 0); b.frame(1); await sleep(16);
    const mv = Math.hypot(C.position.x - last.x, C.position.z - last.z); if (mv < 0.004) stopN++; last.copy(C.position);
    if (i % 12 === 11) { const st = b.state(); rows.push(`(${C.position.x.toFixed(2)}, ${(b.camBaseY - 1.7).toFixed(2)}, ${C.position.z.toFixed(2)}) ${st.mushWhere || '-'}${st.frozen ? ' FROZEN' : ''}${st.dialogOpen ? ' DIALOG' : ''}`); } }
  key('KeyW', false); for (let i = 0; i < 10; i++) { b.frame(1); await sleep(16); }
  if (C.position.x > 15) inN++;
  log(`${tag}: stopped frames ${stopN} | ` + rows.join(' → '));
}
log(`PAVILION ENTERED: ${inN} of 4 (gate ${Q.get('shut') ? 'shut — want 0' : 'open — want 4'})`);
log('DONE');
