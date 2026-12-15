await sleep(4000);
const R = b.elogS.roster(); log('N', R.length, R.map((k, i) => (i + 1) + ':' + k + '=' + b.elogS.name(k)).join(' | '));
