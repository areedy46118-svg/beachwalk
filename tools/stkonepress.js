// Headless (PB_PAGE=stk_pose.html, &run=/tools/stkonepress.js): one W press on his left wrist at a stored frame of the sweep, followed step by step
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, THREE, B, animPose } = D, ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const get = async (f) => (await fetch('poses/' + f + '?' + Date.now())).json();
if (location.search.includes('mine=1')) { ANIM.keys = await get('stk_anim_keys.json'); ANIM.rec = await get('stk_anim_rec.json'); ANIM.poles = await get('stk_anim_poles.json'); ANIM.pins = await get('stk_anim_pins.json'); }
ANIM.cur = 'Sweep'; ANIM.playing = false; ANIM.t = 31 / 240; D.bump(); await wait(400);
const cv = document.querySelector('canvas'); cv.setPointerCapture = () => {}; cv.releasePointerCapture = () => {};
const cam = window.__stkDrag.cam(), r = cv.getBoundingClientRect(), d = window.__stkDrag.dots().find((x) => /^Left hand/.test(x.userData.name)), v = d.position.clone().project(cam), x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height;
cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, button: 0, buttons: 1, pointerId: 1, bubbles: true })); await wait(30); cv.dispatchEvent(new PointerEvent('pointerup', { clientX: x, clientY: y, button: 0, pointerId: 1, bubbles: true })); await wait(150);
const btn = document.getElementById('wsMode'); while (!btn.textContent.includes('own X')) btn.click();
for (let p = 0; p < 4; p++) {
  await wait(100); const shown0 = B.Hand_L.quaternion.clone(); animPose(ANIM.t); const baked0 = B.Hand_L.quaternion.clone();
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'w', bubbles: true }));
  const want = baked0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 6 * Math.PI / 180));
  await wait(120); const shownNow = B.Hand_L.quaternion.clone(); D.animPoseRaw(ANIM.t); const raw = B.Hand_L.quaternion.clone(); animPose(ANIM.t); const baked = B.Hand_L.quaternion.clone();
  log('press', p + 1, '| t', ANIM.t.toFixed(5), '| on screen before vs the bake', ang(shown0, baked0).toFixed(2), '| after: raw', ang(raw, want).toFixed(2), 'bake', ang(baked, want).toFixed(2), 'on screen', ang(shownNow, want).toFixed(2), '| own?', D.ANIM && JSON.stringify((ANIM.keys.Sweep || []).filter((k) => k.bones[B.Hand_L.name]).map((k) => k.t)));
}
log('DONE');
