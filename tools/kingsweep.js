/* WHICH WAY EACH OF THE SCOURGER'S BLOWS SWEEPS (2026-12-12, the owner: "scourger just spams that backhand swing"). Each blow's clip
 * posed on its own (as `scourgeclipspin.js` does, every layer over it), and the axe's head followed in HIS frame (x his left, y up, z
 * ahead) from 0.15 of the clip before its contact to 0.1 after: the head's sideways travel through the contact says forehand (his
 * right to his left, x rising) or backhand (his left to his right, x falling); its drop says overhead.
 *   PB_PORT=4266 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/kingsweep.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready && b.KING.u.kgMeasured); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u, T = b.THREE; b.setKingDown(true);
b.KING.mode = 'fight'; u.st.alive = true;
window.requestAnimationFrame = () => 0;
const all = [...new Set(Object.values(u.clips))];
const pose = (a, t) => { for (const x of all) { x.enabled = false; x.setEffectiveWeight(0); } a.play(); a.enabled = true; a.paused = false; a.setEffectiveWeight(1); a.time = t; for (const bd of u.mixer._bindings) { bd.buffer.fill(0, bd.valueSize, bd.valueSize * 2); bd.buffer.fill(1, bd.valueSize * 2, bd.valueSize * 3); } u.mixer.update(0); u.g.updateMatrixWorld(true); };
const tip = u.kAxeTip, inv = new T.Matrix4();
const at = () => { inv.copy(u.g.matrixWorld).invert(); return tip.getWorldPosition(new T.Vector3()).applyMatrix4(inv); };
log('use', JSON.stringify(u.kind.use));
for (const k of ['kgPlunge', 'kgRear', 'kgAtk', 'kgCutB', 'kgCutC', 'kgCombo', 'kgDash']) {
  const A = u.atk[k]; if (!A) { log(k, 'no atk'); continue; }
  const clip =u.kind.alias[k] || A.clip, a = u.clips[clip] || u.clips[k]; if (!a) { log(k, 'no clip', clip); continue; }
  const D = a.getClip().duration, hits = [A.hit].concat(A.more || []);
  const row = [];
  for (const h of hits) {
    const p = []; for (let f = -0.15; f <= 0.1001; f += 0.025) { pose(a, Math.max(0, Math.min(D, (h + f) * D))); p.push(at()); }
    const c = p[6], dx = p[p.length - 1].x - p[0].x, dy = p[p.length - 1].y - p[0].y;
    row.push('hit ' + h.toFixed(3) + ': head at contact x ' + c.x.toFixed(2) + ' y ' + c.y.toFixed(2) + ' z ' + c.z.toFixed(2) + ' | sweep x ' + p.map((q) => q.x.toFixed(1)).join(' ') + ' | dx ' + dx.toFixed(2) + ' dy ' + dy.toFixed(2) + ' -> ' + (Math.abs(dy) > Math.abs(dx) * 1.2 ? (dy < 0 ? 'DOWN (overhead)' : 'UP') : dx < 0 ? 'his left -> right (BACKHAND)' : 'his right -> left (forehand)'));
  }
  log(k.padEnd(9), clip.padEnd(7), 'use', (u.kind.use[k] || 0).toFixed(2), 'chain', A.chain, (A.chainP || 0).toFixed(2), '|', row.join(' || '));
}
log('DONE');
