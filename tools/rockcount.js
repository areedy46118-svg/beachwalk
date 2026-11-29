/* (the beach's rock masses: how many, their vertex counts, spread along z — for Jolt bodies, 2026-11-28) */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
for (let i = 0; i < 200 && !b.rockGroupS().children.length; i++) { b.frame(1); await sleep(50); }
const G = b.rockGroupS(), T = b.THREE; G.updateMatrixWorld(true);
const bb = new T.Box3(); let n = 0, stone = 0, tall = 0, verts = 0, zmin = 1e9, zmax = -1e9; const per = {};
for (const o of G.children) { if (!o.isMesh) continue; n++; if (o.material === b.sandMatS()) continue; stone++; bb.setFromObject(o); if (bb.max.y < 0.42) continue; tall++; verts += o.geometry.attributes.position.count; const c = (bb.min.z + bb.max.z) / 2; zmin = Math.min(zmin, c); zmax = Math.max(zmax, c); const k = Math.floor(c / 50); per[k] = (per[k] || 0) + 1; }
const cols = b.rockCollidersS ? b.rockCollidersS().length : '?';
log('meshes', n, 'stone', stone, 'standing (top > 0.42)', tall, 'verts each avg', (verts / Math.max(1, tall)).toFixed(0), 'z', zmin.toFixed(0), '..', zmax.toFixed(0), '| per 50 m', JSON.stringify(per));
log('DONE');
