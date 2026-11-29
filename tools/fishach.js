/* "FIND THE FISHING SPOT" (2026-11-28, the owner: "When cast into fishing spot give Xbox acheivment 'Find the fishing spot'"): the float
 * landed on dry sand, in the sea away from the X, then in the X's water (`landFloat`) — the pop-up only the last time and once only;
 * the rare count up by one; and a checkpoint written after carries it (`fishSpot`).
 *   PB_PORT=4790 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/fishach.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
for (let i = 0; i < 60; i++) { b.frame(1); await sleep(16); }
const F = b.fishAchS(), el = w.document.getElementById('ach'), t2 = () => el.querySelector('.t2s').textContent, shown = () => el.className.includes('on');
const reset = () => { el.className = ''; el.querySelector('.t2s').textContent = ''; };
const at = (x, z, wet) => { reset(); F.rod.pos.set(x, 0, z); F.land({ wet, y: 0 }); return [shown(), t2(), F.found()]; };
const r0 = F.rare();
const dry = at(12, F.glow.z, false), away = at(F.glow.x, F.glow.z + 40, true), spot = at(F.glow.x + 1, F.glow.z - 1, true), again = at(F.glow.x, F.glow.z, true);
log(`dry sand: shown ${dry[0]} | sea away from the X: shown ${away[0]} | the X: shown ${spot[0]} "${spot[1]}" found ${spot[2]} | the X again: shown ${again[0]} | rare ${r0} → ${F.rare()} of ${F.rareN}`);
let saved = null; try { F.save(); saved = JSON.parse(w.localStorage.getItem('beachwalk.save') || 'null'); } catch (e) { log('save', e && e.message); }
const flagIn = saved ? JSON.stringify(saved).includes('"fishSpot":1') : false;
const ok = !dry[0] && !away[0] && spot[0] && spot[1] === '50 - Find the fishing spot' && spot[2] && !again[0] && F.rare() === r0 + 1 && flagIn;
log(`checkpoint carries it ${flagIn} | FISHING SPOT ACHIEVEMENT: ${ok ? 'ok' : 'WRONG'}`);
log('DONE');
