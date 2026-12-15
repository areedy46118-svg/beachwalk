/* the in-game Enemy Log's roster against the naming page's list (2026-12-13)  PB_PORT=4247 PB_WAIT=60 sh tools/probe.sh 'evalFile&f=/tools/elogroster.js' <out> */
await sleep(3000);
const R = b.elogS.roster(), P = (await (await fetch('/tools/elog-pics/index.json')).json()).map((e) => e.key);
log('ROSTER', R.length, R.join(' '));
log('not on the page', R.filter((k) => !P.includes(k)).join(' '));
log('on the page, not in the log', P.filter((k) => !R.includes(k)).join(' '));
