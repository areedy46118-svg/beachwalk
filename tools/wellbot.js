/* THE WELL MAN FOUGHT (2026-12-14, the owner: "then fight him yourself he glitches out the map sometimes fix him"). As a game (dev
 * off, healed when low): his reveal staged as a load stages it, then a player who moves — circling him 2-3 m off, backing away
 * 5-8 m now and then (his leaps and pounces), pressed to the sand wall's foot, into the surf, round the well — guarding his
 * blows half the time and cutting with the katana when he is near and not mid-blow. `&dead=0` (default) he is healed so the fight
 * runs `&secs=`. Every frame: is he out of the map — past the sand wall's clamp (x > CLIFF_BLOCK_X + 0.6), out past the wade wall
 * (x < WADE_X - 6), his feet more than 0.25 m under the ground or 1.2 m over it (not in a leap), a jump of more than 1.5 m in one
 * frame, NaN, hidden while alive. Each kind counted, the first few logged with his mode, swing and where you were.
 * Run: PB_PORT=4247 PB_WAIT=700 sh tools/probe.sh 'evalFile&f=/tools/wellbot.js&secs=180' <out> */
w.eval(await (await fetch('/tools/burntest.js?' + Date.now())).text());
const Q = new URLSearchParams(location.search), SECS = +(Q.get('secs') || 180), SEED = +(Q.get('seed') || 1);
for (const [k, v] of Q) if (k.startsWith('w_')) w[k.slice(2)] = +v;
b.settings.devMode = false;
const errs = []; w.addEventListener('error', (e) => errs.push('uncaught ' + e.message));
for (let i = 0; i < 400 && !b.state().started; i++) { b.frame(1); await sleep(30); }
const C = b.camera;
C.position.set(b.WELL_X + 6, 1.7, b.WELL_Z); b.camBaseY = 1.7;
for (let i = 0; i < 2500; i++) { b.frame(1); await sleep(15); const u = b.wellU(); if (u && u.model && u.mixer && i > 60) break; }
const WX = b.WADE_X ?? -2.4, CBX = b.CLIFF_BLOCK_X ?? 14.2;   // (WADE_X is not on __bw: main.js's -2.4)
const U = b.wellU(); log('the well man:', !!U, U && !!U.model, '| CLIFF_BLOCK_X', CBX, 'WADE_X', WX);
b.addToInventory(b.katanaItem); if (b.state().equipped !== b.katanaItem.name) b.toggleEquip(b.katanaItem);
b.setWellPhase(2); b.wellReveal(true);
// (traps: who hides him, who moves him more than 3 m in one call — the first stacks of each)
const stacks = [];
{ let vis = U.g.visible; Object.defineProperty(U.g, 'visible', { get: () => vis, set: (v) => { if (vis && !v && U.st.alive && stacks.length < 6) stacks.push('HIDE ' + (new Error().stack || '').split('\n').slice(2, 7).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '')).join(' < ')); vis = v; }, configurable: true }); }
{ const P = U.g.position, set0 = P.set.bind(P), copy0 = P.copy.bind(P);
  const chk = (x, z, how) => { if (Math.hypot(x - P.x, z - P.z) > 3 && stacks.length < 8 && w.__clockOnT !== false) stacks.push(how + ' ' + P.x.toFixed(1) + ',' + P.z.toFixed(1) + ' -> ' + x.toFixed(1) + ',' + z.toFixed(1) + ' ' + (new Error().stack || '').split('\n').slice(2, 7).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '')).join(' < ')); };
  P.set = (x, y, z) => { chk(x, z, 'SET'); return set0(x, y, z); };
  P.copy = (v) => { chk(v.x, v.z, 'COPY'); return copy0(v); }; }

w.__clockOn();
let rs = SEED * 9301 + 49297; const rnd = () => ((rs = (rs * 9301 + 49297) % 233280) / 233280);
const ground = (x, z) => b.beachGroundAtS(x, z);
const out = {}, firsts = [];
const note = (k, extra) => { out[k] = (out[k] || 0) + 1; if (out[k] <= 4) firsts.push(k + ' @' + (f / 60).toFixed(1) + 's ' + extra); };
let f = 0, plan = 'circle', planT = 0, ang = 0, tx = 0, tz = 0, cutT = 0, cuts = 0, hurt = 0, swings = 0, wasAtk = false, leaps = 0, maxX = -99, minX = 99, minDy = 9;
const prev = U.g.position.clone();
b.setHp(4); let H0 = b.state().hp;
const PLANS = ['circle', 'circle', 'back', 'wall', 'surf', 'well'];
for (f = 0; f < 60 * SECS; f++) {
  const p = U.g.position, st = U.st;
  if ((planT -= 1 / 60) <= 0) { plan = PLANS[Math.floor(rnd() * PLANS.length)]; planT = 3 + rnd() * 4; ang = Math.atan2(C.position.z - p.z, C.position.x - p.x);
    if (plan === 'wall') { tx = CBX - 0.2; tz = p.z + (rnd() - 0.5) * 8; }
    else if (plan === 'surf') { tx = WX + 0.3; tz = p.z + (rnd() - 0.5) * 8; }
    else if (plan === 'well') { const a = rnd() * 6.28; tx = b.WELL_X + Math.cos(a) * 2.2; tz = b.WELL_Z + Math.sin(a) * 2.2; } }
  // where you want to be
  let wx, wz;
  if (plan === 'circle') { ang += 0.9 / 60; wx = p.x + Math.cos(ang) * 2.5; wz = p.z + Math.sin(ang) * 2.5; }
  else if (plan === 'back') { const dx = C.position.x - p.x, dz = C.position.z - p.z, d = Math.hypot(dx, dz) || 1; wx = p.x + dx / d * 7; wz = p.z + dz / d * 7; }
  else { wx = tx; wz = tz; }
  { const dx = wx - C.position.x, dz = wz - C.position.z, d = Math.hypot(dx, dz), s = Math.min(d, (plan === 'back' ? 5.5 : 3.6) / 60);
    if (d > 1e-3) { C.position.x += dx / d * s; C.position.z += dz / d * s; } }
  C.position.x = Math.max(WX, Math.min(CBX, C.position.x));
  C.position.y = ground(C.position.x, C.position.z) + 1.7; b.camBaseY = C.position.y;
  b.lookAt(p.x, p.y + 1.5, p.z);
  // guard his blows half the time; cut when he is close and not swinging
  const d = Math.hypot(C.position.x - p.x, C.position.z - p.z);
  const A = st.atk >= 0 && U.atk ? U.atk[st.swing] : null;
  const guard = !!A && st.atk > A.wind - 0.3 && st.atk < A.wind + (A.strike || 0.2) && ((f >> 5) & 1);
  if (guard && !b.blockingS()) b.setGuardTest(true, 0); else if (!guard && b.blockingS()) b.setGuardTest(false);
  if (!guard && st.atk < 0 && d < 2.3 && (cutT -= 1 / 60) <= 0 && !(b.state().digT > 0)) { b.startDig(0); cuts++; cutT = 0.5; }
  const a = st.atk >= 0; if (a && !wasAtk) { swings++; if (/Leap|Pounce/.test(st.swing || '')) leaps++; } wasAtk = a;
  prev.copy(p);
  w.__adv(1);
  if (b.state().hp < H0) { hurt++; b.setHp(4); H0 = b.state().hp; }
  if (!st.alive || st.hp < 6) { st.hp = Math.max(st.hp, 30); }
  // is he out of the map
  const g = ground(p.x, p.z), dy = p.y - g, air = st.atk >= 0 && /Leap|Pounce/.test(st.swing || '');
  const ex = 'mode ' + (st.awake ? 'awake' : 'still') + ' swing ' + st.swing + ' atk ' + st.atk.toFixed(2) + ' rag ' + !!U.rag + ' | him ' + p.x.toFixed(2) + ',' + p.y.toFixed(2) + ',' + p.z.toFixed(2) + ' ground ' + g.toFixed(2) + ' | you ' + C.position.x.toFixed(2) + ',' + C.position.z.toFixed(2) + ' plan ' + plan;
  if (!Number.isFinite(p.x + p.y + p.z)) note('NaN', ex);
  if (p.x > CBX + 0.6) note('in the sand wall', ex);
  if (p.x < WX - 6) note('out to sea', ex);
  if (dy < -0.25) note('under the sand', ex);
  if (dy > 1.2 && !air) note('in the air', ex);
  if (prev.distanceTo(p) > 1.5) note('jumped ' + prev.distanceTo(p).toFixed(1) + ' m', ex);
  if (!U.g.visible && st.alive) note('hidden', ex);
  maxX = Math.max(maxX, p.x); minX = Math.min(minX, p.x); if (!air) minDy = Math.min(minDy, dy);
  if (f % (60 * 30) === 0) log('t', (f / 60).toFixed(0), 's | swings', swings, 'leaps', leaps, 'cuts', cuts, 'hits on you', hurt, '| his x', minX.toFixed(2), '..', maxX.toFixed(2), 'lowest feet vs ground', minDy.toFixed(2));
}
for (const s of firsts) log('  ', s);
for (const s of stacks) log('  STACK', s);
log('END', SECS, 's | out of the map:', JSON.stringify(out), '| swings', swings, 'leaps', leaps, 'cuts', cuts, 'hits on you', hurt, '| his x', minX.toFixed(2), '..', maxX.toFixed(2), 'lowest feet vs ground', minDy.toFixed(2), '| errors', errs.length, errs.slice(0, 2).join(' | '));
log('DONE');
