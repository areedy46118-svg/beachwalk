/* THE GARGOYLES' COURT, 2026-11-29: "i need brazziers in the gargoyle section with good placement put 3 or 4 … make gargoyles able to
 * attack you in the cubby as well". Castle XIII: the braziers within 12 m of the locked arch door (where, how far apart); then the four
 * woken, and you stood in the cubby 25 s (dev mode: a hit lands, you live): their dives and the hits that reached you, with
 * `&off=1` the old way (`__gargCubbyOff`).   PB_PORT=4923 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/gargcubby.js' <out> */
const Q = new URLSearchParams(location.search);
w.eval(await (await fetch('/tools/c13look.js?' + Date.now())).text());
log('c13', await w.__c13LookBoot());
if (Q.get('off')) w.__gargCubbyOff = true;
const C = b.camera;
for (let i = 0; i < 400 && !(b.gargDoorS() && b.gargDoorS().models === b.gargDoorS().n && b.gargDoorS().n); i++) { w.__c13Adv(1); await sleep(15); }
let D = b.gargDoorS();
for (let i = 0; i < 200 && !(b.siteBraziersS().c13 && b.siteBraziersS().c13.length); i++) { w.__c13Adv(1); await sleep(10); }
const BZ = (b.siteBraziersS().c13 || []).map((B) => { const p = B.g.getWorldPosition(new b.THREE.Vector3()); return [p.x, p.z, Math.hypot(p.x - D.x, p.z - D.z)]; });
const near = BZ.filter((q) => q[2] <= 12.01).sort((a, c) => a[2] - c[2]);
let minSep = 99; for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) minSep = Math.min(minSep, Math.hypot(near[i][0] - near[j][0], near[i][1] - near[j][1]));
log(`braziers in Castle XIII ${BZ.length}; within 12 m of the gargoyles' door ${near.length}: ${near.map((q) => q[2].toFixed(1) + ' m').join(', ')} | nearest pair ${minSep.toFixed(1)} m apart`);
// wake them at the door
const y = C.position.y; { const ox = C.position.x - D.x, oz = C.position.z - D.z, L = Math.hypot(ox, oz) || 1; C.position.set(D.x + ox / L * 4.0, y, D.z + oz / L * 4.0); b.camBaseY = y; }
for (let i = 0; i < 200 && b.gargDoorS().phase !== 1; i++) w.__c13Adv(1);
log('woken: phase ' + b.gargDoorS().phase);
for (let i = 0; i < 120; i++) w.__c13Adv(1);
// into the cubby: on its floor, facing out of its mouth
const K = b.gargCubbyS().K, fx = b.C13_X + K.lx + K.nx * K.d * 0.45, fz = b.C13_Z + K.lz + K.nz * K.d * 0.45, fy = b.C13_Y + K.ly;
b.settings.devMode = true;
let hits = 0, dives = 0, inN = 0; const was = {}, trace = [];
for (let i = 0; i < 60 * 25; i++) {
  C.position.set(fx, fy + 1.7, fz); b.camBaseY = fy + 1.7; b.look(Math.atan2(-K.nx, -K.nz), 0);
  b.setHp(4); w.__c13Adv(1); if (b.hpS() < 4) hits++;
  if (b.gargCubbyS().has(C.position)) inN++;
  if (i % 30 === 0) { const L = (q) => { const dx = q.x - (b.C13_X + K.lx), dz = q.z - (b.C13_Z + K.lz); return `[x ${(dx * K.nz - dz * K.nx).toFixed(1)} out ${(dx * K.nx + dz * K.nz).toFixed(1)} up ${(q.y - fy).toFixed(1)}]`; };
    trace.push(`t${(i / 60).toFixed(1)} ` + b.GARG.units.filter((u) => u.st.alive && u.gp && u.gp.mode !== 'ring').map((u) => `${u.gp.mode}${L(u.g.position)} t${u.gp.t.toFixed(1)}`).join(' ')); }
  for (const u of b.GARG.units) { const m = u.gp && u.gp.mode; if (m === 'lunge' && was[u.saveKey || u.kindName] !== 'lunge') dives++; was[u.saveKey || u.kindName] = m; }
}
log(`in the cubby ${inN} of 1500 frames | dives at you ${dives} | hits that reached you ${hits} | ${Q.get('off') ? 'OLD WAY' : 'new'} | modes now ${b.GARG.units.map((u) => u.gp && u.gp.mode).join(',')}`);
for (let k = 0; k < trace.length; k += 5) log('  ' + trace.slice(k, k + 5).join(' | '));
log(`CUBBY ATTACKS: ${hits}`);
log('DONE');
