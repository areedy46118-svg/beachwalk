/* WHICH OF THE FIRST CASTLE'S AVOID RULES REFUSES ITS STREET (2026-12-12, the owner: "put all props back in every part of the castle"):
 * `cpMap` showed most of the open street refused by `CP_SITE_DEFS.fort.avoid`. Over every open cell (0.5 m), each rule on its own:
 * the gate (8 m), the back door (5 m), the farmers' doors (3.4 m), and what is left of `avoid` after those three (the door wood and the
 * braziers, `cpFeatNear` / `fortLife`). Counts, and a map: gate red, back door orange, farm doors blue, the rest magenta, clear green.
 *   PB_PORT=4266 PB_WAIT=360 sh tools/probe.sh 'evalFile&f=/tools/cpavoid.js' <out> */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.introDone = true; b.started = true; b.loadCastleProps(); b.loadFort();
for (let i = 0; i < 1500 && !b.fortState().ready; i++) { b.frame(1); await sleep(30); } b.placeInFort();
let site = null; for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(16); site = b.CP.sites.fort; if (site && site.built) break; }
const D = b.CP_SITE_DEFS.fort, X = D.X(), Z = D.Z(), G = b.fortGeoS(), fd = b.fortDbg.farmDoors;
log('gate', G.gate.xi.toFixed(1), G.gate.zi.toFixed(1), 'door', G.door.x.toFixed(1), G.door.z.toFixed(1), 'farm doors', fd.length, 'braziers', (b.fortBraziersS() || []).length);
const W = D.walk(), sc = 6, cw = Math.ceil(W.gw * W.cell * sc), ch = Math.ceil(W.gh * W.cell * sc);
const c = w.document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
const px = (lx) => (lx - W.x0) * sc, pz = (lz) => (lz - W.z0) * sc;
const cnt = { open: 0, clear: 0, gate: 0, door: 0, farm: 0, rest: 0 };
for (let lz = W.z0; lz < W.z0 + W.gh * W.cell; lz += 0.5) for (let lx = W.x0; lx < W.x0 + W.gw * W.cell; lx += 0.5) {
  if (!D.open(X + lx, Z + lz, true)) continue; cnt.open++;
  let k = 'clear', col = '#3a5a3a';
  if (Math.hypot(lx - G.gate.xi, lz - G.gate.zi) < 8) { k = 'gate'; col = '#cc2222'; }
  else if (Math.hypot(lx - G.door.x, lz - G.door.z) < 5) { k = 'door'; col = '#ee8822'; }
  else if (fd.some((d) => Math.hypot(lx - d.cx, lz - d.cz) < 3.4)) { k = 'farm'; col = '#3366ee'; }
  else if (D.avoid(lx, lz)) { k = 'rest'; col = '#dd22cc'; }
  cnt[k]++; g.fillStyle = col; g.fillRect(px(lx), pz(lz), 0.5 * sc, 0.5 * sc);
}
log('open cells', JSON.stringify(cnt));
const d = c.toDataURL('image/jpeg', 0.85).split(',')[1], n = Math.ceil(d.length / 8000); for (let i = 0; i < n; i++) console.log('[PBIMG]', 'avoid', i + '/' + n, d.slice(i * 8000, (i + 1) * 8000));
log('DONE');
