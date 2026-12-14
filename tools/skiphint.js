/* "ENTER TO SKIP" (2026-12-13): from the title, START pressed; the hint's state read every 0.25 s through the call at the desk,
 * Enter pressed 4 s in (the call skipped), then through the intro, Enter again 4 s in. Where it sits and how big.
 *   PB_Q='&title=1&nostart=1' PB_PORT=4247 PB_WAIT=240 sh tools/probe.sh 'evalFile&f=/tools/skiphint.js' <out> */
const D = w.document, ov = D.getElementById('overlay'), st = ov.querySelector('.start'), H = D.getElementById('skiphint');
for (let i = 0; i < 900 && st.classList.contains('loading'); i++) await sleep(100);
const r = H.getBoundingClientRect(), cs = w.getComputedStyle(H);
log('hint', JSON.stringify(H.textContent), 'at right', (w.innerWidth - r.right).toFixed(0), 'bottom', (w.innerHeight - r.bottom).toFixed(0), 'px, font', cs.fontSize, '| on at the title', H.classList.contains('on'));
st.click();
const enter = () => { const e = new w.KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }); w.dispatchEvent(e); };
const trace = async (tag, secs, pressAt) => { const out = []; for (let t = 0; t < secs; t += 0.25) { if (pressAt != null && Math.abs(t - pressAt) < 0.01) { enter(); out.push('ENTER'); } out.push((H.classList.contains('on') ? '#' : '.') + (+w.getComputedStyle(H).opacity).toFixed(1)); await sleep(250); } log(tag, out.join(' ')); };
await trace('call (Enter at 4 s):', 7, 4);
await trace('intro (Enter at 4 s):', 9, 4);
await trace('after:', 4, null);
log('DONE');
