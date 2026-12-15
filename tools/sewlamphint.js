/* THE FALLEN LAMP'S "Q to kick" HINT (2026-12-15, the owner, before a playtest). The lamp is let go and falls to the walk; stood beside it
 * this reads the prompt looking at it, looking away, from too far, then kicks it with Q and reads it again (gone once kicked).
 * Run: PB_PORT=4247 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/sewlamphint.js' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
b.settings.devMode = true;
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
b.introDone = true; b.started = true; b.loadSewer();
for (let i = 0; i < 900 && !b.sewS().ready; i++) { b.frame(1); await sleep(40); }
for (const e of ['overlay', 'blackout']) { const el = w.document.getElementById(e); if (el) { el.style.transition = 'none'; el.style.opacity = '0'; } }
const G = b.sewG(), S = G.SEW, P = G.P, X = G.SEW_X, Z = G.SEW_Z;
const mon = () => { const m = b.sewMon && b.sewMon(); if (m && m.g) m.g.visible = false; };
const key = (code, on) => w.dispatchEvent(new w.KeyboardEvent(on ? 'keydown' : 'keyup', { code, key: code.replace('Key', '').toLowerCase() }));
const pr = () => (w.document.getElementById('prompt').classList.contains('show') ? w.document.getElementById('prompt').textContent.trim() : '(none)');
b.sewRestore({ lv: 15, ll: 0 }); b.placeInSewer(); mon();
w.__clockOn(); b.setFallbackLook(true);
for (let f = 0; f < 600; f++) {
  b.sewSet(10.0, S.T_Z - 1.85, -Math.PI / 2, 0.1); w.__adv(1); mon();
  if (P.body && !P.body.falling && b.sewLampS().ll === 1 && P.body.sleep && f > 60) break;
}
const B = P.body; log('lamp down: ll', b.sewLampS().ll, 'at', B.P.x.toFixed(2), B.P.y.toFixed(2), B.P.z.toFixed(2), 'kicked', !!B.kicked);
const at = (dx, dz) => { b.sewSet(B.P.x + dx, Math.max(S.T_Z - 2.4, Math.min(S.T_Z - 1.3, B.P.z + dz)), 0, 0); w.__adv(1); };
const look = (ox, oz) => { b.lookAt(X + B.P.x + ox, G.SEW_Y + B.P.y, Z + B.P.z + oz); for (let i = 0; i < 3; i++) { w.__adv(1); mon(); } };
const dist = () => Math.hypot(b.camera.position.x - X - B.P.x, b.camera.position.z - Z - B.P.z).toFixed(2);
at(-0.85, -0.15); look(0, 0); log('NEAR, LOOKING: d', dist(), 'prompt', pr());
look(0, 6); log('NEAR, LOOKING AWAY: d', dist(), 'prompt', pr());
at(-3.4, -0.15); look(0, 0); log('FAR (3.4 m), LOOKING: d', dist(), 'prompt', pr());
at(-0.85, -0.15); look(0, 0); log('BACK NEAR: d', dist(), 'prompt', pr());
key('KeyQ', true); w.__adv(1); key('KeyQ', false);
for (let i = 0; i < 90; i++) { w.__adv(1); mon(); }
log('AFTER THE KICK: kicked', !!B.kicked, 'll', b.sewLampS().ll, 'prompt', pr());
log('errors', JSON.stringify((w.__errs || []).slice(0, 3)));
