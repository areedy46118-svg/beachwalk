/* LEAF CARDS IN EVERY PLACE JOLT COPIES (2026-11-28): the dojo's overgrowth was solid in Jolt (`jroomLeaf`); here every other place is
 * entered and its Jolt copy's root scanned for alpha-tested, two-sided materials — their names, what they hang on, and how many
 * triangles. `&only=keep,tav`.   PB_PORT=4380 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/leafscan.js' <out> */
const Q = new URLSearchParams(location.search), ONLY = (Q.get('only') || '').split(',').filter(Boolean);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
b.settings.devMode = true; b.fallbackLook = true;
const idle = async (n, ms = 20) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const RB = (id) => async () => { const R = b.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); };
const P = b.jwalkinS ? Object.fromEntries(b.jwalkinS().map(([k, x, z]) => [k, [x, z]])) : {};
const PLACES = [['keep', RB('keep')], ['tav', RB('tav')], ['cat', RB('cat')], ['dojo', RB('dojo')], ['bunker', RB('bunker')], ['sew', RB('sewer')], ['whale', RB('whale')],
  ['tmp', async () => { b.loadTemple(); await idle(300); b.placeInTemple(); }],
  ['c13', async () => { b.loadC13(); await waitFor(() => b.c13State().ready); b.placeInC13(); }],
  ['pav', async () => { b.clearRoomFlags(); b.tp(10, 1.7, P.pav[1] + 20); }], ['house', async () => { b.clearRoomFlags(); b.tp(Math.min(11, P.house[0]), 1.7, P.house[1] + 20); }],
  ['isle', async () => { b.clearRoomFlags(); b.tp(10, 1.7, P.isle[1] + 20); }]];
for (const [k, go] of PLACES) {
  if (ONLY.length && !ONLY.includes(k)) continue;
  try { await go(); } catch (e) { log(k, 'ENTER FAILED', e && e.message); continue; }
  await waitFor(() => b.JROOMS()[k] && b.JROOMS()[k].ready, 1200);
  const r = b.leafScanS(k);
  if (!r) { log(`${k}: no Jolt copy`); continue; }
  const rows = Object.entries(r.leaves).sort((a, c) => c[1] - a[1]), tot = rows.reduce((a, [, n]) => a + n, 0);
  log(`${k}: Jolt copy ${r.n} triangles | leaf-type cards ${tot} triangles in ${rows.length} kinds${rows.length ? ': ' + rows.slice(0, 8).map(([m, n]) => `${m} (${n})`).join(' ;; ') : ''}`);
}
log('DONE');
