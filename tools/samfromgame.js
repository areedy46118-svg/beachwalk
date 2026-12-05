// Headless (PB_PAGE=sam_pose.html, &run=/tools/samfromgame.js): "Back to what's in the game" on his idle — does the move here then
// play what was saved (every bone's turn and his hips, moment by moment)?
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 200 && !(I && I.ANIM && I.ANIM.data.Idle && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE } = I;
const C = (await (await fetch('/assets/samurai-anims.json?' + Date.now())).json()).clips.idle;
ANIM.cur = 'Idle';
const cmp = (X, label) => { let worst = 0, wn = '', sum = 0, cnt = 0, pw = 0, over = {};
  for (const nm of C.names) { const a = C.q[nm], b = X.q[nm]; if (!a || !b) continue; for (let i = 0; i <= C.n; i++) {
    const qa = new THREE.Quaternion().fromArray(a, i * 4), qb = new THREE.Quaternion().fromArray(b, i * 4); const d = 2 * Math.acos(Math.min(1, Math.abs(qa.dot(qb)))) * 180 / Math.PI;
    sum += d; cnt++; if (d > 2) over[nm] = (over[nm] || []).concat(i); if (d > worst) { worst = d; wn = nm + ' @' + i; } } }
  for (let i = 0; i < C.pel.length; i++) pw = Math.max(pw, Math.abs(C.pel[i] - X.pel[i]));
  log(label, '| bones off what was saved: mean', (sum / cnt).toFixed(2) + '°, worst', worst.toFixed(1) + '° (' + wn + ') | hips', (pw * 100).toFixed(2), 'cm', '| over 2°:', JSON.stringify(over).slice(0, 300)); };
cmp(window.__stkExport(C.n), 'before (his own idle, nothing shaped)');
await window.__samFromGame();
cmp(window.__stkExport(C.n), 'after "Back to what\'s in the game"');
log('DONE');
