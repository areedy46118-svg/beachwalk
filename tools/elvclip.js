/* MUTANTS IN THE SAND OF THE GULLY (2026-12-13, the owner: "ENEMIES CLIP THROUGH THE SAND RIGHT HERE IN THE SANDWALL"):
 * as a game (dev off, your hp topped up), the land loaded, you stood at spots up the gully to the yard, every mutant within
 * 40 m awake; each frame, for every one, how deep its body sits in the ground the eye sees (`elvGround`: the carve, else
 * the dune) — at its centre and at 8 points round it at 0.8 of its body radius, against its feet.
 *   PB_PORT=4247 PB_WAIT=240 sh tools/probe.sh 'evalFile&f=/tools/elvclip.js' <out>      (&secs= per spot, default 10) */
const Q = new URLSearchParams(location.search), SECS = +(Q.get('secs') || 10);
b.settings.devMode = false; b.loadHouse();
for (let i = 0; i < 300 && !(b.houseS().ready); i++) { b.frame(2); await sleep(100); }
for (let i = 0; i < 60; i++) { b.frame(2); await sleep(30); }
const C = b.camera.position;
const put = (x, z) => { const L = b.elvLandS(x, z, 30); const f = L[0] && L[1] !== null ? L[1] : 0; C.set(x, f + 1.7, z); b.camBaseY = f + 1.7; };
put(6, -690); for (let i = 0; i < 60; i++) { b.frame(2); await sleep(5); }
const M = () => b.cpMutants().filter((u) => u.st.alive && Math.abs(u.g.position.z + 700) < 45 && !u.kind.elvMan);
log('units near', M().length, M().map((u) => (u.kind.name || '?') + ' body ' + (u.kind.body || 0.9)).join(' | '));
for (const u of M()) { u.st.awake = true; u.st.roar = 0.5; u.st.cool = 0.3; }
const P = b.ELV_PATH, worst = {}, tally = { frames: 0, sunk: 0, sideIn: 0 };
const spots = [['mouth', P[2][0], P[2][1]], ['bend', P[5][0], P[5][1]], ['mid', P[8][0], P[8][1]], ['top', P[P.length - 2][0], P[P.length - 2][1]], ['yard', b.HOUSE_X - 8, b.HOUSE_Z + 4]];
for (const [name, x, z] of spots) {
  for (let s = 0; s < SECS; s++) {
    for (let k = 0; k < 30; k++) {
      put(x, z); b.setHp(99); b.frame(2);
      for (const u of M()) {
        const g = u.g.position, r = (u.kind.body || 0.9) * 0.8;
        if (!(g.x > b.CLIFF_BLOCK_X - 3)) continue;
        tally.frames++;
        const c = b.elvGroundS(g.x, g.z) - g.y;
        let side = -9, at = '';
        for (let a = 0; a < 8; a++) { const px = g.x + Math.cos(a * Math.PI / 4) * r, pz = g.z + Math.sin(a * Math.PI / 4) * r; const d = b.elvGroundS(px, pz) - g.y; if (d > side) { side = d; at = a; } }
        if (c > 0.15) tally.sunk++;
        if (side > 1.0) tally.sideIn++;
        const id = (u.kind.name || '?') + '#' + b.cpMutants().indexOf(u), W = worst[id] || (worst[id] = { c: -9, side: -9 });
        if (c > W.c) { W.c = c; W.cAt = name + ' ' + g.x.toFixed(1) + ',' + g.y.toFixed(2) + ',' + g.z.toFixed(1); }
        if (side > W.side) { W.side = side; W.sAt = name + ' ' + g.x.toFixed(1) + ',' + g.y.toFixed(2) + ',' + g.z.toFixed(1) + ' r' + r.toFixed(2); }
      }
    }
    await sleep(5);
  }
  log('at', name, 'units', M().map((u) => { const g = u.g.position; return g.x.toFixed(1) + ',' + g.y.toFixed(2) + ',' + g.z.toFixed(1) + ' land ' + b.elvLandS(g.x, g.z, g.y)[0]; }).join(' | '));
}
log('TALLY', JSON.stringify(tally));
for (const [k, W] of Object.entries(worst)) log('WORST', k, 'centre sunk', W.c.toFixed(2), W.cAt, '| side in bank', W.side.toFixed(2), W.sAt);
