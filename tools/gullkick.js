/* A KICK KILLS A GULL (2026-11-27, the owner: "THE KICK SHOULD INSTANTLY KILLL THE SEAGULLS"). On the beach by the wreck, the loop on
 * a fixed clock: a live gull, not stunned, held 1.2 m in front of you at knee height while a kick is thrown; is it dead after the
 * strike, and its hp before. Three gulls, or three goes with one.
 *   PB_PORT=4285 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/gullkick.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; w.__clockOn();
const C = b.camera, ox = b.shipwreck.position.x, oz = b.shipwreck.position.z;
C.position.set(ox + 14, 1.7, oz); b.camBaseY = 1.7; b.gullsAwake = true;
for (let i = 0; i < 900 && !b.gulls.some((u) => u.st.alive && u.mesh); i++) { w.__adv(1); if (i % 30 === 0) await sleep(20); }
log('gulls', b.gulls.length, 'alive with a model', b.gulls.filter((u) => u.st.alive && u.mesh).length);
for (let k = 0; k < 3; k++) {
  const u = b.gulls.filter((q) => q.st.alive && q.mesh)[0]; if (!u) { log('no live gull'); break; }
  const hp0 = u.st.hp, ph0 = u.st.phase;
  C.position.set(ox + 14 + k * 3, 1.7, oz + 4); b.camBaseY = 1.7; b.lookAt(ox + 14 + k * 3 + 2, 1.7 - 1.7 + (+(new URLSearchParams(location.search).get('h') || 0.7)), oz + 4);
  const H = +(new URLSearchParams(location.search).get('h') || 0.7); const hold = () => { u.g.position.set(C.position.x + 1.2, C.position.y - 1.7 + H, C.position.z); u.g.visible = true; if (u.st.v) u.st.v.set(0, 0, 0); if (u.st.prev) u.st.prev.copy(u.g.position); if (u.st.phase === 'stun' || u.st.phase === 'down') { u.st.phase = 'wheel'; u.st.t = 0; } };
  hold(); w.__adv(1); b.KICK.cd = 0; b.stamina = 1;
  const ok = b.startKick(); let struck = false;
  for (let i = 0; i < 40 && u.st.alive; i++) { hold(); w.__adv(1); if (u.st.alive && !b.KICK.struck) hold(); if (b.KICK.struck) struck = true; }
  const gp = u.g.position; log(`go ${k}: kick ${ok}, struck ${struck}, the gull was ${ph0} with ${hp0} hp -> alive ${u.st.alive} (${u.st.phase}) hp ${u.st.hp} | branch ran on it ${b.KICK.lastGull === u} | last hit ${JSON.stringify(b.KICK.lastHit && { boss: b.KICK.lastHit.boss, killed: b.KICK.lastHit.killed }) || '-'} | gull at ${(gp.x - C.position.x).toFixed(2)}, ${(gp.y - (C.position.y - 1.7)).toFixed(2)}, ${(gp.z - C.position.z).toFixed(2)} visible ${u.g.visible}`);
  for (let i = 0; i < 90; i++) w.__adv(1);
}
log('DONE');
