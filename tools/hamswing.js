/* THE HAMMER'S SWINGS BESIDE THE MACE'S (2026-12-12, the owner: "the hammer is the wrong way look up how hammers are held and swung make
 * it seem drastically more impactfull then the mace and swing way wider"). On the open beach, dev on, each weapon in hand: a click, a
 * heavy (a full charge, level) and a full slam (the overhead), each a strip of frames through its swing with the crosshair drawn and
 * the head's place on the screen logged.   PB_PORT=4243 PB_WAIT=1500 PB_Q='&it=hammer' sh tools/probe.sh 'evalFile&f=/tools/hamswing.js' <out> */
const Q = new URLSearchParams(location.search);
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(800);
b.settings.devMode = true;
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text()); w.__clockOn();
const T = b.THREE, C = b.camera;
const its = (Q.get('it') || 'mace,hammer').split(',').map((k) => k === 'mace' ? b.maceItem : b.hammerItem);
if (its.includes(b.hammerItem)) { b.stkHammerEnsureS(); for (let i = 0; i < 100 && !b.STK_HAMMER.built; i++) await sleep(100); log('hammer built', b.STK_HAMMER.built, 'worldLen', b.STK_HAMMER.worldLen.toFixed(2)); }
const place = () => { C.position.set(6, 1.7, -60); b.camBaseY = 1.7; b.look(0, -0.08); };
const step = +(Q.get('step') || 3), W0 = 220;
const tile = (lab) => { const src = b.renderer.domElement, c = document.createElement('canvas'); c.width = W0; c.height = Math.round(W0 * src.height / src.width);
  const g = c.getContext('2d'); g.filter = 'brightness(1.5)'; g.drawImage(src, 0, 0, c.width, c.height); g.filter = 'none';
  g.fillStyle = '#ff0'; g.font = '10px monospace'; g.fillText(lab, 3, 11);
  g.strokeStyle = '#f44'; g.beginPath(); g.moveTo(c.width / 2 - 4, c.height / 2); g.lineTo(c.width / 2 + 4, c.height / 2); g.moveTo(c.width / 2, c.height / 2 - 4); g.lineTo(c.width / 2, c.height / 2 + 4); g.stroke(); return c; };
const sheet = (name, tiles, cols) => { const tw = tiles[0].width, th = tiles[0].height, c = document.createElement('canvas'); c.width = cols * tw; c.height = Math.ceil(tiles.length / cols) * th;
  const g = c.getContext('2d'); tiles.forEach((t, i) => g.drawImage(t, (i % cols) * tw, ((i / cols) | 0) * th));
  const d = c.toDataURL('image/jpeg', 0.8).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', name, i + '/' + n, d.slice(i * 8000, (i + 1) * 8000)); };
for (const it of its) {
  b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it);
  for (let i = 0; i < 60; i++) { place(); w.__adv(1); }
  const M = it.gripModel, pj = (y) => { M.updateMatrixWorld(true); const v = new T.Vector3(0, y, 0); M.localToWorld(v); v.project(b.vmCamera); return v.x.toFixed(2) + ',' + v.y.toFixed(2); };
  const tag = it === b.maceItem ? 'mace' : 'ham';
  for (const kind of (Q.get('kinds') || 'click,heavy,slam').split(',')) {
    for (let i = 0; i < 50; i++) { place(); w.__adv(1); }
    const tiles = [tile(tag + ' ' + kind + ' rest')], heads = [];
    if (kind === 'slam') { b.windOverhead = true; b.startDig(1, [0.75, 0.24, 0.45, 0.25, 0.06, -0.20]); }
    else b.startDig(kind === 'heavy' ? 1 : 0);
    const pk = [0, 0, 0, 0, 0];
    for (let f = 1; f < 150; f++) { place(); w.__adv(1); b.hamFeelS().forEach((x, i) => { pk[i] = Math.max(pk[i], x); }); if (f % step === 0) { tiles.push(tile(tag + ' ' + kind + ' f' + f)); heads.push(pj(-0.21)); } if (!(b.digT > 0) && f > 10) break; }
    log(tag, kind, 'PEAK trauma,hitstop,fovKick,slamDip,shakeBoost', pk.join(' '), 'rings', b.scene.children.filter((o) => o.isMesh && o.geometry && o.geometry.type === 'RingGeometry').length);
    log(tag, kind, 'frames', tiles.length * step, 'head', heads.join(' '));
    sheet(tag + '_' + kind, tiles, 6);
  }
}
if (Q.get('guard')) { const tl = []; for (const it of its) { b.addToInventory(it); if (b.state().equipped !== it.name) b.toggleEquip(it); for (let i = 0; i < 40; i++) { place(); w.__adv(1); }
  tl.push(tile((it === b.maceItem ? 'mace' : 'ham') + ' rest')); b.blocking = true; for (let i = 0; i < 40; i++) { place(); w.__adv(1); } tl.push(tile('guard')); b.blocking = false; for (let i = 0; i < 40; i++) { place(); w.__adv(1); } }
  sheet('guard', tl, 4); }
log('errors', JSON.stringify((w.__pbErrs || []).slice(0, 4)));
log('DONE');
