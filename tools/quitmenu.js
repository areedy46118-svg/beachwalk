/* QUIT TO DESKTOP, IN THE MENU (2026-11-27, the owner: "make a quit to desktop option too in game"). The button is there and seen;
 * one click only asks; four seconds on it has gone back; closing the menu takes the question back; two clicks quit — through a
 * wrapper's door when there is one (`window.bwDesktop.quit`, stubbed here), else `window.close()`, and where the window may not
 * close itself (this frame cannot) the black card comes up with the way back to the title.
 *   PB_PORT=4273 PB_WAIT=300 sh tools/probe.sh 'evalFile&f=/tools/quitmenu.js' <out> */
for (let i = 0; i < 400 && b.bootLeft().parsing > 0; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 600 && !b.state().introDone; i++) await sleep(100);
await sleep(600);
const D = w.document, btn = D.getElementById('m-quit'), H = D.documentElement.classList, card = D.getElementById('quitcard');
const vis = (el) => { const r = el.getBoundingClientRect(), cs = w.getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
b.openMenu(); await sleep(300);
log('1 the button:', !!btn, '| reads', JSON.stringify(btn.textContent), '| seen in the open menu', vis(btn), '| menu open', b.state().menuOpen);
let quits = 0; w.bwDesktop = { quit: () => { quits++; } };
btn.click(); await sleep(100);
log('2 one click: reads', JSON.stringify(btn.textContent), '| quit', quits, '| card up', H.contains('quit'));
await sleep(4300);
log('3 four seconds on: reads', JSON.stringify(btn.textContent));
btn.click(); await sleep(100); b.closeMenu(); await sleep(200); b.openMenu(); await sleep(200);
log('4 asked, the menu closed and opened: reads', JSON.stringify(btn.textContent)); btn.click(); await sleep(100);
log('  and one click after that: quit', quits, '(wants 0: it asks again)');
btn.click(); await sleep(600);
log('5 the second click, in a wrapper: its quit called', quits, '| card up', H.contains('quit'), '(wants 1, false)');
delete w.bwDesktop; btn.click(); await sleep(100); btn.click(); await sleep(900);
log('6 two clicks, no wrapper, a window that may not close itself: card up', H.contains('quit'), '| seen', vis(card), '| says', JSON.stringify(card.querySelector('p').textContent), '| way back', JSON.stringify(D.getElementById('quit-title').textContent), '| sound', b.masterS ? b.masterS() : 'n/a');
log('DONE');
