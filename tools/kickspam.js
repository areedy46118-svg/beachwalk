/* FOUR KICKS AND YOU ARE DONE (2026-11-27, the owner: "MAKE THE KICK STAMINA RESULT IN ONLY 4 KICKS WHEN SPAMMING"). On the open beach
 * on the fixed clock, a full bar: (1) the kick asked for EVERY frame for 6 s, stood — how many were thrown, the bar after each, when
 * you were winded and when a kick came again; (2) a kick every 1.5 s for 9 s — spaced kicks are not a run.
 *   PB_PORT=4283 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/kickspam.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; w.__clockOn();
const C = b.camera; C.position.set(8, 1.7, -120); b.camBaseY = 1.7; b.lookAt(8, 1.5, -130);
for (let i = 0; i < 60; i++) w.__adv(1);
for (const [nm, every, secs] of [['mashed every frame', 1, 6], ['one every 1.5 s', 90, 9]]) {
  b.stamina = 1; b.KICK.cd = 0; for (let i = 0; i < 400 && (b.state().exhausted || b.stamina < 1); i++) { b.stamina = 1; w.__adv(1); }
  const rows = []; let n = 0, was = false;
  for (let f = 0; f < secs * 60; f++) {
    if (f % every === 0) b.startKick();
    w.__adv(1);
    const on = !!b.KICK.on; if (on && !was) { n++; rows.push(`#${n} at ${(f / 60).toFixed(2)}s bar ${b.stamina.toFixed(2)}${b.state().exhausted ? ' WINDED' : ''}`); } was = on;
  }
  log(`${nm}: ${n} kicks in ${secs} s | ${rows.join(' | ')}`);
}
log('DONE');
