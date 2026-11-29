/* (Castle XIII on Jolt: walk through the open arch to the throne room's door, and the court's walk old vs Jolt — 2026-11-28) */
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/c13look.js'); log('c13', JSON.stringify(await w.__c13LookBoot()));
await ev('/tools/burntest.js'); b.settings.devMode = true; b.fallbackLook = true;
for (let i = 0; i < 900 && !(b.JROOM.c13 && b.JROOM.c13.ready); i++) { b.frame(1); await sleep(20); }
log('jolt c13', JSON.stringify(b.JROOM.c13 ? { ready: b.JROOM.c13.ready, tris: b.JROOM.c13.n, dropped: b.JROOM.c13.dropped } : null), '| arch', JSON.stringify(b.c13Dbg().arch, (k, v) => typeof v === 'number' ? +v.toFixed(2) : (k === 'leaves' ? undefined : v)), '| C13', b.C13_X, b.C13_Y, b.C13_Z, '| world', b.scene.getObjectByName('castle13').position.toArray().join(','));
w.__clockOn();
const C = b.camera, A = b.c13Dbg().arch; b.openC13Arch && b.openC13Arch();
for (let i = 0; i < 200; i++) w.__adv(1);
const X = b.C13_X, Z = b.C13_Z, mx = X + A.ax + A.ux * A.L / 2, mz = Z + A.az + A.uz * A.L / 2, nx = A.ux, nz = A.uz;   // (the passage runs along u)
const res = [];
for (const mode of ['old', 'jolt']) { w.__jcharOff = mode === 'old';
for (const sgn of [1, -1]) {
  const sx = mx + nx * 3 * sgn, sz = mz + nz * 3 * sgn;
  const st = b.keepStandAtS ? null : null;
  C.position.set(sx, C.position.y, sz); for (let i = 0; i < 20; i++) w.__adv(1);
  b.look(Math.atan2(nx * sgn, nz * sgn), 0);   // facing back across (forward is (-sin, -cos))
  w.__jcWhy = {}; const p0 = C.position.clone(); for (let i = 0; i < 180; i++) { b.keys.KeyW = true; w.__adv(1); } b.keys.KeyW = false;
  const across = ((C.position.x - p0.x) * -nx + (C.position.z - p0.z) * -nz) * sgn;
  let why = ''; if (across < 4) { const O = C.position.clone(); O.y -= 0.8; const D = new b.THREE.Vector3(-nx * sgn, 0, -nz * sgn); const hs = []; for (const hh of [0.05, 0.25, 0.45, 0.7, 1.2, 1.6, 1.85]) { const O2 = C.position.clone(); O2.y = b.camBaseY - 1.7 + hh; for (const side of [-0.2, 0, 0.2]) { O2.x += -D.z * side; O2.z += D.x * side; const t2 = b.jphRayStillS(O2, D, 0.7); if (t2 !== null) hs.push(hh + '@' + side + ':' + t2.toFixed(2)); O2.x -= -D.z * side; O2.z -= D.x * side; } } const jt = b.jphRayStillS(O, D, 1.0); why = ` [rays ${hs.join(' ')}] [jolt ahead ${jt === null ? '-' : jt.toFixed(2) + ' ' + b.jphRayWhoS()} drawn ${(() => { const h = b.worldDrawnHitS(O.clone(), D, 1.0, 0); return h ? h.t.toFixed(2) + ' ' + (h.hit.object.name || '') : '-'; })()}]`; }
  if (mode === 'jolt' && sgn === 1) { const rq = w.requestAnimationFrame; w.requestAnimationFrame = () => 0; C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('c13stop', 560, 1.3); C.position.y += 3; C.position.x += nx * -0; C.lookAt(mx, C.position.y - 3.5, mz); C.updateMatrixWorld(true); b.renderer.render(b.scene, C); shot('c13stop_up', 560, 1.3); C.position.y -= 3; w.requestAnimationFrame = rq; }
  res.push(`${mode} from side ${sgn}: through ${across.toFixed(2)} m${why} why ${JSON.stringify(w.__jcWhy)}`);
}}
log('arch open', b.c13Dbg().archOpen, '|', res.join(' | '));
log('DONE');
