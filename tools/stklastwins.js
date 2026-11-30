// Headless (PB_PAGE=stk_pose.html, &run=/tools/stklastwins.js): the owner's own sweep state (his changes, holds and elbows, from
// tools/poses/stk_anim_*.json), paused at 0.13 — his left wrist turned there with W, and his left forearm dragged: each kept exactly.
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B, animPose } = D, get = async (f) => (await fetch('poses/' + f + '?' + Date.now())).json();
{ const S = location.search.includes('state=1') ? await get('stk_test_state.json') : { keys: await get('stk_anim_keys.json'), rec: await get('stk_anim_rec.json'), poles: await get('stk_anim_poles.json'), pins: await get('stk_anim_pins.json') }; ANIM.keys = S.keys; ANIM.rec = S.rec; ANIM.poles = S.poles; ANIM.pins = S.pins; }
ANIM.cur = 'Sweep'; ANIM.playing = false; ANIM.t = Math.round(0.13 * 240) / 240; D.bump(); await wait(500);
log('his sweep: adjustments', (ANIM.adj.Sweep || []).length, '| changes', (ANIM.keys.Sweep || []).length, '| held parts', Object.keys(ANIM.rec.Sweep || {}).join(','), '| elbows', Object.keys(ANIM.poles.Sweep || {}).join(','));
const cv = document.querySelector('canvas'); cv.setPointerCapture = () => {}; cv.releasePointerCapture = () => {};
const cam = window.__stkDrag.cam(), r = cv.getBoundingClientRect(), scr = (p) => { const v = p.clone().project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
const ev = (type, X, Y) => cv.dispatchEvent(new PointerEvent(type, { clientX: X, clientY: Y, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerId: 1, bubbles: true }));
const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const pick = async (re) => { const d = window.__stkDrag.dots().find((x) => re.test(x.userData.name)); const [x, y] = scr(d.position); ev('pointerdown', x, y); await wait(30); ev('pointerup', x, y); await wait(150); return d; };
// 1: the wrist, with W on its own X
await pick(/^Left hand/); const btn = document.getElementById('wsMode'); while (!btn.textContent.includes('own X')) btn.click();
animPose(ANIM.t); const want1 = B.Hand_L.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 24 * Math.PI / 180));
for (let i = 0; i < 4; i++) { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', bubbles: true })); await wait(30); }
await wait(300); D.animPoseRaw(ANIM.t); const raw1 = B.Hand_L.quaternion.clone(); log('  raw (before the bake):', ang(raw1, want1).toFixed(2) + '° | keys on the hand', JSON.stringify((ANIM.keys.Sweep || []).filter((k) => k.bones[B.Hand_L.name]).map((k) => [k.t, k.mb ? 1 : 0])), '| t now', ANIM.t.toFixed(4));
  animPose(ANIM.t); log('his left wrist turned 24° at 0.13 — off what was left after:', ang(B.Hand_L.quaternion, want1).toFixed(2) + '°', '| held parts now', Object.keys(ANIM.rec.Sweep || {}).join(','));
// 2: his left forearm dragged (its elbow had been placed)
const d2 = await pick(/^Left forearm — swing/); const [x, y] = scr(d2.position); ev('pointerdown', x, y); for (let i = 1; i <= 6; i++) { ev('pointermove', x + i * 6, y - i * 4); await wait(40); } const want2 = B.Forearm_L.quaternion.clone(); ev('pointerup', x + 36, y - 24); await wait(300);
animPose(ANIM.t); log('his left forearm dragged at 0.13 — off where it was let go:', ang(B.Forearm_L.quaternion, want2).toFixed(2) + '°', '| left elbow placement now', !!(ANIM.poles.Sweep || {}).L);
log('DONE');
