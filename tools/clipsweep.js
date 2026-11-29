/* CLIP SWEEP (2026-11-27, the owner: "CHECK COLLIDERS OF ALL AREAS I WANT NO MORE CLIPPING THROUGH THINGS"). One area per run
 * (`&room=`): into it the way the harness can, then a random walk by the real keys — `&legs=` legs, each a fresh heading run at for
 * 0.9 s (every third a slide, every fourth a jump), from wherever the last one ended — and every frame the body's move is laid
 * against what is DRAWN (`worldDrawnHit`, the same test thrown bodies use): from last frame's place to this one's at the knee, the
 * chest and the eye, out to the body's own radius past it. A face crossed is a clip: where, the mesh, and how. Also: a fall of
 * more than 4 m below where the area started (out of the world), and legs that moved nothing (stuck).
 *   PB_PORT=4277 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/clipsweep.js&room=fort&legs=60' <out> */
const Q = new URLSearchParams(location.search), ROOM = Q.get('room') || 'beach', LEGS = +(Q.get('legs') || 60), SEED = +(Q.get('seed') || 1);
let rs = SEED * 9301 + 49297; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true; b.fallbackLook = true;
const idle = async (n, ms = 30) => { for (let i = 0; i < n; i++) { b.frame(1); await sleep(ms); } };
const waitFor = async (f, cap = 1500) => { for (let i = 0; i < cap; i++) { let ok = false; try { ok = f(); } catch (e) {} if (ok) return true; b.frame(1); await sleep(30); } return false; };
const RB = (id) => async () => { const R = b.ROOM_BACK[id]; R.load(); await waitFor(() => R.ready()); b.clearRoomFlags(); R.place(); };
const ROOMS = {
  beach: async () => { b.tp(8, 1.7, -40); },
  pav: async () => { b.tp(8, 1.7, -1080); },
  bunker: async () => { b.tp(11, 1.7, -540); await idle(30); b.enterBunker(); await waitFor(() => !b.frozen(), 900); },
  uc: RB('uc'), cat: RB('cat'), dojo: RB('dojo'), keep: RB('keep'), tav: RB('tav'),
  fort: async () => { b.loadFort(); await waitFor(() => b.fortRdy() && b.fortWallsReady(), 400); for (let i = 0; i < 80 && !b.fortWallsReady(); i++) { b.fortWallsStep(1e9); await sleep(200); } b.placeInFort(); },
  c13: async () => { b.loadC13(); await waitFor(() => b.c13State().ready); b.placeInC13(); },
  thr: async () => { b.loadThrone(); await idle(200); b.placeInThrone(); },
  dun: async () => { b.loadDungeon(); await idle(200); b.placeInDungeon(); },
  sewer: async () => { b.loadSewer(); await waitFor(() => b.sewS().ready); b.placeInSewer(); },
  temple: async () => { b.loadTemple(); await idle(300); b.placeInTemple(); },
  whale: async () => { b.placeInWhale(); },
  isle: async () => { b.loadIsle && b.loadIsle(); await idle(150); b.placeOnIsle(); },
};
try { await ROOMS[ROOM](); } catch (e) { log('ENTER FAILED', ROOM, e && e.message); }
await idle(240, 20);
w.__clockOn();
for (let i = 0; i < 120; i++) w.__adv(1);
const C = b.camera, T = b.THREE, key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code }));
const start = C.position.clone(), y0 = b.camBaseY;
log('in', ROOM, '| at', start.x.toFixed(1), start.y.toFixed(1), start.z.toFixed(1), '| inRoom', b.inRoomS(), '| frozen', b.frozen());
const R = b.PLAYER_R || 0.3, dir = new T.Vector3(), O = new T.Vector3();
const clips = [], sinks = [], seen = new Set(); let falls = 0, stuck = 0, frames = 0, travelled = 0;
const name = (o) => { let s = ''; for (let q = o, k = 0; q && k < 4; q = q.parent, k++) s += (q.name || q.type) + (k < 3 ? '<' : ''); return s.slice(0, 70); };
for (let L = 0; L < LEGS; L++) {
  const yaw = rnd() * Math.PI * 2, mode = L % 4 === 3 ? 'jump' : L % 3 === 2 ? 'slide' : 'run';
  ['KeyW', 'ShiftLeft', 'KeyC', 'Space'].forEach((c) => key(c, false));
  if (b.state().crouching) { key('KeyC', true); w.__adv(2); key('KeyC', false); w.__adv(6); }
  const legFrom = C.position.clone();
  key('KeyW', true); key('ShiftLeft', true);
  let prev = C.position.clone(), prevFeet = b.camBaseY - 1.7;
  for (let f = 0; f < 54; f++) {
    b.look(yaw, 0);
    if (mode === 'slide' && f === 12) key('KeyC', true); if (mode === 'slide' && f === 14) key('KeyC', false);
    if (mode === 'jump' && f === 8) key('Space', true); if (mode === 'jump' && f === 11) key('Space', false);
    w.__adv(1); frames++;
    const p = C.position, feet = b.camBaseY - (b.playerEyeS ? b.playerEyeS() : 1.7);
    dir.set(p.x - prev.x, 0, p.z - prev.z); const len = dir.length();
    if (len > 1e-4 && len < 3) {
      dir.multiplyScalar(1 / len); travelled += len;
      for (const hh of [0.6, 1.1, 1.55]) {
        const y = Math.max(feet, prevFeet) + hh;
        if (y > Math.max(p.y, prev.y) + 0.15) continue;                     // (crouched or sliding: no knee-to-eye column that tall)
        O.set(prev.x, y, prev.z);
        const h = b.worldDrawnHit(O, dir, len + 0.06, 0.001);
        // (the beach's sand strip runs on under every castle and room on the shore, hidden by their floors — the known probe trap)
        const mm = h && (Array.isArray(h.hit.object.material) ? h.hit.object.material[0] : h.hit.object.material), sandy = mm && mm.map && mm.map.image && /sand-diff/.test(mm.map.image.src || mm.map.image.currentSrc || '');
        // (what it met: a FLOOR rising under the knee on a stair or a slope is a step, not a clip — the face's own normal, in the world;
        // and leaves are leaves)
        let wall = true, leafy = false;
        if (h && h.hit.face) { const n = h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld); wall = Math.abs(n.y) < 0.55; }
        if (h) { const nm = (mm && mm.name || '') + (h.hit.object.name || ''); leafy = /leaf|foliage|bush|grass|fern|ivy|vine/i.test(nm); }
        if (h && !sandy && wall && !leafy && h.hit.object !== b.sand && h.t < len) {
          const o = h.hit.object, k = name(o) + '@' + Math.round(p.x) + ',' + Math.round(p.z);
          if (!seen.has(k)) { seen.add(k); clips.push(`${mode} leg ${L} at (${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}) h ${hh} through ${name(o)} at ${h.t.toFixed(2)} of ${len.toFixed(2)} | the hit ${(h.point.y - feet).toFixed(2)} m over your feet`); }
        }
      }
    }
    { const dn = new T.Vector3(0, -1, 0), hd = b.worldDrawnHit(new T.Vector3(p.x, p.y, p.z), dn, 3.0, 0.05);
      if (hd && b.state().onGround) { const fy = p.y - hd.t, sink = fy - feet; if (sink > 0.12) { const k = 'sink@' + Math.round(p.x * 2) + ',' + Math.round(p.z * 2); if (!seen.has(k)) { seen.add(k); sinks.push(`${mode} leg ${L} at (${p.x.toFixed(1)}, ${p.z.toFixed(1)}): the drawn floor ${sink.toFixed(2)} m over your feet (${name(hd.hit.object)})`); } } } }
    prev = p.clone(); prevFeet = feet;
    if (b.camBaseY < y0 - 4) { falls++; log('FELL', ROOM, 'leg', L, 'to', b.camBaseY.toFixed(1), 'at', p.x.toFixed(1), p.z.toFixed(1)); C.position.copy(start); b.camBaseY = y0; break; }
  }
  if (C.position.distanceTo(legFrom) < 0.05) stuck++;
}
['KeyW', 'ShiftLeft', 'KeyC', 'Space'].forEach((c) => key(c, false));
log('ROOM', ROOM, '| legs', LEGS, 'frames', frames, 'walked', travelled.toFixed(0), 'm | CLIPS', clips.length, '| SUNK', sinks.length, '| falls', falls, '| legs that went nowhere', stuck);
for (const c of clips.slice(0, 40)) log('  CLIP', c);
for (const c of sinks.slice(0, 25)) log('  SINK', c);
log('DONE');
