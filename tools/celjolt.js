/* What the cellar's Jolt copy is made of (2026-12-14, the cellar's lag: a Jolt step of 80 pieces was 14 ms, up to 114). Its triangle
 * count, the meshes that went into it by top group with their triangles, and how much of it is the hung puppets.
 *   PB_PORT=4266 PB_WAIT=500 sh tools/probe.sh 'evalFile&f=/tools/celjolt.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const C = b.camera; b.elvLandSet(true); C.position.set(b.HOUSE_X + 7.5, b.HOUSE_Y + 1.9, b.HOUSE_Z); b.camBaseY = C.position.y;
for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(15); const s = b.celS(), p = b.cpS(); if (s.out && s.ready && p.models === 8 && p.ready === 8 && i > 60) break; }
b.startCellar(1);
for (let i = 0; i < 400 && (b.celS().celBusy || !b.celS().inCel); i++) { b.frame(1); await sleep(10); }
for (let i = 0; i < 200 && !(b.jroomS().cel && b.jroomS().cel.ready); i++) { b.frame(1); await sleep(20); }
const R = b.jroomS().cel; log('JROOM.cel ready', R && R.ready, 'triangles', R && R.n, 'bodies', R && R.bodies.length, 'ms', R && R.ms && R.ms.toFixed(0));
const W = b.celWorldS(), by = {}; let pup = 0;
W.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || !o.visible || !o.geometry) return; for (let a = o.parent; a && a !== W; a = a.parent) if (!a.visible) return;
  const n = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; let t = o, inP = false; for (let a = o; a && a !== W; a = a.parent) { if (a.name === 'cpTurn') inP = true; t = a; }
  if (inP) pup += n; const k = (inP ? 'PUPPET ' : '') + (t.name || t.type); by[k] = (by[k] || 0) + n; });
log('drawn meshes under the cellar by top group (triangles):', Object.entries(by).sort((a, c) => c[1] - a[1]).slice(0, 14).map(([k, v]) => k + ' ' + v).join(' | '), '| in puppets', pup);
log('DONE');
