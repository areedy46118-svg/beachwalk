// Headless (PB_PAGE=scourge_pose.html, PB_Q='&run=/tools/scgposecheck.js'): the Scourger's poser — all his moves, each as his mixer plays
// it in the game; his dots (the wings, tail and jaw too); a wing turned and the move exported for the game; a still of him.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 400 && !(I && I.ANIM && Object.keys(I.ANIM.data).length > 20 && I.model); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
if (!I || !I.model) { log('the page never loaded him'); log('DONE'); }
const { ANIM, THREE, model, animPose, B } = I; const by = {}; model.traverse((o) => { if (o.isBone) by[o.name] = o; });
const ang = (a, q) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(q)))) * 180 / Math.PI;
const res = [];
for (const m of Object.keys(ANIM.data)) { const D = ANIM.data[m], N = D.frames.length - 1; ANIM.cur = m; window.__samBump(); let w = 0, s = 0, c = 0;
  for (let i = 0; i < N; i += Math.max(1, Math.floor(N / 12))) { animPose(i / N); for (const n in D.frames[i].bones) { const o = by[n]; if (!o) continue; const d = ang(o.quaternion, new THREE.Quaternion().fromArray(D.frames[i].bones[n])); w = Math.max(w, d); s += d; c++; } }
  res.push(m + ' ' + (s / c).toFixed(2) + '/' + w.toFixed(1)); }
log(Object.keys(ANIM.data).length, 'moves, off the game (mean/worst degrees):', res.join(' | '));
const D = window.__samDrag.dots();
log('dots', D.length, '| wings/tail/jaw:', D.filter((d) => /wing|Tail|Jaw/.test(d.userData.name)).length, '| fingers', D.filter((d) => /finger/.test(d.userData.name)).length, '| mapped', Object.keys(B).length);
log('missing joints:', ['Pelvis', 'Spine_01', 'Spine_03', 'Neck', 'Neck4', 'Head', 'Clavicle_L', 'UpperArm_L', 'Forearm_L', 'Hand_L', 'Thigh_L', 'Calf_L', 'Foot_L', 'Ball_L', 'Toe_L', 'L_point1', 'L_middle2', 'L_ring3', 'L_pink1', 'L_thumb1', 'Wing1_R', 'TailBase', 'Jaw'].filter((k) => !B[k]).join(',') || 'none');
// a wing turned at the idle's 0.3 and exported as the game would take it
ANIM.cur = 'Idle'; window.__samBump(); ANIM.t = 0.3; animPose(0.3);
const o = by.Wing1_L, before = o.quaternion.clone(); o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.6)); window.__samAnimEdit(o, before);
const X = window.__stkExport(60);
const FR = ANIM.data.Idle.frames, NF = FR.length - 1; let wmax = 0; for (let i = 0; i <= 60; i++) { const a = new THREE.Quaternion().fromArray(X.q.Wing1_L.slice(i * 4, i * 4 + 4)), g = new THREE.Quaternion().fromArray(FR[Math.round(i / 60 * NF)].bones.Wing1_L); wmax = Math.max(wmax, ang(a, g)); }
const q = { }, q0 = new THREE.Quaternion().fromArray(FR[Math.round(0.3 * NF)].bones.Wing1_L);
log('export:', X.clip, X.n, 'frames,', Object.keys(X.q).length, 'bones, pel', X.pel.length / 3, '| changes', (ANIM.keys.Idle || []).length, '| the wing off the game by up to', wmax.toFixed(1), '° (0.6 rad is 34°)');
window.__scgExport = X;
await fetch('/tools/poses/scg_check_export.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(X) });
window.__samClearMove('Idle'); animPose(0.3);
log('reverted: changes', (ANIM.keys.Idle || []).length, '| the wing back', ang(by.Wing1_L.quaternion, q0).toFixed(2), '°');
log('buttons:', document.getElementById('saveGame').textContent, '|', document.getElementById('fromGame').textContent, '| hidden', document.getElementById('saveGame').parentElement.style.display === 'none');
log('menu:', [...document.getElementById('anim').options].map((x) => x.textContent).join(' / '));
await wait(600);
const cv = document.querySelector('canvas'); { const fb = document.querySelector('[data-view="front"]'); if (fb) fb.click(); }
for (const [mv, t, tag] of [['Idle', 0.2, 'pidle'], ['Plunge (overhead)', 0.55, 'pplunge']]) {
  ANIM.cur = mv; window.__samBump(); ANIM.t = t; animPose(t); await wait(400);
  const url = await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(cv.toDataURL('image/jpeg', 0.7).split(',')[1]))));
  const P = 60000, n = Math.ceil(url.length / P); for (let i = 0; i < n; i++) console.log('[PBIMG] ' + tag + ' ' + i + '/' + n + ' ' + url.slice(i * P, (i + 1) * P));
}
log('DONE');
