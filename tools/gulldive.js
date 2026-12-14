/* KICKING A GULL AS IT DIVES AT YOU (2026-12-13, the owner: "make kicking the seagulls work better when they dive at you").
 * On the beach by the wreck, a fixed clock: a live gull put 5 m in front of you and 1.2 m over your eyes, rearing (`wind`) and
 * stooping at you the next frame; the kick thrown `lead` seconds into the stoop, for leads 0 .. 0.6 s. Each go: kicked (dead),
 * hit you (`st.hit`, alive), or neither. `&old=1` the boot as it was (one test on the strike's frame: `__gullKickOld`).
 *   PB_PORT=4247 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/gulldive.js' <out> */
const QS = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; w.__clockOn();
if (QS.get('old')) w.__gullKickOld = true;
const C = b.camera, ox = b.shipwreck.position.x, oz = b.shipwreck.position.z;
C.position.set(ox + 14, 1.7, oz); b.camBaseY = 1.7; b.gullsAwake = true;
for (let i = 0; i < 900 && !b.gulls.some((u) => u.st.alive && u.mesh); i++) { w.__adv(1); if (i % 30 === 0) await sleep(20); }
log('gulls', b.gulls.length, 'alive with a model', b.gulls.filter((u) => u.st.alive && u.mesh).length, QS.get('old') ? '(OLD boot)' : '(new boot)');
const side = +(QS.get('side') || 0);
const res = { kicked: 0, hit: 0, none: 0 }, rows = [];
const U = b.gulls.find((q) => q.st.alive && q.mesh), HP0 = U.st.hp;
for (let L = 0; L <= 0.6001; L += 0.05) {
  const u = U; u.st.alive = true; u.st.hp = HP0; u.st.stun = 0; if (u.rd) u.rd.on = false; u.g.rotation.set(0, 0, 0);
  const px = ox + 9, pz = oz + 14;
  C.position.set(px, 1.7, pz); b.camBaseY = 1.7; b.lookAt(px, 1.5, pz + 5);
  for (let i = 0; i < 4; i++) w.__adv(1);
  // everyone else out of the way, this one rearing in front of you
  for (const q of b.gulls) if (q !== u && q.st.alive) { q.st.phase = 'wheel'; q.g.position.y = 30; }
  u.g.position.set(px + side, 2.9, pz + 5); u.st.v.set(0, 0, 0); u.st.phase = 'wind'; u.st.t = 5; u.st.hit = false; u.g.visible = true;
  b.KICK.cd = 0; b.stamina = 1; b.KICK.on = false;
  let kicked = false, out = 'none', t = 0, distAtPress = null;
  const dbg = [];
  for (let i = 0; i < 90; i++) {
    if (!kicked && u.st.phase === 'dive' && u.st.t >= L) { kicked = true; distAtPress = u.g.position.distanceTo(C.position); b.startKick(); }
    w.__adv(1); t += 1 / 60;
    if (false && i < 40 && i % 3 === 0) dbg.push(`${u.st.phase}:${(u.g.position.x - C.position.x).toFixed(1)},${(u.g.position.y - C.position.y).toFixed(1)},${(u.g.position.z - C.position.z).toFixed(1)}`);
    if (!u.st.alive) { out = 'kicked'; distAtPress = (distAtPress != null ? distAtPress.toFixed(1) : '-') + '/hit ' + Math.hypot(u.g.position.x - C.position.x, u.g.position.z - C.position.z).toFixed(2) + ' up ' + (u.g.position.y - (C.position.y - 1.7)).toFixed(2); break; }
    if (u.st.hit) { out = 'hit'; break; }
    if (u.st.phase === 'pass' && kicked && t > 0.8) break;
  }
  if (dbg.length) log('first go', dbg.join(' '), '| cam', C.position.x.toFixed(1), C.position.z.toFixed(1), 'parent', u.g.parent && u.g.parent.type);
  res[out]++; rows.push(`${L.toFixed(2)}:${out}${distAtPress != null ? '@' + (typeof distAtPress === 'number' ? distAtPress.toFixed(1) : distAtPress) : ''}`);
  for (let i = 0; i < 40; i++) w.__adv(1);
}
log('lead:outcome@dist at press  ', rows.join('  '));
log('kicked', res.kicked, 'hit you', res.hit, 'neither', res.none);
log('DONE');
