const Q = new URLSearchParams(location.search);
/* THE CONVERSATION BY THE KEYS (2026-12-13, the owner: "when in dialog make esc leave conversation. make w and s scroll through dialog
 * options too and you can hit enter on one you want"). A three-answer test script; S, S, W, ArrowDown marks; Enter says the marked one;
 * then a second talk and the lock lost while it is up (what Esc does with the pointer locked) ends it.
 *   PB_PORT=4247 PB_WAIT=120 sh tools/probe.sh 'evalFile&f=/tools/dialogkeys.js' <out> */
for (let i = 0; i < 80 && !b.state().started; i++) { try { b.beginGame(); } catch (e) { /* */ } await sleep(250); }
for (let i = 0; i < 600 && !b.state().introDone; i++) { b.frame(1); await sleep(20); }
log('started', b.state().started, 'introDone', b.state().introDone);
const spr = new b.THREE.Object3D(); spr.position.set(b.camera.position.x, b.camera.position.y, b.camera.position.z - 2); b.scene.add(spr);
const said = [];
const script = {
  q: { text: 'Pick one.', choices: [{ label: 'One', to: 'a', act: () => said.push('One') }, { label: 'Two', to: 'a', act: () => said.push('Two') }, { label: 'Three', to: 'a', act: () => said.push('Three') }] },
  a: { text: 'Fine.', choices: [] },
};
const npc = { script, sprite: spr, name: 'Test' };
const key = (code) => w.dispatchEvent(new w.KeyboardEvent('keydown', { code, key: code, bubbles: true }));
const ready = async () => { for (let i = 0; i < 300 && !w.document.querySelectorAll('#dialog button.choice').length; i++) { b.frame(1); await sleep(20); } };
const marked = () => [...w.document.querySelectorAll('#dialog button.choice')].findIndex((x) => x.classList.contains('sel'));
b.startDialog('q', npc); await ready();
log('open', b.state().dialogOpen, 'choices', w.document.querySelectorAll('#dialog button.choice').length, 'marked', marked());
const seq = [];
for (const k of ['KeyS', 'KeyS', 'KeyW', 'ArrowDown', 'ArrowDown', 'ArrowDown']) { key(k); seq.push(k + '>' + marked()); }
log('marks', seq.join(' '));
key('KeyW'); key('KeyW'); log('marked before Enter', marked(), '(Two is 1)');
key('Enter'); for (let i = 0; i < 10; i++) { b.frame(1); await sleep(20); }
log('said', JSON.stringify(said), 'still open', b.state().dialogOpen, 'marked after the answer', marked());
// ONE MARK, the mouse's or the keys' (2026-12-13): a mouse moving over a choice marks it; W/S move from there; the mouse moving again takes it back
{
  b.endDialog(); for (let i = 0; i < 10; i++) { b.frame(1); await sleep(20); }
  said.length = 0; b.startDialog('q', npc); await ready();
  const bs = () => [...w.document.querySelectorAll('#dialog button.choice')], lit = () => bs().filter((x) => x.classList.contains('sel')).length;
  const glow = (x) => w.getComputedStyle(x).textShadow;
  const mv = (i) => { const r = bs()[i].getBoundingClientRect(); bs()[i].dispatchEvent(new w.MouseEvent('mousemove', { bubbles: true, clientX: r.left + 20, clientY: r.top + r.height / 2 })); };
  mv(2); const a = marked(); key('KeyW'); const c = marked(); key('KeyW'); const d = marked();
  mv(2); const e2 = marked(); mv(2); const f2 = marked(); key('KeyS'); const g2 = marked();
  log('mouse on Three ->', a, '| W ->', c, '| W ->', d, '| mouse moves on Three again ->', e2, '(and again', f2 + ') | S ->', g2, '| lit at once', lit());
  await sleep(400);   // (past the 0.12 s fade)
  log('glow on the marked:', glow(bs()[g2]).slice(0, 90), '| on another:', glow(bs()[(g2 + 1) % 3]).slice(0, 60));
  if (Q.get('still')) { mv(1); log('READY STILL'); await sleep(+(Q.get('still')) * 1000); }
  key('Enter'); for (let i = 0; i < 10; i++) { b.frame(1); await sleep(20); }
  log('Enter said', JSON.stringify(said));
}
b.endDialog();
for (let i = 0; i < 10; i++) { b.frame(1); await sleep(20); }
b.startDialog('q', npc); await ready();
log('second talk open', b.state().dialogOpen);
key('Escape'); for (let i = 0; i < 5; i++) { b.frame(1); await sleep(20); }
log('after Esc (unlocked, the key reaches the page): open', b.state().dialogOpen);
for (let i = 0; i < 70; i++) { b.frame(1); await sleep(20); }
b.startDialog('q', npc); await ready();
log('third talk open', b.state().dialogOpen, 'fallbackLook', b.state().fallbackLook);
w.document.dispatchEvent(new w.Event('pointerlockchange'));
for (let i = 0; i < 5; i++) { b.frame(1); await sleep(20); }
log('after the lock went (Esc while locked): open', b.state().dialogOpen, '(a drag-look fallback returns before it: that one is the key above)');
