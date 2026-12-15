/* WHERE ARE THE CASTLE PROPS (2026-12-12, the owner: "add the castle props where are they"). Each castle loaded and stood in (`&site=fort`,
 * `c13`, `thr`), then for its site: built, how many props, its group shown and every ancestor shown, how many props have a drawn
 * instance (an instanced mesh visible, `count` past it, its matrix not zeroed) and where the first few stand against you; then a
 * still from where you stand, turned to the nearest prop.
 *   PB_PORT=4266 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/cpwhere.js&site=fort' <out> */
const Q = new URLSearchParams(location.search), id = Q.get('site') || 'fort', T = b.THREE;
b.settings.devMode = true;
for (let i = 0; i < 400 && !(b.state && b.state().started); i++) { b.frame(1); await sleep(30); }
b.introDone = true; b.started = true; b.loadCastleProps();
if (id === 'fort') { b.loadFort(); for (let i = 0; i < 1500 && !b.fortState().ready; i++) { b.frame(1); await sleep(30); } b.placeInFort(); }
if (id === 'c13') { b.loadFort(); b.loadC13(); for (let i = 0; i < 2000 && !b.c13State().ready; i++) { b.frame(1); await sleep(30); } b.placeInC13(); }
if (id === 'thr') { b.loadFort(); b.loadC13(); b.startThrone && b.startThrone(); for (let i = 0; i < 2000 && !b.c13Dbg().thrReady; i++) { b.frame(1); await sleep(30); } b.placeInThrone(); }
let site = null; for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(16); site = b.CP.sites[id]; if (site && site.built) break; }
for (let i = 0; i < 400; i++) { b.frame(1); await sleep(16); }   // (a few seconds in the place: the show step, `showBy`, Jolt)
if (!site) { log('NO SITE', id, 'sites', Object.keys(b.CP.sites).join(',')); log('DONE'); }
else {
  const G = site.group; let anc = true; for (let o = G; o; o = o.parent) if (!o.visible) { anc = false; log('hidden ancestor', o.name || o.type); }
  let drawn = 0, inst = 0, near = [];
  const C = b.camera.position, M = new T.Matrix4(), s = new T.Vector3();
  for (const P of site.props) {
    let ok = false;
    if (P.inst) for (const { im, i } of P.inst) { inst++; let v = true; for (let o = im; o; o = o.parent) if (!o.visible) v = false; im.getMatrixAt(i, M); s.setFromMatrixScale(M); if (v && i < im.count && s.length() > 1e-3) ok = true; }
    if (ok) drawn++;
    near.push([Math.hypot(P.x - C.x, P.z - C.z), P]);
  }
  near.sort((a, b2) => a[0] - b2[0]);
  log(id, 'built', !!site.built, 'props', site.props.length, 'scenes', (site.placed || []).length, '| group', !!G, G && G.visible, 'ancestors shown', anc, 'in scene', !!(G && (() => { let o = G; while (o.parent) o = o.parent; return o === b.scene; })()),
    '| props with a drawn instance', drawn, 'of', site.props.length, '(instances', inst + ')', '| jMade', !!site.jMade, '| dead', site.props.filter((P) => P.dead).length);
  log('nearest', near.slice(0, 8).map(([d, P]) => P.kind.name + ' ' + d.toFixed(1) + 'm y' + (P.y - C.y).toFixed(1)).join(', '));
  if (near.length) { const P = near[0][1]; b.lookAt(P.x, P.y + 0.5, P.z); }
  w.requestAnimationFrame = () => 0; b.renderer.render(b.scene, b.camera);
  const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * src.height / src.width);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', 'cp_' + id, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
  log('DONE');
}
