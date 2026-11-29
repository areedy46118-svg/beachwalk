/* STEEL ON STEEL (2026-11-27, `bladeClash`): the first castle's fight in dev mode, the katana, and a click timed off the nearest farmer's
 * own swing so your strike crosses his (`&lead=` seconds before his strike: the light cut's edge is out ~0.15-0.2 s after the click).
 * Counts over the run: clashes, your cuts that landed, his blows that landed, and every error.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/clash.js&sec=50&lead=0.2' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
const Q = new URLSearchParams(location.search), SEC = +(Q.get('sec') || 50), LEAD = +(Q.get('lead') || 0.2);
b.settings.devMode = true; w.__clockOn();
const it = b.katanaItem; b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
w.__clashDbg = []; w.__swallDbg = [];
let clicks = 0, cuts = 0, landed = 0, lastSw = new Map();
const hp0 = new Map();
for (let f = 0; f < SEC * 60; f++) {
  // the nearest farmer awake
  let best = null, bd = 1e9;
  for (const u of b.mutants) { if (!u.st.alive || !u.g.visible || !u.st.awake || !u.kind.fortBody) continue; const d = Math.hypot(u.g.position.x - b.camera.position.x, u.g.position.z - b.camera.position.z); if (d < bd) { bd = d; best = u; } }
  if (best) {
    b.lookAt(best.g.position.x, best.g.position.y + 1.3, best.g.position.z);
    const A = best.atk && best.st.atk >= 0 ? best.atk[best.st.swing] : null;
    if (A && bd < 2.8 && b.state().digT === 0) { const t = best.st.atk; if (t >= A.wind - LEAD - 0.02 && t <= A.wind - LEAD + 0.02 && lastSw.get(best) !== best.st.swing + ':' + Math.round(best.st.atk0 || 0)) { b.startDig(0); clicks++; lastSw.set(best, best.st.swing + ':' + Math.round(best.st.atk0 || 0)); } }
    if (!A && bd < 2.4 && b.state().digT === 0 && f % 50 === 0) { b.startDig(0); clicks++; }
    if (!hp0.has(best)) hp0.set(best, best.st.hp);
  }
  w.__adv(1);
}
for (const [u, h] of hp0) if (u.st.hp < h) cuts++;
log('RESULT', 'clicks', clicks, '| clashes', w.__clashDbg.length, JSON.stringify(w.__clashDbg.slice(0, 6)), '| men cut', cuts, '| wall stops', w.__swallDbg.length, '| hp', b.state().hp, '| errors', JSON.stringify((w.__fortErrs || []).slice(0, 4)));
log('DONE');
