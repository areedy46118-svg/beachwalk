/* THE GUN AGAINST THE SCOURGER (2026-12-13, the owner: "THE GUN JUST DIDNT EFFECT THE FINAL BOSS WHEN I SHOT HIM FIRST IN THE FIGHT IT
 * SHOULD HIT BUT HE SHOULD BLOCK SOME"). The temple, his descent, the fight on; the .44 (then the shotgun) fired at his chest from 7 m
 * the moment the fight starts and every 0.9 s after: per shot, what the trace meets (`magTrace`: the foe? which?), whether his
 * drawn body is struck, his puppet flag, his mode, and his health before and after.
 *   PB_PORT=4247 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/kinggun.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const Q = new URLSearchParams(location.search);
b.settings.devMode = false;
const errs = []; const oe = w.console.error.bind(w.console); w.console.error = (...a) => { errs.push(String(a[0]).slice(0, 200)); oe(...a); };
w.addEventListener('error', (e) => errs.push('uncaught ' + e.message + ' ' + (e.error && e.error.stack ? e.error.stack.split('\n')[1] : '')));
for (let i = 0; i < 300 && !b.state; i++) await sleep(50);
b.devTeleportTemple();
for (let i = 0; i < 900 && !(b.tmpS().ready && b.tmpS().room !== undefined && b.KING.u && b.KING.u.ready); i++) { b.frame(1); await sleep(50); }
log('in the temple', b.tmpS().ready, 'king made', !!b.KING.u, 'ready', !!(b.KING.u && b.KING.u.ready), JSON.stringify(b.kingS()));
const u = b.KING.u; if (!u) { log('NO KING'); throw 0; }
log('clips', Object.keys(u.clips).join(' '));
log('swings', Object.keys(u.atk).map((k) => k + ' w' + u.atk[k].wind.toFixed(2) + ' more ' + (u.atk[k].moreT ? u.atk[k].moreT.map((x) => x.toFixed(2)).join('/') : '-')).join(' | '));
w.__clockOn();
const C0 = 0; const C = b.camera, T = b.THREE, X = b.TMP_X, Y = b.TMP_Y, Z = b.TMP_Z, F = b.tmpFloorAt(0, 0);
const tiles = [];
const grab = (lab) => { b.renderer.render(b.scene, C); const src = b.renderer.domElement, c = w.document.createElement('canvas'); c.width = 400; c.height = Math.round(400 * src.height / src.width); const g = c.getContext('2d'); g.filter = src.style.filter || 'none'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none';   /* (the canvas's own CSS filter, the fight's black and white, drawn in) */ g.fillStyle = '#ff0'; g.font = '12px monospace'; g.fillText(lab, 6, 15); tiles.push(c); };
C.position.set(X - 26, Y + F + 1.7, Z); b.lookAt(X, Y + F + 2, Z); w.__adv(2);
let started = -1;
for (let f = 1; f <= 60 * 14; f++) {
  w.__adv(1);
  const s = b.kingS();
  if (started < 0 && s.cut >= 0) { started = f; log('he comes at frame', f); }
  if (started > 0 && [30, 80, 140, 260, 420, 540, 560, 600].includes(f - started)) grab(`t ${((f - started) / 60).toFixed(1)} y ${(u.g.position.y - Y - F).toFixed(1)} vis ${u.g.visible ? 1 : 0} mist ${b.KFX.mistK.toFixed(2)}`);
  if (started > 0 && s.mode === 'fight') { log('fight on at', ((f - started) / 60).toFixed(2), 's; feet', (u.g.position.y - Y - F).toFixed(2), 'cur', u.cur && u.cur.getClip().name); break; }
}

const shoot = async (gun, n) => {
  const it = gun === 'sg' ? b.shotgunItem : b.magnumItem;
  if (!b.inventory.includes(it)) b.addToInventory(it, true);
  if (b.state().equipped !== it.name) b.toggleEquip(it);
  for (let i = 0; i < 40; i++) w.__adv(1);
  const out = [];
  for (let k = 0; k < n; k++) {
    if (gun === 'sg') { b.sgCh = [1, 1]; } else b.magAmmo = 6;
    const p = u.g.position, yw = Math.atan2(C.position.x - p.x, C.position.z - p.z);
    // you 7 m off him, on his line, at the floor
    C.position.set(p.x + Math.sin(yw) * 7, C.position.y, p.z + Math.cos(yw) * 7);
    const bb = new T.Box3().setFromObject(u.model); u.model.updateMatrixWorld(true);
    let sp = null; u.model.traverse((o) => { if (!sp && o.isBone && /Spine2$|Spine1$|chest/i.test(o.name)) sp = o; });
    const mid = sp ? sp.getWorldPosition(new T.Vector3()) : bb.getCenter(new T.Vector3());
    b.lookAt(mid.x, mid.y, mid.z); w.__adv(1); b.lookAt(mid.x, mid.y, mid.z);
    const d = new T.Vector3(); C.getWorldDirection(d);
    const h = b.magTrace(d), hp0 = u.st.hp;
    const pz = u.st.puppet, md = b.KING.mode, atk = u.st.atk >= 0 ? u.st.swing : '-';
    if (gun === 'sg') b.sgFire ? b.sgFire() : b.magFire(); else b.magFire();
    for (let i = 0; i < 4; i++) w.__adv(1);
    out.push(`${k}: mode ${md} ${atk} puppet ${pz} | trace ${h ? h.kind + (h.u === u ? ' HIM' : h.u ? ' other' : '') + ' at ' + h.t.toFixed(1) : 'nothing'} | hp ${hp0} -> ${u.st.hp} | box ${bb.min.y.toFixed(1)}..${bb.max.y.toFixed(1)}`);
    for (let i = 0; i < 50; i++) { w.__adv(1); if (b.state().hp < 3) b.heal(); }
  }
  for (const o of out) log(gun, o);
};
await shoot('mag', 12);
await shoot('sg', 6);
log('struck in his own moves', u.kgMoveHits || 0, '| guarded there', u.kgGuarded || 0);
log('errors', errs.length, errs.slice(0, 3).join(' || '));
log('DONE');
