/* BODIES THROUGH WALLS, EVERY AREA (2026-11-27, the owner: "I WANT NO MORE CLIPPING THROUGH THINGS OR BODIES DOING THAT"). The
 * castle's tunnel test (`tools/kicktunnel.js`) taken to any area (`&room=`, entered as `tools/clipsweep.js` does): `&n=` times, the
 * player is walked somewhere new (a short random run by the real keys), a man (`&k=`, farmer1) is made 1.8 m ahead on the floor
 * there, the nearest drawn wall round his chest (16 ways, 0.8-3.5 m) is found, and he is kicked dead straight into it from the far
 * side — the fastest throw the game has. 4 s on, per body: joints past the wall (the line from where his chest stood to the joint
 * crosses drawn stone), joints under their floor, and whether the body found any wall at all (`rag.fort`, `rag.room`, `rag.gut`).
 *   PB_PORT=4278 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/bodysweep.js&room=cat&n=8' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'fort', N = +(Q.get('n') || 8), KIND = Q.get('k') || 'farmer1';
const JK0 = { sewer: 'sew', temple: 'tmp' }[new URLSearchParams(location.search).get('room') || 'fort'] || (new URLSearchParams(location.search).get('room') || 'fort');
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;   // (`&w___jragRestOff=1`: any switch of the page's, set from the query)
let rs = +(Q.get('seed') || 7); const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true; if (Q.get('off')) { w.__jroomBodyOff = true; w.__jroomBoardOff = true; }
const idle = async (n, ms = 30) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const RB = (id) => async () => { const R = b.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); };
const ROOMS = {
  beach: async () => { b.tp(8, 1.7, -40); }, pav: async () => { if (Q.get('nomore')) w.__jroomMoreOff = true; b.tp(b.MUSH_XS() - 7.5, 1.7, b.MUSH_ZS()); for (let i = 0; i < 60; i++) { try { b.gateFarmProvokeS(true); } catch (e) {} b.frame(1); await sleep(30); } try { if (b.dialogClose) b.dialogClose(); } catch (e) {} }, bunker: async () => { b.tp(11, 1.7, -540); await idle(30); b.enterBunker(); await waitFor(() => !b.frozen(), 900); },
  uc: RB('uc'), cat: RB('cat'), dojo: RB('dojo'), keep: RB('keep'), tav: RB('tav'),
  fort: async () => { b.loadFort(); await waitFor(() => b.fortRdy() && b.fortWallsReady(), 400); for (let i = 0; i < 80 && !b.fortWallsReady(); i++) { b.fortWallsStep(1e9); await sleep(200); } b.placeInFort(); },
  c13: async () => { b.loadC13(); await waitFor(() => b.c13State().ready); b.placeInC13(); },
  thr: async () => { b.loadThrone(); await idle(200); b.placeInThrone(); },
  dun: async () => { b.loadDungeon(); await idle(200); b.placeInDungeon(); },
  sewer: async () => { b.loadSewer(); await waitFor(() => b.sewS().ready); b.placeInSewer(); },
  temple: async () => { b.loadTemple(); await idle(300); b.placeInTemple(); },
  whale: async () => { b.placeInWhale(); },
};
try { await ROOMS[ROOM](); } catch (e) { log('ENTER FAILED', ROOM, e && e.message); }
await idle(240, 20);
const JK = { sewer: 'sew', temple: 'tmp' }[ROOM] || ROOM;
if (['tav', 'keep', 'c13', 'thr', 'cat', 'dun', 'dojo', 'bunker', 'sew', 'uc', 'tmp', 'whale'].includes(JK)) { await waitFor(() => b.JROOMS()[JK] && b.JROOMS()[JK].ready, 900); log('jolt room', JK, !!(b.JROOMS()[JK] && b.JROOMS()[JK].ready), '| bodies on jolt', !Q.get('off')); }
w.__clockOn(); for (let i = 0; i < 120; i++) w.__adv(1);
for (let i = 0; i < 60 && !b.KICK.ready; i++) { w.__adv(1); await sleep(50); }
const C = b.camera, T = b.THREE, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
/* (NOT A WALL — 2026-11-28: the dojo's one "whole body through a wall" was a body passing a cut-off limb and an earlier man's corpse
 * lying on the floor (`garrison_hd`, the men's own mesh, a child of the scene once severed), and once a loose stone: a body, a limb or a
 * thing that can be picked up is not stone) */
const PROPS = new Set(); const propOf = (o) => { if (!PROPS.size) for (const p of b.physPropsS()) if (p.mesh) PROPS.add(p.mesh); for (let a = o; a; a = a.parent) if (PROPS.has(a)) return true; return false; };
const bodyPart = (o) => { for (let a = o; a; a = a.parent) { if (a.isSkinnedMesh) return true; const g = a.geometry; if (g && /garrison|farmer|mutant|_hd$/i.test(g.name || '')) return true; const m = Array.isArray(a.material) ? a.material[0] : a.material; if (m && /garrison|farmer/i.test(m.name || '')) return true; if (b.mutants && b.mutants.some((u) => u.g === a)) return true; } return false; };
// (and a leaf: a cut-out card drawn both sides — the dojo's ivy, grass and overgrowth — is not stone either)
const leaf = (o) => { const m = Array.isArray(o.material) ? o.material[0] : o.material; return !!(m && m.alphaTest > 0.01 && m.side === T.DoubleSide); };
// (and in a room Jolt copies, a wall is a face OF THE ROOM: a pebble, a spark or a stone dropped into the scene beside it is not)
const roomRoot = () => { const R = b.JROOMS && b.JROOMS()[JK0]; return R && R.root; };
const ofRoom = (o) => { const r = roomRoot(); if (!r || new URLSearchParams(location.search).get('anyroot')) return true; for (let a = o; a; a = a.parent) if (a === r) return true; return false; };
const sandy = (h) => { const o = h && h.hit && h.hit.object; if (!o) return false; if (o === b.sand) return true; if (bodyPart(o) || propOf(o) || leaf(o) || !ofRoom(o)) return true; const mm = Array.isArray(o.material) ? o.material[0] : o.material; return !!(mm && mm.map && mm.map.image && /sand-diff/.test(mm.map.image.src || '')); };
const name = (o) => { let s = ''; for (let q = o, k = 0; q && k < 3; q = q.parent, k++) s += (q.name || q.type) + (k < 2 ? '<' : ''); if (o.parent && o.parent.isScene) { const m = Array.isArray(o.material) ? o.material[0] : o.material; s += ` [${o.geometry && o.geometry.type} ${m && m.name || ''} #${m && m.color ? m.color.getHexString() : ''} ud ${Object.keys(o.userData || {}).join('/')}]`; } return s.slice(0, 110); };
let NOWALL = 0; const REACH = +(new URLSearchParams(location.search).get('reach') || 3.5); const rows = []; let tried = 0, through = 0, part = 0, under = 0, prev = null;
for (let t = 0; t < N * 3 && tried < N; t++) {
  // somewhere new: a short run by the keys
  const yaw = rnd() * Math.PI * 2; key('KeyW', true); key('ShiftLeft', true); for (let i = 0; i < 40; i++) { b.look(yaw, 0); w.__adv(1); } key('KeyW', false); key('ShiftLeft', false); for (let i = 0; i < 20; i++) w.__adv(1);
  if (prev) { prev.g.visible = false; if (prev.rag) for (const q of prev.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } prev.st.alive = false; }
  const fwd = new T.Vector3(); C.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
  const feet = b.camBaseY - (b.playerEyeS ? b.playerEyeS() : 1.7), sx = C.position.x + fwd.x * 1.8, sz = C.position.z + fwd.z * 1.8;
  const u = b.mutSpawnTest(sx, sz, KIND, feet); prev = u;
  for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { w.__adv(1); await sleep(8); }
  for (let i = 0; i < 20; i++) w.__adv(1);
  u.st.awake = true; u.st.cool = 99; u.lastHitMine = true;
  const m = u.g.position, ch = new T.Vector3(m.x, m.y + 1.1, m.z);
  let best = null;
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, d = new T.Vector3(Math.sin(a), 0, Math.cos(a)); const h = b.worldDrawnHit(ch, d, REACH, 0.05); if (!h || sandy(h)) continue; if (h.t > 0.8 && (!best || h.t < best.t)) best = { t: h.t, d, nm: name(h.hit.object) }; }
  if (!best) { NOWALL = (NOWALL || 0) + 1; continue; }
  // (a fair test: the man stands in the open — nothing drawn within 0.3 m of his chest, nothing between you and him)
  { let inside = false; for (let k = 0; k < 8 && !inside; k++) { const a = k / 8 * Math.PI * 2, d = new T.Vector3(Math.sin(a), 0, Math.cos(a)); const h = b.worldDrawnHit(ch, d, 0.3, 0.0); if (h && !sandy(h)) inside = true; }
    const toHim = new T.Vector3().subVectors(ch, C.position), Lh = toHim.length(); toHim.multiplyScalar(1 / Lh); const hb = b.worldDrawnHit(C.position.clone(), toHim, Lh, 0.05);
    if (inside || (hb && !sandy(hb))) { rows.push('(spawned in or behind something: skipped)'); continue; } }
  const fx = best.d.x, fz = best.d.z, eyeY = C.position.y;
  const put = () => { const p = u.g.position; C.position.set(p.x - fx * 1.4, eyeY, p.z - fz * 1.4); b.camBaseY = eyeY; b.lookAt(p.x, eyeY - 0.35, p.z); };
  for (let i = 0; i < 10; i++) { put(); w.__adv(1); }
  const ch0 = new T.Vector3(u.g.position.x, u.g.position.y + 1.1, u.g.position.z);
  u.st.hp = 1; b.KICK.cd = 0; b.stamina = 1; if (b.heal) b.heal();
  w.__jragSnd = [];
  for (let i = 0; i < 5 && b.frozenWhyS && b.frozenWhyS().includes('dialogOpen'); i++) { try { (b.endDialogS || b.endDialog)(); } catch (e) {} w.__adv(1); }   // (the Dealer's word as you come in)
  if (!b.startKick()) { rows.push('kick refused' + (b.frozenWhyS ? ' (frozen by ' + b.frozenWhyS().join(',') + ')' : '')); continue; }
  const here = new T.Vector3(); for (let i = 0; i < 20 && !b.KICK.struck; i++) { put(); here.copy(C.position); w.__adv(1); }
  // (each frame, each of the body's hands, feet, hips and head along the path it really took: a face crossed between two frames is a
  // joint through something — over a rock is not through it)
  let pathX = 0, coreX = 0, pathWhat = ''; const KEY = /Hips$|Head$|Foot$|Hand$|Spine2$/; let last = null;
  for (let i = 0; i < 240; i++) {
    C.position.copy(here); w.__adv(1);
    const Rg = u.rag; if (!Rg) continue;
    const now = Rg.parts.filter((q) => KEY.test(q.name || '')).map((q) => [q, q.p.clone()]);
    if (last) for (const [q, p] of now) { const o = last.get(q); if (!o) continue; const d = new T.Vector3().subVectors(p, o), L = d.length(); if (L < 0.01 || L > 2) continue; d.multiplyScalar(1 / L); const h = b.worldDrawnHit(o, d, L, 0.0); if (h && !sandy(h)) { const ny = h.hit.face ? h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld).y : 0; if (Math.abs(ny) < 0.55) { pathX++; if (/Hips$|Spine2$/.test(q.name || '')) coreX++; const jk = b.jphOn && b.jphOn() && b.jphRayStillS ? b.jphRayStillS(o, d, L) : undefined; w.__jk = w.__jk || [0, 0]; w.__jk[jk === null ? 1 : 0]++; if (!pathWhat) pathWhat = `${q.name.replace('Character1_', '')} through ${name(h.hit.object)} (n-y ${ny.toFixed(2)}) at frame ${i}, at (${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}), jolt's mesh ${jk === undefined ? 'off' : jk === null ? 'HAS NO WALL THERE' : 'has it'}`; } } }
    last = new Map(now);
  }
  const R = u.rag; if (!R) { rows.push(`no ragdoll (alive ${u.st.alive})`); continue; }
  tried++;
  let crossed = 0, sunk = 0, far = 0, what = '';
  for (const q of R.parts) {
    const d = new T.Vector3().subVectors(q.p, ch0), L = d.length(); far = Math.max(far, Math.hypot(d.x, d.z)); if (L < 0.05) continue; d.multiplyScalar(1 / L);
    const h = b.worldDrawnHit(ch0, d, L, 0.05); if (h && !sandy(h) && h.t < L - 0.08) { crossed++; if (!what) what = name(h.hit.object) + ' at ' + h.t.toFixed(2) + ' m, normal-y ' + (h.hit.face ? h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld).y.toFixed(2) : '?'); }
    if (q.floor !== undefined && q.p.y < q.floor - 0.15) sunk++;
  }
  /* (a WHOLE body through is its trunk through — the hips or the chest across a face; a hand, a foot or the head pressed a few centimetres
   * into a pillar for a few frames as it hits is a limb past, 2026-11-28: it was counted whole at 3 frames of any joint) */
  if (coreX >= 1) through++; else if (pathX) part++; if (sunk) under++;
  rows.push(`sounds: ${JSON.stringify(w.__jragSnd || []).slice(0, 160)}`);
  rows.push(`${u.kindName}: wall ${best.t.toFixed(2)} m (${best.nm}) | flew ${far.toFixed(2)} m | joint-frames through a wall on the way ${pathX}${pathWhat ? ' (first: ' + pathWhat + ')' : ''} | (old test: ${crossed} past) | ended at (${(R.parts[0].p.x).toFixed(1)}, ${(R.parts[0].p.y).toFixed(1)}, ${(R.parts[0].p.z).toFixed(1)}) | under the floor ${sunk} | walls known: site ${!!R.fort} room ${!!R.room} gut ${!!R.gut}`);
}
log('JOLT KNEW the crossed wall', JSON.stringify(w.__jk || []), '[has it, has none]');
log('spots with no wall in reach', NOWALL);
log('BODIES', ROOM, '| thrown', tried, '| whole body through a wall', through, '| a limb past one', part, '| under a floor', under, through || under ? 'FAIL' : 'ok');
for (const r of rows) log('  ' + r);
log('DONE');
