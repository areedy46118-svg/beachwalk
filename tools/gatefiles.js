for (let i = 0; i < 300 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const K = b.MUT_KINDS || (b.mutKindsS && b.mutKindsS());
log('kinds', K ? ['farmer0', 'farmer5'].map((k) => k + ':' + (K[k] && (K[k].file + ' ' + (K[k].url || K[k].src || K[k].glb || '')))).join(' | ') : 'no MUT_KINDS');
log('DONE');
