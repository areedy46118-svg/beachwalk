/* WHO THE DRAW CALLS ARE (2026-11-27, the Windows lag at Elvedor's): from `&at=x,z,yaw` (default the lot's gate looking up the yard),
 * every mesh drawn this frame (visible all the way up, in the view, not culled) counted under its top-level group under the scene,
 * with its triangles and how many materials, heaviest first; and the frame's own calls.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/drawwho.js&at=23,-704,-1.57' <out> */
const q = new URLSearchParams(location.search), AT = (q.get('at') || '23,-704,-1.57').split(',').map(Number);
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera, T = b.THREE, RI = b.renderer.info;
for (let i = 0; i < 400; i++) { C.position.set(AT[0], 0, AT[1]); b.camBaseY = 1.7; b.look(AT[2], -0.05); b.frame(1); await sleep(5); }
w.requestAnimationFrame = () => 0;
RI.autoReset = false; RI.reset(); b.frame(1); const calls = RI.render.calls, tris = RI.render.triangles;
C.updateMatrixWorld(true); const F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse));
const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const groups = new Map();
b.scene.traverse((o) => {
  if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !vis(o)) return;
  if (o.frustumCulled !== false && o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (!F.intersectsSphere(s)) return; }
  let top = o; while (top.parent && top.parent !== b.scene) top = top.parent;
  const k = (top.name || top.type) + (top.userData && top.userData.tag ? ':' + top.userData.tag : '');
  const G = groups.get(k) || { n: 0, tri: 0, inst: 0, mats: new Set() }; G.n += Array.isArray(o.material) ? o.material.length : 1;
  const g = o.geometry, tc = g ? ((g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0)) / 3) : 0; G.tri += tc * (o.isInstancedMesh ? o.count : 1); if (o.isInstancedMesh) G.inst++;
  G.mats.add(Array.isArray(o.material) ? o.material.map((m) => m.uuid).join() : o.material && o.material.uuid); groups.set(k, G);
});
const rows = [...groups.entries()].sort((a, c) => c[1].n - a[1].n).slice(0, 22).map(([k, G]) => `${k} ${G.n} meshes ${Math.round(G.tri / 1000)}k tris ${G.mats.size} mats${G.inst ? ' inst ' + G.inst : ''}`);
log('AT', AT.join(','), '| frame calls', calls, 'tris', Math.round(tris / 1000) + 'k');
log('DRAWN\n' + rows.join('\n'));
log('DONE');
