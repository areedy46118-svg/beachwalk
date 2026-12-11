// ------------------------------------------------------------------
// THE FISHERMAN'S PIER, BUILT BOARD BY BOARD (2026-11-27, the owner: "head over to the little dock past the boat and i
// want to upgrade/revamp that whole area also with updated textures, models, and details to match closer with the
// aesthetic of the game. make sure the light cascades over it cinematically and beautifully just like the boat").
//
// It replaces voyoo's stylised "Dock House" (a slab with planks painted on it, a log cabin, a toy boat) ON ITS OWN
// FOOTPRINT, because everything the game does there was measured off that model and stays: the deck's top
// (`DOCK_DECK`), its L (the landing that carries the shed, the jetty out to sea), the piles where the surf breaks and
// the crow perches, the shed's walls (`DOCK_WALLS`), the door's hinge, the fisherman's seat and his table. All of it
// in WORLD coordinates (the group sits at the origin), so the colliders, the moon's casters and the lamps are the
// numbers you see here.
//
//   deck    72 courses of boards across the pier, cut from the "Old Wood" photographs one board a row
//           (`assets/dock-board.jpg`), each its own row and offset, butted only over a stringer
//   frame   piles (round, wet and weeded below the tide line), bearers on them, stringers under the boards, the
//           jetty's cross bracing, fascia round the edge, a kerb along the jetty's sides with a rope between its posts
//   shed    vertical boards and battens in faded ox-red (`dock-wall.jpg`), a corrugated iron roof gone to rust
//           (`dock-tin.jpg`) on purlins, a lean-to porch over the lamp and the chair, three windows, a plank door on
//           the old hinge, a loft and its ladder, the table, a shelf, nets
//   gear    the sea end's lantern post, an iron ladder down into the sea, cleats and mooring lines, floats and
//           buoys, fish boxes, rope coils
//
// Its light (`pierLit`): the moon's shadows traced in the fragment (the shared `MOON_CASTERS`, and the shed traced on
// its own so the low moon comes in at the south window), every lamp's light stopped by what stands between it and the
// surface (the shed's walls but not its open door or its windows, the deck, the boat's hull), the sky shut out under
// the boards and inside the shed, and the moon's own key on whatever faces it.
// ------------------------------------------------------------------
import * as THREE from 'three';

function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const _tex = new Map();
function tex(url, rep) {
  const k = url + (rep ? rep.join(',') : '');
  if (_tex.has(k)) return _tex.get(k);
  const t = new THREE.TextureLoader().load(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  if (rep) t.repeat.set(rep[0], rep[1]);
  _tex.set(k, t); return t;
}

/* ---- geometry: lists of triangles per material, merged at the end (one draw a material) ---- */
class Bag {
  constructor() { this.p = []; this.n = []; this.u = []; }
  tri(a, b, c, na, nb, nc, ua, ub, uc) { this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); this.u.push(...ua, ...ub, ...uc); }
  quad(a, b, c, d, n, ua, ub, uc, ud) { this.tri(a, b, c, n, n, n, ua, ub, uc); this.tri(a, c, d, n, n, n, ua, uc, ud); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    return g;
  }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* A box: centre, half sizes on its own axes, turned `ry` about the vertical (and `rz` about its own x, for a brace).
 * Its uv runs ALONG ITS GRAIN (`grain`: 0 x, 1 y, 2 z — the longest side if not given) at `tile` metres a repeat across,
 * `tileL` along, from an offset (`ou`, `ov`), so every board and beam starts somewhere else in the photograph. */
function box(bag, c, hx, hy, hz, o = {}) {
  const ry = o.ry || 0, rz = o.rz || 0, rx = o.rx || 0;
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
  const h = [hx, hy, hz], grain = o.grain ?? (hx >= hy && hx >= hz ? 0 : hy >= hz ? 1 : 2);
  const tL = o.tileL || 1, tC = o.tile || 1, ou = o.ou || 0, ov = o.ov || 0;
  const faces = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
  for (const [ax, sg] of faces) {
    if (o.skip && o.skip.includes(ax * 2 + (sg > 0 ? 0 : 1))) continue;
    const b = (ax + 1) % 3, cc = (ax + 2) % 3;
    const along = grain === ax ? b : grain, across = along === b ? cc : b;
    const corner = (sb, sc) => { const v = [0, 0, 0]; v[ax] = sg * h[ax]; v[b] = sb * h[b]; v[cc] = sc * h[cc]; return v; };
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sb, sc]) => corner(sb, sc));
    if (sg < 0) pts.reverse();
    const n = [0, 0, 0]; n[ax] = sg; const nv = V(...n).applyQuaternion(q);
    let uv = pts.map((v) => [ou + (v[along] + h[along]) / tL, ov + (v[across] + h[across]) / tC]);
    const w = pts.map((v) => V(...v).applyQuaternion(q).add(c).toArray());
    if (o.uvRow) for (const t of uv) t[1] = o.uvRow[0] + (t[1] - ov) * (o.uvRow[1] - o.uvRow[0]) / (2 * h[across] / tC);
    if (o.swap) uv = uv.map(([a, b]) => [b, a]);          // (a sheet whose grain runs up the image: the shed's boards)
    bag.quad(w[0], w[1], w[2], w[3], nv.toArray(), uv[0], uv[1], uv[2], uv[3]);
  }
}
// a round pile or post, standing: its grain up it (u along the height at `tileL`, v round it at `tile`)
function cyl(bag, x, z, r, y0, y1, o = {}) {
  const seg = o.seg || 10, tL = o.tileL || 1, tC = o.tile || 1, ou = o.ou || 0, ov = o.ov || 0, lean = o.lean || [0, 0];
  const C = 2 * Math.PI * r;
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
    const P = (a, y) => [x + Math.cos(a) * r + lean[0] * (y - y0), y, z + Math.sin(a) * r + lean[1] * (y - y0)];
    const N = (a) => [Math.cos(a), 0, Math.sin(a)];
    const u0 = ou + y0 / tL, u1 = ou + y1 / tL, v0 = ov + (i / seg) * C / tC, v1 = ov + ((i + 1) / seg) * C / tC;
    bag.tri(P(a0, y0), P(a1, y1), P(a1, y0), N(a0), N(a1), N(a1), [u0, v0], [u1, v1], [u0, v1]);
    bag.tri(P(a0, y0), P(a0, y1), P(a1, y1), N(a0), N(a0), N(a1), [u0, v0], [u1, v0], [u1, v1]);
    if (o.capLo) bag.tri([x, y0, z], P(a0, y0), P(a1, y0), [0, -1, 0], [0, -1, 0], [0, -1, 0], [0.5, 0.5], [0.5 + Math.cos(a0) * 0.3, 0.5 + Math.sin(a0) * 0.3], [0.5 + Math.cos(a1) * 0.3, 0.5 + Math.sin(a1) * 0.3]);   // (and its underside: a lamp hung over your head is seen from below)
    if (o.cap !== false) { const t = P(0, y1); t[0] -= r; bag.tri([x + lean[0] * (y1 - y0), y1, z + lean[1] * (y1 - y0)], P(a1, y1), P(a0, y1), [0, 1, 0], [0, 1, 0], [0, 1, 0], [0.5, 0.5], [0.5 + Math.cos(a1) * 0.3, 0.5 + Math.sin(a1) * 0.3], [0.5 + Math.cos(a0) * 0.3, 0.5 + Math.sin(a0) * 0.3]); }
  }
}
// a turned shape round a vertical axis at (x, z): `prof` is [radius, y] from bottom to top, smooth-shaded round and along
function lathe(bag, x, z, prof, seg = 12) {
  const n = (i, a) => { const p0 = prof[Math.max(0, i - 1)], p1 = prof[Math.min(prof.length - 1, i + 1)], dr = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dr, dy) || 1; return [Math.cos(a) * dy / L, -dr / L, Math.sin(a) * dy / L]; };
  for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < seg; k++) {
    const a0 = (k / seg) * Math.PI * 2, a1 = ((k + 1) / seg) * Math.PI * 2, [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
    const P = (r, y, a) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r], uv = (j, kk) => [kk / seg, j / (prof.length - 1)];
    bag.tri(P(r0, y0, a0), P(r1, y1, a1), P(r0, y0, a1), n(i, a0), n(i + 1, a1), n(i, a1), uv(i, k), uv(i + 1, k + 1), uv(i, k + 1));
    bag.tri(P(r0, y0, a0), P(r1, y1, a0), P(r1, y1, a1), n(i, a0), n(i + 1, a0), n(i + 1, a1), uv(i, k), uv(i + 1, k), uv(i + 1, k + 1));
  }
}
// a rope or a bar along points (a tube), u along its length at `tileL` metres a repeat
function tube(bag, pts, r, o = {}) {
  const seg = o.seg || 6, tL = o.tileL || 0.4;
  let s = 0; const frames = [];
  for (let i = 0; i < pts.length; i++) {
    const t = (i < pts.length - 1 ? pts[i + 1].clone().sub(pts[i]) : pts[i].clone().sub(pts[i - 1])).normalize();
    const up = Math.abs(t.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0);
    const a = up.clone().cross(t).normalize(), b = t.clone().cross(a).normalize();
    if (i) s += pts[i].distanceTo(pts[i - 1]);
    frames.push({ p: pts[i], a, b, s });
  }
  for (let i = 0; i < frames.length - 1; i++) {
    const F0 = frames[i], F1 = frames[i + 1];
    for (let k = 0; k < seg; k++) {
      const a0 = (k / seg) * Math.PI * 2, a1 = ((k + 1) / seg) * Math.PI * 2;
      const n = (F, a) => F.a.clone().multiplyScalar(Math.cos(a)).add(F.b.clone().multiplyScalar(Math.sin(a)));
      const P = (F, a) => n(F, a).multiplyScalar(r).add(F.p).toArray();
      const U = (F, kk) => [F.s / tL, kk / seg];
      bag.tri(P(F0, a0), P(F1, a0), P(F1, a1), n(F0, a0).toArray(), n(F1, a0).toArray(), n(F1, a1).toArray(), U(F0, k), U(F1, k), U(F1, k + 1));
      bag.tri(P(F0, a0), P(F1, a1), P(F0, a1), n(F0, a0).toArray(), n(F1, a1).toArray(), n(F0, a1).toArray(), U(F0, k), U(F1, k + 1), U(F0, k + 1));
    }
  }
}
// a rope hung between two points: a catenary's sag
function sag(a, b, drop, n = 12) { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push(a.clone().lerp(b, t).add(V(0, -drop * 4 * t * (1 - t), 0))); } return out; }
// a sheet of corrugated iron: from `o` along `ud` (down the slope) `len`, across `vd` `wid`; `waves` corrugations of depth `dep` off normal `nd`
function corr(bag, o, ud, vd, nd, len, wid, waves, dep, ou, ov) {
  const n = waves * 4, flip = ud.clone().cross(vd).dot(nd) < 0;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, f = (t) => Math.sin(t * waves * Math.PI * 2) * dep, df = (t) => Math.cos(t * waves * Math.PI * 2);
    const P = (t, s) => o.clone().addScaledVector(vd, t * wid).addScaledVector(ud, s * len).addScaledVector(nd, f(t)).toArray();
    const N = (t) => nd.clone().addScaledVector(vd, -df(t) * dep * waves * Math.PI * 2 / wid).normalize().toArray();
    const U = (t, s) => [ou + t * wid, ov + s * len];
    if (flip) {          // (wound so its front is the face its normal names, whichever way the slope runs)
      bag.tri(P(t0, 0), P(t1, 1), P(t0, 1), N(t0), N(t1), N(t0), U(t0, 0), U(t1, 1), U(t0, 1));
      bag.tri(P(t0, 0), P(t1, 0), P(t1, 1), N(t0), N(t1), N(t1), U(t0, 0), U(t1, 0), U(t1, 1));
    } else {
      bag.tri(P(t0, 0), P(t0, 1), P(t1, 1), N(t0), N(t0), N(t1), U(t0, 0), U(t0, 1), U(t1, 1));
      bag.tri(P(t0, 0), P(t1, 1), P(t1, 0), N(t0), N(t1), N(t1), U(t0, 0), U(t1, 1), U(t1, 0));
    }
  }
}

export function makePier(opts) {
  const { X, Z, DECK, MOON_DIR, MOON_GLSL, MOON_U } = opts;
  const R = rng(9137);
  const G = new THREE.Group(); G.name = 'pier';
  const bags = {}; const bag = (k) => bags[k] || (bags[k] = new Bag());
  const colliders = [], casters = [];
  const TOP = DECK, PL = 0.05;                  // the boards' top, their thickness
  /* the footprint (world): the landing under the shed and the jetty out to sea, the old deck grid's own edges */
  const J = { x0: X - 7.98, x1: X - 0.14, z0: Z - 1.54, z1: Z + 1.68 };     // jetty  x -3.98..3.86, z -216.54..-213.32
  const LD = { x0: X - 0.14, x1: X + 8.68, z0: Z - 7.80, z1: Z + 1.68 };    // landing x 3.86..12.68, z -222.80..-213.32
  const zSpan = (x) => (x < J.x1 ? [J.z0, J.z1] : [LD.z0, LD.z1]);

  /* ---- the frame: stringers along the pier under the boards, bearers across it on the piles ---- */
  const STR_Y = TOP - PL - 0.10, STR_H = 0.10;   // a stringer's half height and centre
  const strZ = [];
  for (let z = J.z0 + 0.12; z < J.z1; z += 0.80) strZ.push(z);
  strZ.push(J.z1 - 0.12);
  const strZL = []; for (let z = LD.z0 + 0.12; z < J.z0 - 0.3; z += 0.80) strZL.push(z);
  for (const z of strZ) box(bag('timber'), V((J.x0 + LD.x1) / 2, STR_Y, z), (LD.x1 - J.x0) / 2, STR_H, 0.05, { grain: 0, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  for (const z of strZL) box(bag('timber'), V((LD.x0 + LD.x1) / 2, STR_Y, z), (LD.x1 - LD.x0) / 2, STR_H, 0.05, { grain: 0, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  const allStrZ = strZL.concat(strZ).sort((a, b) => a - b);

  /* ---- the deck: courses across the pier, each board butted over a stringer ---- */
  const PITCH = 0.232, BW = 0.22;
  let course = 0;
  for (let x = J.x0 + BW / 2; x < LD.x1 - 0.05; x += PITCH, course++) {
    const [z0, z1] = zSpan(x);
    // where this course's boards are cut: a stringer every 2.4-4 m, staggered course to course
    const cuts = [z0];
    let at = z0;
    const first = 1.6 + ((course * 0.37) % 1) * 2.0;
    while (true) {
      const want = at + (cuts.length === 1 ? first : 2.4 + R() * 1.4);
      if (want >= z1 - 0.8) break;
      const s = allStrZ.reduce((p, q) => Math.abs(q - want) < Math.abs(p - want) ? q : p, allStrZ[0]);
      if (s <= at + 0.6 || s >= z1 - 0.6) break;
      cuts.push(s); at = s;
    }
    cuts.push(z1);
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i] + (i ? 0.004 : 0), b = cuts[i + 1] - (i < cuts.length - 2 ? 0.004 : 0), len = b - a;
      const row = Math.floor(R() * 8), u0 = R() * Math.max(0, 1 - len / 4);
      const y = TOP - PL / 2 + (R() - 0.5) * 0.006, tilt = (R() - 0.5) * 0.012;
      // its top face to its own row of the board sheet: u along the board (4 m a repeat), v across its one row
      box(bag('board'), V(x, y, (a + b) / 2), BW / 2, PL / 2, len / 2, { grain: 2, tileL: 4, tile: BW, ou: u0, ov: 0, uvRow: [1 - (row + 1) / 8 + 0.006, 1 - row / 8 - 0.006], rx: 0, rz: tilt });
    }
  }
  /* the floor the game stands on: one flat slab per part at exactly DECK (the boards jitter by millimetres), never
   * drawn — `buildDeckGrid` raycasts it, and a thrown thing lands on it */
  const floorMat = new THREE.MeshBasicMaterial({ visible: false });
  const floors = [J, LD].map((r) => { const m = new THREE.Mesh(new THREE.BoxGeometry(r.x1 - r.x0, 0.06, r.z1 - r.z0), floorMat); m.position.set((r.x0 + r.x1) / 2, TOP - 0.03, (r.z0 + r.z1) / 2); m.name = 'pierFloor'; G.add(m); return m; });

  /* ---- the piles, where they always were (the surf's foam rings and the crow's perch are on them) ---- */
  const ropeSpots = [];
  const PILES = [
    [-3.56, -213.26], [-1.13, -213.26], [1.41, -213.26], [3.80, -213.26], [6.44, -213.26], [8.90, -213.26], [11.40, -213.26],
    [-3.56, -216.65], [-1.13, -216.65], [1.41, -216.65], [3.80, -216.65],
    [3.80, -218.80], [3.80, -220.86], [3.87, -223.05], [6.44, -223.08], [8.90, -223.08], [11.40, -223.08],
  ];
  const CROW = [-3.56, -216.65];
  const PR = 0.17;
  for (const [px, pz] of PILES) {
    const top = (px === CROW[0] && pz === CROW[1]) ? opts.CROW_TOP : TOP + 0.52 + R() * 0.16;
    const lean = [(R() - 0.5) * 0.012, (R() - 0.5) * 0.012];
    cyl(bag('pile'), px, pz, PR + (R() - 0.5) * 0.02, -2.2, top, { seg: 11, tileL: 1.2, tile: 0.5, ou: R(), ov: R(), lean: [0, 0] });
    colliders.push({ x: px, z: pz, r: PR + 0.03, top, mat: 'wood' });
    casters.push({ cx: px, cz: pz, yaw: 0.785, hx: PR * 0.85, hz: PR * 0.85, y0: -1, y1: top });
    void lean;
  }
  // under the shed, the landing's middle row (they stop under the bearers)
  for (const px of [6.44, 8.90, 11.40]) for (const pz of [-216.50, -219.80]) {
    cyl(bag('pile'), px, pz, PR, -2.2, STR_Y - STR_H - 0.24, { seg: 9, tileL: 1.2, tile: 0.5, ou: R(), ov: R() });
    colliders.push({ x: px, z: pz, r: PR + 0.03, top: STR_Y - STR_H - 0.24, mat: 'wood' });
  }
  // bearers across on the piles, a bolt's thickness under the stringers
  const BEAR_Y = STR_Y - STR_H - 0.12;
  for (const px of [-3.56, -1.13, 1.41]) box(bag('timber'), V(px, BEAR_Y, (J.z0 + J.z1) / 2), 0.11, 0.12, (J.z1 - J.z0) / 2 + 0.18, { grain: 2, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  for (const px of [3.80, 6.44, 8.90, 11.40]) box(bag('timber'), V(px, BEAR_Y, (LD.z0 + LD.z1) / 2), 0.11, 0.12, (LD.z1 - LD.z0) / 2 + 0.18, { grain: 2, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  // the jetty's cross bracing between its piles, along both rows (an X a bay)
  for (const pz of [-213.26, -216.65]) {
    const xs = [-3.56, -1.13, 1.41, 3.80];
    for (let i = 0; i < xs.length - 1; i++) {
      if (pz < -215 && i === 1) continue;            // (the landing steps hang in that bay)
      const xa = xs[i], xb = xs[i + 1], cx = (xa + xb) / 2, L = Math.hypot(xb - xa, 1.0), ang = Math.atan2(1.0, xb - xa);
      for (const sg of [-1, 1]) box(bag('timber'), V(cx, 0.85, pz + (pz > -215 ? 0.2 : -0.2) * 1), L / 2, 0.08, 0.03, { rz: sg * ang, grain: 0, tileL: 2, tile: 0.5, ou: R(), ov: R() });
    }
  }
  // fascia round the edge (over the stringers' ends), a kerb along the jetty's sides
  const fas = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); box(bag('timber'), V((x0 + x1) / 2, TOP - 0.15, (z0 + z1) / 2), L / 2, 0.13, 0.025, { ry: -Math.atan2(z1 - z0, x1 - x0), grain: 0, tileL: 2, tile: 0.5, ou: R(), ov: R() }); };
  fas(J.x0, J.z1 + 0.025, LD.x1, J.z1 + 0.025); fas(J.x0, J.z0 - 0.025, J.x1, J.z0 - 0.025);
  fas(J.x0 - 0.025, J.z0, J.x0 - 0.025, J.z1); fas(LD.x0 - 0.025, LD.z0, LD.x0 - 0.025, J.z0);
  fas(LD.x0, LD.z0 - 0.025, LD.x1, LD.z0 - 0.025);
  // (the south one only seaward of the boat, x -3.98..-2.55: beside her the edge is open to her gunwale and the steps)
  box(bag('timber'), V((J.x0 + J.x1) / 2, TOP + 0.07, J.z1 - 0.07), (J.x1 - J.x0) / 2, 0.07, 0.07, { grain: 0, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  box(bag('timber'), V((J.x0 - 2.55) / 2, TOP + 0.07, J.z0 + 0.07), (-2.55 - J.x0) / 2, 0.07, 0.07, { grain: 0, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  // rope between the north row's post tops, along the jetty — the edge you can see is the edge you stop at
  { const ys = {};
    for (const [px, pz] of PILES) if (pz === -213.26 && px <= 3.80) ys[px] = TOP + 0.50;
    const xs = [-3.56, -1.13, 1.41, 3.80];
    for (let i = 0; i < xs.length - 1; i++) tube(bag('rope'), sag(V(xs[i], ys[xs[i]], -213.26), V(xs[i + 1], ys[xs[i + 1]], -213.26), 0.22), 0.022, { seg: 5 });
    tube(bag('rope'), sag(V(-3.56, TOP + 0.50, -213.26), V(-3.56, TOP + 0.46, -216.65), 0.18), 0.022, { seg: 5 });
  }

  /* ---- THE SHED, on DOCK_WALLS's own lines (outer faces x 6.52 / 10.97, z -221.58 / -216.32) ---- */
  const SX0 = 6.52, SX1 = 10.97, SZ0 = -221.58, SZ1 = -216.32, EAVE = TOP + 2.70, WT = 0.05;
  const PITCHA = 0.56, HALFD = (SZ1 - SZ0) / 2, RIDGE = EAVE + HALFD * Math.tan(PITCHA), SZM = (SZ0 + SZ1) / 2;
  const DOOR = { z0: -218.19, z1: -217.04, top: TOP + 1.84 };
  const WIN = [   // windows: wall, centre along it, sill, top, width
    { wall: 'N', c: 8.55, y0: TOP + 1.00, y1: TOP + 1.72, w: 0.86 },
    { wall: 'S', c: 8.10, y0: TOP + 1.05, y1: TOP + 1.70, w: 0.80 },
    { wall: 'W', c: -220.40, y0: TOP + 0.98, y1: TOP + 1.68, w: 0.70 },
  ];
  /* a wall of standing boards with its openings left out: `along` from a to b at `fixed` on the other axis, its outer
   * face toward `out`, from the deck to `topAt(s)` (the gables rise to the ridge) */
  const wall = (axis, fixed, a, b, out, topAt, holes) => {
    const N = 40, ds = (b - a) / N;
    for (let i = 0; i < N; i++) {
      const s0 = a + i * ds, s1 = s0 + ds, sm = (s0 + s1) / 2;
      // the column of boards here, broken by any opening that covers it
      let spans = [[TOP - 0.02, topAt(sm)]];
      for (const h of holes) if (sm > h.s0 && sm < h.s1) spans = spans.flatMap(([y0, y1]) => [[y0, Math.min(y1, h.y0)], [Math.max(y0, h.y1), y1]].filter(([p, q]) => q - p > 0.01));
      for (const [y0, y1] of spans) {
        const c = axis === 'x' ? V(sm, (y0 + y1) / 2, fixed - out * WT / 2) : V(fixed - out * WT / 2, (y0 + y1) / 2, sm);
        const o = { grain: 1, tileL: 2.0, tile: 1.0, ou: (y0 - TOP) / 2.0, ov: s0 - a, swap: true };
        if (axis === 'x') box(bag('wall'), c, ds / 2, (y1 - y0) / 2, WT / 2, { ...o, grain: 1 });
        else box(bag('wall'), c, WT / 2, (y1 - y0) / 2, ds / 2, { ...o, grain: 1 });
      }
    }
    // battens over the seams, every 0.2 m (the sheet's five boards to a metre)
    for (let s = a + 0.2; s < b - 0.05; s += 0.2) {
      let spans = [[TOP, topAt(s) - 0.03]];
      for (const h of holes) if (s > h.s0 - 0.04 && s < h.s1 + 0.04) spans = spans.flatMap(([y0, y1]) => [[y0, Math.min(y1, h.y0 - 0.06)], [Math.max(y0, h.y1 + 0.06), y1]].filter(([p, q]) => q - p > 0.05));
      for (const [y0, y1] of spans) {
        const c = axis === 'x' ? V(s, (y0 + y1) / 2, fixed + out * 0.013) : V(fixed + out * 0.013, (y0 + y1) / 2, s);
        if (axis === 'x') box(bag('wall'), c, 0.03, (y1 - y0) / 2, 0.013, { grain: 1, tileL: 2, tile: 1, ou: R(), ov: R(), swap: true });
        else box(bag('wall'), c, 0.013, (y1 - y0) / 2, 0.03, { grain: 1, tileL: 2, tile: 1, ou: R(), ov: R(), swap: true });
      }
    }
  };
  const flat = () => EAVE;
  const gable = (z) => EAVE + Math.max(0, HALFD - Math.abs(z - SZM)) * Math.tan(PITCHA);
  const winHole = (w) => ({ s0: w.c - w.w / 2, s1: w.c + w.w / 2, y0: w.y0, y1: w.y1 });
  wall('x', SZ1, SX0, SX1, 1, flat, WIN.filter((w) => w.wall === 'N').map(winHole));
  wall('x', SZ0, SX0, SX1, -1, flat, WIN.filter((w) => w.wall === 'S').map(winHole));
  wall('z', SX0, SZ0, SZ1, -1, gable, [{ s0: DOOR.z0, s1: DOOR.z1, y0: TOP - 0.1, y1: DOOR.top }, ...WIN.filter((w) => w.wall === 'W').map(winHole)]);
  wall('z', SX1, SZ0, SZ1, 1, gable, []);
  // corner posts, a sill plate, the door's and the windows' frames
  for (const [cx, cz] of [[SX0, SZ0], [SX0, SZ1], [SX1, SZ0], [SX1, SZ1]]) box(bag('timber'), V(cx, (TOP + EAVE) / 2, cz), 0.07, (EAVE - TOP) / 2, 0.07, { grain: 1, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  box(bag('timber'), V(SX0 - 0.03, (TOP + DOOR.top) / 2, DOOR.z0 - 0.04), 0.04, (DOOR.top - TOP) / 2 + 0.04, 0.04, { grain: 1, tileL: 2, tile: 0.5 });
  box(bag('timber'), V(SX0 - 0.03, (TOP + DOOR.top) / 2, DOOR.z1 + 0.04), 0.04, (DOOR.top - TOP) / 2 + 0.04, 0.04, { grain: 1, tileL: 2, tile: 0.5 });
  box(bag('timber'), V(SX0 - 0.03, DOOR.top + 0.05, (DOOR.z0 + DOOR.z1) / 2), 0.04, 0.05, (DOOR.z1 - DOOR.z0) / 2 + 0.08, { grain: 2, tileL: 2, tile: 0.5 });
  // (each window's glass its own mesh, `pier.glass0..2`: the game breaks them one at a time — 2026-12-11, the owner: "make the glass windows here break")
  WIN.forEach((w, wi) => {
    const glassBag = bag('glass' + wi);
    const cx = w.wall === 'W' ? SX0 : w.c, cz = w.wall === 'N' ? SZ1 : w.wall === 'S' ? SZ0 : w.c, out = w.wall === 'N' ? 1 : -1;
    const fr = (dx, dy, dz, hx, hy, hz) => box(bag('timber'), V(cx + dx, dy, cz + dz), hx, hy, hz, { tileL: 2, tile: 0.5, ou: R(), ov: R() });
    if (w.wall === 'W') {
      fr(-0.03, w.y0 - 0.03, 0, 0.05, 0.035, w.w / 2 + 0.08); fr(-0.03, w.y1 + 0.03, 0, 0.04, 0.035, w.w / 2 + 0.08);
      fr(-0.03, (w.y0 + w.y1) / 2, -w.w / 2 - 0.03, 0.04, (w.y1 - w.y0) / 2, 0.035); fr(-0.03, (w.y0 + w.y1) / 2, w.w / 2 + 0.03, 0.04, (w.y1 - w.y0) / 2, 0.035);
      fr(-0.02, (w.y0 + w.y1) / 2, 0, 0.015, (w.y1 - w.y0) / 2, 0.015); fr(-0.02, (w.y0 + w.y1) / 2, 0, 0.015, 0.015, w.w / 2);
      box(glassBag, V(cx - 0.02, (w.y0 + w.y1) / 2, cz), 0.004, (w.y1 - w.y0) / 2, w.w / 2, { tileL: 1, tile: 1 });
    } else {
      const oz = out * 0.03;
      fr(0, w.y0 - 0.03, oz, w.w / 2 + 0.08, 0.035, 0.05); fr(0, w.y1 + 0.03, oz, w.w / 2 + 0.08, 0.035, 0.04);
      fr(-w.w / 2 - 0.03, (w.y0 + w.y1) / 2, oz, 0.035, (w.y1 - w.y0) / 2, 0.04); fr(w.w / 2 + 0.03, (w.y0 + w.y1) / 2, oz, 0.035, (w.y1 - w.y0) / 2, 0.04);
      fr(0, (w.y0 + w.y1) / 2, out * 0.02, 0.015, (w.y1 - w.y0) / 2, 0.015); fr(0, (w.y0 + w.y1) / 2, out * 0.02, w.w / 2, 0.015, 0.015);
      box(glassBag, V(cx, (w.y0 + w.y1) / 2, cz + out * 0.02), w.w / 2, (w.y1 - w.y0) / 2, 0.004, { tileL: 1, tile: 1 });
    }
  });
  /* the roof: purlins along it, a rafter pair at each gable and two between, tie beams across, then the iron — sheets
   * lapped one over the next, each a hair askew, and a ridge cap */
  const OH = 0.32, GO = 0.24, slopeL = (HALFD + OH) / Math.cos(PITCHA);
  for (const sg of [-1, 1]) {
    const dz = sg, nrm = V(0, Math.cos(PITCHA), sg * Math.sin(PITCHA));
    for (let k = 0; k < 4; k++) {
      const t = (k + 0.5) / 4 * HALFD, y = RIDGE - t * Math.tan(PITCHA) - 0.08, z = SZM + dz * t;
      box(bag('timber'), V((SX0 + SX1) / 2, y, z), (SX1 - SX0) / 2 + GO, 0.05, 0.045, { grain: 0, tileL: 2, tile: 0.5, ou: R(), ov: R(), rx: -sg * PITCHA });
    }
    for (const x of [SX0 + 0.04, SX0 + 1.5, SX0 + 3.0, SX1 - 0.04]) {
      const Lr = HALFD / Math.cos(PITCHA);
      box(bag('timber'), V(x, (RIDGE + EAVE) / 2 - 0.16, SZM + dz * HALFD / 2), 0.04, 0.07, Lr / 2 + 0.05, { grain: 2, tileL: 2, tile: 0.5, ou: R(), ov: R(), rx: sg * PITCHA });
    }
    // the iron: 7 sheets a side, 0.76 m wide with a corrugation's lap
    const ud = V(0, -Math.sin(PITCHA), sg * Math.cos(PITCHA)), vd = V(1, 0, 0);
    let x = SX0 - GO;
    for (let i = 0; i < 7; i++) {
      const w = 0.78, o = V(x + (R() - 0.5) * 0.02, RIDGE + 0.03 + i * 0.002, SZM);
      const u2 = ud.clone().applyAxisAngle(V(0, 1, 0) .clone().cross(ud).normalize(), (R() - 0.5) * 0.01);
      corr(bag('tin'), o, u2, vd, nrm, slopeL, w, 10, 0.012, R(), R());
      x += 0.71;
      if (x > SX1 + GO - 0.2) break;
    }
  }
  // ridge cap (a bent strip each side) and the barge boards up the gables
  for (const sg of [-1, 1]) { const nrm = V(0, Math.cos(PITCHA), sg * Math.sin(PITCHA)), ud = V(0, -Math.sin(PITCHA), sg * Math.cos(PITCHA));
    const o = V(SX0 - GO, RIDGE + 0.06, SZM); corr(bag('tin'), o, ud, V(1, 0, 0), nrm, 0.22, SX1 - SX0 + 2 * GO, 1, 0.0, R(), R()); }
  for (const gx of [SX0 - GO + 0.02, SX1 + GO - 0.02]) for (const sg of [-1, 1]) {
    const Lr = slopeL;
    box(bag('timber'), V(gx, RIDGE - 0.05 - (Lr / 2) * Math.sin(PITCHA), SZM + sg * (Lr / 2) * Math.cos(PITCHA)), 0.025, 0.10, Lr / 2, { grain: 2, tileL: 2, tile: 0.5, ou: R(), ov: R(), rx: sg * PITCHA });
  }
  // the tie beams, and the loft over the landward end (the old attic's floor), boards on joists
  for (const x of [SX0 + 0.06, SX0 + 1.5, SX0 + 3.0, SX1 - 0.06]) box(bag('timber'), V(x, EAVE - 0.08, SZM), 0.05, 0.08, HALFD, { grain: 2, tileL: 2, tile: 0.5, ou: R(), ov: R() });
  const LOFT = { x0: 9.30, x1: SX1 - 0.05, y: EAVE - 0.18 };
  for (let z = SZ0 + 0.15; z < SZ1 - 0.1; z += 0.232) box(bag('board'), V((LOFT.x0 + LOFT.x1) / 2, LOFT.y, z), (LOFT.x1 - LOFT.x0) / 2, 0.025, 0.11, { grain: 0, tileL: 4, tile: 0.22, ou: R() * 0.5, uvRow: [0.5, 0.62] });
  for (const z of [SZ0 + 0.3, SZM - 0.9, SZM + 0.9, SZ1 - 0.3]) box(bag('timber'), V((LOFT.x0 + LOFT.x1) / 2, LOFT.y - 0.1, z), (LOFT.x1 - LOFT.x0) / 2, 0.07, 0.04, { grain: 0, tileL: 2, tile: 0.5 });
  // its ladder, leaning at the loft's edge by the north wall (where the old one stood: x 8.79-9.42, z -217.12..-216.55)
  { const lz0 = -217.05, lz1 = -216.60, xb = 8.85, xt = 9.32, yb = TOP, yt = LOFT.y + 0.5;
    for (const z of [lz0, lz1]) { const L = Math.hypot(xt - xb, yt - yb), ang = Math.atan2(yt - yb, xt - xb); box(bag('timber'), V((xb + xt) / 2, (yb + yt) / 2, z), L / 2, 0.035, 0.025, { rz: ang, grain: 0, tileL: 2, tile: 0.5 }); }
    for (let t = 0.12; t < 0.95; t += 0.11) box(bag('timber'), V(xb + (xt - xb) * t, yb + (yt - yb) * t, (lz0 + lz1) / 2), 0.02, 0.02, (lz1 - lz0) / 2, { grain: 2, tileL: 1, tile: 0.2 });
    colliders.push({ x0: 8.79, x1: 9.42, z0: -217.12, z1: -216.55, top: TOP + 0.6, mat: 'wood' }); }

  /* ---- the porch: a lean-to over the lamp and the chair on the shed's seaward face ---- */
  const POR = { x0: 5.07, z0: -221.05, z1: -219.05, yHi: TOP + 2.42, yLo: TOP + 1.98 };
  for (const pz of [POR.z0 + 0.06, POR.z1 - 0.06]) { box(bag('timber'), V(POR.x0 + 0.06, (TOP + POR.yLo) / 2, pz), 0.05, (POR.yLo - TOP) / 2, 0.05, { grain: 1, tileL: 2, tile: 0.5, ou: R() });
    colliders.push({ x: POR.x0 + 0.06, z: pz, r: 0.09, top: POR.yLo, mat: 'wood' }); }
  box(bag('timber'), V(POR.x0 + 0.06, POR.yLo + 0.05, (POR.z0 + POR.z1) / 2), 0.05, 0.06, (POR.z1 - POR.z0) / 2 + 0.06, { grain: 2, tileL: 2, tile: 0.5 });
  { const run = SX0 - POR.x0, ang = Math.atan2(POR.yHi - POR.yLo, run), L = run / Math.cos(ang) + 0.18;
    for (const pz of [POR.z0 + 0.06, (POR.z0 + POR.z1) / 2, POR.z1 - 0.06]) box(bag('timber'), V((POR.x0 + SX0) / 2, (POR.yLo + POR.yHi) / 2 + 0.05, pz), L / 2, 0.05, 0.035, { rz: ang, grain: 0, tileL: 2, tile: 0.5 });
    const nrm = V(-Math.sin(ang), Math.cos(ang), 0), ud = V(-Math.cos(ang), -Math.sin(ang), 0);
    for (let i = 0; i < 3; i++) corr(bag('tin'), V(SX0 + 0.05, POR.yHi + 0.13, POR.z0 - 0.06 + i * 0.70), ud, V(0, 0, 1), nrm, L + 0.05, 0.76, 10, 0.012, R(), R()); }

  /* ---- THE DOOR, on the old hinge (x 6.646, z -217.044): planks with a ledge and brace, its own mesh to swing ---- */
  const doorBag = new Bag();
  { const dz0 = DOOR.z0 + 0.01, dz1 = DOOR.z1 - 0.01, w = dz1 - dz0, h = DOOR.top - TOP - 0.02;
    for (let i = 0; i < 5; i++) { const zc = dz1 - (i + 0.5) * w / 5; box(doorBag, V(0, h / 2 + 0.01, zc - DOOR.z1), 0.02, h / 2, w / 10 - 0.003, { grain: 1, tileL: 2, tile: 1, ou: R(), ov: i * 0.2, swap: true }); }
    for (const y of [0.25, h - 0.25]) box(doorBag, V(-0.035, y, (dz0 + dz1) / 2 - DOOR.z1), 0.015, 0.06, w / 2 - 0.02, { grain: 2, tileL: 2, tile: 1, ou: R() });
    const L = Math.hypot(w - 0.1, h - 0.6), ang = Math.atan2(h - 0.6, w - 0.1);
    box(doorBag, V(-0.035, h / 2, (dz0 + dz1) / 2 - DOOR.z1), 0.015, 0.05, L / 2, { rx: ang, grain: 2, tileL: 2, tile: 1 }); }

  /* ---- the sea end's lantern post (the old post's place, x -3.0 z -214.2) and its lantern on an iron arm ---- */
  const POST = { x: -3.02, z: -214.22, top: TOP + 2.30 };
  box(bag('timber'), V(POST.x, (TOP - 1.0 + POST.top) / 2, POST.z), 0.08, (POST.top - TOP + 1.0) / 2, 0.08, { grain: 1, tileL: 2, tile: 0.5, ou: R() });
  colliders.push({ x: POST.x, z: POST.z, r: 0.12, top: POST.top, mat: 'wood' });
  const LANT = V(POST.x, TOP + 1.88, POST.z - 0.42);          // under the arm, over the boards
  tube(bag('iron'), [V(POST.x, POST.top - 0.18, POST.z - 0.06), V(POST.x, POST.top - 0.20, POST.z - 0.42)], 0.018, { seg: 5 });
  tube(bag('iron'), [V(POST.x, POST.top - 0.55, POST.z - 0.06), V(POST.x, POST.top - 0.21, POST.z - 0.36)], 0.012, { seg: 4 });
  const lanterns = [];
  /* A STORM LANTERN: an oil fount, a bulged glass globe with the flame standing in it on its wick, a cap, a cage and a bail
   * (2026-12-07, the owner, under the one hung in the shed: "fix this light". It was a solid glowing column for the glass on an
   * iron ring with no bottom — from below, where you see a lamp hung over your head, the ring's near half was a black crescent
   * and the column a flat white slab. Every piece is closed underneath now, and you look through amber glass at a flame.) */
  const lantern = (p, s) => {
    const y = (k) => p.y + k * s;
    cyl(bag('liron'), p.x, p.z, 0.088 * s, y(-0.175), y(-0.11), { seg: 12, tileL: 1, tile: 1, capLo: true });                 // the fount
    cyl(bag('liron'), p.x, p.z, 0.094 * s, y(-0.118), y(-0.105), { seg: 12, tileL: 1, tile: 1, capLo: true });                // its collar, the globe's seat
    lathe(bag('lglass'), p.x, p.z, [[0.058, -0.105], [0.074, -0.075], [0.082, -0.03], [0.082, 0.02], [0.074, 0.07], [0.06, 0.105]].map(([r, k]) => [r * s, y(k)]), 14);
    cyl(bag('liron'), p.x, p.z, 0.011 * s, y(-0.105), y(-0.07), { seg: 6, tileL: 1, tile: 1 });                                // the wick's burner
    lathe(bag('flame'), p.x, p.z, [[0.006, -0.07], [0.026, -0.052], [0.03, -0.03], [0.022, -0.005], [0.01, 0.018], [0.0008, 0.035]].map(([r, k]) => [r * s, y(k)]), 8);
    cyl(bag('liron'), p.x, p.z, 0.072 * s, y(0.105), y(0.15), { seg: 12, tileL: 1, tile: 1, capLo: true });                   // the cap
    cyl(bag('liron'), p.x, p.z, 0.036 * s, y(0.15), y(0.21), { seg: 8, tileL: 1, tile: 1 });                                  // the chimney
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, c = Math.cos(a) * s, d = Math.sin(a) * s;                // the cage's guards, bowed round the globe
      tube(bag('liron'), [V(p.x + c * 0.09, y(-0.11), p.z + d * 0.09), V(p.x + c * 0.097, y(-0.03), p.z + d * 0.097), V(p.x + c * 0.097, y(0.03), p.z + d * 0.097), V(p.x + c * 0.08, y(0.11), p.z + d * 0.08)], 0.005 * s, { seg: 3 }); }
    tube(bag('liron'), sag(V(p.x - 0.08 * s, y(0.13), p.z), V(p.x + 0.08 * s, y(0.13), p.z), -0.12 * s, 8), 0.005 * s, { seg: 3 });
    lanterns.push(p.clone());
  };
  lantern(LANT, 1.0);
  // an iron ladder down the sea end into the water
  { const lx = J.x0 - 0.05, zs = [-215.25, -214.75];
    for (const z of zs) tube(bag('iron'), [V(lx + 0.06, TOP + 0.75, z), V(lx, TOP - 0.02, z), V(lx, -1.6, z)], 0.02, { seg: 5 });
    for (let y = TOP - 0.3; y > -1.4; y -= 0.3) tube(bag('iron'), [V(lx, y, zs[0]), V(lx, y, zs[1])], 0.014, { seg: 4 }); }

  /* ---- the porch lamp on the shed wall, by the window (the old lamp's place, raised to a hand over the head) ---- */
  const DLAMP = V(SX0 - 0.20, TOP + 1.78, -219.62);
  tube(bag('iron'), [V(SX0, DLAMP.y + 0.26, DLAMP.z), V(DLAMP.x, DLAMP.y + 0.26, DLAMP.z), V(DLAMP.x, DLAMP.y + 0.22, DLAMP.z)], 0.012, { seg: 4 });
  lantern(DLAMP, 0.85);
  // and the one inside, hung from the middle tie beam
  const ILAMP = V(SX0 + 1.5, EAVE - 0.62, -218.9);
  tube(bag('iron'), [V(ILAMP.x, EAVE - 0.16, ILAMP.z), V(ILAMP.x, ILAMP.y + 0.18, ILAMP.z)], 0.006, { seg: 3 });
  lantern(ILAMP, 0.8);

  /* ---- inside: the table (the old one's box: top 2.585, x 9.45-10.86, z -220.72..-218.73), a shelf, a net ---- */
  { const T = { x0: 9.45, x1: 10.86, z0: -220.72, z1: -218.73, y: opts.TABLE_Y };
    for (let i = 0; i < 6; i++) { const zc = T.z0 + (i + 0.5) * (T.z1 - T.z0) / 6; box(bag('board'), V((T.x0 + T.x1) / 2, T.y - 0.025, zc), (T.x1 - T.x0) / 2, 0.025, (T.z1 - T.z0) / 12 - 0.004, { grain: 0, tileL: 4, tile: 0.2, ou: R() * 0.6, uvRow: [0.25, 0.37] }); }
    for (const [lx, lz] of [[T.x0 + 0.08, T.z0 + 0.08], [T.x1 - 0.08, T.z0 + 0.08], [T.x0 + 0.08, T.z1 - 0.08], [T.x1 - 0.08, T.z1 - 0.08]]) box(bag('timber'), V(lx, (TOP + T.y - 0.05) / 2, lz), 0.04, (T.y - 0.05 - TOP) / 2, 0.04, { grain: 1, tileL: 2, tile: 0.5, ou: R() });
    for (const z of [T.z0 + 0.08, T.z1 - 0.08]) box(bag('timber'), V((T.x0 + T.x1) / 2, T.y - 0.12, z), (T.x1 - T.x0) / 2 - 0.08, 0.05, 0.02, { grain: 0, tileL: 2, tile: 0.5 });
    colliders.push({ x0: T.x0, x1: T.x1, z0: T.z0, z1: T.z1, top: T.y, mat: 'wood' }); }
  // a shelf on the south wall: two boards on brackets, bottles and tins on them
  { const sz = SZ0 + 0.18, xa = 7.2, xb = 8.9;
    for (const y of [TOP + 1.25, TOP + 1.72]) { box(bag('board'), V((xa + xb) / 2, y, sz), (xb - xa) / 2, 0.018, 0.13, { grain: 0, tileL: 4, tile: 0.22, ou: R() * 0.5, uvRow: [0.62, 0.74] });
      for (const bx of [xa + 0.15, xb - 0.15]) box(bag('timber'), V(bx, y - 0.09, sz - 0.04), 0.02, 0.08, 0.08, { tileL: 1, tile: 0.5 });
      for (let k = 0; k < 6; k++) { const px = xa + 0.2 + R() * (xb - xa - 0.4), kind = R();
        if (kind < 0.5) cyl(bag('bottle'), px, sz + (R() - 0.5) * 0.12, 0.035, y + 0.018, y + 0.24 + R() * 0.08, { seg: 8, tileL: 1, tile: 1 });
        else cyl(bag('iron'), px, sz + (R() - 0.5) * 0.12, 0.05, y + 0.018, y + 0.13, { seg: 9, tileL: 1, tile: 1 }); } }
    colliders.push({ x0: xa, x1: xb, z0: SZ0, z1: SZ0 + 0.33, top: TOP + 1.75, mat: 'wood' }); }

  /* ---- outside: floats and buoys on the north wall (where the old wheel hung), rope coils, fish boxes ---- */
  { const wz = SZ1 + 0.06;
    /* (2026-11-28: the four green glass floats that hung beside the north window are gone with the coil that hung in it — the
     * owner's "random things floating in this window": lit flat by their own glow, they read as green discs stuck in the air
     * at the glass. The buoys on the window's other side stay.) */
    for (let k = 0; k < 2; k++) { const bx = 7.35 + k * 0.42; cyl(bag('buoy'), bx, wz + 0.11, 0.11, TOP + 1.05, TOP + 1.45, { seg: 10, tileL: 0.4, tile: 0.7 });
      tube(bag('rope'), [V(bx, TOP + 1.45, wz + 0.11), V(bx, TOP + 1.80, wz + 0.02)], 0.008, { seg: 3 }); }
    /* (2026-11-27, the owner: "get rid of these little claude made ropes that look horrible and use a model i had given you":
     * the two tube coils are gone; the rope off his Dock House model, hung on its own peg, goes up in main.js at these spots
     * — `ropeSpots`: where the peg's middle is, and the way the wall faces) */
    /* (2026-11-28, the owner: "there is some random things floating in this window on the dock? get rid of it": the second
     * spot, x 8.45, was square over the north window — 8.12 to 8.98, TOP + 1.00 to 1.72 — so its coil hung in the glass with
     * nothing behind it. One coil now, on the boards east of the floats) */
    ropeSpots.push({ x: 10.45, y: TOP + 1.62, z: wz + 0.075, yaw: 0 });
    // fish boxes stacked at the landing's north-east corner
    const fbox = (cx, cy, cz, ry) => { const hx = 0.36, hz = 0.24, hy = 0.12, q = { ry, tileL: 1, tile: 0.3, ou: R(), ov: R() };
      box(bag('crate'), V(cx, cy + 0.01, cz), hx, 0.01, hz, q);
      for (const s of [-1, 1]) { box(bag('crate'), V(cx + Math.cos(ry) * 0, cy + hy, cz) .add(V(-Math.sin(ry) * s * hz, 0, -Math.cos(ry) * s * hz)), hx, hy, 0.012, q);
        box(bag('crate'), V(cx, cy + hy, cz).add(V(Math.cos(ry) * s * hx, 0, -Math.sin(ry) * s * hx)), 0.012, hy, hz, q); } };
    fbox(11.7, TOP, -214.2, 0.1); fbox(11.68, TOP + 0.25, -214.22, 0.05); fbox(11.95, TOP, -214.85, -0.06);
    colliders.push({ x0: 11.3, x1: 12.35, z0: -215.2, z1: -213.9, top: TOP + 0.5, mat: 'wood' }); }

  /* ---- cleats on the jetty's south edge, for the boat's lines (main.js hangs the lines once the boat is in) ---- */
  const CLEATS = [V(-2.25, TOP, J.z0 + 0.14), V(2.55, TOP, J.z0 + 0.14)];
  for (const c of CLEATS) { box(bag('iron'), V(c.x, TOP + 0.05, c.z), 0.04, 0.05, 0.04, { tileL: 1, tile: 1 }); box(bag('iron'), V(c.x, TOP + 0.10, c.z), 0.16, 0.022, 0.03, { tileL: 1, tile: 1 }); }

  /* ---- landing steps down the jetty's south face to the boat (her gunwale is most of a metre under the boards): three
   * treads of 0.36 between the piles at x -1.13 and 1.41, a stringer each side, every one a collider ---- */
  // (the top tread butts the jetty's lip: no gap between them to fall through)
  { const z0 = J.z0, z1 = J.z0 - 0.44, xs = [[0.45, 1.18], [-0.20, 0.45], [-0.85, -0.20]];
    xs.forEach(([xa, xb], i) => { const top = TOP - 0.36 * (i + 1);
      for (let k = 0; k < 2; k++) box(bag('board'), V((xa + xb) / 2, top - 0.025, z0 + (z1 - z0) * (k + 0.5) / 2), (xb - xa) / 2, 0.025, Math.abs(z1 - z0) / 4 - 0.005, { grain: 0, tileL: 4, tile: 0.22, ou: R() * 0.8, uvRow: [0.125 * (i + 2), 0.125 * (i + 3)] });
      box(bag('timber'), V((xa + xb) / 2, top - 0.15, (z0 + z1) / 2), (xb - xa) / 2 - 0.02, 0.1, Math.abs(z1 - z0) / 2 - 0.04, { grain: 0, tileL: 2, tile: 0.5, ou: R() });
      colliders.push({ x0: xa, x1: xb, z0: z1, z1: z0, top, mat: 'wood' }); });
    for (const z of [z0 - 0.03, z1 + 0.03]) { const L = Math.hypot(2.1, 1.1), ang = Math.atan2(1.1, 2.1); box(bag('timber'), V(0.16, TOP - 0.62, z), L / 2, 0.09, 0.03, { rz: ang, grain: 0, tileL: 2, tile: 0.5 }); } }

  /* ---- the steps down off the landing's land end to the sand (2026-11-30, the owner, with a screenshot: "make these stairs
   * connect to the dock"). They were boxes left from the old dock model (`buildDockSteps`), set off the OLD deck's lip — 15 cm
   * short of these boards and 18 cm under them, a dark gap between, and each a slab of stretched wood that read as stone. Built
   * here now, off THIS landing's edge: three treads of two boards each in the deck's own board atlas, the top one tucked under
   * the landing's lip, a timber body under every tread down into the sand (a closed riser at every step), a stringer down each
   * side, every tread a collider ---- */
  { const cz = Z - 3.11, HW = 1.55, TREAD = 0.46, RISE = 0.18, LAP = 0.07, SINK = -0.45;
    const tops = [];
    for (let i = 0; i < 3; i++) {
      const top = TOP - RISE * (i + 1), xa = LD.x1 + i * TREAD - (i === 0 ? LAP : 0), xb = LD.x1 + (i + 1) * TREAD;
      tops.push(top);
      for (let k = 0; k < 2; k++) {
        const c0 = xa + (xb - xa) * k / 2, c1 = xa + (xb - xa) * (k + 1) / 2, row = (i * 2 + k + 3) % 8;
        box(bag('board'), V((c0 + c1) / 2, top - PL / 2, cz), (c1 - c0) / 2 - 0.004, PL / 2, HW, { grain: 2, tileL: 4, tile: 0.22, ou: R() * 0.8, uvRow: [0.125 * row, 0.125 * (row + 1)] });
      }
      // the body under it, its land face the riser down to the next tread, buried in the sand
      box(bag('timber'), V((xa + xb) / 2 + 0.01, (top - PL + SINK) / 2, cz), (xb - xa) / 2 - 0.012, (top - PL - SINK) / 2, HW - 0.03, { grain: 2, tileL: 2, tile: 0.5, ou: R(), ov: R() });
      colliders.push({ x0: xa, x1: xb, z0: cz - HW, z1: cz + HW, top, mat: 'wood' });
    }
    // a stringer down each side, from under the landing's lip into the sand
    const run = 3 * TREAD + 0.25, drop = TOP - tops[2] + 0.30, L = Math.hypot(run, drop), ang = Math.atan2(drop, run);
    for (const sg of [-1, 1]) box(bag('timber'), V(LD.x1 + run / 2 - 0.05, (TOP + tops[2]) / 2 - 0.26, cz + sg * (HW + 0.04)), L / 2, 0.14, 0.04, { rz: -ang, grain: 0, tileL: 2, tile: 0.5, ou: R() });
  }

  /* ======================================================================== the materials */
  const night = (hex) => new THREE.Color(hex);
  const mat = (name, o) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o }); m.name = 'pier.' + name; return m; };
  const boardT = tex('assets/dock-board.jpg'), boardN = tex('assets/dock-board-n.jpg');
  const wallT = tex('assets/dock-wall.jpg'), wallN = tex('assets/dock-wall-n.jpg');
  const tinT = tex('assets/dock-tin.jpg'), tinN = tex('assets/dock-tin-n.jpg');
  const ropeT = tex('assets/dock-rope.jpg'), ropeN = tex('assets/dock-rope-n.jpg');
  const woodT = tex('assets/wreck-wood.jpg'), woodN = tex('assets/wreck-wood-n.jpg');
  const steelT = tex('assets/wreck-steel.jpg'), steelN = tex('assets/wreck-steel-n.jpg');
  const M = {
    board: mat('board', { map: boardT, normalMap: boardN, normalScale: new THREE.Vector2(0.8, 0.8), color: 0xd6dbe0, emissive: night(0x8c98b0), emissiveMap: boardT, emissiveIntensity: 0.17 }),
    timber: mat('timber', { map: woodT, normalMap: woodN, color: 0xc4c6c8, emissive: night(0x8c98b0), emissiveMap: woodT, emissiveIntensity: 0.18 }),
    pile: mat('pile', { map: woodT, normalMap: woodN, color: 0xd0cabe, emissive: night(0x8c98b0), emissiveMap: woodT, emissiveIntensity: 0.22 }),
    wall: mat('wall', { map: wallT, normalMap: wallN, color: 0xdcdcdc, emissive: night(0x8c98b0), emissiveMap: wallT, emissiveIntensity: 0.16 }),
    tin: mat('tin', { map: tinT, normalMap: tinN, color: 0xd6ccc4, roughness: 0.78, emissive: night(0x8c98b0), emissiveMap: tinT, emissiveIntensity: 0.18, side: THREE.DoubleSide }),
    rope: mat('rope', { map: ropeT, normalMap: ropeN, color: 0xa8a294, emissive: night(0x8c98b0), emissiveMap: ropeT, emissiveIntensity: 0.18 }),
    iron: mat('iron', { map: steelT, normalMap: steelN, color: 0x8a8480, roughness: 0.7, emissive: night(0x8c98b0), emissiveMap: steelT, emissiveIntensity: 0.16 }),
    crate: mat('crate', { map: boardT, normalMap: boardN, color: 0xc8c0b0, emissive: night(0x8c98b0), emissiveMap: boardT, emissiveIntensity: 0.22 }),
    glass: mat('glass', { color: 0x30363a, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.55, emissive: night(0xffa860), emissiveIntensity: 0.55, depthWrite: false }),
    liron: mat('liron', { map: steelT, normalMap: steelN, color: 0x6a625c, roughness: 0.6, emissive: night(0x3c2a1a), emissiveIntensity: 1 }),   // (the lantern's own iron: the flame a hand away warms it, or under it you see a black disc — flat, not through the steel's map: the owner's photo maps are near black)
    flame: mat('flame', { color: 0xffd8a0, roughness: 0.3, emissive: night(0xffb35a), emissiveIntensity: 2.4 }),
    lglass: mat('lglass', { color: 0xf6e2c4, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.3, emissive: night(0xffa858), emissiveIntensity: 0.45, depthWrite: false, side: THREE.DoubleSide }),   // (the lantern's globe: lit from the flame inside it, both its faces)
    bottle: mat('bottle', { color: 0x3c5244, roughness: 0.2, emissive: night(0x223028), emissiveIntensity: 0.5 }),
    float: mat('float', { color: 0x47705e, roughness: 0.15, emissive: night(0x2a4a40), emissiveIntensity: 0.55 }),
    buoy: mat('buoy', { color: 0x7a3a2c, roughness: 0.8, emissive: night(0x3a2a28), emissiveIntensity: 0.5 }),
  };
  const meshes = {};
  for (const [k, b] of Object.entries(bags)) {
    const m = new THREE.Mesh(b.geo(), M[k] || (/^glass\d$/.test(k) ? M.glass : null)); m.name = 'pier.' + k; G.add(m); meshes[k] = m;
    if (/^glass/.test(k) || k === 'flame' || k === 'lglass') m.renderOrder = 2;
  }
  const doorMesh = new THREE.Mesh(doorBag.geo(), M.wall); doorMesh.name = 'pier.door';
  const doorPivot = new THREE.Group(); doorPivot.position.set(6.646 - 0.02, TOP, DOOR.z1); doorPivot.add(doorMesh); G.add(doorPivot);
  // the lanterns' halos: a soft sprite each, additive, so the glass sits in a little of its own light in the mist
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const im = g.createImageData(64, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.max(0, Math.exp(-d * d * 7) - 0.02); const i = (y * 64 + x) * 4; im.data[i] = 255; im.data[i + 1] = 196; im.data[i + 2] = 130; im.data[i + 3] = a * 255; }
    g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); })();
  const halos = lanterns.map((p, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xffffff, transparent: true, opacity: i === 2 ? 0.30 : 0.42, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
    s.position.copy(p); s.scale.setScalar(i === 2 ? 0.9 : 1.25); s.renderOrder = 3; s.name = 'pier.halo'; G.add(s); return s; });

  /* ---- the moon's casters: the deck (a slab under the boards' top, so a board never shades itself), the shed, its
   * roof, the porch ---- */
  casters.push({ cx: (J.x0 + J.x1) / 2, cz: (J.z0 + J.z1) / 2, yaw: 0, hx: (J.x1 - J.x0) / 2, hz: (J.z1 - J.z0) / 2, y0: BEAR_Y - 0.12, y1: TOP - 0.06 });
  casters.push({ cx: (LD.x0 + LD.x1) / 2, cz: (LD.z0 + LD.z1) / 2, yaw: 0, hx: (LD.x1 - LD.x0) / 2, hz: (LD.z1 - LD.z0) / 2, y0: BEAR_Y - 0.12, y1: TOP - 0.06 });
  const SHED = { cx: (SX0 + SX1) / 2, cz: SZM, yaw: 0, hx: (SX1 - SX0) / 2, hz: HALFD, y0: TOP, y1: EAVE, shed: true };
  casters.push(SHED);
  casters.push({ cx: (SX0 + SX1) / 2, cz: SZM, yaw: 0, hx: (SX1 - SX0) / 2 + GO, hz: HALFD * 0.5, y0: EAVE, y1: RIDGE - 0.3 });

  /* ======================================================================== the light (`pierLit`) */
  const U = {
    uShedA: { value: new THREE.Vector3(SX0, TOP - 0.05, SZ0) }, uShedB: { value: new THREE.Vector3(SX1, RIDGE, SZ1) },
    uRoof: { value: new THREE.Vector4(EAVE, SZM, Math.tan(PITCHA), HALFD) },
    uWinS: { value: new THREE.Vector4(WIN[1].c - WIN[1].w / 2, WIN[1].y0, WIN[1].c + WIN[1].w / 2, WIN[1].y1) },
    uWinN: { value: new THREE.Vector4(WIN[0].c - WIN[0].w / 2, WIN[0].y0, WIN[0].c + WIN[0].w / 2, WIN[0].y1) },
    uWinW: { value: new THREE.Vector4(WIN[2].c - WIN[2].w / 2, WIN[2].y0, WIN[2].c + WIN[2].w / 2, WIN[2].y1) },
    uDoor: { value: new THREE.Vector4(DOOR.z0, TOP, DOOR.z1, DOOR.top) }, uDoorOpen: { value: 0 },
    uDeckJ: { value: new THREE.Vector4(J.x0, J.z0, J.x1, J.z1) }, uDeckL: { value: new THREE.Vector4(LD.x0, LD.z0, LD.x1, LD.z1) }, uDeckY: { value: TOP },
    uLampP: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, -999, 0)) },
    uBoatA: { value: new THREE.Vector4(0, 0, 1, 0) }, uBoatB: { value: new THREE.Vector4(0, 0, -9, -9) },     // the boat: centre x z, cos, sin | half x z, keel y, gunwale y
    uMoonK: { value: 1.0 },
  };
  const MD = MOON_DIR.clone().normalize();
  const GLSL = `
uniform vec3 uShedA, uShedB; uniform vec4 uRoof; uniform vec4 uWinS, uWinN, uWinW, uDoor, uDeckJ, uDeckL, uBoatA, uBoatB; uniform float uDoorOpen, uDeckY, uMoonK;
uniform vec3 uLampP[4];
varying vec3 vPW;
float pTop(float z) { return uRoof.x + max(0.0, uRoof.w - abs(z - uRoof.y)) * uRoof.z; }   // the underside of the roof over z
float pInShed(vec3 p) { return step(uShedA.x, p.x) * step(p.x, uShedB.x) * step(uShedA.z, p.z) * step(p.z, uShedB.z) * step(uShedA.y, p.y) * step(p.y, pTop(p.z)); }
float pOnDeck(vec2 q) { return max(step(uDeckJ.x, q.x) * step(q.x, uDeckJ.z) * step(uDeckJ.y, q.y) * step(q.y, uDeckJ.w), step(uDeckL.x, q.x) * step(q.x, uDeckL.z) * step(uDeckL.y, q.y) * step(q.y, uDeckL.w)); }
/* the segment p -> q through the shed's walls: 1 clear, 0 stopped. Where it crosses a wall plane inside the wall, it is
 * stopped unless that point is in the door (open) or a window. */
float pWalls(vec3 p, vec3 q) {
  float v = 1.0, crossed = 0.0; vec3 d = q - p;
  for (int k = 0; k < 2; k++) {                       // the gable ends, west (the door) and east
    float X = k == 0 ? uShedA.x : uShedB.x;
    if (abs(d.x) < 1e-4) continue;
    float t = (X - p.x) / d.x; if (t <= 0.0 || t >= 1.0) continue;
    vec3 h = p + d * t;
    if (h.z < uShedA.z || h.z > uShedB.z || h.y < uShedA.y || h.y > pTop(h.z)) continue;
    crossed = 1.0;
    float open = 0.0;
    if (k == 0) open = max(uDoorOpen * step(uDoor.x, h.z) * step(h.z, uDoor.z) * step(h.y, uDoor.w), step(uWinW.x, h.z) * step(h.z, uWinW.z) * step(uWinW.y, h.y) * step(h.y, uWinW.w) * 0.85);
    v *= open;
  }
  for (int k = 0; k < 2; k++) {                       // the long walls, south and north, to the eaves
    float Zw = k == 0 ? uShedA.z : uShedB.z;
    if (abs(d.z) < 1e-4) continue;
    float t = (Zw - p.z) / d.z; if (t <= 0.0 || t >= 1.0) continue;
    vec3 h = p + d * t;
    if (h.x < uShedA.x || h.x > uShedB.x || h.y < uShedA.y || h.y > uRoof.x) continue;
    crossed = 1.0;
    vec4 w = k == 0 ? uWinS : uWinN;
    v *= step(w.x, h.x) * step(h.x, w.z) * step(w.y, h.y) * step(h.y, w.w) * 0.85;
  }
  // one end in and one out with no wall crossed between them: it went through the roof (or the floor)
  if (crossed < 0.5 && abs(pInShed(p) - pInShed(q)) > 0.5) v = 0.0;
  return v;
}
// the deck between them (a lamp over the boards does not light their underside, nor the sea under them)
float pDeck(vec3 p, vec3 q) {
  vec3 d = q - p; if (abs(d.y) < 1e-4) return 1.0;
  float t = (uDeckY - 0.03 - p.y) / d.y; if (t <= 0.0 || t >= 1.0) return 1.0;
  vec3 h = p + d * t; return 1.0 - pOnDeck(h.xz);
}
// the boat's hull below her gunwale (her lantern lights her inside and the water round her, not through her planks)
float pBoat(vec3 p, vec3 q) {
  if (uBoatB.w < -5.0) return 1.0;
  vec3 d = q - p; vec2 c = uBoatA.xy; vec2 a = vec2(uBoatA.z, uBoatA.w), b = vec2(-a.y, a.x);
  vec3 O = vec3(dot(p.xz - c, a), p.y, dot(p.xz - c, b)), D = vec3(dot(d.xz, a), d.y, dot(d.xz, b));
  D += sign(D) * 1e-6 + vec3(equal(D, vec3(0.0))) * 1e-6;
  vec3 lo = vec3(-uBoatB.x, uBoatB.z, -uBoatB.y), hi = vec3(uBoatB.x, uBoatB.w, uBoatB.y);
  vec3 t0 = (lo - O) / D, t1 = (hi - O) / D, tn = min(t0, t1), tf = max(t0, t1);
  float tN = max(max(tn.x, tn.y), tn.z), tF = min(min(tf.x, tf.y), tf.z);
  if (tN >= tF || tF <= 0.0 || tN >= 1.0) return 1.0;          // clear of her
  bool pIn = tN < 0.0, qIn = tF > 1.0;
  if (pIn && qIn) return 1.0;                                   // both inside her
  // she is open at the top: in or out over her gunwale is clear, through her side is not
  if (pIn) return (D.y > 0.0 && abs(tf.y - tF) < 1e-4) ? 1.0 : 0.0;
  if (qIn) return (D.y < 0.0 && abs(tn.y - tN) < 1e-4) ? 1.0 : 0.0;
  return 0.0;
}
float pLampVis(int i, vec3 p) { vec3 q = uLampP[i]; return pWalls(p, q) * pDeck(p, q) * pBoat(p, q); }
// the moon past the shed: out of it only by the south window, and stopped by it from outside
float pShedMoon(vec3 p, vec3 L) {
  // (the moon is low to the south and a little to sea: a point south of the shed or seaward of it never has it in the way)
  if (p.x < uShedA.x - 0.05 || p.z < uShedA.z - 0.05 || p.y > uShedB.y) return 1.0;
  return pWalls(p, p + L * 40.0); }`;
  /* ONE PROGRAM FOR ALL OF IT (`pierLit`). Every kind of surface on the pier (and the rowboat) runs the same code — what
   * differs is a uniform each (`uKind`: the piles' tide, the iron's underside, the rim, the moon's key) — because the driver
   * builds a pipeline the first time each program is drawn, and a program a kind cost ~400 ms a kind as each came into
   * view on the walk up (`dockSplit2`). And each lamp's light is traced ONCE a fragment (`pLV`), before the lights run, not
   * once for every pooled slot it might be sitting in. */
  const KIND = { pile: [1, 0, 0.45, 0.68], tin: [0, 1, 0.45, 0.55], rope: [0, 0, 0.12, 0.68], boat: [0, 0, 0.30, 0.62] };
  const pierLit = (m, kind) => {
    const prev = m.onBeforeCompile;
    const uKind = { value: new THREE.Vector4(...(KIND[kind] || [0, 0, 0.45, 0.68])) };
    m.onBeforeCompile = (sh) => {
      if (prev) prev(sh);
      Object.assign(sh.uniforms, MOON_U, U, { uKind });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPW;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uKind;\n' + MOON_GLSL + GLSL + `
float pHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(pHash(i), pHash(i + vec3(1, 0, 0)), f.x), mix(pHash(i + vec3(0, 1, 0)), pHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(pHash(i + vec3(0, 0, 1)), pHash(i + vec3(1, 0, 1)), f.x), mix(pHash(i + vec3(0, 1, 1)), pHash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
          /* the tide on the piles: dark and wet below the high-water line, weed and barnacle crust in the lowest metre (noise,
           * not cells: a hashed grid reads as squares) */
          if (uKind.x > 0.5) {
            float hw = 0.95 + 0.12 * sin(vPW.x * 3.1 + vPW.z * 1.7);
            diffuseColor.rgb *= mix(1.0, 0.52, smoothstep(hw + 0.12, hw - 0.18, vPW.y));
            float nw = pNoise(vPW * vec3(9.0, 3.0, 9.0)), nb = pNoise(vPW * 34.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.15, 0.08), smoothstep(0.55, -0.1, vPW.y) * smoothstep(0.35, 0.7, nw) * 0.8);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.42, 0.38), smoothstep(0.80, 0.30, vPW.y) * smoothstep(-0.4, 0.1, vPW.y) * smoothstep(0.62, 0.75, nb) * 0.7);
          }`)
        .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin
          .replace('getDirectionalLightInfo( directionalLight, directLight );',
            `getDirectionalLightInfo( directionalLight, directLight );
             if (dot(directionalLight.direction * mat3(viewMatrix), pL) > 0.995) directLight.color *= bwMVis;`)
          .replace('getPointLightInfo( pointLight, geometryPosition, directLight );',
            `getPointLightInfo( pointLight, geometryPosition, directLight );
             { vec3 lw = (pointLight.position - viewMatrix[3].xyz) * mat3(viewMatrix);
               directLight.color *= distance(lw, uLampP[0]) < 0.06 ? pLV.x : distance(lw, uLampP[1]) < 0.06 ? pLV.y : distance(lw, uLampP[2]) < 0.06 ? pLV.z : distance(lw, uLampP[3]) < 0.06 ? pLV.w : 1.0; }`))
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 pN = normalize(inverseTransformDirection(normal, viewMatrix));
          vec3 pPos = vPW + pN * 0.03;
          vec3 pL = normalize(vec3(${MD.x.toFixed(4)}, ${MD.y.toFixed(4)}, ${MD.z.toFixed(4)}));
          bwMVis = bwMoonVisSkip(pPos + pN * 0.05, vec4(uShedA.x, uShedA.z, uShedB.x, uShedB.z)) * pShedMoon(pPos, pL);
          /* each lamp asks only what can stand in its way: the post's, the deck; the porch's and the room's, the shed and the deck;
           * the boat's, her hull and the deck */
          vec4 pLV = vec4(pDeck(pPos, uLampP[0]), pWalls(pPos, uLampP[1]) * pDeck(pPos, uLampP[1]), pWalls(pPos, uLampP[2]), pBoat(pPos, uLampP[3]) * pDeck(pPos, uLampP[3]));
          float pIn = pInShed(vPW + pN * 0.02);
          float pUnder = pOnDeck(vPW.xz) * smoothstep(uDeckY - 0.02, uDeckY - 0.6, vPW.y);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          /* the night's lift (what the sky gives a surface) is shut out under the boards and indoors; what the moon gives
           * is its own key on what faces it, cut by its shadows; and a rim where a surface turns from it at the edge */
          totalEmissiveRadiance *= mix(1.0, 0.42, pUnder) * mix(1.0, 0.34, pIn) * mix(0.66, 1.0, bwMVis);
          if (uKind.y > 0.5 && !gl_FrontFacing) { diffuseColor.rgb *= 0.45; totalEmissiveRadiance *= 0.5; }     // the iron's underside: soot, and only the room's lamp sees it
          float pFace = max(dot(pN, pL), 0.0);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(0.62, 0.74, 1.0) * uMoonK * uKind.w * bwMVis * pow(pFace, 0.6) * (1.0 - pIn);
          vec3 pV = normalize(cameraPosition - vPW);
          float pRim = pow(1.0 - max(dot(pN, pV), 0.0), 3.0) * smoothstep(-0.2, 0.5, dot(-pV, pL)) * (1.0 - pIn) * (1.0 - pUnder);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(0.55, 0.66, 0.92) * pRim * uKind.z * bwMVis;`);
    };
    m.customProgramCacheKey = () => 'pierLit';
    m.needsUpdate = true;
  };
  for (const [k, m] of Object.entries(M)) if (k !== 'flame' && k !== 'glass' && k !== 'lglass' && k !== 'liron') pierLit(m, k);   // (the lantern's own pieces are lit by the flame they hold: inside the shed `pierLit` takes an emissive down to 3 %)
  /* the windows glow with the room's lamp from OUTSIDE; from inside they show the night (their own glow down to a trace) */
  M.glass.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uShedA, uShedB; uniform vec4 uRoof;\nfloat gTop(float z) { return uRoof.x + max(0.0, uRoof.w - abs(z - uRoof.y)) * uRoof.z; }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 gc = cameraPosition; float gIn = step(uShedA.x, gc.x) * step(gc.x, uShedB.x) * step(uShedA.z, gc.z) * step(gc.z, uShedB.z) * step(gc.y, gTop(gc.z));
        totalEmissiveRadiance *= mix(1.0, 0.08, gIn);`);
  };
  M.glass.customProgramCacheKey = () => 'pierGlass';

  /* WHAT A THROWN THING HITS: plain stand-ins, never drawn. A prop near the pier raycasts `dockHitMeshes` every frame
   * it moves, and the drawn pier is a few meshes each the size of the whole thing — every ray paid for fifteen thousand
   * triangles, and a walk onto the deck stalled 350-450 ms a frame (`dockHitch`). Boxes and posts for what you can see. */
  const pmat = new THREE.MeshBasicMaterial({ visible: false });
  const proxy = (geo, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, pmat); m.position.set(x, y, z); m.rotation.y = ry; m.name = 'pierProxy'; G.add(m); return m; };
  const hitMeshes = [];
  for (const r of [J, LD]) hitMeshes.push(proxy(new THREE.BoxGeometry(r.x1 - r.x0, 0.30, r.z1 - r.z0), (r.x0 + r.x1) / 2, TOP - 0.15, (r.z0 + r.z1) / 2));
  hitMeshes.push(proxy(new THREE.BoxGeometry(SX1 - SX0, EAVE - TOP, 0.1), (SX0 + SX1) / 2, (TOP + EAVE) / 2, SZ0 + 0.05));
  hitMeshes.push(proxy(new THREE.BoxGeometry(SX1 - SX0, EAVE - TOP, 0.1), (SX0 + SX1) / 2, (TOP + EAVE) / 2, SZ1 - 0.05));
  hitMeshes.push(proxy(new THREE.BoxGeometry(0.1, RIDGE - TOP, SZ1 - SZ0), SX1 - 0.05, (TOP + RIDGE) / 2, SZM));
  for (const [z0, z1] of [[SZ0, DOOR.z0], [DOOR.z1, SZ1]]) hitMeshes.push(proxy(new THREE.BoxGeometry(0.1, RIDGE - TOP, z1 - z0), SX0 + 0.05, (TOP + RIDGE) / 2, (z0 + z1) / 2));
  for (const sg of [-1, 1]) { const m = proxy(new THREE.BoxGeometry(SX1 - SX0 + 2 * GO, 0.08, slopeL), (SX0 + SX1) / 2, (RIDGE + EAVE) / 2 + 0.05, SZM + sg * (HALFD + OH) / 2); m.rotation.x = sg * PITCHA; hitMeshes.push(m); }
  const pg = new THREE.CylinderGeometry(PR, PR, 1, 8);
  for (const c of colliders) {
    if (c.r) { const m = proxy(pg, c.x, (c.top - 2.2) / 2, c.z); m.scale.set(c.r / PR, c.top + 2.2, c.r / PR); hitMeshes.push(m); }
    else hitMeshes.push(proxy(new THREE.BoxGeometry(c.x1 - c.x0, Math.max(0.05, c.top - TOP + 0.05), c.z1 - c.z0), (c.x0 + c.x1) / 2, (TOP + c.top) / 2, (c.z0 + c.z1) / 2));
  }
  hitMeshes.push(doorMesh);
  return {
    group: G, floors, colliders, casters, hitMeshes, materials: M, pierLit, uniforms: U, doorPivot, doorMesh,
    lamps: { post: LANT, door: DLAMP, inside: ILAMP }, halos, cleats: CLEATS, deckMat: M.timber,
    rope: (pts, r = 0.02) => { const b = new Bag(); tube(b, pts, r, { seg: 5 }); const m = new THREE.Mesh(b.geo(), M.rope); m.name = 'pier.line'; return m; }, sag,
    J, LD, shed: { SX0, SX1, SZ0, SZ1, EAVE, RIDGE }, CROW, ropeSpots, windows: WIN.map((w, i) => meshes['glass' + i]).filter(Boolean), deckTop: TOP,
  };
}
