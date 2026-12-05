// Headless (PB_PAGE=sam_pose.html, &run=/tools/momentcheck.js): a change made while paused is for just that moment — exact there, eased
// in and out either side, the move as it was beyond; and no jump anywhere in the loop.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 240 && !(I && I.ANIM && I.ANIM.data.Idle && I.kat()); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, THREE, B, animPose } = I; const cv = document.querySelector('canvas'); cv.setPointerCapture = () => {}; cv.releasePointerCapture = () => {};
log('changes are:', document.getElementById('whole').textContent);
ANIM.cur = 'Idle'; ANIM.playing = false; ANIM.t = 0.3; window.__samBump(); await wait(400);
const hand = B.Hand_R, ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const before = []; for (let i = 0; i < 120; i++) { animPose(i / 120); before.push(hand.quaternion.clone()); }
animPose(0.3);
const dot = window.__samDrag.dots().find((d) => /^Right hand/.test(d.userData.name)), cam = window.__samDrag.cam(), r = cv.getBoundingClientRect();
const v = dot.position.clone().project(cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height;
const ev = (type, X, Y) => cv.dispatchEvent(new PointerEvent(type, { clientX: X, clientY: Y, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerId: 1, bubbles: true }));
ev('pointerdown', x, y); await wait(30); ev('pointerup', x, y); await wait(200);
const btn = document.getElementById('wsMode'); while (!btn.textContent.includes('own X')) btn.click();
const want = (() => { animPose(0.3); return hand.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 4 * 6 * Math.PI / 180)); })();
for (let i = 0; i < 4; i++) { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', bubbles: true })); await wait(30); }
await wait(300);
const S = THREE.MathUtils.clamp(0.35 / ANIM.data.Idle.dur, 0.05, 0.2);
const off = (t) => { animPose(t); return ang(hand.quaternion, before[Math.round(t * 120) % 120]); };
animPose(0.3); log('the change: exact at its moment?', ang(hand.quaternion, want).toFixed(2) + '° off what was left | reach either side', (S * ANIM.data.Idle.dur).toFixed(2), 's');
log('his wrist off the move as it was, at 0.30 / ±half the reach / ±the reach+ / far:', off(0.3).toFixed(1), '/', off(0.3 - S / 2).toFixed(1), off(0.3 + S / 2).toFixed(1), '/', off(0.3 - S - 0.02).toFixed(1), off(0.3 + S + 0.02).toFixed(1), '/', off(0.8).toFixed(1));
let jump = 0, prev = null; for (let i = 0; i < 240; i++) { animPose(i / 240); const q = hand.quaternion.clone(); if (prev) jump = Math.max(jump, ang(q, prev)); prev = q; }
log('the biggest step between 1/240s of the loop', jump.toFixed(2) + '°', '| the change kept as a moment:', JSON.stringify((ANIM.keys.Idle || []).map((k) => k.mb ? Object.keys(k.mb) : [])));
log('DONE');
