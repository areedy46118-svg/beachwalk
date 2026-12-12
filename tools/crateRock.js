/* A stone thrown at a crate (2026-12-11, the owner: "throwing a rock at a crate should break it"). A loose stone off the beach,
 * thrown as `throwHeld` throws (16 m/s along your look, +2.2 up) from 3-6 m at the first crate, low and high; logs if it broke.
 *   PB_PORT=4227 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/crateRock.js' <out>      (&d=4 the distance) */
const Q = new URLSearchParams(location.search), T = b.THREE;
b.settings.devMode = true;
for (let i = 0; i < 200 && !(b.crates && b.crates.length); i++) { b.frame(1); await sleep(50); }
const rockish = (p) => !p.dead && !p.onImpact && p.mesh.parent && !p.floats && /rock|stone|pebble/i.test((p.mesh.name || '') + ' ' + (p.label || ''));
let pool = b.physProps.filter(rockish);
log('crates', b.crates.length, 'stones', pool.length, 'props', b.physProps.length, 'names', [...new Set(b.physProps.map((p) => p.mesh.name))].slice(0, 30).join(' '));
if (!pool.length) pool = b.physProps.filter((p) => !p.dead && !p.onImpact && p.mesh.parent && p.radius < 0.25);
const res = [];
const CASES = [[+(Q.get('d') || 4), 0.35, 'low'], [5, 0.6, 'mid'], [3, 0.2, 'near'], [6, 0.5, 'far'], [4, 0.75, 'lid']].filter((c) => !Q.get('only') || c[2] === Q.get('only'));
for (const [d, aimY, tag] of CASES) {
  const c = b.crates.find((x) => !x.broken && x.group.visible && x.group.parent); if (!c) { log('no crate left'); break; }
  const P = pool.shift(); if (!P) { log('no stone'); break; }
  const cam = b.camera.position, ang = 0.7;
  cam.set(c.x + Math.sin(ang) * d, 1.7, c.z + Math.cos(ang) * d); b.camBaseY = 1.7;
  b.lookAt(c.x, aimY, c.z); b.frame(2);
  const dir = new T.Vector3(); b.camera.getWorldDirection(dir);
  P.mesh.position.copy(cam).addScaledVector(dir, 0.6); P.mesh.position.y -= 0.2;
  P.held = false; P.thrown = true; P.everHeld = true; P.asleep = false; if (P.wake) P.wake();
  P.vel.copy(dir).multiplyScalar(16 * (P.throwK || 1)).add(new T.Vector3(0, 2.2, 0));
  let calls = 0, maxSp = 0; const hp0 = P.hitProps.bind(P); P.hitProps = (sp) => { calls++; maxSp = Math.max(maxSp, sp); return hp0(sp); };
  let minD = 99, broke = false, vAt = 0;
  for (let i = 0; i < 90; i++) { b.frame(1); const m = P.mesh.position, dd = Math.hypot(m.x - c.x, m.z - c.z); if (dd < minD) { minD = dd; vAt = P.vel.length(); const g = c.group.position, A = -c.group.rotation.y, dx = m.x - g.x, dz = m.z - g.z; w.__crDbg = 'g ' + g.x.toFixed(2) + ',' + g.y.toFixed(2) + ',' + g.z.toFixed(2) + ' rotY ' + c.group.rotation.y.toFixed(2) + ' W ' + c.W + ' p ' + m.x.toFixed(2) + ',' + m.y.toFixed(2) + ',' + m.z.toFixed(2) + ' ly ' + (m.y - g.y).toFixed(2) + ' vis ' + c.group.visible + ' par ' + (c.group.parent === b.scene) + ' same ' + (b.crates === w.__bw.crates) + ' broken ' + c.broken + ' parentP ' + (P.mesh.parent && P.mesh.parent.type); } if (c.broken) { broke = true; break; } if (i % 6 === 0) await sleep(2); }
  res.push(tag + ':' + (broke ? 'BROKE' : 'no') + ' nearest ' + minD.toFixed(2) + ' m at ' + vAt.toFixed(1) + ' m/s, y ' + P.mesh.position.y.toFixed(2) + (P.jb ? ' jolt' : '') + ' | hitProps calls ' + calls + ' max ' + maxSp.toFixed(1) + ' parentScene ' + (P.mesh.parent === b.scene) + ' settling ' + (b.propSettlingS ? b.propSettlingS() : '?') + ' everHeld ' + P.everHeld);
  log('  dbg', w.__crDbg); log(tag, 'd', d, 'stone', P.mesh.name, 'r', P.radius.toFixed(2), '→', res[res.length - 1]);
}
log('CRATE ROCK:', res.filter((s) => s.includes('BROKE')).length + '/' + res.length, 'broke');
log('DONE');
