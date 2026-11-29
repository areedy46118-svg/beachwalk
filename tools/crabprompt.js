/* "Q TO KICK/JUMP KICK" AS THE THREE COME OUT (2026-11-28). Walked to the pack's trigger (dev mode off: it is the cut's own), then
 * through the swim-in: what the prompt says and whether it is on screen (its class, its computed opacity and display) each half second.
 *   PB_PORT=4293 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/crabprompt.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(800);
b.settings.devMode = false;
const el = w.document.getElementById('prompt');
const Z = b.PACK_Z !== undefined ? b.PACK_Z : null;
log('PACK_Z', Z);
b.tp(8, 1.7, (Z !== null ? Z : -300) + 30); for (let i = 0; i < 20; i++) { b.frame(1); await sleep(16); }
// walk down the beach toward them until the cut takes you
w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'KeyW', key: 'KeyW' }));
for (let i = 0; i < 900; i++) { b.look(0, 0); b.frame(1); await sleep(8); const s = getComputedStyle(el); if (el.textContent && /kick/i.test(el.textContent)) break; }
w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'KeyW', key: 'KeyW' }));
for (let k = 0; k < 14; k++) { const s = getComputedStyle(el); log(`${(k * 0.5).toFixed(1)}s: "${el.textContent}" class ${el.className} opacity ${s.opacity} display ${s.display}`); for (let i = 0; i < 30; i++) { b.frame(1); await sleep(16); } }
log('DONE');
