/* THE SNORKELER'S LAUGH ON A PASS (2026-12-12, the owner: "make sure the snorkel guy laughs i sometimes dont hear it when passing").
 * Walks you past him three ways — down the middle at a walk, along the waterline at a run, under the cliff at a walk — and logs each
 * laugh: when, how far from him, and the gain `playSampleAt` gave it. Dev off; the clock on.
 *   PB_PORT=4247 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/snorklaugh.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = false; w.__clockOn();
const bankN = () => ((b.sampleBanksS().snorkLaugh) || []).filter(Boolean).length;
for (let i = 0; i < 300 && !bankN(); i++) { w.__adv(1); await sleep(30); }
log('laugh samples loaded', bankN());
const C = b.camera, L = b.snorkLaugh, SX = b.SNORK_X, SZ = b.SNORK_Z, CZ = b.CAMP_Z;
const pass = async (nm, x, sp) => {
  L.here = false; L.next = -1; L.t = -1;
  const got = []; let was = false, z = CZ + 40;
  C.position.set(x, 1.7, z); b.camBaseY = 1.7; b.look(0, 0);
  for (let f = 0; z > CZ - 45; f++) {
    z -= sp / 60; C.position.set(x, 1.7, z); w.__adv(1);
    const on = L.t >= 0; if (on && !was) got.push(`${(f / 60).toFixed(1)}s@${Math.hypot(x - SX, z - SZ).toFixed(0)}m`); was = on;
    if (f % 60 === 0) await sleep(1);
  }
  log(nm, 'x', x, 'speed', sp, '| laughs', got.length, got.join(' '), '| left in the visit', L.left);
};
await pass('walk mid', 3, 3.4);
await pass('run waterline', -4, 5.7);
await pass('walk cliff', 13, 3.4);
log('DONE');
