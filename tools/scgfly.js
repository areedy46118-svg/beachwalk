/* HIS FLY FROM HIS PLUNGE (2026-12-11, `kingFlyLoop`): the dev teleport to the temple, his `hover` (sFly) posed on the clip alone at 60
 * moments round the loop and once more at its end: how far his whole body turns between moments (summed over his bones, degrees) — a
 * hitch is one step far over its neighbours, the seam the last; his wings' sweep; his chest's and arms' sway (life: how far each swings
 * round the loop); his hips' height. Then his descent played on the game's clock and 6 s of the fight, errors counted.
 *   PB_PORT=4268 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/scgfly.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.KING.u && b.KING.u.ready && b.KING.u.kgMeasured); i++) { b.frame(1); await sleep(50); }
const u = b.KING.u, M = u.model, all = [...new Set(Object.values(u.clips))], T = b.THREE;
const a = u.clips.hover, c = a.getClip(); log('hover is', c.name, c.duration.toFixed(3), 's,', c.tracks.length, 'tracks');
const pose = (t) => { for (const x of all) { x.enabled = false; x.setEffectiveWeight(0); } a.play(); a.enabled = true; a.paused = false; a.setEffectiveWeight(1); a.time = t;
  for (const bd of u.mixer._bindings) { bd.buffer.fill(0, bd.valueSize, bd.valueSize * 2); bd.buffer.fill(1, bd.valueSize * 2, bd.valueSize * 3); } u.mixer.rawUpdate(0); };
const bones = []; M.traverse((o) => { if (o.isBone) bones.push(o); });
const ang = (p, q) => 2 * Math.acos(Math.min(1, Math.abs(p.dot(q)))) * 180 / Math.PI;
const N = 60, steps = [], prev = new Map(), first = new Map(), sw = { Wing1_L: [], Character1_Spine2: [], Character1_LeftArm: [], Character1_RightArm: [], TailBase: [], Character1_Head: [] }, hy = [];
const hips = M.getObjectByName('Character1_Hips');
for (let i = 0; i <= N; i++) { pose(c.duration * (i % N) / N + (i === N ? 0 : 0)); let s = 0;
  for (const o of bones) { const q = o.quaternion.clone(); if (prev.has(o)) s += ang(q, prev.get(o)); prev.set(o, q); if (!first.has(o)) first.set(o, q); }
  if (i) steps.push(Math.round(s)); for (const n in sw) { const o = M.getObjectByName(n); if (o) sw[n].push(ang(o.quaternion, first.get(o))); } hy.push(hips.position.y); }
const mean = steps.reduce((x, y) => x + y, 0) / steps.length; let worst = 0; for (let i = 0; i < steps.length; i++) { const nb = (steps[(i + steps.length - 1) % steps.length] + steps[(i + 1) % steps.length]) / 2; worst = Math.max(worst, steps[i] / (nb || 1)); }
log('whole body deg/step round the loop:', steps.join(' '));
log('mean', mean.toFixed(0), '| the seam (last step)', steps[steps.length - 1], '| worst step against its neighbours x' + worst.toFixed(2));
log('swing round the loop (deg, most off his first pose):', Object.entries(sw).map(([n, v]) => n.replace('Character1_', '') + ' ' + Math.max(...v).toFixed(0)).join(' | '));
log('hips y', Math.min(...hy).toFixed(2), '-', Math.max(...hy).toFixed(2));
// his descent and the fight on the game's own clock
let errs = 0; const oe = window.onerror; window.onerror = () => { errs++; };
b.KING.mode = 'fight'; u.st.alive = true; u.g.visible = true; const seen = new Set();
for (let f = 0; f < 360; f++) { b.frame(1); if (u.cur) seen.add(u.cur.getClip().name); if (f % 30 === 0) await sleep(10); }
window.onerror = oe; log('6 s of the fight: clips', [...seen].join(','), '| errors', errs);
