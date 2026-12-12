/* THE SCOURGER'S MOVES FOR HIS POSER (2026-12-11, the owner: "show me in the poser i can tweak like the other animations i did" — the
 * desert's final boss). Every action he has (each once, under its first name in `u.clips`) posed on the CLIP ALONE (`rawUpdate`: what his
 * mixer plays before the game lays its own on — the life layer, `kingPersona`, the wings and tail — which goes on top of a saved move
 * exactly as it does of his own) at 30 a second: each bone the clip turns, and his hips' place. One file a move,
 * tools/poses/scg_move_<name>.json, and the list tools/poses/scg_game_moves.json, for tools/scourge_pose.html.
 *   PB_PORT=4266 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/scgcap.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready && b.KING.u.kgMeasured); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u; b.setKingDown(true);
window.requestAnimationFrame = () => 0;
const M = u.model, all = [...new Set(Object.values(u.clips))];
const acts = []; for (const k in u.clips) if (!acts.some((x) => x.a === u.clips[k])) acts.push({ name: k, a: u.clips[k] });
log('the Scourger ready', !!u.ready, '| moves', acts.length, acts.map((x) => x.name).join(','));
const hips = M.getObjectByName('Character1_Hips');
const pose = (a, t) => { for (const x of all) { x.enabled = false; x.setEffectiveWeight(0); } a.play(); a.enabled = true; a.paused = false; a.setEffectiveWeight(1); a.time = t;
  for (const bd of u.mixer._bindings) { bd.buffer.fill(0, bd.valueSize, bd.valueSize * 2); bd.buffer.fill(1, bd.valueSize * 2, bd.valueSize * 3); }
  u.mixer.rawUpdate(0); };
const NICE = { idle: 'Idle', walk: 'Walk', kSprint: 'Sprint to the pillar', plunge: 'Plunge (overhead)', rear: 'Rear up', wallRun: 'Pillar climb', kShock: 'Death (lightning)', sAtk: 'Attack', sCombo: 'Combo string', sCutB: 'Cut B', sCutC: 'Cut C', sDash: 'Dash cut', kSlam: 'Slam off the pillar', sDodgeB: 'Dodge back', sDodgeL: 'Dodge left', sDodgeR: 'Dodge right', sBlock: 'Block', sKnock: 'Knocked down', sRise: 'Get up', sStalk: 'Stalk', sFly: 'Fly', sSwoop: 'Swoop', sLand: 'Land', sIdleW: 'Weapon idle (not used in the game)' };
const nice = (k) => NICE[k] || k.replace(/^([a-z])/, (m) => m.toUpperCase()).replace(/([a-z])([A-Z])/g, '$1 $2');
const list = [], SC = {}, moved = new Set(), all2 = [], REST = new Map(); let scVar = 0;
M.traverse((o) => { if (o.isBone) { all2.push(o); REST.set(o, o.position.clone()); } });
// `&only=sFly,sLand`: just those moves re-taken, each put into the list in its old place (the rest of the list as it was)
const ONLY = (new URLSearchParams(location.search).get('only') || '').split(',').filter(Boolean);
for (const { name, a } of acts) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  const c = a.getClip(), dur = c.duration; if (!(dur > 0.05)) continue;
  const tracked = new Set(); for (const tr of c.tracks) { const d = tr.name.lastIndexOf('.'); if (tr.name.slice(d + 1) === 'quaternion') tracked.add(tr.name.slice(0, d)); }
  const bones = []; M.traverse((o) => { if (o.isBone && tracked.has(o.name)) bones.push(o); });
  const N = Math.max(8, Math.round(dur * 30)), frames = [], P = [];
  // (his file's clips key every bone's place and scale as well as its turn: the places that move, kept as `pos`; the scales, one set)
  for (let k = 0; k <= N; k++) {
    pose(a, dur * k / N);
    const bq = {}, bp = {}; for (const o of bones) { bq[o.name] = o.quaternion.toArray().map((x) => +x.toFixed(5)); bp[o.name] = o.position.toArray().map((x) => +x.toFixed(5)); }
    for (const o of all2) { const sc = o.scale; if (Math.abs(sc.x - 1) > 1e-3 || Math.abs(sc.y - 1) > 1e-3 || Math.abs(sc.z - 1) > 1e-3) { const w = SC[o.name]; if (!w) SC[o.name] = sc.toArray(); else scVar = Math.max(scVar, Math.abs(w[0] - sc.x), Math.abs(w[1] - sc.y), Math.abs(w[2] - sc.z)); } }
    frames.push({ f: +(k / N).toFixed(4), bones: bq, pos: bp, pelvisPos: hips.position.toArray().map((x) => +x.toFixed(5)) });
  }
  // (every bone's place kept: the clip may hold one constant off the file's bind, his eyes' for one; the hips' is `pelvisPos`)
  for (const F of frames) delete F.pos[hips.name];
  for (const o of bones) { const r = REST.get(o), q = frames[0].pos[o.name]; if (q && Math.hypot(q[0] - r.x, q[1] - r.y, q[2] - r.z) > 1e-3) moved.add(o.name); }
  const A = { name: nice(name), clip: name, src: c.name, dur: +dur.toFixed(3), hit: null, frames };
  const file = 'scg_move_' + name.replace(/[^A-Za-z0-9_\-]/g, '_');
  const r = await fetch('/tools/poses/' + file + '.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(A) });
  list.push({ name: A.name, clip: name, file: file + '.json', dur: A.dur, ok: r.status });
  log('  ', name, '→', A.name, dur.toFixed(2), 's,', bones.length, 'bones turned,', N + 1, 'frames, saved', r.status);
}
if (ONLY.length) {
  const L = await (await fetch('/tools/poses/scg_game_moves.json?' + Date.now())).json();
  for (const x of list) { const i = L.list.findIndex((y) => y.clip === x.clip); x.name = i >= 0 ? L.list[i].name : x.name; if (i >= 0) L.list[i] = x; else L.list.push(x); }
  const r2 = await fetch('/tools/poses/scg_game_moves.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(L) });
  log('put into the list', r2.status, '|', list.map((x) => x.clip + ' ' + x.dur + ' s').join(', '));
} else {
const order = ['idle', 'walk', 'kSprint', 'plunge', 'rear', 'wallRun', 'kShock'];
list.sort((x, y) => ((order.indexOf(x.clip) + 1) || 99) - ((order.indexOf(y.clip) + 1) || 99));
log('scales off 1:', Object.keys(SC).length, Object.keys(SC).slice(0, 8).join(','), '| varying by up to', scVar.toFixed(4), '| places moved:', moved.size);
const scales = {}; for (const n in SC) scales[n] = SC[n].map((x) => +x.toFixed(5));
const r = await fetch('/tools/poses/scg_game_moves.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ what: 'the Scourger, the desert final boss: each move as his mixer plays it before the game\'s layers, sampled by tools/scgcap.js', scales, list }) });
log('posted the list', r.status, '|', list.length, 'moves');
}
