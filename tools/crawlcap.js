/* The catacombs monster's moves as the game draws them — for tools/crawl_pose.html. A crawler made 120 m from you (near enough to be
 * animated, too far to see you); each of his moves played on him in turn, on a fake clock, and one unbroken pass of it recorded after
 * the mixer AND the life layer (claws, hunch), resampled evenly by slerp at 30 a second. Posted to tools/poses/crl_game_moves.json.
 *   PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/crawlcap.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(250); }
for (let k = 0; k < 200 && !b.state().introDone; k++) { b.frame(3); await sleep(30); }
window.requestAnimationFrame = () => 0; const real = performance.now.bind(performance), base = real(); let off = 0, creep = 0; performance.now = () => base + off + (creep += 0.01);
const adv = (n = 1) => { for (let i = 0; i < n; i++) { off += 16.7; b.frame(1); } };
const cam = b.camera.position;
const u = b.makeMutant(cam.x + 2, cam.z + 120, 'crawler', 0);
for (let i = 0; i < 400 && !(u.ready && u.mixer && !(u.clipsPending > 0) && u.clips && u.clips.idle); i++) { adv(1); if (i % 5 === 0) await sleep(20); }
const acts = []; for (const k in u.clips) if (!acts.some((x) => x.a === u.clips[k])) acts.push({ name: k, a: u.clips[k] });
log('crawler ready', !!u.ready, '| moves', acts.map((x) => x.name + '(' + x.a.getClip().name + ')').join(','));
const bones = []; u.model.traverse((o) => { if (o.isBone) bones.push(o); });
const pel = bones.find((o) => o.name === 'DEF-spine'), Q = b.camera.quaternion.constructor;
const NICE = { idle: 'Idle', idleB: 'Idle 2', crawl: 'Crawl', run: 'Run', roar: 'Roar', hit: 'Flinch', hitBig: 'Big flinch', die: 'Die', zSwipeR: 'Swipe right', zSwipeL: 'Swipe left',
  zBite: 'Bite', zLunge: 'Lunge', zPounce: 'Pounce', zRear: 'Rear up', zStandSwipe: 'Stand and swipe', eat: 'Eat', sit: 'Sit', standIdle: 'Stand idle', peek: 'Peek', grab: 'Grab', search: 'Search' };
const anims = [];
for (const { name, a } of acts) {
  const c = a.getClip(), dur = c.duration; if (!(dur > 0.05)) continue;
  for (const x of acts) if (x.a !== a) x.a.stop();
  a.reset(); a.setLoop(2201, Infinity); a.clampWhenFinished = false; a.setEffectiveWeight(1); a.timeScale = 1; a.play(); u.cur = a;
  // stepped by hand: his own mixer (the clip, then the life layer and the rest, `installLife`) and nothing of the game's AI
  for (let i = 0; i < 30; i++) u.mixer.update(1 / 60);
  const S = []; let last = -1, passes = 0, lost = 0;
  for (let i = 0; i < Math.ceil(dur * 60) * 3 + 60 && passes < 2; i++) {
    u.mixer.update(1 / 60); u.model.updateMatrixWorld(true);
    const tt = a.time % dur; if (last >= 0 && tt < last) passes++;
    last = tt; if (passes !== 1) continue;
    const bq = {}; for (const o of bones) bq[o.name] = o.quaternion.clone();
    S.push({ t: tt, bq, pp: pel.position.clone() });
  }
  if (S.length < 4) { log('  ', name, 'no pass recorded'); continue; }
  const N = Math.max(8, Math.round(dur * 30)), frames = [];
  for (let k = 0; k <= N; k++) {
    const tt = (k / N) * dur; let j = S.findIndex((s) => s.t >= tt); if (j < 0) j = S.length - 1; const i0 = Math.max(0, j - 1), A0 = S[i0], C0 = S[j];
    const f = C0.t > A0.t ? Math.min(1, Math.max(0, (tt - A0.t) / (C0.t - A0.t))) : 0;
    const bq = {}; for (const o of bones) bq[o.name] = new Q().slerpQuaternions(A0.bq[o.name], C0.bq[o.name], f).toArray().map((x) => +x.toFixed(5));
    frames.push({ f: +(k / N).toFixed(4), bones: bq, pelvisPos: A0.pp.clone().lerp(C0.pp, f).toArray().map((x) => +x.toFixed(5)) });
  }
  anims.push({ name: NICE[c.name] || NICE[name] || name, clip: c.name, dur: +dur.toFixed(3), hit: null, frames });
  log('  ', name, '→', NICE[c.name] || name, dur.toFixed(2), 's,', S.length, 'samples', lost ? '(the game took him off it ' + lost + ' times)' : '');
}
const scales = {}; for (const o of bones) if (Math.abs(o.scale.x - 1) > 1e-3) scales[o.name] = o.scale.toArray().map((x) => +x.toFixed(4));
const order = ['idle', 'idleB', 'standIdle', 'crawl', 'run', 'roar', 'zSwipeR', 'zSwipeL', 'zBite', 'zLunge', 'zPounce', 'zRear', 'zStandSwipe', 'hit', 'hitBig', 'eat', 'sit', 'peek', 'grab', 'search', 'die'];
anims.sort((x, y) => (order.indexOf(x.clip) + 99 * (order.indexOf(x.clip) < 0)) - (order.indexOf(y.clip) + 99 * (order.indexOf(y.clip) < 0)));
// one file a move (the server takes 4 MB a file), and the list
const list = [];
for (const A of anims) { const f = 'crl_move_' + A.clip; const r = await fetch('/tools/poses/' + f + '.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(A) }); list.push({ name: A.name, clip: A.clip, dur: A.dur, file: f + '.json', ok: r.status }); }
const r = await fetch('/tools/poses/crl_game_moves.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ what: 'the catacombs monster (crawler) as the game draws him, sampled by tools/crawlcap.js — one file a move', scales, list }) });
log('posted the list', r.status, '|', list.length, 'moves |', list.map((x) => x.ok).join(','));
log('DONE');
