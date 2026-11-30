// Headless (PB_PAGE=crawl_pose.html, &run=/tools/crawlposecheck.js): the crawler poser — all his moves, each as the game draws it; the
// movement slider holding him still; the revert clearing what was done to a move.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 400 && !(I && I.ANIM && Object.keys(I.ANIM.data).length > 15 && I.model); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, model, animPose } = I; const by = {}; model.traverse((o) => { if (o.isBone) by[o.name] = o; });
const ang = (a, q) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(q)))) * 180 / Math.PI;
const res = [];
for (const m of Object.keys(ANIM.data)) { const D = ANIM.data[m], N = D.frames.length - 1; ANIM.cur = m; window.__samBump(); let w = 0, s = 0, c = 0;
  for (let i = 0; i < N; i += Math.max(1, Math.floor(N / 12))) { animPose(i / N); for (const n in D.frames[i].bones) { const o = by[n]; if (!o) continue; const d = ang(o.quaternion, new THREE.Quaternion().fromArray(D.frames[i].bones[n])); w = Math.max(w, d); s += d; c++; } }
  res.push(m + ' ' + (s / c).toFixed(2) + '/' + w.toFixed(1)); }
log(Object.keys(ANIM.data).length, 'moves, off the game (mean/worst degrees):', res.join(' | '));
ANIM.cur = 'Idle'; window.__samBump(); const el = document.getElementById('moveAmt');
const spread = () => { const Q = []; for (let i = 0; i < 12; i++) { animPose(i / 12); Q.push(['DEF-spine003', 'DEF-spine006', 'DEF-upper_armL', 'DEF-handR'].map((n) => by[n].quaternion.clone())); } let w = 0; for (const q of Q) q.forEach((x, k) => { w = Math.max(w, ang(x, Q[0][k])); }); return w; };
log('Idle moves', spread().toFixed(1), '° through the loop with the movement at 1');
el.value = '0'; el.dispatchEvent(new Event('input')); log('with the movement at 0:', spread().toFixed(2), '°');
el.value = '0.5'; el.dispatchEvent(new Event('input')); log('at 0.5:', spread().toFixed(1), '°');
el.value = '1'; el.dispatchEvent(new Event('input'));
animPose(0.3); const o = by['DEF-upper_armL'], before = o.quaternion.clone(); o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.5)); window.__samAnimEdit(o, before);
el.value = '0.2'; el.dispatchEvent(new Event('input'));
log('a change made, movement 0.2: changes', (ANIM.keys.Idle || []).length, '| movement', JSON.parse(localStorage.getItem('crlMove') || '{}').Idle);
window.__samClearMove('Idle');
log('reverted: changes', (ANIM.keys.Idle || []).length, '| movement', JSON.parse(localStorage.getItem('crlMove') || '{}').Idle, '| slider', el.value, '| the Idle off the game again', (() => { let w = 0; const D = ANIM.data.Idle; animPose(0.25); const F = D.frames[Math.round(0.25 * (D.frames.length - 1))]; for (const n in F.bones) if (by[n]) w = Math.max(w, ang(by[n].quaternion, new THREE.Quaternion().fromArray(F.bones[n]))); return w.toFixed(1); })() + '°');
log('the button reads', document.getElementById('fromGame').textContent, '| save buttons hidden', document.getElementById('saveGame').parentElement.style.display === 'none');
log('DONE');
