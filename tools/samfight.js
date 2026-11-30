/* The samurai fighting you for 40 s (you in dev mode, standing your ground in front of him): which of his cuts he throws, how many.
 *   PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/samfight.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.dojo; RB.load();
for (let i = 0; i < 160 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
RB.place(); for (let i = 0; i < 60; i += 5) { b.frame(5); await sleep(5); }
b.settings.devMode = true;
const it = b.interactables.find((x) => /Take the katana/.test(typeof x.label === 'function' ? x.label() : x.label)); if (it) it.onActivate();
let u = null; for (let i = 0; i < 400 && !(u && u.model && u.mixer && !(u.clipsPending > 0)); i++) { b.frame(2); await sleep(50); u = (b.mutants || []).filter((m) => m.kindName === 'samurai' && !m.retired).pop(); }
log('samurai', !!u, u && u.model ? 'model' : '');
await (async () => { const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text()); await ev('/tools/burntest.js'); w.__clockOn(); })();
u.st.awake = true;
const seen = {}; let last = null;
for (let i = 0; i < 60 * 40; i++) {
  const P = u.g.position, c = b.camera.position; const d = Math.hypot(P.x - c.x, P.z - c.z);
  if (d > 2.6) { c.x += (P.x - c.x) / d * 0.03; c.z += (P.z - c.z) / d * 0.03; }
  w.__adv(1); if (i % 30 === 0) await sleep(5);
  const s = u.st.atk >= 0 ? u.st.swing : null; if (s && s !== last) seen[s] = (seen[s] || 0) + 1; last = s;
}
log('him:', JSON.stringify({ awake: u.st.awake, alive: u.st.alive, atk: u.st.atk, foe: !!u.st.foe, mine: u.st.mine, d: +Math.hypot(u.g.position.x - b.camera.position.x, u.g.position.z - b.camera.position.z).toFixed(1), samPhase: b.samS ? JSON.stringify(b.samS()) : (b.state().samPhase ?? '?'), dying: b.state().dying }));
log('his cuts in 40 s:', JSON.stringify(seen), '| sDown thrown', seen.sDown || 0);
log('DONE');
