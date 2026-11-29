/* A KICK ON A MAN HELD IN THE GOLD (2026-11-28): a farmer kicked at full health — glass; the dark knight (a boss) kicked at full
 * health — hurt, not glass; the dark knight on his last hit point — glass, and dead. Each: shattered?, alive?, hp before/after.
 *   PB_PORT=4306 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/goldkick.js' <out> */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js'); await ev('/tools/fortboot.js');
log('boot', JSON.stringify(await w.__fortBoot()));
w.farmFightOff = true; try { b.farmCalm && b.farmCalm(); } catch (e) {}
w.__clockOn();
const C = b.camera, feet = b.camBaseY - 1.7;
const one = async (kind, hp) => {
  const x = C.position.x, z = C.position.z - 1.6;
  const u = b.mutSpawnTest(x, z, kind, feet);
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { w.__adv(1); await sleep(8); }
  for (let i = 0; i < 10; i++) w.__adv(1);
  u.st.awake = true; u.st.cool = 99; if (hp !== null) u.st.hp = hp; const hp0 = u.st.hp;
  b.artImmobilizeS ? b.artImmobilizeS(u) : b.artImmobilize(u); for (let i = 0; i < 4; i++) w.__adv(1);
  b.lookAt(x, feet + 1.1, z); b.KICK.cd = 0; b.stamina = 1; b.startKick();
  for (let i = 0; i < 40; i++) w.__adv(1);
  log(`${kind} at hp ${hp0}: held ${!!(u.st.immob > 0) || '(released)'} | SHATTERED ${!!u.shattered} | alive ${u.st.alive} struck ${!!u.st.struck} | hp now ${u.st.hp}`);
  if (u.st.alive) { u.st.alive = false; u.g.visible = false; }
};
await one('farmer1', null);
await one('darkKnight', null);
await one('darkKnight', 1);
log('DONE');
