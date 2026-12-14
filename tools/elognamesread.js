/* the Enemy Log's names as a fresh game reads them (`elogNamesLoad`, assets/enemy-names.json) — 2026-12-13
 *   PB_PORT=4247 PB_WAIT=60 sh tools/probe.sh 'evalFile&f=/tools/elognamesread.js' <out> */
await sleep(4000);
const E = b.elogS;
log('names', ['knStrong', 'king', 'crawler', 'farm_ka', 'sewmon', 'dealer', 'elvedor', 'cry'].map((k) => k + '=' + E.name(k)).join(' | '));
log('out of the log now', ['knMan', 'knIron', 'demon0', 'parasiteA', 'cry'].map((k) => k + ':' + b.elogS.out(k)).join(' '));
// "MAKE SURE THE NAMES ARE STILL ??? UNTIL THE ENEMY IS KILLED IN GAME": the log's list with nothing killed, then one kill counted
b.ELOG.kinds = {}; b.ELOG.order = [];
const L0 = b.elogS.list(); log('nothing killed: named rows', L0.filter((t) => t !== '???').length, 'of', L0.length);
b.ELOG.kinds.knStrong = { n: 1 }; b.ELOG.order.push('knStrong');
const L1 = b.elogS.list(); log('one Brutus killed: named rows', JSON.stringify(L1.filter((t) => t !== '???')));
