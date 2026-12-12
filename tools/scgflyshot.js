// Headless (PB_PAGE=scourge_pose.html, PB_Q='&run=/tools/scgflyshot.js'): his fly (`kingFlyLoop`, from his plunge) at four moments of its
// beat, from the side and the front, him lowered into the frame (his hips fly 2.5 m up).
const log = (...a) => console.log('[PB] ' + a.join(' '));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let I = null; for (let i = 0; i < 400 && !(I && I.ANIM && Object.keys(I.ANIM.data).length > 20 && I.model); i++) { await wait(250); I = window.__samIn && window.__samIn(); }
const { ANIM, model, animPose } = I; const cv = document.querySelector('canvas');
ANIM.cur = 'Fly'; ANIM.playing = false; window.__samBump(); model.position.y = -1.75;
log('Fly', ANIM.data.Fly && ANIM.data.Fly.dur, 's');
for (const v of ['side', 'front']) { const fb = document.querySelector('[data-view="' + v + '"]'); if (fb) fb.click(); await wait(300);
  for (const t of [0, 0.25, 0.5, 0.75]) { ANIM.t = t; animPose(t); await wait(300);
    const url = await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(cv.toDataURL('image/jpeg', 0.6).split(',')[1]))));
    const P = 60000, n = Math.ceil(url.length / P), tag = 'fly_' + v + '_' + Math.round(t * 100); for (let i = 0; i < n; i++) console.log('[PBIMG] ' + tag + ' ' + i + '/' + n + ' ' + url.slice(i * P, (i + 1) * P)); } }
log('DONE');
