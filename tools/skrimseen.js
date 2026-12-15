/* WHY SKRIM'S SPOTTING SONG DID NOT START (2026-12-12, musictest `skrim` "NOT SEEN" after the islands merge): the musictest's
 * steps, then every condition `updateSkrimMood` asks before `SKRIM.songDone`, logged.
 *   PB_PORT=4247 PB_WAIT=200 sh tools/probe.sh 'evalFile&f=/tools/skrimseen.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) { /* */ } await sleep(250); }
b.placeInWhale();
const S = b.SKRIM;
for (let i = 0; i < 240 && !(S.u && S.u.model && S.placed && !(S.u.clipsPending > 0)); i++) { b.frame(1); await sleep(40); }
log('in', !!(S.u && S.u.model), 'placed', S.placed, 'stage', S.stage);
const P = S.u.g.position, cam = b.camera.position, y = S.u.g.rotation.y;
cam.set(P.x + Math.sin(y + 0.6) * 15, cam.y, P.z + Math.cos(y + 0.6) * 15);
for (let i = 0; i < 120; i++) { b.lookAt(P.x, P.y + 0.8, P.z); b.frame(1);
  if (i % 30 === 0) log('f' + i, 'songDone', S.songDone, 'stage', S.stage, 'state', JSON.stringify((({ inWhale, started, inKeep, inRoom }) => ({ inWhale, started, inKeep, inRoom }))(b.state())), 'frozen by', JSON.stringify((w.__frozenWhy ? w.__frozenWhy() : []).filter((p) => p[1]).map((p) => p[0])));
  if (i % 20 === 0) await sleep(10); }
log('END songDone', S.songDone);
