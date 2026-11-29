/* THE DEALER KNOCKED OVER, AND THE BUNKER'S WALLS (2026-11-27, the owner: "MAKE A PARRY TO JUMP KICK GIVE A CHANCE YOU KNOCK THE DEALER
 * OVER LIKE THE FARMERS", then "MAKE SURE HE DOESNT CLIP THROUGH WALLS IN THE BUNKER"). Into the bunker, his fight started, the loop
 * on a fixed clock, dev mode on (no deaths). `&n=` tries: you 1.5 m from him on a heading toward a wall or the desk, his parry
 * marked (`st.parryAt`, as `parryMutant` marks it), a jump and a kick at the top of it. Per try: thrown or not; then 6 s of his
 * fall and rise — every joint of the ragdoll and, up, his body (root) against the room's box less `M` and out of the furniture
 * (`bunker.blocked`): the worst, and where he ends.
 *   PB_PORT=4288 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/dealerknock.js&n=8' <out> */
const Q = new URLSearchParams(location.search), N = +(Q.get('n') || 8);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
const idle = async (n) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(25); } };
const H = b.bunker || (b.ROOM_BACK && b.ROOM_BACK.bunker);
b.tp(11, 1.7, -540); await idle(30);
try { b.enterBunker(); } catch (e) { log('enterBunker threw', e.message); }
for (let i = 0; i < 900 && b.frozen(); i++) { b.frame(1); await sleep(25); }
await idle(60);
try { b.startDealerFight(); } catch (e) { log('startDealerFight threw', e.message); }
const D = b.dealer; for (let i = 0; i < 600 && !(D && D.model && D.mixer); i++) { b.frame(1); await sleep(25); }
log('in bunker', b.state && JSON.stringify({ frozen: b.frozen() }), '| dealer', !!D, 'model', !!(D && D.model), 'fight', b.dealerFight, 'at', D && D.g.position.x.toFixed(2), D && D.g.position.y.toFixed(2), D && D.g.position.z.toFixed(2));
if (!D || !D.model) { log('DONE'); throw 0; }
w.__clockOn();
const T = b.THREE, C = b.camera, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
// the room: the bunker group's nav
let G = null; b.scene.traverse((o) => { if (!G && o.userData && o.userData.bunker && o.userData.bunker.nav && o.userData.bunker.nav.room) G = o; });
const BK = G.userData.bunker, R = BK.nav.room, gp = G.position;
log('room box (local)', R.x0.toFixed(2), R.x1.toFixed(2), R.z0.toFixed(2), R.z1.toFixed(2), 'h', R.h, '| group at', gp.x.toFixed(2), gp.y.toFixed(2), gp.z.toFixed(2));
const out = (x, z, m) => Math.max(R.x0 + m - (x - gp.x), (x - gp.x) - (R.x1 - m), R.z0 + m - (z - gp.z), (z - gp.z) - (R.z1 - m), 0);
const rows = []; let thrown = 0;
for (let k = 0; k < N; k++) {
  // a fresh stand: him at a spot, you 1.5 m off on a heading through him at a wall (k even) or the room's middle
  D.kickRag = null; D.rag = null; D.st.down = 0; D.st.riseFrom = null; D.st.stun = 0; D.st.hp = Math.max(D.st.hp, 40);
  const lx = (k % 4 < 2 ? R.x0 + 1.2 : R.x1 - 1.2), lz = (k % 2 ? R.z0 + 1.2 : R.z1 - 1.2) * (k > 3 ? 0.4 : 1);
  D.g.position.set(gp.x + lx, gp.y, gp.z + lz);
  const ang = Math.atan2(lx, lz), ux = Math.sin(ang), uz = Math.cos(ang);   // from the middle out through him: the kick is toward the nearest corner
  C.position.set(D.g.position.x - ux * 1.5, gp.y + 1.7, D.g.position.z - uz * 1.5); b.camBaseY = C.position.y;
  for (let i = 0; i < 20; i++) { b.lookAt(D.g.position.x, gp.y + 1.2, D.g.position.z); D.st.atk = -1; D.st.cool = 1; w.__adv(1); }
  D.st.parryAt = w.performance.now() / 1000; b.KICK.cd = 0; b.stamina = 1;
  key('Space', true); w.__adv(2); key('Space', false);
  for (let i = 0; i < 14; i++) { b.lookAt(D.g.position.x, gp.y + 1.0, D.g.position.z); w.__adv(1); }
  w.__pkDbg = []; const ok = b.startKick();
  for (let i = 0; i < 30 && !b.KICK.struck; i++) { b.lookAt(D.g.position.x, gp.y + 1.0, D.g.position.z); w.__adv(1); }
  const was = !!D.kickRag; if (was) thrown++;
  let worstJ = 0, worstB = 0, inFurn = 0;
  for (let f = 0; f < 360; f++) {
    w.__adv(1);
    if (D.rag) for (const q of D.rag.parts) worstJ = Math.max(worstJ, out(q.p.x, q.p.z, -q.r));
    else { worstB = Math.max(worstB, out(D.g.position.x, D.g.position.z, 0)); if (BK.blocked(D.g.position.x - gp.x, D.g.position.z - gp.z, 0.05)) inFurn++; }
  }
  const p = D.g.position;
  rows.push(`try ${k}: kick ${ok} struck ${b.KICK.struck} air ${!!b.KICK.air} | THROWN ${was} | ragdoll joints past the walls by up to ${worstJ.toFixed(3)} m | up: past the walls ${worstB.toFixed(3)} m, frames in furniture ${inFurn} | ended local (${(p.x - gp.x).toFixed(2)}, ${(p.y - gp.y).toFixed(2)}, ${(p.z - gp.z).toFixed(2)}) down ${(D.st.down || 0).toFixed(2)} rising ${!!D.st.riseFrom} rag ${!!D.kickRag}`);
}
log(`thrown ${thrown} of ${N} jump kicks inside the parry's opening (expected ~${(0.55 * N).toFixed(1)})`);
for (const r of rows) log('  ' + r);
log('DONE');
