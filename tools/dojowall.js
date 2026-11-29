/* A DOJO WALL, DRAWN AGAINST JOLT'S COPY (2026-11-28): from points where bodies' joints crossed (`&pts=x,y,z;x,y,z`), 16 ways level and
 * the drawn face's name, its distance, its side (the face's normal against the ray: front or back) and its material's side, and Jolt's
 * own distance the same way.   PB_PORT=4760 PB_WAIT=600 sh tools/probe.sh 'evalFile&f=/tools/dojowall.js' <out> */
const Q = new URLSearchParams(location.search);
const PTS = (Q.get('pts') || '6000.39,802.02,6011.74;5996.75,800.98,6007.53;5993.14,800.54,5999.77;5990.86,801.08,6003.00').split(';').map((s) => s.split(',').map(Number));
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let k = 0; k < 300 && !b.state().introDone; k++) { try { if (!b.state().started) b.beginGame(); } catch (e) { } b.frame(3); await sleep(30); }
const R = b.ROOM_BACK.dojo; R.load(); for (let i = 0; i < 2000 && !R.ready(); i++) { b.frame(1); await sleep(30); } b.clearRoomFlags(); R.place();
for (let i = 0; i < 900 && !(b.JROOMS().dojo && b.JROOMS().dojo.ready); i++) { b.frame(1); await sleep(20); }
const T = b.THREE, nm = (o) => { let s = ''; for (let q = o, k = 0; q && k < 4; q = q.parent, k++) s += (q.name || q.type) + '<'; return s; };
for (const [x, y, z] of PTS) {
  const rows = [];
  for (let k = 0; k < 16; k += 3) {
    const a = k / 16 * Math.PI * 2, d = new T.Vector3(Math.sin(a), 0, Math.cos(a)), o = new T.Vector3(x, y, z).addScaledVector(d, -0.6);
    const h = b.worldDrawnHit(o, d, 1.5, 0); const j = b.jphRaySolidS ? b.jphRaySolidS(o.x, o.y, o.z, d.x, d.y, d.z, 1.5) : null;
    if (!h) continue;
    const n = h.hit.face ? h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld) : null, m = Array.isArray(h.hit.object.material) ? h.hit.object.material[0] : h.hit.object.material;
    rows.push(`${k}: drawn ${h.t.toFixed(3)} ${n ? (n.dot(d) < 0 ? 'front' : 'BACK') : '?'} (${m.side === 0 ? 'one-sided' : m.side === 2 ? 'both' : 'back-only'}) mesh "${h.hit.object.name}" mat "${m.name}" map "${m.map && m.map.name || (m.map && m.map.image && (m.map.image.src || '').split('/').pop()) || ''}" alphaTest ${m.alphaTest} transp ${m.transparent} op ${m.opacity} | ${nm(h.hit.object)} | jolt ${j ? (j.t ?? j).toString().slice(0, 6) : 'NONE'}`);
  }
  log(`at ${x},${y},${z}:\n   ` + rows.join('\n   '));
}
log('DONE');
