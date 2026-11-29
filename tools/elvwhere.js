/* WHERE THE CAMERA ENDS UP when put in Elvedor's yard by a probe (2026-11-27): set at a spot, framed, read back — the clamp's answer. */
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) { b.introDone = true; b.frame(2); await sleep(20); }
const C = b.camera, out = [];
for (const [x, z] of [[21, -703], [26, -706], [31, -705], [42.5, -716]]) {
  for (let i = 0; i < 60; i++) { C.position.x = x; C.position.z = z; if (i === 0) { C.position.y = 30; b.camBaseY = 30; } b.frame(1); await sleep(5); }
  out.push(`${x},${z} -> ${C.position.x.toFixed(2)},${C.position.y.toFixed(2)},${C.position.z.toFixed(2)} base ${b.camBaseY.toFixed(2)}`);
}
log('WHERE', out.join(' | ')); log('CLIFF_BLOCK_X', b.CLIFF_BLOCK_X, 'HOUSE_Y?', b.elvS ? JSON.stringify(Object.keys(b.elvS())).slice(0, 80) : '');
log('DONE');
