/* (dev mode hands over the Shock Ring, 2026-11-28) */
for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
for (let i = 0; i < 300 && !b.state().introDone; i++) await sleep(100);
b.settings.devMode = true; b.devGrantWeapons();
log('shock ring in the pack', b.inventory ? b.inventory.some((it) => it.name === 'The Shock Ring') : JSON.stringify(b.state().inventory || '').includes('Shock Ring'));
log('DONE');
