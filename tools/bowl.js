/* A THROWN BODY HITS THINGS (2026-11-27, the owner: "start 1" — a thrown body should hit the walls and the men it meets). On the open
 * beach (the death lab's way, `mutSpawnTest`), `&n=` runs of each:
 *   A  a man kicked over (`kickRagStart`, a jump kick's 1.5) at a line of two more behind him, 2.2 and 4.4 m on: who was hit, who
 *      went over, how far each went;
 *   B  a kick that kills (the game's own `kickMan` on a 1-point man) at a man 3 m behind: hit? over? how far the body went;
 *   C  a man kicked over at a wall (a collider set 3 m behind him): the slam's speed, the dust, his time down and the point it cost;
 *   D  the same kick with nothing behind him: his time down, for the comparison.
 *   PB_PORT=4274 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/bowl.js&n=3' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(1200);
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
const C = b.camera, Q = new URLSearchParams(location.search), N = +(Q.get('n') || 3), KIND = Q.get('k') || 'farmer1';
let X = 8, Z = -60;
for (let z = -60; z > -400; z -= 3) { let ok = true; for (let dx = -3; dx <= 3 && ok; dx += 0.5) for (let dz = -12; dz <= 4 && ok; dz += 0.5) if (b.beachGroundAt(8 + dx, z + dz) > 0.002) ok = false; if (ok) { Z = z; break; } }
w.__clockOn();
const live = [];
const clear = () => { for (const u of live) { u.g.visible = false; u.st.alive = false; if (u.rag) for (const q of u.rag.parts) { q.p.y -= 300; q.pp.y -= 300; } u.rag = null; u.kickRag = null; } live.length = 0; };
const spawn = async (x, z) => { const u = b.mutSpawnTest(x, z, KIND, 0); live.push(u); for (let i = 0; i < 600 && !(u.model && u.mixer); i++) { C.position.set(X, 1.7, Z + 4); b.camBaseY = 1.7; w.__adv(1); await sleep(10); } return u; };
const ready = (u, hp = 20) => { u.st.awake = true; u.st.cool = 99; u.st.hp = hp; u.st.block = 0; u.st.atk = -1; };
const hip = (u) => (u.rag ? (u.rag.byName['Character1_Hips'] || u.rag.parts[0]).p : u.g.position).clone();
const rows = [];
for (let k = 0; k < N; k++) {
  // A: the domino
  { clear(); const a = await spawn(X, Z), b1 = await spawn(X, Z - 2.2), b2 = await spawn(X, Z - 4.4);
    for (let i = 0; i < 30; i++) w.__adv(1); [a, b1, b2].forEach((u) => ready(u)); C.position.set(X, 1.7, Z + 1.6); b.camBaseY = 1.7; b.lookAt(X, 1.0, Z);
    const p0 = [a, b1, b2].map((u) => u.g.position.clone()), hp0 = [a, b1, b2].map((u) => u.st.hp);
    a.lastHitMine = true; const ok = b.kickRagStart(a, 0, -1, 1.5); let over = [false, false, false];
    for (let i = 0; i < 150; i++) { [a, b1, b2].forEach((u, j) => { if (u.kickRag) over[j] = true; u.st.cool = Math.max(u.st.cool, 2); }); w.__adv(1); }
    const went = [a, b1, b2].map((u, j) => Math.hypot(hip(u).x - p0[j].x, hip(u).z - p0[j].z).toFixed(2));
    rows.push(`A run ${k}: kicked over ${ok} | the two behind: hit ${[b1, b2].map((u, j) => u.st.hp < hp0[j + 1])} over ${over.slice(1)} | went ${went.join(' / ')} m | slams ${(a.rag && a.rag.slamN) || 0}`); }
  // B: a kick kill into a man
  { clear(); const a = await spawn(X, Z), b1 = await spawn(X, Z - 3.0);
    for (let i = 0; i < 30; i++) w.__adv(1); ready(a, 1); ready(b1); C.position.set(X, 1.7, Z + 1.6); b.camBaseY = 1.7; b.lookAt(X, 1.0, Z);
    const hp0 = b1.st.hp, p0 = b1.g.position.clone(); a.lastHitMine = true; b.kickDirS(0, -1); b.kickManS(a); let over = false;
    for (let i = 0; i < 150; i++) { if (b1.kickRag) over = true; b1.st.cool = Math.max(b1.st.cool, 2); w.__adv(1); }
    rows.push(`B run ${k}: the kick killed ${!a.st.alive} | the man 3 m behind: hit ${b1.st.hp < hp0} over ${over} went ${Math.hypot(hip(b1).x - p0.x, hip(b1).z - p0.z).toFixed(2)} m | the body ${a.rag ? Math.hypot(hip(a).x - X, hip(a).z - Z).toFixed(2) : '?'} m`); }
  // C, D: into a wall, and into nothing
  for (const wall of [true, false]) {
    clear(); const a = await spawn(X, Z); for (let i = 0; i < 30; i++) w.__adv(1); ready(a); C.position.set(X, 1.7, Z + 1.6); b.camBaseY = 1.7; b.lookAt(X, 1.0, Z);
    const col = { x: X, z: Z - 3.2, r: 0.9, top: 4 }; if (wall) b.rockColliders.push(col);
    const hp0 = a.st.hp; a.lastHitMine = true; w.__rwn = []; b.kickRagStart(a, 0, -1, 1.5); let down = 0, hs = 0, dmin = 99, zmax = 0;
    for (let i = 0; i < 400 && (a.kickRag || i < 5); i++) { if (a.kickRag) down = i + 1; hs = Math.max(hs, b.hitstopS()); if (a.rag) for (const q of a.rag.parts) { dmin = Math.min(dmin, Math.hypot(q.p.x - col.x, q.p.z - col.z) - q.r - col.r); zmax = Math.max(zmax, Z - q.p.z); } w.__adv(1); }
    const notes = w.__rwn.length + ' contacts, fastest ' + Math.max(0, ...w.__rwn) + ' m/s; closest a joint came to the wall face ' + dmin.toFixed(2) + ' m (negative: inside it), furthest joint ' + zmax.toFixed(2) + ' m on'; w.__rwn = null;
    if (wall) b.rockColliders.splice(b.rockColliders.indexOf(col), 1);
    const p = a.g.position;
    rows.push(`${wall ? 'C' : 'D'} run ${k}: ${wall ? 'into a wall 3.2 m on' : 'nothing behind'}: down ${(down / 60).toFixed(2)} s | slams ${(a.rag && a.rag.slamN) || a.__slam || 0} | lost ${hp0 - a.st.hp} | ended ${(Z - p.z).toFixed(2)} m on${wall ? ' (the wall face at ' + (3.2 - 0.9).toFixed(1) + ')' : ''} | biggest hold ${hs.toFixed(3)} | ${notes}`);
  }
}
for (const r of rows) log(r);
log('DONE');
