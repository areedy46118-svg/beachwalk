/* A thing held up to the sand wall (2026-12-11, the owner: "holding an item i should not have an invisible wall block it by the sandwall").
 * A beach stone picked up, you stood at your own clamp by the wall looking at it, level and down; logs how far the held thing gets toward
 * the face, then where it lands when put down.  PB_PORT=4227 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/heldwall.js' <out> */
const T = b.THREE;
let off = 0; const pn = performance.now.bind(performance); performance.now = () => pn() + off;
const adv = (n) => { for (let i = 0; i < n; i++) { off += 16.7; b.frame(1); } };
for (let i = 0; i < 200 && !(b.physProps && b.physProps.length > 3); i++) { b.frame(1); await sleep(50); }
let pool = b.physProps.filter((p) => !p.dead && p.mesh.parent && !p.floats && /rock|stone|pebble|drift|stick/i.test((p.mesh.name || '') + ' ' + (p.label || '')));
if (!pool.length) for (const p of b.physProps) if (!p.dead && p.mesh.parent && !p.floats && !p.crate && p.radius < 0.3) pool.push(p);
log('props', pool.length, pool.slice(0, 6).map((p) => p.mesh.name).join(' '));
const XB = b.CLIFF_BLOCK_XS(), cam = b.camera.position;
for (const [z, pitch, tag] of [[-30, 0, 'level'], [-30, -0.35, 'down'], [-60, -0.15, 'z-60']]) {
  const P = pool.shift(); if (!P) break;
  cam.set(XB, 1.7, z); b.camBaseY = 1.7; b.lookAt(XB + 4, 1.7 + Math.tan(pitch) * 4, z); adv(2);
  let steps = 0; const st0 = P.step.bind(P); P.step = (dt) => { steps++; P._dtl = dt; return st0(dt); };
  const tr = [];
  P.mesh.position.set(XB - 0.6, 0.9, z); P.vel.set(0, 0, 0);
  b.grabS(P); for (let i = 0; i < 240; i++) { if (i % 60 === 0) tr.push(i + ':' + P.mesh.position.x.toFixed(2) + ',' + P.mesh.position.z.toFixed(2) + ' v' + P.vel.x.toFixed(1) + ',' + P.vel.z.toFixed(1) + ' dt' + (P._dtl || 0).toFixed(3) + ' cam' + cam.x.toFixed(2) + ',' + cam.z.toFixed(2)); cam.x = XB; cam.z = z; b.lookAt(XB + 4, 1.7 + Math.tan(pitch) * 4, z); adv(1); }
  log('  trace steps', steps, tr.join(' | ')); { const d = new T.Vector3(); b.camera.getWorldDirection(d); log('  cam', b.camera.position.x.toFixed(2), b.camera.position.y.toFixed(2), 'dir', d.x.toFixed(2), d.y.toFixed(2), d.z.toFixed(2), 'holdDist', P.holdDist, 'stone at', P.mesh.position.x.toFixed(2), P.mesh.position.z.toFixed(2), 'parent', P.mesh.parent && P.mesh.parent.type, 'asleep', P.asleep, 'pinned', P.pinned, 'jb', !!P.jb); }
  const m = P.mesh.position, fx = b.cliffFaceXS ? b.cliffFaceXS(m.y, m.z) : null;
  log(tag, 'you at', cam.x.toFixed(2), '| held x', m.x.toFixed(2), 'y', m.y.toFixed(2), '| ahead of you', (m.x - cam.x).toFixed(2), 'm | face', fx === null ? '-' : fx.toFixed(2), '| held?', !!P.held);
  b.dropHeld(); adv(120);
  log('   put down at x', m.x.toFixed(2), 'y', m.y.toFixed(2), '(you', cam.x.toFixed(2) + ')');
}
log('DONE');
