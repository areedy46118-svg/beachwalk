/* WHAT SWINGS IN EACH ROOM JOLT HOLDS (2026-11-28, "do 1 2 then 3": doors solid to Jolt while they stand). Per room (`&rooms=`), entered,
 * its `JROOM` waited for: every object under its root (and the scene's own door objects near it) whose name says it moves —
 * `JROOM_MOVING` — with its triangle count, whether it is drawn, and whether a still ray from 1 m in front of it meets Jolt there.
 *   PB_PORT=4430 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/jdoors.js&rooms=tav,keep' <out> */
const Q = new URLSearchParams(location.search), ROOMS_ = (Q.get('rooms') || 'tav').split(',');
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const idle = async (n, ms = 30) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const RB = (id) => async () => { const R = b.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); };
const ENTER = { keep: RB('keep'), tav: RB('tav'), dojo: RB('dojo'), bunker: RB('bunker'), sew: RB('sewer'), whale: RB('whale'),
  c13: async () => { b.loadC13(); await waitFor(() => b.c13State().ready); b.placeInC13(); }, thr: async () => { b.loadThrone(); await idle(200); b.placeInThrone(); },
  dun: async () => { b.loadDungeon(); await idle(200); b.placeInDungeon(); }, cat: RB('cat'), uc: RB('uc'),
  tmp: async () => { b.loadTemple(); await idle(300); b.placeInTemple(); } };
const RE = /door|gate|pivot|leaf|hatch|shutter/i, T = b.THREE;
for (const key of ROOMS_) {
  try { await ENTER[key](); } catch (e) { log(key, 'ENTER FAILED', e.message); continue; }
  await idle(150, 20);
  const ok = await waitFor(() => b.JROOMS()[key] && b.JROOMS()[key].ready, 900);
  const R = b.JROOMS()[key]; if (!ok || !R) { log(key, 'no Jolt room'); continue; }
  const found = [];
  R.root.traverse((o) => { if (!RE.test(o.name || '')) return; for (let a = o.parent; a && a !== R.root; a = a.parent) if (RE.test(a.name || '')) return;
    let n = 0, shown = true; o.traverse((m) => { if (m.isMesh && m.geometry && m.name !== 'hitProxy') n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });
    for (let a = o; a; a = a.parent) if (!a.visible) { shown = false; break; }
    const p = o.getWorldPosition(new T.Vector3());
    found.push(`${o.name}${o.isMesh ? '' : '(grp)'} ${n | 0}t ${shown ? 'shown' : 'HIDDEN'} @${(p.x).toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`); });
  const sceneDoors = []; const rp = R.root.getWorldPosition(new T.Vector3());
  b.scene.children.forEach((o) => { if (RE.test(o.name || '') && o.getWorldPosition(new T.Vector3()).distanceTo(rp) < 400) sceneDoors.push(o.name); });
  log(`${key}: ${found.length} moving objects under the root: ${found.slice(0, 30).join(' | ')}`);
  log(`${key}: the scene's own near it: ${sceneDoors.join(', ') || 'none'}`);
}
log('DONE');
