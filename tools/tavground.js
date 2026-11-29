/* WHAT IS UNDER THE TAVERN WINDOW (2026-11-27): the ground a body lands on (`tavOutFloor`) out from the wall along the window's middle
 * and 1.5 m either side — its height under the hall's floor, and rock or sea.
 *   PB_PORT=4243 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/tavground.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
const W = b.TAV_WINS, X = -6000, Z = 12000, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, 810), fl = typeof fl0 === 'number' ? fl0 : fl0.f;
for (const dx of [-1.5, 0, 1.5]) { const row = [];
  for (let d = 0.2; d <= 16; d += 0.6) { const z = Z + W.edge - d, x = X + W.cx + dx, g = b.tavOutFloorS(x, z, fl); row.push(d.toFixed(1) + ':' + (g - fl).toFixed(1) + (b.TAV_YARDS.sea ? 'S' : 'R')); }
  log('OUT x' + dx, row.join(' ')); }
log('DONE');
