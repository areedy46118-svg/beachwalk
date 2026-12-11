/* Can the water in Elvédor's fridge be taken easily (2026-12-11)? Walked into the house (as tools/housefridge.js), the fridge opened, then from
 * spots in front of it at standing eye height, looking at the bottle: what the prompt says.   PB_PORT=4227 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/fridgegrab.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const C = b.camera, X = 37.37, Y = 4.19 + 1.7, Z = -712.34;
for (let z = -560; z >= -700; z -= 8) { b.tp(9.4, 1.7, z); for (let i = 0; i < 8; i++) { b.frame(1); await sleep(8); } }
const walkTo = async (x, z) => { for (let i = 0; i < 900; i++) { const dx = x - C.position.x, dz = z - C.position.z, d = Math.hypot(dx, dz); if (d < 0.05) break; const st = Math.min(0.06, d); C.position.x += dx / d * st; C.position.z += dz / d * st; b.frame(1); if (i % 20 === 0) await sleep(1); } };
C.position.set(9.4, 1.7, -702); b.camBaseY = 1.7; for (let i = 0; i < 30; i++) b.frame(1);
for (const [x, z] of [[12.2, -702.6], [14.2, -703.4], [15.7, -704.3], [17.2, -705.5], [18.8, -706.8], [20.4, -707.9], [22.0, -708.9], [23.8, -709.8], [27.0, -711.05], [29.6, -711.05], [32.0, -711.05], [34.5, -711.6], [X, Z]]) await walkTo(x, z);
for (let i = 0; i < 900 && !(b.HP && b.HP.tv); i++) { b.frame(1); await sleep(10); }
log(`walked in: (${C.position.x.toFixed(2)}, feet ${(b.camBaseY - 1.7).toFixed(2)}, ${C.position.z.toFixed(2)}) | land ${b.elvCarryDbg ? b.elvCarryDbg().land : '?'}`);
const put = () => { b.lookAt(39.43, 5.6, -711.13); };
const HW = b.houseS().world; HW.updateMatrixWorld(true);
const T = b.THREE, hp = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(HW.matrixWorld);
for (let i = 0; i < 5 && b.state().dialogOpen; i++) { b.endDialogS(); b.frame(2); await sleep(30); }   // (his greeting, if he gave one)
const F = b.HP.fridge; F.open = true; for (let i = 0; i < 90; i++) { b.frame(1); await sleep(8); }
const bt = hp(4.5, 1.98, -2.1), pr = w.document.getElementById('prompt'), FY = C.position.y - 1.7;   // (the floor: where the walk left you)
log('floor', FY.toFixed(2), 'bottle', bt.x.toFixed(2), bt.y.toFixed(2), bt.z.toFixed(2), 'state', JSON.stringify({ lock: b.state().locked, fb: b.state().fallbackLook }));
let ok = 0, n = 0;
for (const [dx, dz] of [[-1.2, 0], [-1.5, 0.3], [-1.8, -0.3], [-1.3, -0.6], [-1.0, 0.5], [-2.1, 0], [-1.6, 0.8], [-1.6, -0.9]]) for (const ey of [1.55, 1.7]) {
  const p = hp(4.5 + dx, 0, -2.1 + dz); C.position.set(p.x, FY + ey, p.z); b.camBaseY = C.position.y;
  if (b.state().dialogOpen) b.endDialogS();
  for (let i = 0; i < 3; i++) { b.lookAt(bt.x, bt.y, bt.z); b.frame(1); await sleep(10); }
  const t = String(b.hoveredS() || '').trim(); n++; if (/bottle/i.test(t)) ok++;
  if (n === 1) { const S = b.state(); log("why", S.dialogOpen, S.dying, S.noteOpen, S.menuOpen, S.inspecting); }
  log(`from ${dx},${dz} eye ${ey}: "${t}" frozen ${b.frozen()} fridge ${F.ang.toFixed(2)} cam ${C.position.x.toFixed(2)},${C.position.y.toFixed(2)},${C.position.z.toFixed(2)}`);
}
log(`the bottle offered from ${ok} of ${n} spots`);
log('DONE');
