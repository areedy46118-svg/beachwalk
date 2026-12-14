/* THE LIGHTHOUSE AS YOU WALK TO IT (2026-12-13): stills at the game's own lens from the beach, the castle's sand and the sea
 * side, each after a few whole frames there (the fog, the far props and the island's own light all settle for the spot),
 * with the fog's colour and density at each. &pts=x:z[:y],… &tag= */
const Q = new URLSearchParams(w.parent.location.search), TAG = Q.get('tag') || 'lw';
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
b.settings.devMode = true;
for (let i = 0; i < 90 * 60 && !b.state().introDone; i++) { b.frame(1); if (i % 20 === 0) await sleep(1); }
w.requestAnimationFrame = () => 0;
const C = b.camera;
C.position.set(4, 1.7, -1100); b.loadIsle();
for (let i = 0; i < 600 && !b.isleS().ready; i++) { b.frame(1); await sleep(100); }
const AX = { x: -4.5, y: 34, z: -1275 };
const PTS = (Q.get('pts') || '4:-500,4:-700,4:-850,4:-950,4:-1050,4:-1120,4:-1170,-10:-1180,4:-1200,20:-1230').split(',').map((s) => s.split(':').map(Number));
for (const [x, z, y] of PTS) {
  for (let k = 0; k < 2; k++) {
    C.position.set(x, y || 1.8, z);
    const yaw = Math.atan2(-(AX.x - x), -(AX.z - z)), pitch = Math.atan2(AX.y - (y || 1.8), Math.hypot(AX.x - x, AX.z - z)) * 0.6;
    b.look(yaw, pitch);
    for (let i = 0; i < (k ? 6 : 40); i++) { C.position.set(x, y || 1.8, z); b.look(yaw, pitch); b.frame(1); if (i % 8 === 0) await sleep(5); }
  }
  const F = b.scene.fog, d = Math.hypot(AX.x - x, AX.z - z);
  const fd = F ? (F.density !== undefined ? F.density : 0) : 0;
  log('at', x, z, '| tower', d.toFixed(0), 'm | fog', F ? '#' + F.color.getHexString() : '-', 'density', fd.toFixed(5), 'fogged', F ? (1 - Math.exp(-((fd * d) ** 2))).toFixed(2) : '-', '| bg', b.scene.background && b.scene.background.isColor ? '#' + b.scene.background.getHexString() : '(tex)', '| isle visible', !!(b.isleS().visible ?? true));
  shot(`${TAG}_${String(-z).padStart(4, '0')}_${x}`, 480, 1.4);
}
log('DONE');
