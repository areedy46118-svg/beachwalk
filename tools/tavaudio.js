/* THE TAVERN BRAWL, LISTENED TO (2026-12-12, the owner: "the sound cut out randomly mid fight"). `farmaudio.js`'s watch
 * (`audiowatch.js`, real time, a null sink) on every patron provoked, a blow on the nearest every 1.2 s (`&heavy=1`: hard ones):
 * nodes made a second, non-finite params, thrown calls, silent runs on the master, the context's state, the music log, and any
 * game frame over 50 ms with what came in it (new programs, a kill, a blow).
 *   PB_PORT=4264 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/tavaudio.js&secs=45&heavy=1' <out> */
const Q = new URLSearchParams(location.search), S = +(Q.get('secs') || 60);
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/audiowatch.js'); w.__awPatch();
await ev('/tools/burntest.js'); await ev('/tools/tavdrink.js');
log('setup', JSON.stringify(await w.__tavSetup()));
const c = b.audioCtx; await w.AudioContext.prototype.resume.call(c);
log('tap', w.__awTap()); await sleep(600); await w.AudioContext.prototype.resume.call(c);
b.settings.devMode = false;
const C = b.camera, cam = C.position;
const foes = [...b.tavDrinkers, ...b.tavDancers]; if (b.drunkUnit) foes.push(b.drunkUnit);
let cx = 0, cz = 0; for (const u of foes) { cx += u.g.position.x; cz += u.g.position.z; } cx /= foes.length; cz /= foes.length;
for (const u of foes) { try { if (u.kind.provoke) u.kind.provoke(u); else b.tavProvoke(u); } catch (e) { } u.st.awake = true; u.lastHitMine = true; }
const W = w.__aw; W.level.length = 0; log('music at start', JSON.stringify(b.music ? b.music() : null).slice(0, 600));
const t0 = performance.now(); let hits = 0, lastHit = 0; const cut = [], ft = []; let tl = performance.now();
while (performance.now() - t0 < S * 1000) {
  let tgt = null, bd = 99; for (const u of foes) { if (!u.st.alive) continue; const d = Math.hypot(u.g.position.x - cam.x, u.g.position.z - cam.z); if (d < bd) { bd = d; tgt = u; } }
  if (tgt) b.lookAt(tgt.g.position.x, tgt.g.position.y + 1.4, tgt.g.position.z);
  if (tgt && bd < 3 && performance.now() - lastHit > 1200) { lastHit = performance.now(); hits++; b.hurtMutant(tgt, Q.get('heavy') ? 2 : 1, 0.6); }
  const RI = b.renderer.info, g0 = (RI.programs || []).length, k0 = foes.filter((u) => !u.st.alive).length, tf = performance.now(); b.frame(1); const df = performance.now() - tf;
  if (df > 50) { const nn = (RI.programs || []).slice(g0).map((p) => p.name).join('/'); log(`LONG frame ${df.toFixed(0)} ms at ${((tf - t0) / 1000).toFixed(1)} s | new programs ${(RI.programs || []).length - g0} ${nn.slice(0, 200)} | kills ${k0} -> ${foes.filter((u) => !u.st.alive).length} | blow just now ${tf - lastHit < 40}`); }
  cam.x = cx; cam.z = cz;
  if (b.state().hp < 3) b.heal();
  await sleep(14); const tn = performance.now(); ft.push(tn - tl); tl = tn;
}
const L = W.level.map((r) => ({ t: r[0], rms: r[1], nan: r[2], st: r[3], g: r[4], n: r[5] }));
const perSec = {}; for (const r of L) { const k = Math.floor(r.t); perSec[k] = (perSec[k] || 0) + r.n; }
const secs = Object.entries(perSec).sort((a, b2) => b2[1] - a[1]);
let run = 0; for (const r of L) { if (r.rms < 1e-4 && r.g > 0.05) { run++; if (run === 3) cut.push(r.t.toFixed(1)); } else run = 0; }
log('fight', S, 's | blows', hits, '| killed', foes.filter((u) => !u.st.alive).length, 'of', foes.length, '| ctx', c.state);
log('nodes made', W.nodes, '| busiest seconds', secs.slice(0, 6).map(([k, v]) => k + 's:' + v).join(' '), '| mean', (W.nodes / S).toFixed(0), '| busiest 0.1 s', Math.max(...L.map((r) => r.n)));
log('non-finite', W.bad.length, JSON.stringify(W.bad.slice(0, 4)), '| thrown', W.thrown.length, JSON.stringify(W.thrown.slice(0, 4)));
log('not running', L.filter((r) => r.st !== 'running').length, 'of', L.length, '| master min', Math.min(...L.map((r) => r.g)).toFixed(3), '| NaN', L.reduce((s, r) => s + r.nan, 0), '| silent runs at', cut.join(' ') || 'none');
log('callers', JSON.stringify(Object.entries(W.by || {}).sort((a, c) => c[1] - a[1]).slice(0, 10)));
log('dog', JSON.stringify(b.audioDog ? b.audioDog() : null).slice(0, 400));
log('music', JSON.stringify(b.musicLog ? b.musicLog().slice(-12) : null).slice(0, 1500));
ft.sort((a, c) => a - c); log('wall frames: median', ft[ft.length >> 1].toFixed(1), 'worst', ft[ft.length - 1].toFixed(1));
