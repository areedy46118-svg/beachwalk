/* HIS BLOWS DRAWN BIGGER, MEASURED (2026-12-07, `stkExaggerate`): a probes.js scenario (`&p=stkBlows`, `stkFlow`, `stkFight` …) run
 * with the exaggeration off (`&noexag=1`) or on, to set the two side by side: the maul head at the set contact must not move.
 *   PB_PORT=4244 PB_WAIT=600 PB_Q='&f=/tools/stkexag.js&p=stkBlows&noexag=1' sh tools/probe.sh evalFile <out> */
const Q = new URLSearchParams(location.search);
if (Q.get('noexag') === '1') w.__stkNoExag = true;
const P = await import('/tools/probes.js?' + Date.now());
await P[Q.get('p') || 'stkBlows']({ w, b, log, sleep, shot });
const u = b.stkS().u; log('exaggerated:', u && JSON.stringify(u.stkExagA || null), '| his hp', u && u.kind.hp);
