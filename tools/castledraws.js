/* WHO THE DRAW CALLS ARE IN THE CASTLES (2026-11-29, the owner on Windows: "lost alot of frames in areas such as the castle just make sure
 * its smooth"). On Windows a draw costs the CPU several times a Mac's (ANGLE → Direct3D). The first castle with its fight live (`&c13=1`:
 * Castle XIII's court), 6 s in: the frame's real calls, every drawn mesh by its top-level group (and the farmers apart, by their unit),
 * how many skinned meshes are drawn though behind you (`frustumCulled` false), and the frame's cost.
 *   PB_PORT=4991 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/castledraws.js' <out> */
const Q = new URLSearchParams(location.search);
const ev = async (f) => w.eval(await (await fetch(f + '?' + Date.now())).text());
await ev('/tools/burntest.js');
if (Q.get('c13')) { await ev('/tools/c13look.js'); log('c13', await w.__c13LookBoot()); }
else { await ev('/tools/fortboot.js'); log('boot', JSON.stringify(await w.__fortBoot())); }
b.settings.devMode = true; w.__clockOn();
for (let i = 0; i < 60 * 6; i++) { b.setHp && b.setHp(4); w.__adv(1); if (i % 60 === 0) await sleep(5); }
const C = b.camera, T = b.THREE, RI = b.renderer.info;
const yaws = Q.get('yaws') ? Q.get('yaws').split(',').map(Number) : [null];
const units = new Set((b.mutants || []).map((u) => u.g));
for (const yaw of yaws) {
  if (yaw !== null) b.look(yaw, -0.05);
  w.requestAnimationFrame = () => 0;
  RI.autoReset = false; RI.reset(); const t0 = performance.now(); b.frame(1); const ms = performance.now() - t0; const calls = RI.render.calls, tris = RI.render.triangles; RI.autoReset = true;
  C.updateMatrixWorld(true); const F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse));
  const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const groups = new Map(); let behindSkinned = 0, skinnedDrawn = 0;
  b.scene.traverse((o) => {
    if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !vis(o)) return;
    let inView = true;
    if (o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (!F.intersectsSphere(s)) inView = false; }
    if (o.frustumCulled !== false && !inView) return;
    if (o.isSkinnedMesh) { skinnedDrawn++; if (!inView) behindSkinned++; }
    let top = o, unit = null; while (top.parent && top.parent !== b.scene) { if (units.has(top)) unit = top; top = top.parent; } if (units.has(top)) unit = top;
    const k = unit ? 'UNIT ' + ((b.mutants.find((u) => u.g === unit) || {}).kindName || '?').replace(/\d+$/, '#') : (top.name || top.type);
    const G = groups.get(k) || { n: 0, tri: 0 }; G.n += Array.isArray(o.material) ? o.material.length : 1;
    const g = o.geometry, tc = g ? ((g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0)) / 3) : 0; G.tri += tc * (o.isInstancedMesh ? o.count : 1); groups.set(k, G);
  });
  const rows = [...groups.entries()].sort((a, c) => c[1].n - a[1].n).slice(0, 16).map(([k, G]) => `${k} ${G.n} (${Math.round(G.tri / 1000)}k tris)`);
  log(`yaw ${yaw} | calls ${calls}, tris ${Math.round(tris / 1000)}k, frame ${ms.toFixed(1)} ms | skinned meshes drawn ${skinnedDrawn}, of them out of view ${behindSkinned}`);
  log('  ' + rows.join(' | '));
}
log('DONE');
