/* the Enemy Log as it was before ELOG_GONE (2026-12-13): numbered, so a row the owner points at in an older build can be named */
await sleep(3000);
const E = b.elogS, G = E.gone, was = [...G]; G.clear();
const R = E.roster(); was.forEach((k) => G.add(k));
log('OLD', R.length, R.map((k, i) => (i + 1) + ':' + k).join(' '));
