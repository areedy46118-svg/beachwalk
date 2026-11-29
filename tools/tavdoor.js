/* (through the keep's door into the tavern the player's way: does the black lift? 2026-11-28, "going inside the tavern is just a black screen now") */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const R = b.ROOM_BACK.keep; R.load(); for (let i = 0; i < 1500 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(20); }
w.__errs = []; w.addEventListener('error', (e) => w.__errs.push(String(e.message)));
const oe = w.console.error; w.console.error = (...a) => { w.__errs.push(a.map(String).join(' ').slice(0, 200)); oe.apply(w.console, a); };
b.startTavern(1);
const tr = [];
for (let i = 0; i < 700; i++) { b.frame(1); await sleep(20); if (i % 50 === 0) tr.push(`${(i / 50).toFixed(0)}s black ${w.document.getElementById('blackout') ? w.document.getElementById('blackout').style.opacity : '?'} inTav ${b.tavStateS ? JSON.stringify(b.tavStateS()) : (b.camera.position.z > 11000)}`); }
log(tr.join(' | '));
log('errors', JSON.stringify(w.__errs.slice(0, 6)));
log('DONE');
