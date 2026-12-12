/* THE STRONG KNIGHT'S MAUL, ALONE (2026-12-12): built out of his model's file (`stkHammerEnsure`) and drawn on its own in front of a
 * grey card — its length up the frame as the hand's frame has it (`stkHammerShape`: the end it calls the head DOWN), lit from the front
 * — so which end is the head is SEEN, not guessed; and its width along its length, in tenths, measured.
 *   PB_PORT=4243 PB_WAIT=1500 sh tools/probe.sh 'evalFile&f=/tools/hammershape.js' <out> */
const T = b.TB3;
b.stkHammerEnsureS();
for (let i = 0; i < 200 && !b.STK_HAMMER.built; i++) await sleep(100);
log('built', b.STK_HAMMER.built, 'worldLen', b.STK_HAMMER.worldLen.toFixed(2));
const sh = b.stkHammerShapeS(1.0);
const S = new T.Scene(); S.background = new T.Color(0x808080);
S.add(new T.AmbientLight(0xffffff, 1.2)); const d = new T.DirectionalLight(0xffffff, 2.2); d.position.set(1, 2, 3); S.add(d);
S.add(sh); sh.updateMatrixWorld(true);
// its width by tenths of its length, bottom (the end called the head) to top
const P = []; sh.traverse((o) => { if (o.isMesh) { const A = o.geometry.attributes.position, v = new T.Vector3(); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld); P.push(v.clone()); } } });
const wid = Array(10).fill(0); for (const v of P) { const k = Math.min(9, Math.max(0, Math.floor((v.y + 0.5) * 10))); wid[k] = Math.max(wid[k], Math.hypot(v.x, v.z)); }
log('width by tenth, from the end called the head (bottom) up:', wid.map((x) => x.toFixed(3)).join(' '));
const r = b.renderer, cam = new T.PerspectiveCamera(30, r.domElement.width / r.domElement.height, 0.05, 20);
const hshot = (name, x, z) => { cam.position.set(x, 0, z); cam.lookAt(0, 0, 0); r.render(S, cam);
  const src = r.domElement, c = document.createElement('canvas'); c.width = 480; c.height = Math.round(480 * src.height / src.width); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const dd = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(dd.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, dd.slice(i * 8000, (i + 1) * 8000)); };
window.requestAnimationFrame = () => 0;
shot('m_front', 0, 2.6); shot('m_side', 2.6, 0.01);
log('DONE');
