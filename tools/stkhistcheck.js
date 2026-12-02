// Headless (PB_PAGE=stk_pose.html, &run=/tools/stkhistcheck.js): the save history — the sweep's saves listed, the oldest gone back to,
// the move then exactly that save. (Nothing written: POSTs are swallowed here.)
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const of = window.fetch; window.fetch = (u, o) => (o && o.method === 'POST' ? Promise.resolve(new Response(null, { status: 204 })) : of(u, o));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B, animPose } = D, sel = document.getElementById('anim');
sel.value = 'Sweep'; sel.onchange(); await wait(800);
const hs = document.getElementById('histSel'); log('sweep saves listed:', [...hs.options].map((o) => o.textContent).join(' | '));
hs.value = String(0); document.getElementById('histBack').click(); await wait(600);
const V = (await (await of('poses/stk_hist_gSwing.json?' + Date.now())).json()).versions[0];
const byN = {}; Object.values(B).forEach((b) => { if (b && b.name) byN[b.name] = b; }); let w = 0, s = 0, c = 0;
for (let i = 0; i < V.n; i += 3) { animPose(i / V.n); for (const nm of ['b_MF_UpperArm_R', 'b_MF_Forearm_R', 'b_MF_UpperArm_L', 'b_MF_Spine_03', 'b_MF_Thigh_R']) { const o = byN[nm]; if (!o || !V.q[nm]) continue; const d = 2 * Math.acos(Math.min(1, Math.abs(o.quaternion.dot(new THREE.Quaternion().fromArray(V.q[nm], i * 4))))) * 180 / Math.PI; w = Math.max(w, d); s += d; c++; } }
log('went back to', new Date(V.saved).toLocaleString(), '| the sweep now off that save: mean', (s / c).toFixed(2) + '°, worst', w.toFixed(1) + '° | message:', document.getElementById('msg') ? document.getElementById('msg').textContent : '', '| kept for a reload:', !!JSON.parse(localStorage.getItem('stkBase') || '{}').Sweep);
log('DONE');
