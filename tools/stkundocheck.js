// Headless (PB_PAGE=stk_pose.html, &run=/tools/stkundocheck.js): "Undo last edit" — clicks on dots that change nothing keep no step;
// a dragged arm, the feet-flat toggle and a "Go back" to a save each come off with one Undo, in order, and Redo puts them back.
// (Nothing written: POSTs are swallowed here.)
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const of = window.fetch; window.fetch = (u, o) => (o && o.method === 'POST' ? Promise.resolve(new Response(null, { status: 204 })) : of(u, o));
let D = null; for (let i = 0; i < 240 && !(D && D.ANIM && Object.keys(D.ANIM.data).length > 15); i++) { await wait(250); D = window.__stkDbg && window.__stkDbg(); }
const { ANIM, B, animPose } = D, sel = document.getElementById('anim'), $ = (id) => document.getElementById(id), M = () => $('msg') ? $('msg').textContent : '';
sel.value = 'Walk'; sel.onchange(); await wait(800); ANIM.playing = false; ANIM.t = Math.round(0.3 * 240) / 240; D.bump(); await wait(300);
const cv = document.querySelector('canvas'); cv.setPointerCapture = () => {}; cv.releasePointerCapture = () => {};
const cam = window.__stkDrag.cam(), r = cv.getBoundingClientRect(), scr = (p) => { const v = p.clone().project(cam); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
const ev = (type, X, Y) => cv.dispatchEvent(new PointerEvent(type, { clientX: X, clientY: Y, button: 0, buttons: type === 'pointerup' ? 0 : 1, pointerId: 1, bubbles: true }));
const ang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))) * 180 / Math.PI;
const dot = (re) => window.__stkDrag.dots().find((x) => re.test(x.userData.name));
const click = async (re) => { const [x, y] = scr(dot(re).position); ev('pointerdown', x, y); await wait(30); ev('pointerup', x, y); await wait(150); };
const K = () => JSON.stringify(ANIM.keys.Walk || []), F = () => !!D.lockOf().flatFeet;
const k0 = K(), f0 = F(); animPose(ANIM.t); const q0 = B.Forearm_L.quaternion.clone();
for (let i = 0; i < 4; i++) await click(/^Left forearm — swing/);
$('undo').click(); await wait(100); log('4 clicks that changed nothing, then Undo:', JSON.stringify(M()), '| move unchanged', K() === k0);
const d2 = dot(/^Left forearm — swing/), [x, y] = scr(d2.position); ev('pointerdown', x, y); for (let i = 1; i <= 6; i++) { ev('pointermove', x + i * 8, y - i * 5); await wait(40); } ev('pointerup', x + 48, y - 30); await wait(300);
animPose(ANIM.t); const k1 = K(), q1 = B.Forearm_L.quaternion.clone(); log('forearm dragged: moved', ang(q0, q1).toFixed(1) + '°', '| move changed', k1 !== k0);
await click(/^Left forearm — swing/); await click(/^Right hand/);
$('flatFeet').click(); await wait(100); log('feet flat toggled:', f0, '->', F());
$('undo').click(); await wait(200); log('Undo 1:', JSON.stringify(M()), '| feet flat back', F() === f0, '| drag kept', K() === k1);
$('undo').click(); await wait(300); animPose(ANIM.t); log('Undo 2:', JSON.stringify(M()), '| move as before the drag', K() === k0, '| forearm off where it was', ang(B.Forearm_L.quaternion, q0).toFixed(2) + '°');
$('redo').click(); await wait(300); animPose(ANIM.t); log('Redo 1: drag back', K() === k1, '| forearm off the drag', ang(B.Forearm_L.quaternion, q1).toFixed(2) + '°');
$('redo').click(); await wait(100); log('Redo 2: feet flat', F(), '(want', !f0 + ')');
// a "Go back" to a save, undone
for (let i = 0; i < 40 && !($('histSel') && $('histSel').options.length && $('histSel').options[0].value !== 'no saves of this move yet' && $('histSel').options[0].value !== ''); i++) await wait(150);
const A = ANIM.data.Walk, fr0 = A.frames, kb = K(); const o = $('histSel').options; $('histSel').value = o[o.length - 1].value;
$('histBack').click(); await wait(300); log('Go back to the oldest save (' + o.length + ' saves): frames changed', A.frames !== fr0, '| changes cleared', K() === '[]');
$('undo').click(); await wait(300); log('Undo: frames back', A.frames === fr0, '| changes back', K() === kb, '|', JSON.stringify(M()));
log('DONE');
