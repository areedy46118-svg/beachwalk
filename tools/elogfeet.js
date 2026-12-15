/* the knights' feet in the log (2026-12-13, the owner: "make the knights feet flat on the ground then show it in the preview log"):
 * each farmer's log likeness in its log clip, sampled through the clip; per foot the heel (Foot), the ball (ToeBase) and the tip
 * (Toe_End) over the floor, and the sole's pitch; and a still of the feet from the side and the front.
 *   PB_PORT=4247 PB_WAIT=400 sh tools/probe.sh 'evalFile&f=/tools/elogfeet.js' <out>   (&k=farm_ka,... &nofeet=1) */
const Q = new URLSearchParams(location.search), E = b.elogS, T = b.THREE;
const keys = (Q.get('k') || 'farm_ka,farm_hd,farm_ol,farm_kn,farm_kw').split(',');
if (Q.get('nofeet')) w.__elogFeetOff = true;
const R = b.renderer, W = 300; R.setPixelRatio(1); R.setSize(W, W, false);
const cv = document.createElement('canvas'); cv.width = W; cv.height = W; const g2 = cv.getContext('2d');
const pic = (name) => { g2.drawImage(R.domElement, 0, 0, R.domElement.width, R.domElement.height, 0, 0, W, W); const d = cv.toDataURL('image/jpeg', 0.88).split(',')[1], n = Math.ceil(d.length / 6000);
  for (let i = 0; i < n; i++) log('[IMG] ' + name + ' ' + i + '/' + n + ' ' + d.slice(i * 6000, (i + 1) * 6000)); };
for (const k of keys) {
  for (let i = 0; i < 500 && !E.snap(k); i++) { E.ensure(k); b.frame(1); await sleep(60); }
  const S = E.snap(k); if (!S) { log(k, 'no snap'); continue; }
  const root = S.root, SC = new T.Scene(); SC.background = new T.Color(0x1b1d22);
  SC.add(new T.HemisphereLight(0xdfe6ff, 0x3a3028, 2.6)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(2, 4, 5); SC.add(dl);
  const floor = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ color: 0x40444c })); floor.rotation.x = -Math.PI / 2; SC.add(floor);
  SC.add(root); root.visible = true;
  const tgt = root.children[0] && root.type === 'Group' && root.children.length === 1 ? root.children[0] : root;
  const m = new T.AnimationMixer(tgt); if (S.clip) m.clipAction(S.clip).play();
  const bone = (re) => { let x = null; root.traverse((o) => { if (!x && o.isBone && re.test(o.name)) x = o; }); return x; };
  const F = { L: [bone(/LeftFoot(_|$)/), bone(/LeftToeBase(_|$)/), bone(/LeftToe_End(_|$)/)], R: [bone(/RightFoot(_|$)/), bone(/RightToeBase(_|$)/), bone(/RightToe_End(_|$)/)] };
  const wp = (o) => o.getWorldPosition(new T.Vector3());
  const rows = []; let tPrev = 0;
  const dur = S.clip ? S.clip.duration : 1;
  for (const tt of [0.6, dur * 0.33, dur * 0.66]) {
    m.update(tt - tPrev); tPrev = tt; for (let i = 0; i < 4; i++) E.dress(S); root.updateMatrixWorld(true);
    const r = [];
    for (const s of ['L', 'R']) { const [f, tb, te] = F[s]; if (!f || !tb) { r.push(s + ' -'); continue; }
      const a = wp(f), bb = wp(tb), c = te ? wp(te) : bb; const pitch = Math.atan2(c.y - a.y, Math.hypot(c.x - a.x, c.z - a.z)) * 180 / Math.PI;
      r.push(`${s} heel ${(a.y * 100).toFixed(1)} ball ${(bb.y * 100).toFixed(1)} tip ${(c.y * 100).toFixed(1)} cm, pitch ${pitch.toFixed(0)}°`); }
    rows.push(`t ${tt.toFixed(2)}: ` + r.join(' | '));
  }
  log(k, S.clip && S.clip.name, 'dur', dur.toFixed(2), 'rest pitch', S.feet ? S.feet.map((f) => (f.pitch0 * 180 / Math.PI).toFixed(0) + '°').join(' ') : 'no feet'); for (const r of rows) log('   ', r);
  // stills at the log's own moment (t 0.6)
  m.setTime(0); m.update(0.6); for (let i = 0; i < 4; i++) E.dress(S); root.updateMatrixWorld(true);
  { root.position.y = 0; root.updateMatrixWorld(true); const bx = new T.Box3().setFromObject(root, true); root.position.y -= bx.min.y; root.updateMatrixWorld(true); log('   lowest point', (bx.min.y * 100).toFixed(1), 'cm'); }
  const fc = F.L[0] && F.R[0] ? wp(F.L[0]).add(wp(F.R[0])).multiplyScalar(0.5) : new T.Vector3(0, 0.1, 0); fc.y = 0.12;
  const yaw = root.rotation.y, fw = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), sd = new T.Vector3(fw.z, 0, -fw.x);
  for (const [nm, d] of [['side', sd], ['front', fw]]) { const cam = new T.PerspectiveCamera(34, 1, 0.01, 50); cam.position.copy(fc).addScaledVector(d, 1.3).add(new T.Vector3(0, 0.12, 0)); cam.lookAt(fc); cam.updateMatrixWorld(true); R.render(SC, cam); pic(`ft_${k}_${nm}`); }
  SC.remove(root);
}
log('DONE');
