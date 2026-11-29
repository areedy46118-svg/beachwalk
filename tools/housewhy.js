/* WHY THE HOUSE'S MESHES ARE NOT MERGED (2026-11-27): every mesh under `houseWorld` sorted by what kept it out of `bakeStatic` —
 * children, an array of materials, a ghost, noBake, glass/transparent, a kept name, outside the model's root — and the merge's before/after.
 *   PB_PORT=4243 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/housewhy.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera;
for (let i = 0; i < 500 && !(b.houseWorldS() && b.houseWorldS().userData.merged); i++) { C.position.set(23, 0, -704); b.camBaseY = 1.7; b.frame(1); await sleep(10); }
const H = b.houseWorldS(), R = b.elvHouseS();
log('merged', JSON.stringify(H.userData.merged));
const why = {}, ex = {};
H.traverse((o) => { if (!o.isMesh) return; let k;
  let inRoot = false; for (let a = o; a; a = a.parent) if (a === R) inRoot = true;
  if (!inRoot) k = 'outside root (' + ((o.parent && o.parent.name) || o.parent.type) + ')';
  else if (o.isSkinnedMesh) k = 'skinned'; else if (o.isInstancedMesh) k = 'instanced';
  else if (Array.isArray(o.material)) k = 'array mats'; else if (o.children.length) k = 'has children';
  else if (o.userData.noBake) k = 'noBake'; else if (o.userData.bwGhost) k = 'ghost';
  else if (o.material && (o.material.transparent || /Glass/.test(o.material.name || ''))) k = 'glass';
  else if (/^(name0001_|name38_|name22|name56006)/.test(o.name || '')) k = 'kept name';
  else if (!o.name) k = 'merged (no name)'; else k = 'OTHER';
  why[k] = (why[k] || 0) + 1; if (!ex[k]) ex[k] = []; if (ex[k].length < 4) ex[k].push(o.name + '/' + (o.material && o.material.name)); });
log('WHY', JSON.stringify(why));
log('EX', JSON.stringify(ex));
log('DONE');
