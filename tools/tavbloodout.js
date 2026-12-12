/* BLOOD OUT OF THE TAVERN'S WINDOW (2026-12-10, the owner, a still out of the window with red splats hanging over the sea: "blood should
 * not be floating like this"). In the hall: over a grid outside the walls, where a drop would stamp (`bloodFloorAt`) and whether it is
 * refused as sea (`bloodInSea`); every stamp outside that would hang over the sea is listed.
 *   PB_PORT=4227 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/tavbloodout.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 120; i++) { b.frame(1); await sleep(20); }
const X = -6000, Y = 800, Z = 12000, fy = Y + 7.72;
let out = 0, sea = 0, ground = 0, hang = [];
for (let x = -40; x <= 25; x += 1) for (let z = -45; z <= 30; z += 1) {
  if (!b.tavOutsideS(X + x, Z + z)) continue;
  out++;
  const f = b.bloodFloorAtS(X + x, Z + z, fy + 1);
  if (f === null) continue;
  if (b.bloodInSeaS(X + x, Z + z)) { sea++; continue; }
  ground++;
  if (f < Y + 2) hang.push(`${x},${z} f${(f - Y).toFixed(2)}`);
}
log('outside cells', out, 'refused as sea', sea, 'stamped on ground', ground, 'stamped low (<2 m over the hall\'s zero)', hang.length, hang.slice(0, 20).join(' | '));
log('DONE');
