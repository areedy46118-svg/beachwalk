// Headless (PB_PAGE=stk_pose.html, &run=/tools/stksavestand.js): "Save to the game" for the stand (between steps), as the poser's own button
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const A = D.ANIM; A.cur = 'Stand (between steps)'; D.bump();
const S = A.data[A.cur], X = window.__stkExport(Math.max(30, Math.round(S.dur * 36))); X.saved = Date.now();
const G = await (await fetch('../assets/strong-anims.json?' + Date.now())).json(); G.clips[X.clip] = X;
const r = await fetch('../assets/strong-anims.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(G) });
log('saved', X.clip, X.dur, 's,', X.n, 'frames | status', r.status, '| the game file now', Object.keys(G.clips).join(','));
log('DONE');
