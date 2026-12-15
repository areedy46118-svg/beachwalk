/* THE LAMP'S "Q to kick" (2026-12-15, the owner: "make it so it says 'Q to kick' when you look at the lamp in the sewer"). With it lying
 * on the walk: stand off it at 1.2, 2.2, 3.0 and 4.0 m and look at it, and read the prompt; look away; then hanging (ll 0) and in the
 * water (ll 2), where there is nothing to kick.  PB_PORT=4232 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/sewlampprompt.js' <out> */
w.__adv = (n) => { for (let i = 0; i < n; i++) b.frame(1); };
b.introDone = true; b.started = true; b.loadSewer();
for (let i = 0; i < 900 && !b.sewS().ready; i++) { b.frame(1); await sleep(40); }
for (const e of ['overlay', 'blackout']) { const el = w.document.getElementById(e); if (el) { el.style.transition = 'none'; el.style.opacity = '0'; } }
const G = b.sewG(), S = G.SEW, P = G.P, X = G.SEW_X, Z = G.SEW_Z;
const mon = () => { const m = b.sewMon && b.sewMon(); if (m && m.g) m.g.visible = false; };
const prompt = () => ['prompt', 'promptmid'].map((id) => { const el = w.document.getElementById(id); return el && el.style.opacity !== '0' ? el.innerText.replace(/\s+/g, ' ').trim() : ''; }).filter(Boolean).join(' | ') || '(none)';
const lookFrom = (d, away = false) => {
  const B = P.body, ang = Math.PI / 2;               // (stand west of it along the walk, toward the branch's mouth)
  const sx = B.P.x - d, sz = B.P.z;
  b.sewSet(sx, sz, 0, 0); for (let i = 0; i < 2; i++) b.frame(1);
  if (away) b.lookAt(X + sx - 3, b.camera.position.y, Z + sz); else b.lookAt(X + B.P.x, G.SEW_Y + B.P.y, Z + B.P.z);
  for (let i = 0; i < 3; i++) b.frame(1);
  if (away) b.lookAt(X + sx - 3, b.camera.position.y, Z + sz); else b.lookAt(X + B.P.x, G.SEW_Y + B.P.y, Z + B.P.z);
  b.frame(1); mon();
  return prompt();
};
b.sewRestore({ lv: 15, ll: 1 }); b.placeInSewer(); mon(); w.__adv(20);
log('lamp on the walk at', P.body && P.body.P.toArray().map((v) => +v.toFixed(2)).join(','), 'll', b.sewLampS().ll);
for (const d of [1.2, 2.2, 3.0, 4.0]) log('ON WALK d', d, 'prompt:', lookFrom(d));
log('ON WALK looking away, prompt:', lookFrom(1.5, true));
b.sewRestore({ lv: 15, ll: 0 }); b.placeInSewer(); mon(); w.__adv(10);
{ const lp = P.fallLamp, h = lp.home; b.sewSet(h.x - 2, h.z, 0, 0); b.lookAt(X + h.x, G.SEW_Y + h.y - 0.4, Z + h.z); w.__adv(3); b.lookAt(X + h.x, G.SEW_Y + h.y - 0.4, Z + h.z); b.frame(1); log('HANGING prompt:', prompt()); }
b.sewRestore({ lv: 15, ll: 2 }); b.placeInSewer(); mon(); w.__adv(10);
if (P.body) log('IN WATER d 2.0 prompt:', lookFrom(2.0)); else log('IN WATER: no body');
log('DONE');
