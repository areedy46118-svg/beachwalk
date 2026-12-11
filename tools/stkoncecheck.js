// Headless (PB_PAGE=stk_pose.html, &run=/tools/stkoncecheck.js): a move that does not loop (the draw, the shoulder-hit fall) is baked and
// exported without its end blended into its start — the pelvis height and the right fist's turn over the last and first frames.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM } = D;
for (const m of Object.keys(ANIM.data)) {
  const A = ANIM.data[m]; if (!['gDraw', 'shFall', 'knockOut', 'getUp', 'gSlam'].includes(A.clip)) continue;
  ANIM.cur = m; D.bump(); const E = window.__stkExport(60), P = E.pel, n = E.n, y = (i) => P[i * 3 + 1].toFixed(1);
  const W = E.q.b_MF_Weapon_R || E.q.b_MF_Hand_R, ang = (i, j) => { let d = 0; for (let c = 0; c < 4; c++) d += W[i * 4 + c] * W[j * 4 + c]; return (2 * Math.acos(Math.min(1, Math.abs(d))) * 57.3).toFixed(1); };
  log(m, A.clip, 'once', !!E.once, '| pelvis y first 5:', [0, 1, 2, 3, 4].map(y).join(' '), '| last 5:', [n - 4, n - 3, n - 2, n - 1, n].map(y).join(' '), '| right fist turn per frame, last 4:', [n - 3, n - 2, n - 1, n].map((i) => ang(i - 1, i)).join(' '));
}
log('DONE');
