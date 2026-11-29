/* THE MAN AT THE TAVERN WINDOW, AT EASE (2026-11-27, the owner's "Happy Idle", `mHappy` on `tavLookout`): which clip he is on, how far
 * apart the clip's first and last frames are (does it loop without a jump: the largest bone turn between them), and stills from the
 * side and from behind through 8 s of it.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavhappy.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 400 && !(b.tavLookoutS() && b.tavLookoutS().model && b.tavLookoutS().clips && b.tavLookoutS().clips.mHappy); i++) { b.frame(1); await sleep(40); }
const u = b.tavLookoutS(); if (!u) { log('NO LOOKOUT'); }
b.settings.devMode = true; w.__clockOn();
const T = b.THREE, C = b.camera, X = -6000, Z = 12000, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, 810), fl = typeof fl0 === 'number' ? fl0 : fl0.f;
for (let i = 0; i < 30; i++) w.__adv(1);
log('clip', u.cur ? u.cur.getClip().name : '-', '| has mHappy', !!u.clips.mHappy, u.clips.mHappy ? u.clips.mHappy.getClip().duration.toFixed(2) + ' s' : '');
// the seam: each track's first and last quaternion
{ const cl = u.clips.mHappy.getClip(); let worst = 0, wn = '';
  for (const tr of cl.tracks) { if (!/quaternion$/.test(tr.name)) continue; const v = tr.values, n = v.length;
    const a = new T.Quaternion(v[0], v[1], v[2], v[3]), z = new T.Quaternion(v[n - 4], v[n - 3], v[n - 2], v[n - 1]); const ang = a.angleTo(z) * 57.3; if (ang > worst) { worst = ang; wn = tr.name; } }
  log('LOOP SEAM worst bone turn first->last', worst.toFixed(1), 'deg on', wn); }
const eye = (nm, x, z, yaw, pitch = 0) => { for (let i = 0; i < 3; i++) { C.position.set(X + x, fl + 1.7, Z + z); b.camBaseY = C.position.y; b.look(yaw, pitch); w.__adv(1); } C.updateMatrixWorld(true); shot(nm, 480, 1.4); };
for (const t of [0, 2.5, 5]) { for (let i = 0; i < 150; i++) w.__adv(1); eye('happy_side_' + t, -3.0, -11.6, -1.1, -0.1); }
eye('happy_back', -0.6, -9.6, 0, -0.08);
log('clip after', u.cur ? u.cur.getClip().name : '-', '| awake', u.st.awake);
log('DONE');
