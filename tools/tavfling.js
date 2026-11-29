/* WHAT THROWS THE BODY OUT OFF THE KEEP'S FACE (2026-11-27): the man at the tavern's railing kicked out (`kickManS`), then every frame from
 * 1.0 to 2.4 s: his hips (hall-local), their speed along z, how far under the hall's floor, the floor the ragdoll gives his hips and his
 * lowest part, which parts are on their floor, and the ragdoll's wall hit.
 *   PB_PORT=4243 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/tavfling.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
const RB = b.ROOM_BACK.tav; RB.load(); for (let i = 0; i < 400 && !RB.ready(); i++) { b.frame(2); await sleep(50); }
b.clearRoomFlags(); RB.place(); for (let i = 0; i < 90; i++) { b.frame(1); await sleep(20); }
for (let i = 0; i < 400 && !(b.tavLookoutS() && b.tavLookoutS().model && b.tavLookoutS().clips); i++) { b.frame(1); await sleep(40); }
for (let i = 0; i < 600 && !b.TAV_YARDS.on; i++) { b.frame(1); await sleep(40); }
const u = b.tavLookoutS(); b.settings.devMode = true; w.__clockOn();
const C = b.camera, X = -6000, Z = 12000, fl0 = b.tavInfoS().floor(X - 1.4, Z - 10, 810), fl = typeof fl0 === 'number' ? fl0 : fl0.f;
for (let i = 0; i < 30; i++) w.__adv(1);
C.position.set(u.g.position.x, fl + 1.7, u.g.position.z + 1.3); b.camBaseY = C.position.y; b.look(0, 0); for (let i = 0; i < 4; i++) w.__adv(1);
b.kickDirS(0, -1); b.kickManS(u); w.__rdbgU = u; w.__rdbg = [];
const rows = [];
for (let f = 0; f < 150; f++) { w.__adv(1); const r = u.rag; if (!r) continue; const H = r.byName['Character1_Hips'] || r.parts[0];
  if (f >= 55 && f <= 145 && f % 2 === 0) { const lo = r.parts.reduce((a, q) => q.p.y < a.p.y ? q : a, r.parts[0]); const onF = r.parts.filter((q) => q.floor !== undefined && q.p.y - (q.r || 0.1) <= q.floor + 0.05).length;
    const cm = r.parts.reduce((a, q) => a + (q.p.z - q.pp.z), 0) / r.parts.length * 180, cmy = r.parts.reduce((a, q) => a + (q.p.y - q.pp.y), 0) / r.parts.length * 180, hd = r.byName['Character1_Head'], ft = r.parts.find((q) => q.foot);
    rows.push(`hold${r.holdI ? 1 : 0} sl${r.slide} vm${r.vmax} kf${r.kfly ? 1 : 0} kr${u.kickRag ? u.kickRag.t.toFixed(2) : '-'} ragOut${u.ragOut ? 1 : 0} | cm vz${cm.toFixed(1)} vy${cmy.toFixed(1)} head vz${hd ? ((hd.p.z - hd.pp.z) * 180).toFixed(1) : '-'} foot vz${ft ? ((ft.p.z - ft.pp.z) * 180).toFixed(1) : '-'} up${hd && ft ? (hd.p.y - ft.p.y).toFixed(2) : '-'} | ` + `${(f / 60).toFixed(2)} z${(H.p.z - Z).toFixed(2)} vz${((H.p.z - H.pp.z) * 180).toFixed(1)} y${(H.p.y - fl).toFixed(2)} hf${H.floor !== undefined ? (H.floor - fl).toFixed(1) : '-'} lo${(lo.p.y - fl).toFixed(1)}/${lo.floor !== undefined ? (lo.floor - fl).toFixed(1) : '-'} on${onF} wh${(r.wallHit || 0).toFixed(1)}`); } }
log('STEP in>out', (w.__rdbg || []).slice(55, 115).join(' '));
log('TRACE\n' + rows.join('\n'));
log('DONE');
