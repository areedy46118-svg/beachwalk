/* a log likeness's hand, close (2026-12-13, the owner: "make sure the farmers (knights 1-5) hold their weapons actually in their
 * hands better in the pose and in game too"): the log's copy of `&k=` in its log clip at `&t=`, stills round the bone `&bone=`
 * (default RightHand) from four sides at `&d=` metres; and how far the weapon's handle line passes from the fist's middle.
 *   PB_PORT=4247 PB_WAIT=150 sh tools/probe.sh 'evalFile&f=/tools/elogfist.js&k=farm_ka' <out> */
const Q = new URLSearchParams(location.search), k = Q.get('k') || 'farm_ka', E = b.elogS, T = b.THREE;
const t = +(Q.get('t') || 0.5), D = +(Q.get('d') || 0.7), boneRe = new RegExp((Q.get('bone') || 'RightHand') + '(_|$)');
let u = null;
for (let i = 0; i < 500 && !E.snap(k); i++) { E.ensure(k); const p = E.pend(k); if (p && typeof p === 'object') u = p; b.frame(1); await sleep(60); }
const S = E.snap(k); if (!S) log('no snap'); else {
  const root = S.root, R = b.renderer, SC = new T.Scene(); SC.background = new T.Color(0x1b1d22);
  SC.add(new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.6)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(2, 4, 5); SC.add(dl);
  SC.add(root); root.visible = true;
  const tgt = root.children[0] && root.type === 'Group' && root.children.length === 1 ? root.children[0] : root;
  if (Q.get('nofist')) delete S.fist;
  const m = new T.AnimationMixer(tgt); if (S.clip) { m.clipAction(S.clip).play(); m.update(t); } for (let i = 0; i < 30; i++) E.dress(S); root.updateMatrixWorld(true);
  let hand = null, tool = null, mid = null; root.traverse((o) => { if (!hand && o.isBone && boneRe.test(o.name)) hand = o; if (!mid && o.isBone && /RightHandMiddle1_/.test(o.name)) mid = o; if (!tool && o.name === 'farmTool') tool = o; });
  log('clip', S.clip && S.clip.name, 'hand', hand && hand.name, 'tool', !!tool);
  const hp = hand.getWorldPosition(new T.Vector3());
  if (tool && mid) {
    const palm = hp.clone().lerp(mid.getWorldPosition(new T.Vector3()), 0.62);
    tool.geometry.computeBoundingBox(); const bb = tool.geometry.boundingBox;
    // the handle's line: the tool's longest box axis through its box middle, in the world
    const sz = bb.getSize(new T.Vector3()), ax = sz.x > sz.y && sz.x > sz.z ? new T.Vector3(1, 0, 0) : sz.y > sz.z ? new T.Vector3(0, 1, 0) : new T.Vector3(0, 0, 1);
    const c = bb.getCenter(new T.Vector3()).applyMatrix4(tool.matrixWorld), aw = ax.transformDirection(tool.matrixWorld);
    const v = palm.clone().sub(c), off = v.clone().addScaledVector(aw, -v.dot(aw)).length();
    log('palm to handle line', (off * 100).toFixed(1), 'cm');
    const lineD = (o) => { const p = o.getWorldPosition(new T.Vector3()).sub(c); return p.addScaledVector(aw, -p.dot(aw)).length(); };
    const tips = ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].map((f) => { let x = null; root.traverse((o) => { if (!x && o.isBone && new RegExp('RightHand' + f + '(4|3)_').test(o.name)) x = o; }); return f + ' ' + (x ? (lineD(x) * 100).toFixed(1) : '-'); });
    const gw = new T.Vector3(); tool.getWorldScale(gw);
    log('fingertips to handle line cm', tips.join(' | '), '| handle half-width cm', (Math.min(sz.x, sz.y, sz.z) * gw.x * 50).toFixed(1));
  }
  const W = 260, H = 260; R.setPixelRatio(1); R.setSize(W, H, false);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g2 = cv.getContext('2d');
  [[0, 0.1, D], [D, 0.1, 0], [0, 0.1, -D], [-D, 0.1, 0]].forEach(([x, y, z], s) => {
    const cam = new T.PerspectiveCamera(34, 1, 0.01, 50); cam.position.set(hp.x + x, hp.y + y, hp.z + z); cam.lookAt(hp); cam.updateMatrixWorld(true);
    R.render(SC, cam); g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, H);
    const d = cv.toDataURL('image/jpeg', 0.88).split(',')[1], n = Math.ceil(d.length / 6000);
    for (let i = 0; i < n; i++) log('[IMG] fist_' + s + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000));
  });
}
