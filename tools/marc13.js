/* "THE MARIONETTES LEGS GO THROUGH THE GROUND AND HE GLITCHED THROUGH THE WALL IN THE CASTLE … WHEN FIGHTING THE GARGOYLES" (2026-11-29).
 * Castle XIII, him following you (`marRestore('with')`): you walk the court to the gargoyles' door and they come down; 40 s on the game's
 * clock. Every frame: his feet against the drawn paving under him (a Jolt ray onto the room's body), and any step of his that crossed a
 * wall at his knee or chest.   PB_PORT=4939 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/marc13.js' <out> */
w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text());
log('c13', await w.__c13LookBoot());
const C = b.camera;
for (let i = 0; i < 400 && !(b.gargDoorS() && b.gargDoorS().models === b.gargDoorS().n && b.gargDoorS().n); i++) { w.__c13Adv(1); await sleep(15); }
b.settings.devMode = true;
b.setCelWash(2); b.marRestore('with');
for (let i = 0; i < 400 && !(b.MAR.u && b.MAR.u.model && !b.MAR.u.marPend); i++) { w.__c13Adv(1); await sleep(20); }
const M = b.MAR.u; if (!M) { log('no marionette'); log('DONE'); throw 0; }
const D = b.gargDoorS(), y0 = C.position.y, s0 = C.position.clone(); { const ox = s0.x - D.x, oz = s0.z - D.z, L = Math.hypot(ox, oz) || 1; D.ex = D.x + ox / L * 4.0; D.ez = D.z + oz / L * 4.0; }
let sunk = 0, worst = 0, walls = 0, frames = 0; const S = b.C13_SITE; let last = M.g.position.clone(); const ex = [];
for (let i = 0; i < 60 * 40; i++) {
  const k = Math.min(1, i / (60 * 10)), tx = s0.x + (D.ex - s0.x) * k, tz = s0.z + (D.ez - s0.z) * k;
  C.position.x += (tx - C.position.x) * 0.05; C.position.z += (tz - C.position.z) * 0.05; b.setHp(4);
  w.__c13Adv(1); frames++;
  const p = M.g.position;
  if (M.st.alive && M.g.visible) {
    const f = b.jphRayStillS ? b.jphRayStillS({ x: p.x, y: p.y + 1.5, z: p.z }, { x: 0, y: -1, z: 0 }, 3) : null;
    if (f !== null) { const fl = p.y + 1.5 - f, s = fl - p.y; if (s > 0.12) { sunk++; worst = Math.max(worst, s); if (ex.length < 6) ex.push(`f${i} feet ${s.toFixed(2)} m under what the ray met | his y ${(p.y - b.C13_Y).toFixed(2)} grid ${((b.c13CourtAtS(p.x, p.z) ?? NaN) - b.C13_Y).toFixed(2)} marFloor ${((b.marFloorAtS(p.x, p.z, p.y) ?? NaN) - b.C13_Y).toFixed(2)} ray-floor ${(fl - b.C13_Y).toFixed(2)} | foe ${M.st.foe ? M.st.foe.kindName : '-'} atk ${M.st.atk} | MAR ${b.MAR.st} place ${b.marPlaceS ? b.marPlaceS() : '?'}`); } }
    if (b.keepHitsWall(last.x, last.z, p.x, p.z, p.y + 0.5, S) || b.keepHitsWall(last.x, last.z, p.x, p.z, p.y + 1.2, S)) { walls++; if (ex.length < 8) ex.push(`f${i} through a wall (${last.x.toFixed(1)},${last.z.toFixed(1)}) → (${p.x.toFixed(1)},${p.z.toFixed(1)})`); }
  }
  last.copy(p);
}
log(`${frames} frames | gargoyles ${b.gargDoorS().phase === 1 ? 'down and fighting' : 'phase ' + b.gargDoorS().phase} | his feet under the paving ${sunk} frames, worst ${worst.toFixed(2)} m | steps through a wall ${walls}`);
for (const e of ex) log('  ' + e);
log(`MARIONETTE IN XIII: sunk ${sunk}, walls ${walls}`);
log('DONE');
