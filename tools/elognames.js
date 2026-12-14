/* EVERY ENEMY THE LOG CAN HOLD, ONE PICTURE EACH, FOR THE NAMING PAGE (2026-12-13, the owner: "show me all enemies that show up in
 * the enemy log and give me a way to rename each then save to game"). `tools/elogall.js`'s way (every kind the log would take, made
 * the log's own way, `elogEnsure`, stood in its idle), each drawn alone and logged as [IMG] <key>, then the list as MANIFEST.
 * The pictures go to tools/elog-pics/ for tools/enemy_names.html.  PB_PORT=4247 PB_WAIT=900 sh tools/probe.sh 'evalFile&f=/tools/elognames.js' <out> */
for (let i = 0; i < 100 && !b.state().started; i++) { try { b.beginGame(); } catch (e) {} await sleep(150); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = true;
const E = b.elogS, T = b.THREE, keys = [];
const add = (k) => { if (k && !keys.includes(k)) keys.push(k); };
for (const k of Object.keys(b.MUT_KINDS)) { if (E.out(k)) continue; const K = b.MUT_KINDS[k]; if (!K || !K.glb && !/^farmer/.test(k)) continue; const lk = E.kindKey(k); if (E.makeKind(lk)) add(lk); }
add('crab'); for (const k of Object.keys(E.OTHER)) add(k);
// (the log's own roster is the list — it holds the beach's mutants, on the shared mutant file, and the carried puppet, which the loop above
// leaves out; `&only=a,b` draws just those)
if (E.roster) { keys.length = 0; for (const k of E.roster()) add(k); }
{ const only = new URLSearchParams(location.search).get('only'); if (only) { const o = only.split(','); for (let i = keys.length - 1; i >= 0; i--) if (!o.includes(keys[i])) keys.splice(i, 1); } }
log('keys', keys.length, keys.join(' '));
for (const k of keys) { for (let i = 0; i < 3200 && !b.ELOG.snap[k] && b.ELOG.pend[k] !== 'fail'; i++) { try { E.ensure(k); } catch (e) { log('ensure fail', k, e.message); break; } b.frame(1); await sleep(15); } log(k, b.ELOG.snap[k] ? 'made' : 'NOT MADE ' + b.ELOG.pend[k]); }
const R = b.renderer, S = new T.Scene(); S.background = new T.Color(0x1b1d22);
S.add(new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.2)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(2, 4, 5); S.add(dl);
const W = 220, H = 260, made = keys.filter((k) => b.ELOG.snap[k]);
R.setPixelRatio(1); R.setSize(W, H, false);
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d');
for (const k of made) {
  const sn = b.ELOG.snap[k], root = sn.root; S.add(root); root.visible = true;
  if (sn.clip) { const m = new T.AnimationMixer(root.children[0] && !root.isSkinnedMesh && root.type === 'Group' && root.children.length === 1 ? root.children[0] : root); const a = m.clipAction(sn.clip); a.play(); m.update(0.6); }
  if (E.dress) E.dress(sn);   // (what the log's viewer does after its mixer: the baby's leg into its fists, the farmers' fingers round the handle)
  root.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(root), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3()), r = Math.max(sz.y, sz.x, sz.z) * 0.62 + 0.05;
  const cam = new T.PerspectiveCamera(32, W / H, 0.01, 500); cam.position.set(c.x + r * 0.9, c.y + r * 0.35, c.z + r * 2.9); cam.lookAt(c); cam.updateMatrixWorld(true);
  R.render(S, cam);
  g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, H);
  const d = cv.toDataURL('image/jpeg', 0.84).split(',')[1], n = Math.ceil(d.length / 6000);
  for (let i = 0; i < n; i++) log('[IMG] ' + k + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000));
  S.remove(root);
}
log('MANIFEST ' + JSON.stringify(keys.map((k) => ({ key: k, name: E.name(k), pic: !!b.ELOG.snap[k] }))));
log('drawn', made.length, 'of', keys.length);
