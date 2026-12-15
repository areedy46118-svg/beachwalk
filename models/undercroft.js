import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/* THE UNDERCROFT — two tunnels and a church, forty metres under the beach.
 *
 * THREE SCANS, ALL OF THEM DRAWN. Ant leader's "3DRT-uderground for game"
 * (`assets/passage.glb`) is the way in, Aurelien Martel's "Old church
 * modeling - Interior Scene" (`assets/church.glb`) is the room at the bottom,
 * and Valsev's "Cave 5.0" (`assets/cave.glb`) is the way out behind the
 * altar — all Sketchfab, CC-BY-4.0, packed by `tools/undercroft_pack.py` with
 * THE WALK INSIDE THEM: each root carries `bw_walk`, a 0.2 m grid of floor
 * heights and a solid flag in the model's own metres.
 *
 * A pass of this file replaced the two caves with a tube it generated itself,
 * and the owner's word was plain: keep the models, improve crawling through
 * them. So the models ARE the cave, wearing their own maps and their own
 * grime; what is done to them is three things and every one is about WALKING
 * rather than about looking:
 *
 *   THE LINE IS FITTED TO THE ROCK THAT IS DRAWN. A cell grid over somebody
 *   else's low-poly tunnel is a minefield, so the grid is used once to find a
 *   centreline and the game walks a corridor round it — but that corridor's
 *   radius, roof and floor are measured off the GEOMETRY (every triangle
 *   sampled by area into a one-metre bin), not off the grid.
 *
 *   THE TUBE IS CARVED OUT OF THE MODEL. A scan of a cave has lumps that sit
 *   where the line has to go; every triangle whose middle falls inside the
 *   walk, between a hand over the floor and a hand under the roof, is dropped
 *   from the index. The bunker desk's `carveDesk`, on a cave.
 *
 *   AND THE HOLES IN THE MESH ARE CLOSED FROM BEHIND. The 3DRT tunnel has a
 *   two-metre gap in it eleven metres short of the church and never reached
 *   the door at all; a sleeve swept down the line at the measured wall plus a
 *   hand's breadth sits behind the model everywhere the model is there, and
 *   is the rock everywhere it is not. It wears a CLONE OF THE MODEL'S OWN
 *   MATERIAL, so the seam cannot be found.
 *
 * Everything is dark, dirty and dusty by construction: every material is
 * multiplied down, dust settles on whatever faces up, the lift that lets it
 * read comes off each map's own emissive, and motes drift in the air of all
 * three. The game adds the lamps (every light is a shader define, and they
 * belong in the group that is never hidden); NEITHER TUNNEL GETS ONE.
 *
 *   group.userData.undercroft:
 *     ready                    all three scans in and composed
 *     floorAt(lx, lz)          the walkable floor under a local point, or null
 *     blocked(lx, lz, r, feet) a disc of radius r about the point meets something a body cannot pass
 *     pushOut(p, r, feet)      move a local Vector3 out of whatever it is in (returns true if it moved)
 *     escape(p, r, feet)       the nearest clear spot, when the push cancels
 *     corridors                [{ pts, lo, hi }] the two tunnels' centrelines
 *     spots                    { entry, exit, lamps: [...] } — local metres and a yaw
 *     benches                  [{ mesh, box }] the church's pews, each its own mesh
 *     clearBench(n)            take a broken bench out of the walk
 *     update(dt)               the motes and the bulbs
 */
export function makeUndercroft(opts = {}) {
  const group = new THREE.Group();
  const S = { group, ready: false, walks: [], bridges: [], benches: [], spots: null, mats: [], bulbs: [], motes: null,
              corridors: [], sleeves: [], church: null, passage: null };
  group.userData.undercroft = S;
  const load = opts.load || ((url, cb) => new GLTFLoader().load(url, cb));

  // ---- one grid, in the frame of the model it came from, plus its offset in the group
  function parseWalk(root) {
    let raw = null;
    root.traverse((o) => { if (!raw && o.userData && o.userData.bw_walk) raw = o.userData.bw_walk; });
    if (!raw) return null;
    const w = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (w.sparse) {
      /* A LONG THIN TUNNEL IS NINETY-FIVE PER CENT EMPTY BOUNDING BOX. The
       * passage's grid is 1724 by 251 cells and 31,718 of them have a floor;
       * the packer writes only those and this puts the dense arrays back —
       * typed, so the four hundred thousand empty cells cost a byte or four
       * apiece and no JSON at all. */
      const F = [], C = [], Sd = [];
      for (let j = 0; j < w.gh; j++) { F.push(new Float32Array(w.gw).fill(-99)); C.push(new Float32Array(w.gw).fill(99)); Sd.push(new Uint8Array(w.gw)); }
      for (const [i, j, f, c, sol] of w.sparse) { F[j][i] = f; C[j][i] = c; Sd[j][i] = sol; }
      w.floor = F; w.floor0 = F; w.ceil = C; w.solid = Sd;
      delete w.sparse;
      /* AND THE CHANNEL IS WIDENED. A low-poly tube's floor is the strip
       * along its bottom that is flat enough to count and has a crouch of
       * roof over it, and where the 3DRT passage pinches that strip comes
       * out two or three cells wide — under a body. The owner's word was
       * that nothing may block the path, so the grid is dilated twice: an
       * empty cell with two or more floored neighbours becomes floor at
       * their mean height, with the roof they have. Forty centimetres of
       * rock a side that the walk treats as floor; the camera clips it
       * where the tube is that tight, which is the price. */
      /* and nothing in it is SOLID: the flag is "something in the body band
       * over this floor", which in a rough round tube is every cell where
       * the wall curves in over the floor's edge — and at the pinches that
       * left a rock in the middle of a three-cell channel that no disc could
       * pass. The floor itself still says where the tube is. */
      for (let j = 0; j < w.gh; j++) Sd[j].fill(0);
      /* and the ROOF is never under a crouch: where the tube's rough ceiling
       * dips below 1.15 m over its floor the walk refused the cell even
       * crouched, and one such dip across the whole channel is a wall. The
       * game's camera ducks under the drawn roof there (its backstop). */
      for (let j = 0; j < w.gh; j++) for (let i = 0; i < w.gw; i++) if (F[j][i] > -90 && C[j][i] - F[j][i] < 1.15) C[j][i] = F[j][i] + 1.15;
      w.dilate = (passes) => {
        for (let pass = 0; pass < passes; pass++) {
          const add = [];
          for (let j = 1; j < w.gh - 1; j++) for (let i = 1; i < w.gw - 1; i++) {
            if (F[j][i] > -90) continue;
            let n = 0, sf = 0, mc = -1e9;
            for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = F[j + dj][i + di]; if (f > -90) { n++; sf += f; mc = Math.max(mc, C[j + dj][i + di]); } }
            if (n >= 2) add.push([i, j, sf / n, mc]);
          }
          for (const [i, j, f, c] of add) { F[j][i] = f; C[j][i] = c; Sd[j][i] = 0; }
        }
      };
      w.dilate(3);
      w.bodyR = 0.19;                 // and the body is a hand narrower in it
    } else {
      w.solid = w.solid.map((row) => Uint8Array.from(row, (c) => (c === '1' ? 1 : 0)));
    }
    w.off = new THREE.Vector3();
    return w;
  }
  /* `bare` IS THE ROOM WITHOUT ITS FURNITURE. The packer writes two floors:
   * `floor` is what it found (in a church, the pews) and `floor0` is the
   * bare slab under them. A person is stopped by a pew, which is the point
   * of a pew; two tonnes of plate is not, and the owner's word is that the
   * knight should run STRAIGHT THROUGH them. Reading `floor0` is how he does
   * it without a second code path — the walls and the piers are `solid` and
   * are still walls to everybody. */
  const cellFloor = (w, i, j, bare) => {
    if (i < 0 || j < 0 || i >= w.gw || j >= w.gh) return null;
    const F = (bare && w.floor0) ? w.floor0 : w.floor;
    const f = F[j][i];
    return f <= -90 ? null : f + w.off.y;
  };
  const cellSolid = (w, i, j) => (i < 0 || j < 0 || i >= w.gw || j >= w.gh) ? true : w.solid[j][i] === 1;
  // the floor of one grid under a local point: bilinear where all four
  // neighbours have one, the nearest that has one otherwise
  /* ---- AND A LONE RAISED CELL IS AN INVISIBLE WALL.
   * The packer's floor grid carries whatever it found at each cell, and in a
   * church that is the pews — which are meant to stop you, and do. But it
   * also catches the odd stray: a hanging lamp, a boss on the vault, a chain,
   * a corner of a chandelier, sampled down onto one or two cells of open
   * floor. Two cells 0.66 m above a flat nave is not furniture, it is a
   * SPECKLE, and to a body it is a wall in the middle of the aisle with
   * nothing there to see. Measured in the nave: eleven of them, and the owner
   * ran into one.
   *
   * The grid carries `floor0` — the floor WITHOUT the pews — so a raised cell
   * can be checked against what is under it: flood the connected run of cells
   * that stand proud, and if the run is smaller than a piece of furniture,
   * put those cells back on the bare floor. A bench is forty cells; a speckle
   * is one or two. */
  function despeckle(w, rise = 0.25, minRun = 10) {
    if (!w || !w.floor || !w.floor0) return 0;
    const proud = (i, j) => i >= 0 && j >= 0 && i < w.gw && j < w.gh
      && w.floor[j][i] > -90 && w.floor0[j][i] > -90 && w.floor[j][i] - w.floor0[j][i] > rise;
    const seen = new Uint8Array(w.gw * w.gh);
    let cleaned = 0;
    for (let j = 0; j < w.gh; j++) for (let i = 0; i < w.gw; i++) {
      if (seen[j * w.gw + i] || !proud(i, j)) continue;
      const run = [[i, j]]; seen[j * w.gw + i] = 1;
      for (let h = 0; h < run.length && run.length < minRun * 4; h++) {
        const [ci, cj] = run[h];
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ii = ci + di, jj = cj + dj;
          if (ii < 0 || jj < 0 || ii >= w.gw || jj >= w.gh || seen[jj * w.gw + ii] || !proud(ii, jj)) continue;
          seen[jj * w.gw + ii] = 1; run.push([ii, jj]);
        }
      }
      if (run.length >= minRun) continue;
      for (const [ii, jj] of run) { w.floor[jj][ii] = w.floor0[jj][ii]; cleaned++; }
    }
    return cleaned;
  }
  /* ---- A HOLE IN THE GRID IS A HOLE IN THE FLOOR YOU CAN SEE.
   *
   * The sampler writes a cell's floor from the triangles that land in it, and
   * on a big flat slab it occasionally lands none — so there are single cells
   * in the middle of the nave with NO floor at all, surrounded on every side
   * by cells that have one. Nothing is drawn there and nothing is missing
   * from the picture: the slab is continuous and you are looking straight at
   * it.
   *
   * What makes that a WALL rather than a dip is that the two questions
   * disagree. `floorAt` falls back to the nearest neighbour that has a floor
   * and answers -0.07 like everywhere else; `walkable` sees `null` and, by a
   * rule that exists for a good reason — three grids overlap at the joins, so
   * "no floor here" has to mean "ask the next grid" — passes it on, and there
   * is no next grid, so the cell is refused. Measured in the nave: two of
   * them, one of which, (87.2, -0.2), is ON THE LINE YOU WALK UP.
   *
   * So the hole is filled rather than the rule changed, and the difference
   * between a hole and the edge of the grid's coverage is measured, not
   * assumed: flood the run of floorless cells, and fill it only if it is
   * SMALL AND FULLY ENCLOSED by floor. The open ground past the apse is
   * thousands of cells and is never touched; a sampling hole is one or two.
   * The tunnel skin's own rule — a gap with a measured rim is solved from
   * its edges, and anything unbounded is left alone. */
  function fillHoles(w, maxRun = 12) {
    if (!w || !w.floor) return 0;
    const has = (i, j) => i >= 0 && j >= 0 && i < w.gw && j < w.gh && w.floor[j][i] > -90;
    const inside = (i, j) => i >= 0 && j >= 0 && i < w.gw && j < w.gh;
    const seen = new Uint8Array(w.gw * w.gh);
    let filled = 0;
    for (let j = 0; j < w.gh; j++) for (let i = 0; i < w.gw; i++) {
      if (seen[j * w.gw + i] || has(i, j)) continue;
      const run = [[i, j]]; seen[j * w.gw + i] = 1;
      let bounded = true;
      for (let h = 0; h < run.length; h++) {
        if (run.length > maxRun) { bounded = false; break; }
        const [ci, cj] = run[h];
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ii = ci + di, jj = cj + dj;
          if (!inside(ii, jj)) { bounded = false; continue; }   // it touches the edge: it is the outside
          if (has(ii, jj) || seen[jj * w.gw + ii]) continue;
          seen[jj * w.gw + ii] = 1; run.push([ii, jj]);
        }
        if (!bounded) break;
      }
      if (!bounded || run.length > maxRun) continue;
      for (const [ii, jj] of run) {
        let f = 0, f0 = 0, c = 0, n = 0;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          if (!has(ii + di, jj + dj)) continue;
          f += w.floor[jj + dj][ii + di];
          f0 += (w.floor0 ? w.floor0[jj + dj][ii + di] : w.floor[jj + dj][ii + di]);
          c += w.ceil[jj + dj][ii + di]; n++;
        }
        if (!n) continue;
        w.floor[jj][ii] = f / n;
        if (w.floor0) w.floor0[jj][ii] = f0 / n;
        w.ceil[jj][ii] = c / n;
        w.solid[jj][ii] = 0;              // nothing is drawn there: nothing stands there
        filled++;
      }
    }
    return filled;
  }
  /* ---- AND `solid` HAS ITS OWN SPECKLE, WHICH IS THE SAME INVISIBLE WALL.
   *
   * `despeckle` above cleans a lone raised FLOOR cell. The other half of the
   * grid is `solid` — anything standing in the body band over the floor —
   * and it speckles for the same reason and worse: a hanging chain, a lamp
   * chain, a boss or a corner of the chandelier comes down into that band
   * over one or two cells of otherwise open nave, and to a body that is a
   * post in the middle of the aisle with nothing there to walk into.
   *
   * Measured in the nave, sweeping all 4836 cells that have a floor and
   * raycasting the DRAWN geometry round every blocked one: 23 blocked cells
   * had nothing drawn within half a metre of them in any direction, and two
   * of them — (87.2, -0.2) and (91.2, -4.2), the second one a stride off the
   * line you walk up — had all four neighbours open and nothing at all
   * within THREE metres. That is the owner's "I keep getting stuck on
   * something I can't see", and it is not even wrong to walk through: a
   * chain thin enough to be missed by eight rays is thin enough to walk
   * through.
   *
   * A wall is hundreds of cells and a column is twenty-five; anything under
   * `minRun` is not a thing you would expect to stop you. */
  function despeckleSolid(w, minRun = 9) {
    if (!w || !w.solid || !w.floor) return 0;
    const solid = (i, j) => i >= 0 && j >= 0 && i < w.gw && j < w.gh && w.solid[j][i] === 1;
    const seen = new Uint8Array(w.gw * w.gh);
    let cleaned = 0;
    for (let j = 0; j < w.gh; j++) for (let i = 0; i < w.gw; i++) {
      if (seen[j * w.gw + i] || !solid(i, j)) continue;
      const run = [[i, j]]; seen[j * w.gw + i] = 1;
      for (let h = 0; h < run.length && run.length < minRun * 4; h++) {
        const [ci, cj] = run[h];
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const ii = ci + di, jj = cj + dj;
          if (ii < 0 || jj < 0 || ii >= w.gw || jj >= w.gh || seen[jj * w.gw + ii] || !solid(ii, jj)) continue;
          seen[jj * w.gw + ii] = 1; run.push([ii, jj]);
        }
      }
      if (run.length >= minRun) continue;
      for (const [ii, jj] of run) { w.solid[jj][ii] = 0; cleaned++; }
    }
    return cleaned;
  }
  function gridFloor(w, lx, lz, bare) {
    const gx = (lx - w.off.x - w.x0) / w.cell - 0.5, gz = (lz - w.off.z - w.z0) / w.cell - 0.5;
    const i0 = Math.floor(gx), j0 = Math.floor(gz), fx = gx - i0, fz = gz - j0;
    const a = cellFloor(w, i0, j0, bare), b = cellFloor(w, i0 + 1, j0, bare), c = cellFloor(w, i0, j0 + 1, bare), d = cellFloor(w, i0 + 1, j0 + 1, bare);
    if (a !== null && b !== null && c !== null && d !== null) {
      // a bench top beside the floor must not be averaged into the floor
      const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      if (hi - lo < 0.5) return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz;
    }
    let best = null, bd = Infinity;
    for (const [v, di, dj] of [[a, 0, 0], [b, 1, 0], [c, 0, 1], [d, 1, 1]]) {
      if (v === null) continue;
      const dd = (di - fx) ** 2 + (dj - fz) ** 2;
      if (dd < bd) { bd = dd; best = v; }
    }
    return best;
  }
  function bridgeFloor(lx, lz) {
    for (const b of S.bridges) {
      if (lx < b.x0 || lx > b.x1 || lz < b.z0 || lz > b.z1) continue;
      const t = b.axis === 'z' ? (lz - b.z0) / Math.max(1e-6, b.z1 - b.z0) : (lx - b.x0) / Math.max(1e-6, b.x1 - b.x0);
      return b.y0 + (b.y1 - b.y0) * t;
    }
    return null;
  }
  /* The roof over a local point — the first surface above the floor the
   * grid chose — so the game can duck the camera under a low stretch of
   * tunnel instead of drawing it through the rock. 99 where there is none. */
  S.ceilAt = (lx, lz) => {
    const cc = corridorAt(lx, lz);
    if (cc && cc.d <= cc.r + 0.45) return cc.y + cc.h;
    /* A RAMP HAS ITS OWN ROOF. A bridge laid up a ledge climbs through cells
     * whose roof was measured over the floor BELOW it, so read against the
     * ramp's own height that roof was under a crouch and the walk refused
     * every step of the climb it had just been given. Over a bridge the
     * roof is the rock's or 1.6 m over the ramp, whichever is higher. */
    const bf = bridgeFloor(lx, lz);
    if (bf !== null) {
      let c = null;
      for (const w of S.walks) {
        if (!w.ceil) continue;
        const i = Math.floor((lx - w.off.x - w.x0) / w.cell), j = Math.floor((lz - w.off.z - w.z0) / w.cell);
        if (i < 0 || j < 0 || i >= w.gw || j >= w.gh || w.floor[j][i] <= -90) continue;
        const cc = w.ceil[j][i]; if (cc < 90) { c = cc + w.off.y; break; }
      }
      return c === null ? null : Math.max(c, bf + 1.6);
    }
    for (const w of S.walks) {
      if (!w.ceil) continue;
      const i = Math.floor((lx - w.off.x - w.x0) / w.cell), j = Math.floor((lz - w.off.z - w.z0) / w.cell);
      if (i < 0 || j < 0 || i >= w.gw || j >= w.gh) continue;
      if (w.floor[j][i] <= -90) continue;
      const c = w.ceil[j][i];
      return c >= 90 ? null : c + w.off.y;
    }
    return null;
  };
  /* AND `bare` ANSWERS WITH THE SLAB, NOT WITH THE PEW ON IT. `walkable`,
   * `blocked` and `pushOut` have taken it since the knight learned to go
   * straight through the benches; the FLOOR had not, and the floor is what
   * sets a creature's height — so every bench he ran through lifted him
   * 0.45 m and put him down again, which is the owner's "he should not be
   * lifting up when running". A person still stands on a pew. */
  S.floorAt = (lx, lz, bare) => {
    const bf = bridgeFloor(lx, lz);
    if (bf !== null) return bf;
    const c = corridorAt(lx, lz);
    if (c && c.d <= c.r + 0.45) return c.y;
    for (const w of S.walks) {
      const f = gridFloor(w, lx, lz, bare);
      if (f !== null) return f;
    }
    return null;
  };
  const STEP = 0.40, DROP = 1.3;   // a pew's seat is 0.45 up: a step you do not take
  /* Is this point somewhere a body with its feet at `feet` can stand: a
   * floor under it, nothing in the band above that floor, and the floor
   * within a step up or a drop down of where the feet already are. */
  /* A BROKEN WALL IS SOLID WHERE IT IS STILL STANDING. The grids know the
   * tunnel is four metres wide at the church and nothing about the masonry
   * across its end, so a body walked straight through the stone either side
   * of the hole — "I keep clipping through". Each gate is a band of x in
   * which you must be inside the hole's width. */
  S.gates = [];
  S.walkable = (lx, lz, feet, bare) => {
    for (const gt of S.gates) if (lx > gt.x0 && lx < gt.x1 && Math.abs(lz - gt.z) > gt.hw) return false;
    const bf = bridgeFloor(lx, lz);
    if (bf !== null) return Math.abs(bf - feet) < 0.6;
    /* INSIDE THE TUBE AND NOWHERE ELSE. The corridor is the whole of the
     * passage's walk: within its radius you are on its floor, outside it
     * you are in rock. Nothing to clip into and no edge to fall off. */
    /* INSIDE THE TUBE you are on its floor; OUTSIDE it, ask the grids. An
     * early `return` here walled the church off: the corridor answers for
     * anything within a few metres of its line, and its last points stand
     * in the nave, so every cell round the doorway came back "not walkable"
     * and the walk ended a stride inside the church. */
    const c = corridorAt(lx, lz);
    if (c && c.d <= c.r) return Math.abs(c.y - feet) < 2.6;
    for (const w of S.walks) {
      const i = Math.floor((lx - w.off.x - w.x0) / w.cell), j = Math.floor((lz - w.off.z - w.z0) / w.cell);
      if (i < 0 || j < 0 || i >= w.gw || j >= w.gh) continue;
      const f = cellFloor(w, i, j, bare);
      /* THREE GRIDS OVERLAP AT THE JOINS. The church's box runs two metres
       * past its apse wall, over the cave's mouth, and a grid with no floor
       * at a point used to answer "not walkable" for everyone — so the way
       * out was shut at the church's own bounding box. No floor here means
       * ask the next grid; a solid here is a wall. */
      if (f === null) continue;
      if (cellSolid(w, i, j)) return false;
      if (f - feet > (w.stepMax || STEP) || feet - f > (w.dropMax || DROP)) return false;
      return true;
    }
    return false;
  };
  /* ---- THE CORRIDOR, AND THE SLEEVE BEHIND IT.
   *
   * A cell grid over somebody else's low-poly tunnel is a minefield: its
   * floor strip has holes the sampler fell through, lumps of wall the grid
   * calls floor, ledges no step rule crosses and edges you slide off. So the
   * grid is used ONCE, at load, to find the tunnel's CENTRELINE — breadth
   * first from the entry cell to the mouth, resampled and smoothed — and the
   * game walks a TUBE round that line. Everything about that tube's shape is
   * then measured off the geometry the model actually draws (`fitCorridor`),
   * never off the grid.
   *
   * `makeBore` sweeps a section down a line. It is NOT the cave — the cave is
   * the scan — it is what stands BEHIND the scan to close the holes in it,
   * and it wears a clone of the scan's own material so the join cannot be
   * found. */
  function buildCorridor(w, s0, s1) {
    const cellOf = (x, z) => [Math.floor((x - w.off.x - w.x0) / w.cell), Math.floor((z - w.off.z - w.z0) / w.cell)];
    /* the grid is dilated to close the sampler's own holes — it is used ONLY
     * to find the line now, so a cell or two of slack costs nothing */
    const F = new Float32Array(w.gw * w.gh).fill(-99);
    for (let j = 0; j < w.gh; j++) for (let i = 0; i < w.gw; i++) F[j * w.gw + i] = w.floor[j][i];
    for (let pass = 0; pass < 4; pass++) {
      const add = [];
      for (let j = 1; j < w.gh - 1; j++) for (let i = 1; i < w.gw - 1; i++) {
        if (F[j * w.gw + i] > -90) continue;
        let n = 0, sf = 0;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = F[(j + dj) * w.gw + i + di]; if (f > -90) { n++; sf += f; } }
        if (n >= 2) add.push([j * w.gw + i, sf / n]);
      }
      for (const [k, f] of add) F[k] = f;
    }
    const has = (i, j) => i >= 0 && j >= 0 && i < w.gw && j < w.gh && F[j * w.gw + i] > -90;
    const [ai, aj] = cellOf(s0.x, s0.z), [bi, bj] = cellOf(s1.x, s1.z);
    if (!has(ai, aj) || !has(bi, bj)) return null;
    const prev = new Int32Array(w.gw * w.gh).fill(-1);
    const start = aj * w.gw + ai, goal = bj * w.gw + bi;
    prev[start] = start;
    const q = [start];
    /* AND THE SEARCH LEAPS A GAP. The model's tunnel simply stops for two
     * metres at x = 172 — no floor at any z — and four passes of dilation
     * reach eighty centimetres, so the path ended eleven metres short of the
     * church and the last stretch of the walk was invented. A cell with no
     * ordinary neighbour left may jump up to four metres to any floored cell
     * within a metre and a half of its own height: a hole in somebody's
     * mesh is not a fork in the tunnel. */
    const LEAP = Math.round(4.0 / w.cell);
    for (let head = 0; head < q.length; head++) {
      const c = q[head];
      if (c === goal) break;
      const i = c % w.gw, j = (c - i) / w.gw;
      let any = false;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di, jj = j + dj;
        if (!has(ii, jj)) continue;
        any = true;
        const k = jj * w.gw + ii;
        if (prev[k] !== -1) continue;
        prev[k] = c; q.push(k);
      }
      if (any) continue;
      const y0 = F[c];
      let best = -1, bd = 1e9;
      for (let d = 2; d <= LEAP; d++) for (const [di, dj] of [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [d, -d], [-d, d], [-d, -d]]) {
        const ii = i + di, jj = j + dj;
        if (!has(ii, jj)) continue;
        const k = jj * w.gw + ii;
        if (prev[k] !== -1 || Math.abs(F[k] - y0) > 1.5) continue;
        const dd = di * di + dj * dj;
        if (dd < bd) { bd = dd; best = k; }
      }
      if (best >= 0) { prev[best] = c; q.push(best); }
    }
    let goalC = goal;
    if (prev[goalC] === -1) {
      let best = -1, bx = -1e9;
      for (let k = 0; k < prev.length; k++) {
        if (prev[k] === -1) continue;
        const i = k % w.gw;
        const x = w.off.x + w.x0 + (i + 0.5) * w.cell;
        if (x > bx) { bx = x; best = k; }
      }
      if (best < 0) return null;
      goalC = best;
    }
    const cells = [];
    for (let c = goalC; c !== start; c = prev[c]) cells.push(c);
    cells.push(start); cells.reverse();
    const raw = cells.map((c) => {
      const i = c % w.gw, j = (c - i) / w.gw;
      return { x: w.off.x + w.x0 + (i + 0.5) * w.cell, z: w.off.z + w.z0 + (j + 0.5) * w.cell, y: F[j * w.gw + i] + w.off.y };
    });
    return smoothLine(raw, 2.0);
  }
  /* resample a run of points every `step` metres and smooth it hard. The
   * line no longer has to hug anybody's geometry — we build the rock round
   * it — so what it wants is to be SMOOTH, which is what a walk down a cave
   * should feel like. The grade is clamped too: the scan's floor heights
   * jump where the sampler found the outside of its own roof. */
  function smoothLine(raw, step) {
    const pts = [raw[0]]; let acc = 0;
    for (let k = 1; k < raw.length; k++) {
      acc += Math.hypot(raw[k].x - raw[k - 1].x, raw[k].z - raw[k - 1].z);
      if (acc >= step || k === raw.length - 1) { pts.push(raw[k]); acc = 0; }
    }
    for (let pass = 0; pass < 14; pass++) {
      for (let k = 1; k < pts.length - 1; k++) {
        pts[k] = { x: pts[k].x * 0.5 + (pts[k - 1].x + pts[k + 1].x) * 0.25,
                   z: pts[k].z * 0.5 + (pts[k - 1].z + pts[k + 1].z) * 0.25,
                   y: pts[k].y * 0.5 + (pts[k - 1].y + pts[k + 1].y) * 0.25 };
      }
    }
    for (let k = 1; k < pts.length; k++) {
      const d = Math.hypot(pts[k].x - pts[k - 1].x, pts[k].z - pts[k - 1].z) || 1e-3;
      const dy = pts[k].y - pts[k - 1].y, m = d * 0.34;          // nineteen degrees, and no more
      if (dy > m) pts[k].y = pts[k - 1].y + m;
      else if (dy < -m) pts[k].y = pts[k - 1].y - m;
    }
    // the bore breathes: it pinches and opens on a slow count of its own
    for (let k = 0; k < pts.length; k++) {
      const t = k * 0.31;
      pts[k].r = 1.78 + 0.40 * Math.sin(t * 0.37) + 0.18 * Math.sin(t * 1.13 + 1.9);
      pts[k].h = 3.02 + 0.42 * Math.sin(t * 0.29 + 0.7) + 0.18 * Math.sin(t * 0.93);
    }
    return { pts, lo: [0, 0], hi: [0, 0] };
  }
  function corridorBox(C) {
    const P = C.pts;
    C.lo = [Math.min(...P.map((p) => p.x)), Math.min(...P.map((p) => p.z))];
    C.hi = [Math.max(...P.map((p) => p.x)), Math.max(...P.map((p) => p.z))];
    return C;
  }

  /* ---- THE BORE. A fourteen-point section swept down a centreline.
   * `u` runs across the section and `v` up from the floor, both as
   * fractions — of the station's radius and of its height — so a bore that
   * pinches pinches in proportion. The floor is FLAT and sits at or a
   * little BELOW the height the walk stands you at, so a foot is never
   * inside the rock; the roof is the station's height, which is never less
   * than two and a half metres, so there is no ducking, no head bump and
   * nothing to refuse a step. The walls carry two octaves of value noise
   * along their own outward normal — correlated from station to station, or
   * a tube of independent noise is static rather than stone.
   *
   * The uv is in METRES: u along the bore, v round the section. That is
   * what a scan cannot give you and is the whole reason the rock reads. */
  const PROFILE = [
    [ 1.00, 0.010], [ 1.05, 0.100], [ 1.09, 0.230], [ 1.11, 0.390], [ 1.09, 0.530],
    [ 1.02, 0.660], [ 0.91, 0.780], [ 0.75, 0.880], [ 0.55, 0.950], [ 0.32, 0.990],
    [ 0.10, 1.000],
    [-0.10, 1.000], [-0.32, 0.990], [-0.55, 0.950], [-0.75, 0.880], [-0.91, 0.780],
    [-1.02, 0.660], [-1.09, 0.530], [-1.11, 0.390], [-1.09, 0.230], [-1.05, 0.100],
    [-1.00, 0.010], [-0.78, -0.008], [-0.52, -0.014], [-0.26, -0.018],
    [ 0.00, -0.020], [ 0.26, -0.018], [ 0.52, -0.014], [ 0.78, -0.008],
  ];
  /* THE DISPLACEMENT IS IN WORLD SPACE, NOT IN (station, vertex). The first
   * bore took its noise off the two indices, which puts exactly one bump on
   * every vertex of every ring — a regular lattice, and what it rendered as
   * was SCALES. Noise sampled at the vertex's own POSITION has a size in
   * metres instead: a lump is a couple of metres long whatever the tube is
   * tessellated at, and it cannot seam where the ring closes. */
  function hash3(a, b, c) {
    const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return h - Math.floor(h);
  }
  function vnoise3(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    const l = (dz) => {
      const a = hash3(xi, yi, zi + dz), b = hash3(xi + 1, yi, zi + dz);
      const c = hash3(xi, yi + 1, zi + dz), d = hash3(xi + 1, yi + 1, zi + dz);
      return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
    };
    return l(0) * (1 - w) + l(1) * w;
  }
  /* FOUR OCTAVES, AND THE LOW ONE ALONE IS NOT ROCK. The first build ran one
   * band at a wavelength of two and a half metres against a tube a metre and
   * a half across, so the whole section simply swelled and shrank and the
   * bore rendered as a smooth pipe — measured off the built vertices, every
   * point of a ring displaced the same way by the same amount. What reads as
   * stone is the metre and the half-metre. */
  /* AND NO OCTAVE FINER THAN THE MESH CAN CARRY IT. The second build ran a
   * band at eighteen centimetres against vertices a third of a metre apart,
   * which is not rock — it is one random bump per vertex, and what the tube
   * rendered as was SCALES. The finest band here is two thirds of a metre
   * against a section sampled every thirty centimetres and stations every
   * seventy; anything smaller than that is the normal map's job. */
  function rockNoise(x, y, z, amp) {
    return ((vnoise3(x * 0.26, y * 0.26, z * 0.26) - 0.5) * 1.00
          + (vnoise3(x * 0.70 + 9.1, y * 0.70, z * 0.70 + 4.3) - 0.5) * 0.55
          + (vnoise3(x * 1.55 + 2.7, y * 1.55, z * 1.55 + 7.9) - 0.5) * 0.20) * amp;
  }
  /* ---- THE SCAN, AS SOMETHING A RAY CAN BE ASKED.
   *
   * The skin behind the model is only invisible if it is laid ON the rock
   * that is drawn, and the only honest way to know where that is, in a given
   * direction, is to cast at it. `surfaceBins` cannot answer this: it is a
   * cloud of samples and a ray through a cloud hits nothing.
   *
   * Every triangle goes into the group's own frame once, into a one-metre
   * grid in all three axes — the vertical one matters as much as the others,
   * because a tunnel is thin and a column index hands back the whole height
   * of the rock above and below it. */
  function triIndex(root, cell = 1.0) {
    const tri = [], grid = new Map();
    group.updateMatrixWorld(true); root.updateMatrixWorld(true);
    const toLocal = new THREE.Matrix4().copy(group.matrixWorld).invert(), MM = new THREE.Matrix4();
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
      const g = o.geometry, pos = g.attributes.position, idx = g.index;
      MM.multiplyMatrices(toLocal, o.matrixWorld);
      const n = idx ? idx.count : pos.count;
      for (let i = 0; i + 2 < n; i += 3) {
        const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
        A.fromBufferAttribute(pos, i0).applyMatrix4(MM);
        B.fromBufferAttribute(pos, i1).applyMatrix4(MM);
        C.fromBufferAttribute(pos, i2).applyMatrix4(MM);
        const base = tri.length;
        tri.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z);
        const x0 = Math.floor(Math.min(A.x, B.x, C.x) / cell), x1 = Math.floor(Math.max(A.x, B.x, C.x) / cell);
        const y0 = Math.floor(Math.min(A.y, B.y, C.y) / cell), y1 = Math.floor(Math.max(A.y, B.y, C.y) / cell);
        const z0 = Math.floor(Math.min(A.z, B.z, C.z) / cell), z1 = Math.floor(Math.max(A.z, B.z, C.z) / cell);
        for (let a = x0; a <= x1; a++) for (let c = y0; c <= y1; c++) for (let b = z0; b <= z1; b++) {
          const k = a + ',' + c + ',' + b; let L = grid.get(k); if (!L) grid.set(k, L = []); L.push(base);
        }
      }
    });
    return { tri: Float64Array.from(tri), grid, cell, n: tri.length / 9,
             stamp: new Int32Array(tri.length / 9), tick: 0, cand: [] };
  }
  /* A RAY IS WALKED THROUGH THE GRID, NOT GIVEN THE WHOLE NEIGHBOURHOOD.
   * Valsev's cave is 191,183 triangles, so taking everything within five
   * metres of a station and testing it against twenty-nine rays cost a
   * SECOND on the frame the church lands — which is the one thing this file
   * has said over and over about a long block mid-walk. Stepping down the
   * ray and collecting only the cells it passes through, with a stamp to
   * keep a triangle from being tested twice, is the same answer for a
   * fiftieth of the work. */
  function rayHit(ix, ox, oy, oz, dx, dy, dz, maxT) {
    const T = ix.tri, c = ix.cell, cand = ix.cand, stamp = ix.stamp;
    const mark = ++ix.tick; cand.length = 0;
    /* Amanatides & Woo: every cell the ray actually crosses, once. Stepping
     * a fixed distance and taking the cell around each sample skips a cell
     * the ray clips at a corner, and a MISSED hit is the one error that
     * matters here — it puts a patch of skin in front of drawn rock. */
    let ix0 = Math.floor(ox / c), iy0 = Math.floor(oy / c), iz0 = Math.floor(oz / c);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const inf = 1e30;
    const tdx = dx === 0 ? inf : Math.abs(c / dx), tdy = dy === 0 ? inf : Math.abs(c / dy), tdz = dz === 0 ? inf : Math.abs(c / dz);
    let tmx = dx === 0 ? inf : (((dx > 0 ? ix0 + 1 : ix0) * c) - ox) / dx;
    let tmy = dy === 0 ? inf : (((dy > 0 ? iy0 + 1 : iy0) * c) - oy) / dy;
    let tmz = dz === 0 ? inf : (((dz > 0 ? iz0 + 1 : iz0) * c) - oz) / dz;
    for (let guard = 0; guard < 400; guard++) {
      const L = ix.grid.get(ix0 + ',' + iy0 + ',' + iz0);
      if (L) for (let n = 0; n < L.length; n++) { const id = L[n] / 9; if (stamp[id] === mark) continue; stamp[id] = mark; cand.push(L[n]); }
      if (tmx < tmy && tmx < tmz) { if (tmx > maxT) break; ix0 += sx; tmx += tdx; }
      else if (tmy < tmz) { if (tmy > maxT) break; iy0 += sy; tmy += tdy; }
      else { if (tmz > maxT) break; iz0 += sz; tmz += tdz; }
    }
    let best = -1;
    for (let n = 0; n < cand.length; n++) {
      const b = cand[n];
      const ax = T[b], ay = T[b + 1], az = T[b + 2];
      const e1x = T[b + 3] - ax, e1y = T[b + 4] - ay, e1z = T[b + 5] - az;
      const e2x = T[b + 6] - ax, e2y = T[b + 7] - ay, e2z = T[b + 8] - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (det > -1e-9 && det < 1e-9) continue;
      const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az;
      const u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
      const v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (t > 0.02 && t < maxT && (best < 0 || t < best)) { best = t; ix.hitTri = b; }
    }
    return best;
  }

  function makeBore(C, mat, opts = {}) {
    const NP = PROFILE.length;
    /* THE BORE IS TESSELLATED FINER THAN THE WALK IS. The line's stations are
     * two metres apart, which is the right grain for a corridor you walk and
     * far too coarse for rock you look at — a metre-wide lump sampled every
     * two metres is a zigzag. The sweep runs on its own dense resampling of
     * the same line; the walk keeps the coarse one. */
    const P = [];
    {
      const Q = C.pts, STEP = 0.70;
      for (let k = 0; k < Q.length - 1; k++) {
        const a = Q[k], b = Q[k + 1];
        const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / STEP));
        for (let i = 0; i < n; i++) {
          const t = i / n;
          P.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, y: a.y + (b.y - a.y) * t,
                   r: a.r + (b.r - a.r) * t, h: a.h + (b.h - a.h) * t, src: k });
        }
      }
      const L = Q[Q.length - 1]; P.push({ x: L.x, z: L.z, y: L.y, r: L.r, h: L.h, src: Q.length - 1 });
    }
    const pos = [], uvs = [], idx = [];
    let along = 0;
    const capAt = opts.cap === undefined ? [true, true] : opts.cap;   // [start, end]

    /* ---- THE SKIN IS LAID ON THE ROCK, NOT NEAR IT.
     *
     * A sleeve swept at a per-station radius is a smooth pipe threaded
     * through somebody else's cave, and the two INTERPENETRATE: rendered in
     * two colours, the tunnel came back a grey tube with magenta shards of
     * the scan poking through it every couple of metres. That is the whole
     * of "random textures that look like pngs in the way of the crawl" —
     * not one bad face, a repair that did not follow the thing it was
     * repairing. The measured "wall" it swept at is a number per station,
     * and a station is two metres of a cave.
     *
     * So every vertex of the skin asks its OWN direction where the rock is:
     * a ray from the station's axis out through the profile point, and the
     * vertex goes a hand's breadth BEHIND the first surface it meets. Where
     * the model is there, the skin is inside it and can never be seen; where
     * the model has a hole, no ray comes back and the gap is filled by
     * relaxing the distances of the rock all round it, so the patch meets
     * the drawn stone flush at every edge instead of standing in front of
     * it. Nothing is ever nearer the line than the walk's own tube. */
    const SK = opts.skin || null, SKIN_MAX = 5.0;
    let fitD = null, fitted = null, fitN = null, wlA = null, clamped = null;
    if (SK) {
      fitD = new Float64Array(P.length * NP);
      fitted = new Uint8Array(P.length * NP);
      fitN = new Float32Array(P.length * NP * 3);
      wlA = new Float64Array(P.length * NP); clamped = new Uint8Array(P.length * NP);
      for (let k = 0; k < P.length; k++) {
        const p = P[k];
        const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)];
        let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        const rx = tz, rz = -tx;
        const W = p.r, H = p.h, cy = p.y + H * 0.45;
        for (let i = 0; i < NP; i++) {
          const [fu, fv] = PROFILE[i];
          const su = fu * W, sv = (fv - 0.45) * H;
          const dl = Math.hypot(su, sv) || 1;
          const wr = fv * H > 0.45 ? Math.max(W, HEAD_CLEAR) : W;
          wlA[k * NP + i] = Math.hypot(fu * wr, sv) + 0.06;
          /* THREE RAYS, NOT ONE: A SWEEP ONLY SEES WHAT CROSSES ITS SECTIONS.
           * A face lying oblique to the tunnel — the slab at station 50, the
           * roof plate at 58 — is missed by the ray in the section plane and
           * met by the eye a stride later, standing in FRONT of the skin with
           * its own hard edge. Two more rays leaned thirty degrees up and
           * down the tunnel, and the nearest of the three: the skin can then
           * never be behind a face within thirty degrees of its section, and
           * a face it would have missed is swallowed in a bulge of skin that
           * carries the rock on past it with no edge to see. */
          const ox = rx * su / dl, oy = sv / dl, oz = rz * su / dl, TL = 0.577, CT = 0.866;
          let t = rayHit(SK, p.x, cy, p.z, ox, oy, oz, SKIN_MAX);
          for (const sg of [-1, 1]) {
            const ax = ox + tx * TL * sg, az = oz + tz * TL * sg, al = Math.hypot(ax, oy, az);
            const t2 = rayHit(SK, p.x, cy, p.z, ax / al, oy / al, az / al, SKIN_MAX);
            if (t2 > 0 && (t < 0 || t2 * CT < t)) t = t2 * CT;   // its reach in the section plane
          }
          /* a centimetre IN FRONT of the face, not behind it: the skin is
           * half of what you see in this tunnel — the scan is that open —
           * and drawn behind the rock every open edge of the scan was a
           * ledge with a hard line under the glowstick. On the face, with
           * the depth buffer told the skin wins, the scan's edges are inside
           * one smooth surface. (Ten centimetres behind, then three, were
           * both tried and both drew the line.) */
          if (t > 0) {
            fitD[k * NP + i] = t - 0.012; fitted[k * NP + i] = 1;
            /* and the face's own normal, turned to face the bore: the seam
             * between the scan and the skin is a LIGHTING seam, and the skin
             * will wear the rock's normal where it lies on the rock */
            const T = SK.tri, q = SK.hitTri;
            const e1x = T[q + 3] - T[q], e1y = T[q + 4] - T[q + 1], e1z = T[q + 5] - T[q + 2];
            const e2x = T[q + 6] - T[q], e2y = T[q + 7] - T[q + 1], e2z = T[q + 8] - T[q + 2];
            let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
            const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
            const dx = rx * su / dl, dy = sv / dl, dz = rz * su / dl;
            if (nx * dx + ny * dy + nz * dz > 0) { nx = -nx; ny = -ny; nz = -nz; }
            fitN[(k * NP + i) * 3] = nx; fitN[(k * NP + i) * 3 + 1] = ny; fitN[(k * NP + i) * 3 + 2] = nz;
          }
        }
      }
      const at = (k, i) => fitD[k * NP + ((i + NP) % NP)];
      const isF = (k, i) => k >= 0 && k < P.length && fitted[k * NP + ((i + NP) % NP)] === 1;
      /* (A pass here threw away any measured cell much nearer than its
       * neighbours as a "stray hit", to kill a spike in the skin. It threw
       * away every real face that stands nearer than the rock behind it —
       * the skin then sat behind those faces and handed every one of them
       * its hard edge back. The ledge relaxing below rounds a spike anyway.) */
      /* THE HOLES ARE RELAXED, NOT GUESSED. A hundred passes of averaging
       * the four neighbours with the measured cells pinned is a Laplace
       * solve on the gap: a membrane that meets the rock exactly at the rim
       * of the hole and has no edge anywhere. A ring with nothing measured
       * at all falls back to the station's own section. */
      for (let pass = 0; pass < 120; pass++) {
        let moved = 0;
        for (let k = 0; k < P.length; k++) for (let i = 0; i < NP; i++) {
          const q = k * NP + i; if (fitted[q]) continue;
          let sum = 0, n = 0;
          for (const [dk, di] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const kk = k + dk; if (kk < 0 || kk >= P.length) continue;
            const ii = (i + di + NP) % NP, r = kk * NP + ii;
            if (fitD[r] > 0) { sum += fitD[r]; n++; }
          }
          if (n) { const v = sum / n; if (Math.abs(v - fitD[q]) > 1e-4) moved++; fitD[q] = v; }
        }
        if (!moved) break;
      }
      /* AND THE RIM IS A FILLET, NOT A CREASE. Flat over the drawn face and
       * then bending to reach the far rock, the skin had a KINK at every
       * hole's rim, and under the glowstick a kink is a hard line. (Carrying
       * the face's slope into the hole was tried first and extends every
       * flat face into a flat sheet — the exact thing being removed.) The
       * two cells either side of a rim are relaxed together for a few passes
       * instead, so the bend is rounded over a metre and a half; the rest
       * of the fit, which is the rock itself, is not touched. */
      /* AND WHERE THE WALK IS WIDER THAN THE ROCK, THAT IS A RIM TOO. This
       * was the crease that survived every fix to the fill: where the model
       * is narrower than the head's clearance the skin is held out at the
       * walk's own smooth section, and that section met the fitted rock on
       * a hard line — a clean pipe with rock hung on it, and hiding the scan
       * changed nothing because none of it was the scan. The clamp goes on
       * BEFORE the fillet, so the bend from rock to clearance is rounded
       * like a hole's rim, and a clamped cell is roughened like a patch. */
      for (let q = 0; q < P.length * NP; q++) if (fitD[q] < wlA[q]) { fitD[q] = wlA[q]; clamped[q] = 1; }
      {
        /* AND A LEDGE IN THE FIT IS A RIM AS WELL — the one that survived
         * everything above. The scan is full of faces that simply END, with
         * the next rock a hand or an arm further back; the fit follows the
         * face to its edge and then drops to that rock, and the skin carries
         * the scan's every open edge as a step of its own. Hiding the scan
         * changed nothing because the skin had copied it. So a jump of more
         * than a hand between neighbouring cells is a rim too, and the
         * relaxing may only ever bring a measured cell NEARER: pushed away
         * it would stand behind the face and hand the hard edge back to it.
         * Nearer, the step becomes a ramp in front of the deeper rock. */
        const edge = new Uint8Array(P.length * NP);
        for (let k = 0; k < P.length; k++) for (let i = 0; i < NP; i++) {
          const q = k * NP + i;
          if (!fitted[q] || clamped[q]) { edge[q] = 1; continue; }
          for (const [dk, di] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const kk = k + dk; if (kk < 0 || kk >= P.length) continue;
            if (Math.abs(fitD[kk * NP + ((i + di + NP) % NP)] - fitD[q]) > 0.10) { edge[q] = 1; break; }
          }
        }
        const near = new Uint8Array(P.length * NP);
        for (let k = 0; k < P.length; k++) for (let i = 0; i < NP; i++) {
          let open = false;
          for (let dk = -3; dk <= 3 && !open; dk++) for (let di = -3; di <= 3 && !open; di++) {
            const kk = k + dk; if (kk < 0 || kk >= P.length) continue;
            if (edge[kk * NP + ((i + di + NP) % NP)]) open = true;
          }
          near[k * NP + i] = open ? 1 : 0;
        }
        const D0 = new Float64Array(fitD), D2 = new Float64Array(fitD);
        for (let pass = 0; pass < 8; pass++) {
          for (let k = 0; k < P.length; k++) for (let i = 0; i < NP; i++) {
            const q = k * NP + i; if (!near[q]) continue;
            let sum = fitD[q] * 2, n = 2;
            for (const [dk, di] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const kk = k + dk; if (kk < 0 || kk >= P.length) continue;
              sum += fitD[kk * NP + ((i + di + NP) % NP)]; n++;
            }
            const v = sum / n;
            D2[q] = (fitted[q] && !clamped[q]) ? Math.min(v, D0[q]) : v;
          }
          fitD.set(D2);
        }
      }
    }
    for (let k = 0; k < P.length; k++) {
      const p = P[k];
      const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
      const rx = tz, rz = -tx;                       // right = t x up
      if (k) along += Math.hypot(p.x - P[k - 1].x, p.z - P[k - 1].z);
      const grow = opts.grow || 0;
      const W = p.r + grow, H = p.h + grow * 0.8;
      const amp = (opts.rough === undefined ? 0.62 : opts.rough);
      let arc = 0, prevX = 0, prevY = 0, prevZ = 0;
      for (let i = 0; i < NP; i++) {
        const [fu, fv] = PROFILE[i];
        if (SK) {
          /* the fitted skin: out along this vertex's own ray, never nearer
           * the line than the walk's own tube, and roughened only OUTWARD —
           * a patch wants to be rock, and a lobe of noise that came inward
           * would be the flat sheet this whole pass exists to remove */
          const su = fu * p.r, sv = (fv - 0.45) * p.h;
          const dl = Math.hypot(su, sv) || 1;
          const ux = rx * su / dl, uy = sv / dl, uz = rz * su / dl;
          const cy = p.y + p.h * 0.45;
          let dist = Math.max(fitD[k * NP + i], wlA[k * NP + i] - 0.02);   // the fillet may have rounded a clamped cell a hair in
          const X0 = p.x + ux * dist, Y0 = cy + uy * dist, Z0 = p.z + uz * dist;
          // a measured cell is not roughened — it lies on the rock and any lobe is a step; a patch and a clearance are
          if (!fitted[k * NP + i] || clamped[k * NP + i]) dist += Math.abs(rockNoise(X0, Y0, Z0, 0.22));
          const X = p.x + ux * dist, Y = cy + uy * dist, Z = p.z + uz * dist;
          if (i) arc += Math.hypot(X - prevX, Y - prevY, Z - prevZ);
          prevX = X; prevY = Y; prevZ = Z;
          pos.push(X, Y, Z);
          uvs.push(along * 0.40, arc * 0.40);
          continue;
        }
        // the wall's outward direction in the section plane
        const nx2 = fu, ny2 = (fv - 0.45) * 0.9;
        const nl = Math.hypot(nx2, ny2) || 1;
        const u0 = fu * W, v0 = fv * H;
        const X0 = p.x + rx * u0, Y0 = p.y + v0, Z0 = p.z + rz * u0;
        let d = rockNoise(X0, Y0, Z0, amp);
        /* A SLEEVE IS SWEPT OUTSIDE THE MODEL AND MUST STAY THERE. Signed
         * noise on a tube that is already only a hand's breadth clear pushes
         * a lobe of it through the scan's wall, and what that draws is a flat
         * sheet hanging in the tunnel. */
        if (opts.outward) d = Math.abs(d);
        /* THE FLOOR ONLY EVER DIPS AND THE ROOF ONLY EVER LIFTS. The walk
         * stands you at the station's own height and refuses nothing under
         * the station's own headroom, so a lump of noise that raised the
         * drawn floor would bury your feet and one that lowered the drawn
         * roof would put your head through the rock — which is exactly what
         * the owner reported of the scan this replaces. Signed, not clamped
         * afterwards: the crown and the invert are the two places where
         * "seamless" is the same thing as "correct". */
        if (fv < 0.02) d = -Math.abs(d) * 0.12;
        else if (fv > 0.90) d = Math.abs(d) * 0.80;
        const u = u0 + (nx2 / nl) * d;
        let v = v0 + (ny2 / nl) * d * (fv < 0.02 ? 0.4 : 1);
        if (fv < 0.02) v = Math.min(v, v0) - grow * 0.6;    // a skin's invert is BELOW the floor it backs
        if (fv > 0.90) v = Math.max(v, v0);
        const X = p.x + rx * u, Y = p.y + v, Z = p.z + rz * u;
        if (i) arc += Math.hypot(X - prevX, Y - prevY, Z - prevZ);
        prevX = X; prevY = Y; prevZ = Z;
        pos.push(X, Y, Z);
        uvs.push(along * 0.40, arc * 0.40);          // one tile every two and a half metres
      }
    }
    for (let k = 0; k < P.length - 1; k++) for (let i = 0; i < NP; i++) {
      const j = (i + 1) % NP;
      const a = k * NP + i, b = k * NP + j, c = (k + 1) * NP + j, d = (k + 1) * NP + i;
      idx.push(a, b, c, a, c, d);
    }
    for (const k of [0, P.length - 1]) {
      if (!capAt[k === 0 ? 0 : 1]) continue;
      const base = pos.length / 3;
      const p = P[k];
      pos.push(p.x, p.y + p.h * 0.45, p.z); uvs.push(0, 0);
      for (let i = 0; i < NP; i++) {
        const s = (k * NP + i) * 3;
        pos.push(pos[s], pos[s + 1], pos[s + 2]);
        uvs.push(Math.cos(i / NP * 6.283) * 1.4, Math.sin(i / NP * 6.283) * 1.4);
      }
      for (let i = 0; i < NP; i++) {
        const j = (i + 1) % NP;
        if (k === 0) idx.push(base, base + 1 + j, base + 1 + i);
        else idx.push(base, base + 1 + i, base + 1 + j);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    /* WHICH WAY THE SECTION WINDS IS NOT WORTH REASONING ABOUT. Take one
     * vertex, ask whether its normal points at the axis, and reverse the
     * whole index if it does not — a tube whose faces look outward is a
     * tube you stand inside and cannot see. */
    {
      const nrm = g.getAttribute('normal'), p0 = P[0];
      const vx = pos[0] - p0.x, vz = pos[2] - p0.z;
      if (nrm.getX(0) * vx + nrm.getZ(0) * vz > 0) {
        const a = g.index.array;
        for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
        g.index.needsUpdate = true; g.computeVertexNormals();
      }
    }
    /* THE SEAM BETWEEN THE ROCK AND ITS SKIN IS A LIGHTING SEAM. With the
     * skin lying on the drawn face, what still drew a hard line at every
     * hole's rim under the glowstick was the NORMAL: the scan's on one side,
     * a swept tube's on the other, and a point light shades the two apart.
     * (Carrying the rock's slope into the hole was tried first and extends
     * every flat face into a flat sheet — the exact thing being removed.)
     * So where the skin lies on the rock it wears the rock's own normal, and
     * the field is relaxed a few passes so the membrane's normals turn into
     * the rock's over the last half metre before the rim rather than at it. */
    if (SK) {
      const nrm = g.getAttribute('normal'), N = new Float32Array(nrm.array);
      for (let q = 0; q < P.length * NP; q++) if (fitted[q]) { N[q * 3] = fitN[q * 3]; N[q * 3 + 1] = fitN[q * 3 + 1]; N[q * 3 + 2] = fitN[q * 3 + 2]; }
      const N2 = new Float32Array(N);
      for (let pass = 0; pass < 3; pass++) {
        for (let k = 0; k < P.length; k++) for (let i = 0; i < NP; i++) {
          const q = k * NP + i; let x = N[q * 3] * 2, y = N[q * 3 + 1] * 2, z = N[q * 3 + 2] * 2;
          for (const [dk, di] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const kk = k + dk; if (kk < 0 || kk >= P.length) continue;
            const r = kk * NP + ((i + di + NP) % NP);
            x += N[r * 3]; y += N[r * 3 + 1]; z += N[r * 3 + 2];
          }
          const l = Math.hypot(x, y, z) || 1; N2[q * 3] = x / l; N2[q * 3 + 1] = y / l; N2[q * 3 + 2] = z / l;
        }
        N.set(N2);
      }
      nrm.array.set(N, 0); nrm.needsUpdate = true;
    }
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false;
    /* AND THE WALK IS MEASURED OFF THE BORE THAT WAS ACTUALLY BUILT. The
     * narrowest wall between the floor and head height at each station, less
     * a body's own margin: inside that you can never touch the rock, and the
     * rock is never anywhere you can walk. */
    if (opts.measure === false) return mesh;
    const wall = new Float32Array(C.pts.length).fill(1e9);
    for (let k = 0; k < P.length; k++) {
      let rw = 1e9;
      for (let i = 0; i < NP; i++) {
        const s = (k * NP + i) * 3;
        const dy = pos[s + 1] - P[k].y;
        if (dy < 0.05 || dy > 1.95) continue;
        const dx = pos[s] - P[k].x, dz = pos[s + 2] - P[k].z;
        rw = Math.min(rw, Math.hypot(dx, dz));
      }
      if (rw > 1e8) continue;
      for (const j of [P[k].src, Math.min(C.pts.length - 1, P[k].src + 1)]) wall[j] = Math.min(wall[j], rw);
    }
    for (let j = 0; j < C.pts.length; j++) C.pts[j].r = Math.max(0.55, (wall[j] > 1e8 ? C.pts[j].r : wall[j]) - 0.30);
    return mesh;
  }
  /* ---- FITTING THE LINE TO THE ROCK THAT IS ACTUALLY DRAWN.
   *
   * The cave you walk is the SCAN again — the owner's models, kept — and the
   * one thing a corridor round a scan has to be is honest about where that
   * scan's walls are, or you clip through them (which is what a radius taken
   * off the packer's 0.2 m grid gave: the grid calls the outside of a roof a
   * floor, falls through holes, and misses lumps of wall entirely).
   *
   * So the measurement is taken off the GEOMETRY. Every triangle of the
   * tunnel is sampled at its corners, its edge midpoints and its centroid
   * into a one-metre bin, and each station of the line then asks that bin,
   * in its own frame: what is under me, what is over me, and how far is the
   * rock on each side between my knee and my head. The point is recentred in
   * what it finds, the line is smoothed again, and the radius is the nearer
   * wall less a body's margin. Twenty-seven thousand points and a hundred
   * stations: it costs about as much as one raycast used to.
   *
   * A station that finds NO floor, NO wall or NO roof is not a station in a
   * tunnel — it is a HOLE IN THE MODEL, and there are two of them: a run of
   * two metres eleven metres short of the church where rays go clean through,
   * and the last stretch to the door which was never tunnel at all. Those
   * runs get a built sleeve in the same stone (`makeBore`), overlapping the
   * real rock at each end. The model is repaired, not replaced. */
  function surfaceBins(root, cell = 1.0) {
    const bins = new Map();
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), M = new THREE.Vector3();
    const E1 = new THREE.Vector3(), E2 = new THREE.Vector3();
    const put = (p) => {
      const k = Math.floor(p.x / cell) + ',' + Math.floor(p.y / cell) + ',' + Math.floor(p.z / cell);
      let a = bins.get(k); if (!a) bins.set(k, a = []);
      a.push(p.x, p.y, p.z);
    };
    /* IN THE GROUP'S FRAME, NOT THE WORLD'S. The corridor's points are local
     * metres and the undercroft stands at (3000, 400, 2400): binned in world
     * space every probe came back empty and every station of the tunnel was
     * reported as a hole in it. */
    group.updateMatrixWorld(true);
    root.updateMatrixWorld(true);
    const toLocal = new THREE.Matrix4().copy(group.matrixWorld).invert();
    const MM = new THREE.Matrix4();
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
      /* THE WATER IS THE FLOOR HERE, SO THE FIT MUST SEE IT. local.yany's
       * tunnel runs a channel down its middle and the rock does not close
       * under it — one flat plane of water at the floor's own height is what
       * you actually stand on. Taking it out of the bins (tried, because a
       * surface near the line looks like a wall) left the floor march dying
       * after thirty centimetres and every station reading as a ledge: the
       * measured clear height collapsed from two metres to 0.62. It is only
       * the CARVE that must leave it alone, or the tunnel comes out dry. */
      const g = o.geometry, pos = g.attributes.position, idx = g.index;
      MM.multiplyMatrices(toLocal, o.matrixWorld);
      const n = idx ? idx.count : pos.count;
      for (let i = 0; i + 2 < n; i += 3) {
        const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
        A.fromBufferAttribute(pos, i0).applyMatrix4(MM);
        B.fromBufferAttribute(pos, i1).applyMatrix4(MM);
        C.fromBufferAttribute(pos, i2).applyMatrix4(MM);
        /* SAMPLED BY AREA, and that is the whole of whether any of this works.
         * This tunnel is 3848 triangles over a hundred and seventy metres —
         * faces a metre and more across — so seven points per triangle put
         * the samples half a metre apart, and a march that steps fifteen
         * centimetres and stops at the first gap then reported a wall inside
         * arm's reach down the whole passage. A barycentric grid at about
         * twelve centimetres is dense enough for the march to mean something. */
        E1.subVectors(B, A); E2.subVectors(C, A);
        const area = E1.cross(E2).length() * 0.5;
        /* AND THE CAP HAS TO SUIT THE BIGGEST FACE IN THE MODEL. At twelve a
         * triangle bigger than about two square metres samples coarser than
         * the march steps, and the march stops at the first gap — which on
         * local.yany's cave is its water plane (720 triangles over two
         * thousand square metres) and that plane IS the floor, so the span
         * came back at 0.15 m down the entire tunnel and the corridor
         * collapsed to its minimum. */
        const nn = Math.max(1, Math.min(28, Math.ceil(Math.sqrt(area) / 0.12)));
        for (let u = 0; u <= nn; u++) for (let v = 0; v + u <= nn; v++) {
          const fu = u / nn, fv = v / nn, fw = 1 - fu - fv;
          M.set(A.x * fw + B.x * fu + C.x * fv, A.y * fw + B.y * fu + C.y * fv, A.z * fw + B.z * fu + C.z * fv);
          put(M);
        }
      }
    });
    bins.cell = cell;
    return bins;
  }
  /* WHAT THE ROCK SAYS AT ONE STATION, in that station's own frame — and the
   * wall is measured by MARCHING THE FLOOR, not by asking for the nearest
   * surface. The first version took the nearest sample between knee and head
   * height on each side and the radius collapsed to its floor down the whole
   * tunnel: in a low-poly tube the floor itself curves up into the wall, so
   * the nearest thing at knee height is very often the ground you are
   * standing on. How far the FLOOR reaches is the question a walk is asking,
   * and the head-height rock only ever narrows the answer. */
  function probe(bins, p, tx, tz, R) {
    const nx = tz, nz = -tx;                 // right, as in the sweep
    const cell = bins.cell;
    const pts = [];                          // (along, across, dy) of everything near this station
    const i0 = Math.floor((p.x - R) / cell), i1 = Math.floor((p.x + R) / cell);
    const j0 = Math.floor((p.y - 3.5) / cell), j1 = Math.floor((p.y + 5.0) / cell);
    const k0 = Math.floor((p.z - R) / cell), k1 = Math.floor((p.z + R) / cell);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) {
      const a = bins.get(i + ',' + j + ',' + k); if (!a) continue;
      for (let m = 0; m < a.length; m += 3) {
        const dx = a[m] - p.x, dy = a[m + 1] - p.y, dz = a[m + 2] - p.z;
        const along = dx * tx + dz * tz;
        if (Math.abs(along) > 0.75) continue;
        pts.push(dx * nx + dz * nz, dy);
      }
    }
    const out = { floor: null, roof: null, span: [0, 0], head: [9, 9] };
    for (let m = 0; m < pts.length; m += 2) {
      const across = pts[m], dy = pts[m + 1];
      if (Math.abs(across) < 0.55) {
        if (dy <= 0.55 && dy > -3.0 && (out.floor === null || dy > out.floor)) out.floor = dy;
        if (dy > 1.15 && dy < 5.0 && (out.roof === null || dy < out.roof)) out.roof = dy;
      }
    }
    if (out.floor === null) return out;
    // how far the floor reaches to each side, allowing the odd gap in it
    for (let si = 0; si < 2; si++) {
      const sg = si ? -1 : 1;
      let good = 0, miss = 0;
      for (let d = 0.15; d <= 2.6; d += 0.15) {
        let hit = false;
        for (let m = 0; m < pts.length; m += 2) {
          const across = pts[m] * sg, dy = pts[m + 1];
          if (across < d - 0.12 || across > d + 0.12) continue;
          if (dy > out.floor - 0.55 && dy < out.floor + 0.60) { hit = true; break; }
        }
        /* ONE MISS, NOT TWO. At two the march stepped clean over a wall and
         * reported floor half a metre inside the rock — measured at x = 176,
         * where the tunnel is 1.8 m wide, the walk was letting a body to
         * within 0.15 m of a wall it thought was 0.95 away. */
        if (hit) { good = d; miss = 0; } else if (++miss >= 1) break;
      }
      out.span[si] = good;
    }
    /* and the rock between knee and head only ever narrows it — but it must
     * stop BELOW THE ROOF. This tunnel's roof is often only a metre and a
     * half over its floor, so the ceiling's own samples pass right over the
     * centreline and were being read as a wall a hand's width away: measured,
     * `head` came back at 0.08 m down a passage whose floor is two metres
     * wide, and the walk collapsed to its minimum for the whole length. */
    const top = Math.min(1.35, (out.roof === null ? 9 : out.roof) - out.floor - 0.25);   // a crouched body, which is what this tunnel is for
    if (top > 0.60) for (let m = 0; m < pts.length; m += 2) {
      const across = pts[m], dy = pts[m + 1] - out.floor;
      if (dy < 0.55 || dy > top) continue;
      const i = across > 0 ? 0 : 1, v = Math.abs(across);
      if (v > 0.06 && v < out.head[i]) out.head[i] = v;
    }
    return out;
  }
  const BODY_MARGIN = 0.20;
  /* AND ON A SCANNED CAVE THE WALL IS CAST FOR, NOT MARCHED TO. Marching the
   * floor outward through the sampled surface is the right question for the
   * 3DRT passage, whose floor is a flat strip and whose walls stand off it —
   * and it is the wrong one for local.yany's cave, where the floor is a
   * water channel that falls away from the centre: the march leaves the
   * floor's own height window after two steps, reports a ledge 0.15 m wide,
   * and every station collapses to the minimum radius. Measured, the same
   * stations raycast 1.4 to 2.3 m of clear rock either side. So where the
   * caller hands in a triangle index, the wall is the nearest rock a
   * HORIZONTAL ray meets — at three heights, because one ray can find a gap
   * — which is a question about the bore and cannot be confused by the
   * shape of the floor. Horizontal on purpose: the water lies flat, so it
   * can never be mistaken for a wall. */
  function rayWall(ix, x, y, z, nx, nz, roof) {
    /* AND THE RAY HAS TO STAY UNDER THE HAUNCH — the roof's own lesson, in
     * the other instrument. In an arched bore a ray at head height meets the
     * ceiling curving down a hand's width away, so taking the nearest over
     * three heights measured the ARCH and reported a wall at 0.72 m in a
     * tunnel four metres wide. Only heights that are clear of the roof by a
     * good margin are asking about the wall at all. */
    const hs = [0.35];
    if (roof > 1.45) hs.push(roof - 0.55);
    let best = 3.2;
    for (const dy of hs) {
      for (const sg of [1, -1]) {
        const t = rayHit(ix, x, y + dy, z, nx * sg, 0, nz * sg, 3.2);
        if (t > 0.05 && t < best) best = t;
      }
    }
    return best;
  }
  /* (async, and it lets a frame through every ~10 ms of probing, 2026-11-15, the owner: "i want no lag at any moment":
   * one call was 63–66 ms of `probe`s after a checkpoint, on the paced far rest — `tools/loadall.sh &prof=1`. The
   * stations are probed in the same order with the same inputs; only the frames between move.) */
  async function fitCorridor(C, bins, ix) {
    const P = C.pts, R = 3.2;
    let tS = performance.now();
    const breathe = async () => { if (performance.now() - tS > 10) { await uSlice(); tS = performance.now(); } };
    const tang = (k) => {
      const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; return [tx / L, tz / L];
    };
    // one pass to recentre, smoothed, then one to measure
    const shift = new Float32Array(P.length);
    for (let k = 0; k < P.length; k++) {
      const [tx, tz] = tang(k), q = probe(bins, P[k], tx, tz, R);
      if (q.floor !== null) shift[k] = Math.max(-0.9, Math.min(0.9, (q.span[0] - q.span[1]) / 2));
      await breathe();
    }
    for (let k = 1; k < P.length - 1; k++) shift[k] = shift[k] * 0.6 + (shift[k - 1] + shift[k + 1]) * 0.2;
    for (let k = 0; k < P.length; k++) {
      const [tx, tz] = tang(k);
      P[k].x += tz * shift[k]; P[k].z += -tx * shift[k];
    }
    const fy = new Float32Array(P.length);
    for (let k = 0; k < P.length; k++) {
      await breathe();
      const [tx, tz] = tang(k), q = probe(bins, P[k], tx, tz, R);
      P[k].probe = q;
      fy[k] = q.floor === null ? 0 : q.floor;
      /* A STATION WITH NOTHING UNDER IT, NOTHING OVER IT OR NOTHING BESIDE IT
       * IS A HOLE IN THE MODEL, not a stretch of tunnel. */
      /* OPEN means the MODEL IS NOT THERE — no floor under the line, no roof
       * over it, or no floor to either side. A floor that runs out on ONE
       * side is not a hole, it is a wall, which is what a tunnel has. */
      /* OPEN means THE MODEL IS NOT THERE — nothing under the line and
       * nothing over it. A narrow span is a narrow tunnel, which this one
       * often is, and calling that a hole put sixty of a hundred stations
       * into the repair. */
      P[k].open = q.floor === null || q.roof === null;
    }
    // the floor the scan actually draws, lightly smoothed and grade-clamped
    for (let pass = 0; pass < 3; pass++)
      for (let k = 1; k < P.length - 1; k++) if (!P[k].open) fy[k] = fy[k] * 0.5 + (fy[k - 1] + fy[k + 1]) * 0.25;
    for (let k = 0; k < P.length; k++) P[k].y += fy[k];
    for (let k = 1; k < P.length; k++) {
      const d = Math.hypot(P[k].x - P[k - 1].x, P[k].z - P[k - 1].z) || 1e-3, m = d * 0.34;
      const dy = P[k].y - P[k - 1].y;
      if (dy > m) P[k].y = P[k - 1].y + m; else if (dy < -m) P[k].y = P[k - 1].y - m;
    }
    const wall = new Float32Array(P.length).fill(-1);
    for (let k = 0; k < P.length; k++) {
      await breathe();
      const q = P[k].probe;
      if (P[k].open) continue;
      wall[k] = Math.min(q.span[0], q.span[1], q.head[0], q.head[1]);
      P[k].h = Math.max(1.15, Math.min(4.0, q.roof - q.floor - 0.05));
      if (ix) {
        const [tx, tz] = tang(k);
        /* AND THE FLOOR IS CAST FOR FIRST, because everything else is
         * measured from it. The sampled floor is capped at 0.55 above the
         * station, so where the grid put the line below the real ground the
         * probe returns that cap — and then the roof ray, fired from under
         * the floor, hits the floor, and the tunnel reports a crawl. A ray
         * DOWN from well overhead cannot be confused: it finds the surface
         * you would actually stand on. */
        const H0 = 1.8;
        const dn = rayHit(ix, P[k].x, P[k].y + H0, P[k].z, 0, -1, 0, 5.0);
        const fy0 = dn > 0.02 ? P[k].y + H0 - dn : P[k].y + (q.floor === null ? 0 : q.floor);
        P[k].y = fy0;
        const up = rayHit(ix, P[k].x, fy0 + 0.12, P[k].z, 0, 1, 0, 6.0);
        const roof = up > 0.6 ? up + 0.12 : q.roof - q.floor;
        if (up > 0.6) P[k].h = Math.max(1.15, Math.min(4.0, roof - 0.05));
        const w = rayWall(ix, P[k].x, fy0, P[k].z, tz, -tx, roof);
        if (w > wall[k]) wall[k] = w;
      }
    }
    /* A STATION NARROWER THAN A BODY IS A MEASUREMENT, NOT A TUNNEL. The
     * march stops at the first gap in the samples, so a sparse patch of a
     * low-poly wall reads as rock a hand's width away; clamping that up to a
     * walkable minimum is the thing that lets a body stand inside the rock.
     * It is filled in from the stations either side of it instead, which is
     * what the tunnel there is actually like. */
    for (let k = 0; k < P.length; k++) {
      if (wall[k] >= 0.52 || P[k].open) continue;
      let a = k - 1, b = k + 1;
      while (a >= 0 && wall[a] < 0.52) a--;
      while (b < P.length && wall[b] < 0.52) b++;
      const va = a >= 0 ? wall[a] : -1, vb = b < P.length ? wall[b] : -1;
      wall[k] = va < 0 && vb < 0 ? 0.80 : va < 0 ? vb : vb < 0 ? va : Math.min(va, vb);
    }
    for (let k = 0; k < P.length; k++) {
      if (P[k].open) continue;
      P[k].wall = Math.max(0.52, Math.min(2.4, wall[k]));
      P[k].r = Math.max(0.32, Math.min(2.2, P[k].wall - BODY_MARGIN));
    }
    return C;
  }
  /* the runs of stations the model does not cover, each grown by one station
   * at each end so the sleeve starts and finishes inside real rock */
  function gapRuns(C) {
    const P = C.pts, runs = [];
    let a = -1;
    for (let k = 0; k < P.length; k++) {
      if (P[k].open) { if (a < 0) a = k; }
      else if (a >= 0) { runs.push([Math.max(0, a - 1), Math.min(P.length - 1, k)]); a = -1; }
    }
    if (a >= 0) runs.push([Math.max(0, a - 1), P.length - 1]);
    /* A SLEEVE IS THE SIZE OF THE TUNNEL IT REPAIRS, and it is swept a hand's
     * breadth OUTSIDE it. Built at the walk's own radius it showed as a step
     * in the wall wherever it met real rock, and — worse — a hole in the scan
     * BEYOND it still showed the void through the gap between the two. Outside
     * the rock it is hidden everywhere the model is there and is the only
     * thing there where the model is not. */
    for (const [i, j] of runs) {
      const w0 = P[i].wall ?? 1.2, w1 = P[j].wall ?? 1.2, h0 = P[i].h, h1 = P[j].h;
      for (let k = i + 1; k < j; k++) {
        if (!P[k].open) continue;
        const t = (k - i) / Math.max(1, j - i);
        P[k].wall = Math.max(0.95, w0 + (w1 - w0) * t);
        P[k].h = Math.max(2.10, h0 + (h1 - h0) * t);
        P[k].r = Math.max(0.55, P[k].wall - BODY_MARGIN);
      }
    }
    return runs;
  }

  /* ---- AND NOTHING OF THE MODEL MAY STAND IN THE WALK.
   *
   * A scan of a tunnel has lumps in it — a boulder modelled on the floor, a
   * strut, a shelf of rock, a stray island the trim left behind — and the
   * corridor cannot always measure its way round them: they sit where the
   * line has to go, and what the owner sees is his own head passing through
   * stone ("I shouldn't be phasing through anything"). Measured by walking
   * the finished tunnel and asking how near the rock was every tenth frame:
   * a hundred and thirty-seven contacts inside six centimetres, every one of
   * them the scan.
   *
   * So the tube is CARVED out of the model: every triangle whose middle
   * falls inside the corridor's own clear radius, between a hand above the
   * floor and a hand under the roof, is dropped from the index. The floor
   * survives (it is below the band), the walls survive (they are outside the
   * radius), and what goes is exactly what was in your way. It is the
   * bunker desk's `carveDesk` on a cave. */
  const _carveE = new THREE.Vector3();
  function carveTube(root, pad = 0.06, sheetMax = 1.15) {
    let dropped = 0, kept = 0, sheets = 0;
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), M = new THREE.Vector3();
    const toLocal = new THREE.Matrix4().copy(group.matrixWorld).invert(), MM = new THREE.Matrix4();
    group.updateMatrixWorld(true);
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry || !o.geometry.index) return;
      if (o.userData.bwDecor) return;      // the water is the floor, and carving it leaves a dry tunnel
      const g = o.geometry, pos = g.attributes.position, idx = g.index;
      MM.multiplyMatrices(toLocal, o.matrixWorld);
      const keep = [];
      /* SEVEN POINTS, NOT ONE. A triangle's CENTROID is in the wall while the
       * triangle itself lies clean across the tunnel — and this model's faces
       * are a metre and more across, so that is not a corner case, it is the
       * big flat sheets the owner photographed hanging in the bore. The three
       * corners, the three edge midpoints and the middle all have to miss. */
      /* AND THE CARVE IS CAPPED. At an OPEN station the radius is an
       * interpolation across a hole in the model and can be far wider than
       * the tunnel really is; carving to it eats real walls, which the
       * sleeve then has to stand in for, which is how a repair turns into a
       * replacement one metre at a time. A body is 0.24 m wide. */
      const CARVE_MAX = 1.25;
      /* AND THE HEAD GETS MORE ROOM THAN THE FEET. The carve radius was the
       * walk's own, and the walk lets a body's centre wander to that radius
       * less its own width — so a face could stand a few centimetres from
       * the eye and still be legal, and under the glowstick a face that
       * close is a black wedge across the whole frame (the light sits in the
       * hand, so the face is between the eye and the light). From knee
       * height up nothing may stand inside `HEAD_CLEAR` of the line. */
      const inTube = (p) => {
        const c = corridorAt(p.x, p.z);
        return c && c.d < Math.min(clearR(c, p.y) + pad, CARVE_MAX) && p.y > c.y + 0.14 && p.y < c.y + c.h - 0.10;
      };
      const inCore = (p) => {
        const c = corridorAt(p.x, p.z);
        return c && c.d < Math.min(clearR(c, p.y) * 0.78, CARVE_MAX * 0.8) && p.y > c.y + 0.22 && p.y < c.y + c.h - 0.22;
      };
      /* AND A FACE THAT LIES ACROSS THE BORE IS NOT A WALL, WHATEVER ITS
       * DISTANCE. A tunnel's walls run ALONG it, so their normals are
       * radial; a face whose normal points up or down the tunnel is a sheet
       * hanging in the way of the crawl, and at a radius that is often only
       * a body's own width the distance test alone never reached them. Its
       * normal within forty degrees of the tunnel's own tangent, and
       * anything of it inside a walk and a half: that is the "rock edge
       * sticking out" and nothing else in this model looks like it. */
      /* HOW FAR OUT A SHEET IS STILL A SHEET depends on the model. The 3DRT
       * passage is sparse — a face a metre and a half from the line, lying
       * across the bore, is not a wall of anything, it is a plate the skin
       * cannot follow (a sweep only sees what crosses its section planes)
       * and so stands in front of the skin with its own hard edge: the
       * crease at station 34. Valsev's cave is dense and twists, and at a
       * bend a real wall's normal lies along the incoming tangent, so there
       * the reach stays at a walk and a half. */
      const SHEET_MAX = sheetMax;
      const inSheet = (p) => {
        const c = corridorAt(p.x, p.z);
        return c && c.d < Math.min(Math.max(c.r * 1.9, sheetMax > 1.2 ? sheetMax : 0), SHEET_MAX) && p.y > c.y + 0.10 && p.y < c.y + c.h + (sheetMax > 1.2 ? 1.2 : -0.08);
      };
      const acrossBore = (a, b, c2) => {
        const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
        const vx = c2.x - a.x, vy = c2.y - a.y, vz = c2.z - a.z;
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        const c = corridorAt((a.x + b.x + c2.x) / 3, (a.z + b.z + c2.z) / 3);
        return !!c && Math.abs((nx * c.tx + nz * c.tz) / nl) > 0.72;
      };
      for (let i = 0; i + 2 < idx.count; i += 3) {
        const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2);
        A.fromBufferAttribute(pos, i0).applyMatrix4(MM);
        B.fromBufferAttribute(pos, i1).applyMatrix4(MM);
        C.fromBufferAttribute(pos, i2).applyMatrix4(MM);
        M.copy(A).add(B).add(C).multiplyScalar(1 / 3);
        let hit = inTube(M);
        if (!hit) {
          /* the CORE, for the samples that are not the middle: a wall triangle
           * has corners AT the wall and must survive, so the edges are only
           * asked about the inner three quarters of the tube. */
          const E = _carveE;
          if (inCore(A) || inCore(B) || inCore(C)
              || inCore(E.copy(A).add(B).multiplyScalar(0.5))
              || inCore(E.copy(B).add(C).multiplyScalar(0.5))
              || inCore(E.copy(C).add(A).multiplyScalar(0.5))) hit = true;
        }
        if (!hit && acrossBore(A, B, C)
            && (inSheet(M) || inSheet(A) || inSheet(B) || inSheet(C))) { hit = true; sheets++; }
        if (hit) { dropped++; continue; }
        keep.push(i0, i1, i2); kept += 1;
      }
      if (dropped) g.setIndex(keep);
    });
    S.sheets = (S.sheets || 0) + sheets;
    return dropped;
  }

  /* the nearest point on the corridor: its height, its radius, how far off
   * the line you are. Scanned straight — a hundred and forty segments is
   * nothing beside what the grid it replaces was doing. */
  /* HEAD_CLEAR was 0.70 for one build: everything at head height inside
   * seventy centimetres of the line carved, and the skin held out to match.
   * What that made was a clean pipe a metre and a half wide with the
   * owner's rock hung on it wherever the model was tighter — which is most
   * of it — and every drawn roof face inside the clearance stood in FRONT
   * of the skin with a hard edge (station 34: a ceiling slab from 0.99 m to
   * 1.83 m, the skin pushed out past it). The black faces it was meant to
   * cure were the glowstick's, and the glowstick moved to the eye instead. */
  const HEAD_CLEAR = 0;
  const clearR = (c, y) => (y > c.y + 0.45 ? Math.max(c.r, HEAD_CLEAR) : c.r);
  const _cq = { y: 0, r: 0, d: 1e9, h: 2.0, tx: 1, tz: 0 };
  function corridorAt(lx, lz) {
    if (!S.corridors.length) return null;
    let bd = 1e9, by = 0, br = 0, bh = 2.0, btx = 1, btz = 0, found = false;
    for (const C of S.corridors) {
      if (lx < C.lo[0] - 3 || lx > C.hi[0] + 3 || lz < C.lo[1] - 3 || lz > C.hi[1] + 3) continue;
      const P = C.pts;
      for (let k = 0; k < P.length - 1; k++) {
        const a = P[k], b = P[k + 1];
        const dx = b.x - a.x, dz = b.z - a.z;
        const L2 = dx * dx + dz * dz || 1e-9;
        let t = ((lx - a.x) * dx + (lz - a.z) * dz) / L2;
        /* AND THE TUBE IS SHUT AT BOTH ENDS. Clamping t to the segment makes
         * the distance beyond the last point purely radial, so a body could
         * walk a whole radius past the dead end and stand inside the cap it
         * is looking at. Past an end the radius closes over half a metre. */
        let shut = 1;
        if (k === 0 && t < 0) shut = Math.max(0, 1 + t * Math.sqrt(L2) / 0.5);
        else if (k === P.length - 2 && t > 1) shut = Math.max(0, 1 - (t - 1) * Math.sqrt(L2) / 0.5);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = a.x + dx * t, pz = a.z + dz * t;
        const d = (lx - px) * (lx - px) + (lz - pz) * (lz - pz);
        if (d < bd) { bd = d; found = true; by = a.y + (b.y - a.y) * t; br = Math.max(0.3, (a.r + (b.r - a.r) * t) - (C.pad || 0)) * shut; bh = a.h + (b.h - a.h) * t;
                      const tl = Math.sqrt(L2); btx = dx / tl; btz = dz / tl; }
      }
    }
    if (!found) return null;
    _cq.d = Math.sqrt(bd); _cq.y = by; _cq.r = br; _cq.h = bh; _cq.tx = btx; _cq.tz = btz;
    return _cq;
  }
  S.corridorAt = corridorAt;

  /* how wide a body is here: the passage says narrower */
  S.bodyR = (lx, lz) => {
    for (const w of S.walks) {
      if (!w.bodyR) continue;
      /* AND A WIDE BODY MUST NOT BE CARRIED THROUGH THE DOORWAY. The
       * passage's own bounding box runs on past its mouth and over the
       * church's threshold, so the fat body the BORE wants was being applied
       * in the breach — which is an arch the width of the tunnel's mouth and
       * no wider. Measured: the hands-off walk stopped dead at x = 73.3,
       * seven metres short of the nave, wedged in the hole. `bodyRMaxX` ends
       * it where the tunnel ends. */
      if (w.bodyRMaxX !== undefined && lx > w.bodyRMaxX) continue;
      if (w.bodyRMinX !== undefined && lx < w.bodyRMinX) continue;   // the exit's own, from its far side of the apse's hole
      const b = w.bounds;
      if (lx >= b[0][0] + w.off.x && lx <= b[1][0] + w.off.x && lz >= b[0][2] + w.off.z && lz <= b[1][2] + w.off.z) return w.bodyR;
    }
    return 0.24;
  };
  /* how far along +x a crouched body can get from a spot, over the walk as
   * the game walks it — the harness's own flood, kept here so the compose
   * can ask it and widen the passage until it answers with the mouth */
  S.reach = (x0, z0, h = 1.03, limit = 400000) => {
    const seen = new Set(); const q = [[x0, z0]]; const key = (x, z) => Math.round(x * 5) + ',' + Math.round(z * 5);
    seen.add(key(x0, z0)); let best = -1e9, bestZ = z0, n = 0, head = 0;
    while (head < q.length && n < limit) {
      const [x, z] = q[head++]; n++;
      if (x > best) { best = x; bestZ = z; }
      for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) {
        const nx = x + dx, nz = z + dz, k = key(nx, nz);
        if (seen.has(k)) continue;
        const f0 = S.floorAt(x, z), f = S.floorAt(nx, nz);
        if (f === null || f0 === null) continue;
        if (S.blocked(nx, nz, S.bodyR(nx, nz), f0)) continue;
        const ce = S.ceilAt(nx, nz);
        if (ce !== null && ce - f < h + 0.06) continue;
        seen.add(k); q.push([nx, nz]);
      }
    }
    /* the FRONTIER: not the furthest cell along x — the tube snakes, and
     * where it runs back in z the furthest-x cell is nowhere near where the
     * flood is stopped — but the reached cell furthest along the tunnel
     * (by a plain floor-connectivity distance from the start, no step rules)
     * that has an unreached floor cell beside it */
    let fx = best, fz = bestZ;
    if (S._tubeDist) {
      let bd = -1;
      for (const k of seen) {
        const d = S._tubeDist.get(k); if (d === undefined || d <= bd) continue;
        const [kx, kz] = k.split(',').map(Number);
        const x = kx / 5, z = kz / 5;
        let open = false;
        for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) { if (!seen.has(key(x + dx, z + dz)) && S.floorAt(x + dx, z + dz) !== null) { open = true; break; } }
        if (open) { bd = d; fx = x; fz = z; }
      }
    }
    return { cells: seen.size, x: best, z: bestZ, seen, fx, fz };
  };
  /* floor connectivity from a spot, every cell's distance in steps, no step
   * or roof rule — how far along the tunnel a cell is */
  S.tubeDistances = (x0, z0, limit = 400000) => {
    const key = (x, z) => Math.round(x * 5) + ',' + Math.round(z * 5);
    const dist = new Map(); const q = [[x0, z0]]; dist.set(key(x0, z0), 0); let head = 0;
    while (head < q.length && head < limit) {
      const [x, z] = q[head++]; const d = dist.get(key(x, z));
      for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) {
        const nx = x + dx, nz = z + dz, k = key(nx, nz);
        if (dist.has(k) || S.floorAt(nx, nz) === null) continue;
        dist.set(k, d + 1); q.push([nx, nz]);
      }
    }
    S._tubeDist = dist;
    return dist;
  };
  /* IS THIS THE TUNNEL? — asked because a low roof means two different
   * things in this place. In the church and the old cave a beam under head
   * height is a BEAM and walking into it should stop you; in the tunnel the
   * low roof IS the shape of the room, and refusing every step under it
   * refuses the whole tunnel one stride at a time. That used to be answered
   * by "are you inside the corridor", which was true down the whole passage
   * while the passage was walked as a tube; now that it is walked as its own
   * floor, the question has to be asked of the model instead. */
  S.inPassage = (lx, lz) => {
    const w = S.passage && S.passage.walk;
    if (!w) return false;
    const i = Math.floor((lx - w.off.x - w.x0) / w.cell), j = Math.floor((lz - w.off.z - w.z0) / w.cell);
    if (i < 0 || j < 0 || i >= w.gw || j >= w.gh) return false;
    return cellFloor(w, i, j) !== null;
  };
  S.blocked = (lx, lz, r, feet, bare) => {
    // sample the disc: its centre and a ring — cheaper than walking two grids' cells
    if (!S.walkable(lx, lz, feet, bare)) return true;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      if (!S.walkable(lx + Math.cos(a) * r, lz + Math.sin(a) * r, feet, bare)) return true;
    }
    return false;
  };
  const _po = new THREE.Vector2();
  /* The push is the RESULTANT of every bad sample's push (the bunker's own
   * lesson: a nearest-face push stops you dead against a small thing),
   * a few rounds; and the last word is `escape`. */
  S.pushOut = (p, r, feet, rounds = 4, bare = false) => {
    let moved = false;
    for (let it = 0; it < rounds; it++) {
      let sx = 0, sz = 0, n = 0;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a);
        if (S.walkable(p.x + cx * r, p.z + cz * r, feet, bare)) continue;
        sx -= cx; sz -= cz; n++;
      }
      if (!n) break;
      const L = Math.hypot(sx, sz);
      if (L < 1e-6) break;
      p.x += (sx / L) * (r * 0.22); p.z += (sz / L) * (r * 0.22);
      moved = true;
    }
    return moved;
  };
  /* ---- A WAY ROUND, WHEN THE WAY THROUGH IS A PIER.
   *
   * The knight walks a straight line at you and slides along whatever he
   * meets, which is right against a wall and wrong against a COLUMN: a
   * nave's piers are a metre of stone with open floor either side, and
   * grinding down one of them for a second is not what a thing that size
   * would do. He should see it and go round, which means the room has to be
   * able to answer "which way". This is the bunker's own pair, on the
   * undercroft's grids: `clearAhead` marches a heading and says whether a
   * body of radius `r` can walk it, and `route` is a breadth-first search
   * over the free cells thinned to its CORNERS, so following it is three or
   * four waypoints rather than four hundred. Both take `bare`, because to
   * him a pew is not an obstacle. */
  S.clearAhead = (x, z, dx, dz, len, r, feet, bare) => {
    const n = Math.max(1, Math.round(len / 0.3));
    for (let i = 1; i <= n; i++) {
      const t = (i / n) * len;
      if (S.blocked(x + dx * t, z + dz * t, r, feet, bare)) return false;
    }
    return true;
  };
  /* The search runs on a 0.4 m lattice of its own — the grids are 0.2 m and
   * a church is forty metres by twenty-three, which is far more cells than a
   * fight can afford to flood twice a second. */
  const RT_CELL = 0.4, RT_MAX = 9000;
  S.route = (x0, z0, x1, z1, r, feet, bare) => {
    const key = (i, j) => i * 100000 + j;
    const ci = (v) => Math.round(v / RT_CELL);
    const si = ci(x0), sj = ci(z0), gi = ci(x1), gj = ci(z1);
    const ok = (i, j) => !S.blocked(i * RT_CELL, j * RT_CELL, r, feet, bare);
    /* BOTH ENDS MAY BE INSIDE SOMETHING — you standing against a pier, him
     * mid-shove — so each walks outward to the nearest cell a body fits in
     * before the search starts. The bunker learned this. */
    const nearestFree = (i, j) => {
      if (ok(i, j)) return [i, j];
      for (let rad = 1; rad <= 8; rad++) {
        for (let a = -rad; a <= rad; a++) for (const [ii, jj] of [[i + a, j - rad], [i + a, j + rad], [i - rad, j + a], [i + rad, j + a]]) {
          if (ok(ii, jj)) return [ii, jj];
        }
      }
      return null;
    };
    const A = nearestFree(si, sj), B = nearestFree(gi, gj);
    if (!A || !B) return null;
    const prev = new Map(), q = [[A[0], A[1]]];
    prev.set(key(A[0], A[1]), null);
    let found = null, n = 0;
    while (n < q.length && n < RT_MAX) {
      const [i, j] = q[n++];
      if (i === B[0] && j === B[1]) { found = [i, j]; break; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ii = i + di, jj = j + dj, k = key(ii, jj);
        if (prev.has(k) || !ok(ii, jj)) continue;
        prev.set(k, [i, j]); q.push([ii, jj]);
      }
    }
    /* AND WHERE THERE IS NO WAY ALL THE WAY THERE IS STILL A WAY CLOSER.
     * Returning null drops him back on the straight line that got him
     * stuck; the reachable cell nearest you is a better answer. */
    if (!found) {
      let bd = Infinity;
      for (const k of prev.keys()) {
        const i = Math.floor(k / 100000), j = k - i * 100000;
        const d = (i - B[0]) ** 2 + (j - B[1]) ** 2;
        if (d < bd) { bd = d; found = [i, j]; }
      }
      if (!found) return null;
    }
    const cells = [];
    for (let c = found; c; c = prev.get(key(c[0], c[1]))) cells.push(c);
    cells.reverse();
    // thinned to corners: keep a point only where the direction changes
    const out = [];
    for (let k = 0; k < cells.length; k++) {
      const a = cells[k - 1], b = cells[k], c = cells[k + 1];
      if (!a || !c || (c[0] - b[0]) !== (b[0] - a[0]) || (c[1] - b[1]) !== (b[1] - a[1])) {
        out.push({ x: b[0] * RT_CELL, z: b[1] * RT_CELL });
      }
    }
    return out;
  };
  S.escape = (p, r, feet, maxR = 2.0) => {
    if (!S.blocked(p.x, p.z, r, feet)) return true;
    for (let rad = 0.15; rad <= maxR; rad += 0.15) {
      let best = null, bd = Infinity;
      const steps = Math.max(8, Math.round((2 * Math.PI * rad) / 0.14));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const x = p.x + Math.cos(a) * rad, z = p.z + Math.sin(a) * rad;
        if (S.blocked(x, z, r, feet)) continue;
        const d = (x - p.x) ** 2 + (z - p.z) ** 2;
        if (d < bd) { bd = d; best = [x, z]; }
      }
      if (best) { p.x = best[0]; p.z = best[1]; return true; }
    }
    return false;
  };

  /* ---- THE LOOK.
   * A PER-CHANNEL REMAP IS A COLOUR REMOVER and so is a pull toward
   * luminance: the first pass mixed 55 % of the way to grey and then
   * multiplied the lot by 0.56, and a church whose stone, timber, gilding
   * and glass are the whole reason it is here came out as one flat brown.
   * The owner's word was that the textures look nothing like the model,
   * and he was right — nothing about this look may touch HUE or CONTRAST.
   * So the dirt is a MULTIPLY, which scales every channel by the same
   * number and therefore leaves the map's own colour and its own relative
   * contrast exactly where the artist put them: dust settles where a
   * surface faces up, damp blotches it, and the level comes down. That is
   * all. The cave takes it hard — it is rock in the dark and the owner
   * wants the tunnel much darker — and the church takes barely any. */
  const LOOK = {
    /* nothing wears `cave` any more — both tunnels are bores with their own
     * material — but the default kind is still 'cave', so it stays as the
     * thing an unlabelled material would get. */
    /* DARKER, on the owner's word — and it can be, now: the glowstick comes
     * out of the crate at the top of the beach rather than a cache halfway
     * down it, so you have a light in your hand before you ever reach the
     * hole in the sand wall, and the altar's beacon is at the end of the
     * bore whatever the fog does. Measured as mean screen luminance against
     * an open beach's 7.3, the tunnel read 5.1-6.3; it is a hole in the
     * ground and it should read as one. (3.6 was tried once and is too far
     * — you cannot see the timber, and a tunnel you cannot read is annoying
     * rather than frightening.) */
    cave:   { dust: 0.55, damp: 0.50, level: 0.24, emis: 0.075, tint: 0xa9a69c, knee: 0.0 },
    /* THE SCAN CARRIES THE DAYLIGHT IT WAS BAKED IN, AND AN EMISSIVE LIFT
     * TURNS EVERY BAKED HIGHLIGHT INTO A LAMP. This church's albedo was lit
     * from outside before anybody photographed it, so the sunlit edge of
     * every pier and every string course is already near-white in the map —
     * and `emissiveMap = map` at a flat 0.66 hands those texels straight
     * back as light. What that draws is a bright seam running up the edge of
     * the stone, which is the owner's "light coming through the edges": not
     * a gap in the geometry at all, and no amount of closing holes was ever
     * going to fix it.
     *
     * `knee` rolls the TOP of the emissive off (x / (1 + k x)) and leaves the
     * bottom alone, so the lift still carries the dark stone — which is the
     * only reason it is there — and stops carrying the sun. At 2.4 a texel
     * lifting 0.66 gives back 0.25 and one lifting 0.10 gives back 0.08. */
    church: { dust: 0.16, damp: 0.14, level: 0.98, emis: 0.90, tint: 0xc9c6c0, knee: 2.4 },
    /* the idol takes almost no dirt and a WARM lift: it stands in a ring of
     * candles and nothing else in this building is lit by a flame. */
    altar:  { dust: 0.08, damp: 0.05, level: 0.98, emis: 0.38, tint: 0xc7a97c, knee: 0.7 },
  };
  S.look = LOOK;
  /* THE CHURCH'S STONE, SHARPENED (2026-12-14, the owner: "FIX THESE TEXTURES TOO EVEN IF YOU HAVE TO REPLACE THEM FROM THE
   * INTERNET THE CHURCH IS BAD"). The scan's walls, piers and arches are photographs stretched thin — a texel a hand wide, soft
   * as fog up close. Over them now a real stone wall's grain (Poly Haven's CC0 "Plastered Stone Wall", 512 px,
   * `assets/church-wall-detail.jpg`, README), laid by world position on all three axes a tile every `DET_M` metres, and taken
   * as BRIGHTNESS only — its own mean divided out, its contrast raised — so the scan's colour, its stains and its shading are
   * all still the scan's, with the joints, pits and chips of stone in them. On the lift too (`emissiveMap` is the map here). */
  const DET_RE = /./, DET_NOT = /ext|vitrail|verre|banc|autel|drap|chain|ampoule|bougie|candle|cire|wax|flame/i;   // (every surface of the church but its glass, cloth, pews, altar, chains and lights — the floor most of all)
  /* (`org` is the room's own origin, live: the church stands thousands of metres out, and a texture coordinate in the
   * thousands has no fine bits left on the GPU — every sample came back the same grey and the overlay did nothing at
   * all, measured. Sampled from the room's origin it is a coordinate of tens.) */
  const DET = { tex: null, m: 1.1, k: 0.9, mean: 0.252, gain: 4.0, org: { value: new THREE.Vector3() } };
  const detTex = () => { if (!DET.tex) { const t = new THREE.TextureLoader().load(opts.detailUrl || new URL('../assets/church-wall-detail.jpg', import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; DET.tex = t; } return DET.tex; };
  S.detail = DET;
  function grime(mat, kind) {
    if (!mat || mat.userData.bwGrime) return;
    mat.userData.bwGrime = true;
    mat.userData.bwKind = (kind === 'church' || kind === 'altar') ? kind : 'cave';
    /* (THE DETAIL IS COMPILED IN, NOT SWITCHED BY A UNIFORM, and its materials get a program of their own: as a per-material
     * uniform on the program every church material shares, the walls drew it with its scale and its map unset — measured,
     * a debug colour came back black — and the overlay did nothing at all) */
    mat.userData.bwDet = mat.userData.bwKind === 'church' && DET_RE.test(mat.name || '') && !DET_NOT.test(mat.name || '') && !window.__ucDetOff;
    if (mat.userData.bwDet) mat.customProgramCacheKey = function () { return this.onBeforeCompile.toString() + '|det'; };
    const L = LOOK[kind] || LOOK.cave;
    mat.metalness = 0; mat.roughness = Math.max(0.82, mat.roughness || 1);
    if (mat.map) {
      mat.map.colorSpace = THREE.SRGBColorSpace;
      mat.map.anisotropy = 4;
      mat.map.minFilter = THREE.LinearMipmapLinearFilter;
      /* AND HALF THE CHURCH WAS SHIPPED UNLIT. Most of this scan's
       * materials arrive with `emissiveMap` ALREADY SET TO THE ALBEDO at
       * `emissiveIntensity` 1 — the walls, the arches, the altar, the
       * dais — which means the renderer adds the whole map on top of the
       * lighting and the surface is its own texture at full brightness
       * whatever the light is doing. No shading, no falloff, no shape:
       * one flat bright picture of stone, which is exactly what the owner
       * was looking at. The first pass here only touched a material that
       * had NO emissive map, so it walked straight past every one of
       * them. A map that is its own emissive is OURS to set: the lift is
       * a fraction of the map, which raises the level without touching
       * the picture. It used to be a cold 0x9fb0c8 besides, which is a
       * blue wash over stone that is not blue. */
      if (!mat.emissiveMap || mat.emissiveMap === mat.map) {
        mat.emissiveMap = mat.map; mat.emissive = new THREE.Color(L.tint); mat.emissiveIntensity = L.emis;
      } else {
        // a stained window in a buried church is not lit from outside
        mat.emissiveIntensity = Math.min(mat.emissiveIntensity || 1, 0.14);
      }
    } else if (mat.emissiveMap) {
      mat.emissiveIntensity = Math.min(mat.emissiveIntensity || 1, 0.14);
    }
    mat.side = THREE.DoubleSide;             // a scan is a shell; seen from inside, backfaces are the walls
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = function (sh, rndr) {
      if (prev) prev.call(this, sh, rndr);
      /* `this` is the material being compiled, which is not always `mat`:
       * `splitDiscards` hands the clean half of a clipped mesh a CLONE with
       * `bwNoDisc` set, and it carries this same function. */
      const self = (this && this.userData) ? this : mat;
      const noDisc = !!self.userData.bwNoDisc;
      const det = !!self.userData.bwDet;
      if (det) { sh.uniforms.uUcDet = { value: detTex() }; sh.uniforms.uUcDetO = DET.org; }
      sh.uniforms.uUcDust = { value: L.dust };
      sh.uniforms.uUcDamp = { value: L.damp };
      sh.uniforms.uUcLevel = { value: L.level };
      sh.uniforms.uUcEmisK = { value: L.knee || 0 };
      sh.uniforms.uUcCut = CUT; sh.uniforms.uUcCutX = CUT_X;      // shared: set once, every material sees it
      /* AND THE CUT IS THE CHURCH'S ALONE. Every material in here goes
       * through this shader, so a cylinder meant to open the back wall was
       * punching the same hole through the CAVE'S OWN ROCK and through the
       * skin behind it — which is precisely the black hole in the side of
       * the exit tunnel, a metre past the threshold, that reads as the way
       * out being "all see through and messed up". The old cave got away
       * with it only because its rock was clipped short of the wall. */
      sh.uniforms.uUcCutOn = { value: self.userData.bwKind === 'church' && !self.userData.bwNoCut ? 1 : 0 };
      sh.uniforms.uUcClipX = { value: self.userData.bwClipX ?? -1e9 };   // the old cave's rock stops at the apse wall
      /* AND THE CHURCH STOPS AT THE APSE WALL. Its floor slab is one plane
       * forty metres by twenty-three, and it runs nearly two metres PAST the
       * back wall — so through the break you looked at a pale grey shelf
       * lying in the mouth of the cave, which is most of what "the exit is
       * all see through and messed up" was. Nothing of the building is drawn
       * beyond its own wall; what floors the threshold is the cave's skin. */
      sh.uniforms.uUcClipHi = { value: self.userData.bwClipHi ?? 1e9 };
      /* AND A CLIP CAN BE RAGGED (2026-10-15): the tunnels' water ended on a ruler-straight line across the channel,
       * a lip of mirror standing proud of the floor at each doorway. `bwClipRag` metres of wander along z, so the
       * standing water gives out the way water does, unevenly between the stones. Zero is the straight cut. */
      sh.uniforms.uUcClipRag = { value: self.userData.bwClipRag || 0 };
      /* AND TWO ROOMS THAT MEET IN A DOORWAY MUST NOT MEET ON A LINE. The
       * church is dressed at level 0.98 with its emissive at 0.9 and the
       * tunnel at 0.19 and 0.055 — five times the diffuse and sixteen times
       * the lift — which is right for each of them and catastrophic where
       * they touch: at the breach the two dressings butt together in the
       * same doorway and what you see is a pale band of church stone with
       * black cave rock against it. "The shades are off, this part is too
       * light." A room's LOOK is a constant per material, so the only place
       * a gradient can live is here: `uUcFade` is the world-x band to ease
       * over and `uUcFadeTo` what to ease to, and both sides of the door
       * are given the SAME values to arrive at, so the seam has nothing to
       * draw. Off by default — x0 equal to x1 is no fade at all. */
      sh.uniforms.uUcFade = { value: self.userData.bwFade || new THREE.Vector2(0, 0) };
      sh.uniforms.uUcFadeTo = { value: self.userData.bwFadeTo || new THREE.Vector3(1, 0, 1) };
      // and a second band, for a material that runs from one doorway to the other (the church's own stone): the nearer wins
      sh.uniforms.uUcFade2 = { value: self.userData.bwFade2 || new THREE.Vector2(0, 0) };
      /* AND ROUND A HOLE, A FADE IS ROUND (2026-10-15). A band in x takes the whole plane of a wall with it: at the
       * apse that was every light of the tracery and the windows round the break, and the break was left a lit patch
       * in a black void. (centre, radius): full at the middle of the hole, gone by the radius. w zero is off. */
      sh.uniforms.uUcRad1 = { value: self.userData.bwRad1 || new THREE.Vector4(0, 0, 0, 0) };
      sh.uniforms.uUcRad2 = { value: self.userData.bwRad2 || new THREE.Vector4(0, 0, 0, 0) };
      /* AND WHERE A BORE MEETS A WALL IS A CORNER, AND CORNERS ARE DARK (2026-10-15). (x of the wall, how far the
       * shadow reaches — its sign says which side of the wall the material is on — and how deep it goes.) The line a
       * round tunnel makes against flat masonry is a clean curve whatever is laid along it; in a real one the light
       * never gets into that angle, and a seam with no light on it is a seam nobody sees. Off at zero depth. */
      sh.uniforms.uUcOcc = { value: self.userData.bwOcc || new THREE.Vector3(0, 1, 0) };
      self.userData.bwSh = sh;
      sh.vertexShader = 'varying vec3 vGrimeN; varying vec3 vGrimeP;\n' + sh.vertexShader
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n  vGrimeN = normalize((modelMatrix * vec4(objectNormal, 0.0)).xyz);\n  vGrimeP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vGrimeN; varying vec3 vGrimeP;\n' + (det ? '#define UC_DET 1\nuniform sampler2D uUcDet; uniform vec3 uUcDetO;\n' : '') + 'vec3 ucDetF = vec3(1.0);\nuniform float uUcDust, uUcDamp, uUcLevel, uUcEmisK; uniform vec4 uUcCut; uniform float uUcCutX; uniform float uUcClipX; uniform float uUcClipHi; uniform float uUcClipRag; uniform float uUcCutOn; uniform vec2 uUcFade; uniform vec2 uUcFade2; uniform vec4 uUcRad1; uniform vec4 uUcRad2; uniform vec3 uUcFadeTo; uniform vec3 uUcOcc; float ucLevel; float ucKnee; float ucEmisMul;\n' + sh.fragmentShader
        /* THE WAY OUT IS CUT THROUGH THE APSE. A cylinder along x through the
         * back wall, WALLS ONLY — a floor or a vault inside the radius is
         * left alone, or the arch stands over a black disc — and the stone
         * falls into shadow over the last half metre to the break, the
         * breach's own lip. Radius zero is no cut, which is every material
         * until the cave has been placed. */
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  float ucCutEdge = 9.0;
  /* THE SCAN CARRIES NO NORMALS. The packer writes positions and uvs and
   * three flat-shades the rest, so objectNormal in the vertex shader is
   * the attribute's default — zero — and the world normal carried down
   * here was nothing: the dust never settled and the cut never cut, and
   * neither said a word. The face's normal is taken off the world
   * position's derivatives instead, which is exactly what flat shading
   * does for the lighting. */
  vec3 ucN = normalize(cross(dFdx(vGrimeP), dFdy(vGrimeP)));
  float ucF = 0.0;
  if (uUcFade.y != uUcFade.x) {
    ucF = clamp((vGrimeP.x - uUcFade.x) / (uUcFade.y - uUcFade.x), 0.0, 1.0);
    ucF = ucF * ucF * (3.0 - 2.0 * ucF);
  }
  if (uUcFade2.y != uUcFade2.x) {
    float f2 = clamp((vGrimeP.x - uUcFade2.x) / (uUcFade2.y - uUcFade2.x), 0.0, 1.0);
    ucF = max(ucF, f2 * f2 * (3.0 - 2.0 * f2));
  }
  if (uUcRad1.w > 0.0) ucF = max(ucF, 1.0 - smoothstep(uUcRad1.w * 0.35, uUcRad1.w, length(vGrimeP - uUcRad1.xyz)));
  if (uUcRad2.w > 0.0) ucF = max(ucF, 1.0 - smoothstep(uUcRad2.w * 0.35, uUcRad2.w, length(vGrimeP - uUcRad2.xyz)));
  ucLevel = mix(uUcLevel, uUcFadeTo.x, ucF);
  ucKnee = mix(uUcEmisK, uUcFadeTo.y, ucF);
  ucEmisMul = mix(1.0, uUcFadeTo.z, ucF);
${noDisc ? '' : `  float ucRag = uUcClipRag * (0.5 + 0.30 * sin(vGrimeP.z * 3.7 + 1.3) + 0.20 * sin(vGrimeP.z * 9.1 + 0.4));
  if (vGrimeP.x < uUcClipX + ucRag) discard;
  if (vGrimeP.x > uUcClipHi - ucRag) discard;
  if (uUcCutOn > 0.5 && uUcCut.w > 0.0 && abs(ucN.y) < 0.6 && abs(vGrimeP.x - uUcCut.x) < uUcCutX) {
    float cdy = vGrimeP.y - uUcCut.y, cdz = vGrimeP.z - uUcCut.z;
    float ca = atan(cdy, cdz);
    float cr = uUcCut.w * (0.92 + 0.08 * sin(ca * 3.0 + 0.9) + 0.05 * sin(ca * 7.0 - 1.3));
    float cd = length(vec2(cdy, cdz));
    if (cd < cr) discard;
    ucCutEdge = cd - cr;
  }`}`)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.rgb *= mix(0.28, 1.0, smoothstep(0.0, 0.55, ucCutEdge));\n  if (uUcOcc.z > 0.0) gl_FragColor.rgb *= mix(1.0 - uUcOcc.z, 1.0, smoothstep(0.0, abs(uUcOcc.y), (uUcOcc.x - vGrimeP.x) * sign(uUcOcc.y)));')
        /* THE KNEE ON THE LIFT. A scan's albedo is a photograph of a lit
         * building, so its brightest texels are SUNLIGHT — and handing those
         * back as emissive is what draws a glowing seam up the edge of every
         * pier. Compressed at the top, the lift still carries the dark stone
         * out of the black and no longer carries the sun. */
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance *= ucEmisMul * ucDetF;
  if (ucKnee > 0.0) totalEmissiveRadiance /= (1.0 + totalEmissiveRadiance * ucKnee);`)
        .replace('#include <map_fragment>', `#include <map_fragment>
  {
    float up = clamp(ucN.y, 0.0, 1.0);
    float g1 = fract(sin(dot(floor(vGrimeP.xz * 6.0), vec2(12.9898, 78.233))) * 43758.5453);
    float g2 = fract(sin(dot(floor(vGrimeP.xy * 3.1 + vGrimeP.zz), vec2(39.3468, 11.135))) * 24634.6345);
    // dust on whatever faces up — grey-brown, MULTIPLIED, so the grain under it survives
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.78, 0.77, 0.71), up * (0.55 + 0.45 * g1) * uUcDust);
    // and damp in patches, which is a level change and nothing else
    diffuseColor.rgb *= 1.0 - uUcDamp * (0.35 + 0.65 * g2);
    diffuseColor.rgb *= ucLevel;
#ifdef UC_DET
    {
      vec3 dn = abs(normalize(vGrimeN)); dn = dn / max(1e-4, dn.x + dn.y + dn.z);
      vec3 dp = (vGrimeP - uUcDetO) * ${(1 / DET.m).toFixed(4)};
      float dl = texture2D(uUcDet, dp.yz).g * dn.x + texture2D(uUcDet, dp.xz + 0.37).g * dn.y + texture2D(uUcDet, dp.xy + 0.71).g * dn.z;
      ucDetF = vec3(clamp(1.0 + (dl / ${DET.mean.toFixed(4)} - 1.0) * ${DET.gain.toFixed(3)}, 0.45, 1.6));
      ucDetF = mix(vec3(1.0), ucDetF, ${DET.k.toFixed(3)});
      diffuseColor.rgb *= ucDetF;
    }
#endif
  }`);
      /* AND WHERE THE SCAN'S UVs ARE STRETCHED, THE MAP GOES ON BY WORLD POSITION (2026-10-15). The tunnel's own
       * mapping runs an even 0.087 of the map per metre (measured over 70,000 of its triangles, 0.053-0.128 for the
       * middle eighty per cent) — and in a few places a face is mapped along a line, which draws as long smeared
       * streaks; one of them is on the left wall three metres short of the church, the owner's "ugly and AI". Each
       * pixel measures its own mapping: the two singular values of the uv-per-metre Jacobian off the derivatives,
       * and where one direction is more than three to six times the other the same map is laid triplanar at the
       * mapping's own density instead. Everywhere else is the model exactly as it was. `bwStretch` is that density. */
      if (self.userData.bwStretch && self.map && self.emissiveMap === self.map) {
        sh.uniforms.uUcTexPerM = { value: self.userData.bwStretch };
        sh.fragmentShader = 'uniform float uUcTexPerM; vec4 ucTex;\n' + sh.fragmentShader
          .replace('#include <map_fragment>', `{
  vec4 t0 = texture2D(map, vMapUv);
  vec3 dpx = dFdx(vGrimeP), dpy = dFdy(vGrimeP);
  vec2 dux = dFdx(vMapUv), duy = dFdy(vMapUv);
  vec3 sn = normalize(cross(dpx, dpy));
  vec3 e1 = normalize(dpx), e2 = normalize(cross(sn, e1));
  mat2 Am = mat2(dot(dpx, e1), dot(dpx, e2), dot(dpy, e1), dot(dpy, e2));
  float k = 0.0;
  if (abs(determinant(Am)) > 1e-14) {
    mat2 J = mat2(dux, duy) * inverse(Am);
    mat2 JJ = J * transpose(J);
    float tr = JJ[0][0] + JJ[1][1], dt = determinant(JJ);
    float disc = sqrt(max(tr * tr * 0.25 - dt, 0.0));
    float l1 = tr * 0.5 + disc, l2 = max(tr * 0.5 - disc, 1e-16);
    k = smoothstep(3.0, 6.0, sqrt(l1 / l2));
  }
  vec4 tt = t0;
  if (k > 0.0) {
    vec3 tp = vGrimeP * uUcTexPerM;
    vec3 tw = abs(sn); tw = tw / max(1e-4, tw.x + tw.y + tw.z);
    tt = mix(t0, texture2D(map, tp.yz) * tw.x + texture2D(map, tp.xz) * tw.y + texture2D(map, tp.xy) * tw.z, k);
  }
  ucTex = tt;
  diffuseColor *= tt;
}`)
          .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= ucTex.rgb;');
      }
    };
    mat.needsUpdate = true;
    S.mats.push(mat);
  }
  /* Tunable live from the harness, because the only way to settle a look is
   * to look at it: `UC.setLook('cave', { level: 0.3 })`. */
  S.setLook = (kind, v) => {
    Object.assign(LOOK[kind], v);
    const L = LOOK[kind];
    for (const m of S.mats) {
      const sh = m.userData.bwSh;
      if (!sh || !sh.uniforms.uUcDust) continue;
      if ((m.userData.bwKind || 'cave') !== kind) continue;
      sh.uniforms.uUcDust.value = L.dust; sh.uniforms.uUcDamp.value = L.damp; sh.uniforms.uUcLevel.value = L.level;
      if (sh.uniforms.uUcEmisK) sh.uniforms.uUcEmisK.value = L.knee || 0;
      if (m.emissiveMap === m.map && !m.userData.bwFixedEmis) m.emissiveIntensity = L.emis;
    }
  };

  // ---- the church. It is the one scan left: both tunnels are built.
  function dress(root, kind) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = true;
      const m = o.material;
      if (!m) return;
      const name = m.name || '';
      if (kind === 'cave' && name === 'Material.002') {
        /* the bulbs on the posts. THE ONE MATERIAL IN EITHER CAVE WITH NO MAP
         * — it is a light fitting, not rock, which is why it has none, and
         * treating it as untextured stone was what made it read as black. */
        m.emissive = new THREE.Color(0xffc48a); m.emissiveIntensity = 1.6; m.color.setHex(0x604020);
        m.userData.bwGrime = true; S.bulbs.push(o);
        return;
      }
      if (kind === 'church' && name === 'ampoule') {
        m.emissive = new THREE.Color(0xffb070); m.emissiveIntensity = 0.9; m.transparent = false; m.opacity = 1; m.depthWrite = true;
        m.userData.bwGrime = true; S.bulbs.push(o);
        return;
      }
      grime(m, kind);
      /* THE WINDOWS, AND WHAT IS BEHIND THEM — which is EARTH. The scan
       * hangs a lit backdrop behind every window (`vitrail-fond*`) so the
       * glass reads against a daylight sky, and forty metres under a beach
       * that backdrop is six slabs of white burning through the sanctuary
       * wall: the blown-out patches round the apse windows. It is dropped
       * to almost nothing and given a cold cast — a memory of a sky, not a
       * sky — and the glass itself keeps a little of its own so the colour
       * survives being looked at. */
      if (kind === 'church' && /^vitrail-fond/.test(name)) {
        m.emissive = new THREE.Color(0x6d7f9c); m.emissiveIntensity = 0.035;
        m.color.setHex(0x1b2028); m.userData.bwFixedEmis = true;
      } else if (kind === 'church' && /vitrail|verre/.test(name)) {
        /* AND THE GLASS ITSELF IS DARK, BECAUSE THERE IS NO SKY BEHIND IT.
         * The backdrops were taken down to a memory of daylight and the
         * GLASS was left at `color: 0xffffff` — so its own pale map was lit
         * at full albedo and the aisle windows came out the brightest
         * surfaces in the building: a wall of daylight honeycomb forty
         * metres under a beach, which is the window the owner photographed
         * and called light coming through the edges. Leaded glass at night
         * with candles behind you is nearly black and takes a cold sheen,
         * and that is all it may be. */
        m.color.setHex(0x2b323c); m.emissiveIntensity = 0.085; m.userData.bwFixedEmis = true;
      } else if (kind === 'church' && /-ext$/.test(name)) {
        // the OUTSIDE of the church, seen through the openings: it is in the ground
        m.color.setHex(0x141412); m.emissiveIntensity = 0.015; m.userData.bwFixedEmis = true;
      }
    });
  }
  /* ---- THE TWO CAVES ARE THE OWNER'S MODELS, WEARING THEIR OWN MAPS.
   * A pass of this file put the huge rock's granite on them instead, and the
   * owner's word was plain: stop changing the textures, keep the models I
   * gave you, improve crawling through them. So `dress` and the grime are
   * exactly what they were; the only thing done to a map is the PROJECTION
   * below, which is not a different texture, it is the same one applied in a
   * way that does not smear. */
  function passageTriplanar(root) {
    /* A GAME TUNNEL'S UVs RUN DOWN THE BORE, so stretched over a hundred and
     * seventy metres of scaled-up rock they draw as long smeared streaks.
     * The map goes on TRIPLANAR instead (the ring's own trick): sampled along
     * each world axis at a fixed size and blended by the face normal, which
     * the fragment derives itself because the packer ships none. */
    root.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of (Array.isArray(o.material) ? o.material : [o.material])) triplanar(m);
    });
  }
  function triplanar(m) {
    if (!m || !m.map || m.userData.bwTri) return m;
    m.userData.bwTri = true;
    m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = function (sh, rndr) {
      if (prev) prev.call(this, sh, rndr);
      sh.uniforms.uTriScale = { value: 0.42 };      // metres per texture tile
      sh.fragmentShader = 'uniform float uTriScale;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `{
  vec3 tp = vGrimeP * uTriScale;
  vec3 tn = abs(normalize(cross(dFdx(vGrimeP), dFdy(vGrimeP))));
  tn = tn / max(1e-4, tn.x + tn.y + tn.z);
  vec4 tx = texture2D(map, tp.yz) * tn.x + texture2D(map, tp.xz) * tn.y + texture2D(map, tp.xy) * tn.z;
  diffuseColor *= tx;
}`);
    };
    m.needsUpdate = true;
    return m;
  }
  /* AND THE REPAIR WEARS THE SAME MAP AS THE THING IT REPAIRS. Where the
   * model has a hole in it, the patch behind it is a clone of that model's
   * OWN material — grimed and projected the same way — so the seam between
   * what the artist made and what closes its gaps cannot be found.
   * `Material.clone` drops `onBeforeCompile` and copies `userData`, so the
   * copy's userData is cleared and both passes put back on it. */
  /* AND A PATCH IS DRESSED AS THE ROOM IT IS IN, NOT ALWAYS AS THE CAVE.
   * This dressed every clone as cave rock, which is right for a sleeve
   * behind the tunnel's own wall and wrong for the stone that fell OUT of
   * the church's wall and is lying on the church's floor: measured, the
   * spill came out at level 0.19 against the flags' 0.98 and an emissive of
   * 0.055 against 0.9, so the rubble at the threshold was a black heap on a
   * lit floor. The kind is a parameter now and the default is unchanged. */
  /* A HEAP OF RUBBLE IS ONE DRAW CALL PER MATERIAL, NOT ONE PER LUMP. The
   * front door's spill went in as thirty-five separate meshes and the apse's
   * would have been forty-eight more — eighty-three draws, in a room whose
   * whole church is eleven, for stones the size of a fist. They are all the
   * same icosahedron under the same material with a matrix each, which is
   * what an InstancedMesh is for; the beach's barbs, candles and footprints
   * have been built this way since they went in. */
  function rubbleHeap(mat, lumps) {
    const geo = new THREE.IcosahedronGeometry(1, 0);
    const im = new THREE.InstancedMesh(geo, mat, lumps.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < lumps.length; i++) {
      const L = lumps[i];
      e.set(L.rot[0], L.rot[1], L.rot[2]);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(L.pos[0], L.pos[1], L.pos[2]), q,
                 new THREE.Vector3(L.sz * L.scl[0], L.sz * L.scl[1], L.sz * L.scl[2]));
      im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = true;
    return im;
  }
  function patchMat(src, kind = 'cave') {
    if (!src) return new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 1 });
    const m = src.clone();
    m.userData = {};
    m.name = (src.name || 'rock') + '-patch';
    m.side = THREE.DoubleSide;
    grime(m, kind);
    triplanar(m);
    return m;
  }
  /* ---- A HOLE BROKEN THROUGH MASONRY IS MADE OF MASONRY.
   *
   * Both ends of the church met their tunnels on a CUT: a flat panel or a
   * shader cylinder with a clean outline, the rock ending on it, and the nave
   * straight behind — no wall anywhere, only the line where a wall would be.
   * That is "the connections to the church look bad": a real wall that has
   * been broken through has THICKNESS, it breaks along its JOINTS, and what
   * you see in the hole is the ends of blocks. So the hole is built out of
   * blocks: two leaves of ashlar in running bond (the face and the back of
   * the wall, each with its own bond, as a wall is laid), every block mapped
   * onto one of the plain-stone cells of the wall's own atlas, and at the
   * hole each block either missing, snapped short, or knocked askew — the
   * tunnel side broken back further than the church side, because that is
   * the side the thing came through. Nothing about it is smooth: the
   * outline steps with the courses, which is what says masonry. */
  const BREAK_T = 0.78;                                   // how thick the church's wall is where it was broken through
  /* the doorway dressing (`S.doorBlend`), as emissive multipliers on the church's own 0.9: the church's stone at a door
   * (lands on the tunnel rock's lift) and the masonry's back leaf (its atlas is darker than the rock: matched beside it) */
  const CH_MUL = 0.061, ASH_ROCK = 0.15;
  /* AND THE ATLAS'S PLAIN CELLS ARE NOT THE WALL'S TONE. The panel in the walled-up doorway and the broken wall's
   * face are laid from the atlas's plain-stone cells, which measure 0.7 of the piers either side of them — so the
   * doorway read as a dark, greener rectangle pasted between grey stone; and the spill's cut faces, lying flat under
   * the glowstick, came out 1.7 x the flags they lie on. A scalar on the colour and the lift, each measured on
   * screen against what is next to it (2026-10-15): the panel 11.8 -> 16 against piers of 19 a metre nearer the lamp,
   * the blocks 35 -> 22 against flags of 18-27. */
  const ASH_FACE_K = 1.6, ASH_HEAP_K = 0.45;
  const tone = (m, k) => { m.color.multiplyScalar(k); if (m.emissive) m.emissive.multiplyScalar(k); return m; };
  const WATER_RAG = 0.8;
  const OCC_REACH = 1.4, OCC_DEPTH = 0.55;
  const DOOR_R = 4.0;                                     // how far round each break the church's stone eases into the tunnel's dark               // the corner's shadow in the tunnels' rock at each broken wall: how far it reaches, how dark                                  // how unevenly the channels' water gives out short of each broken wall
  const ASHLAR_U = [0.375, 0.4375], ASHLAR_V = [0.3125, 0.375, 0.4375, 0.5, 0.5625], ASHLAR_CS = 0.0625;
  function ashlarMat() {
    const src = S.wallMat;
    if (!src) return new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: 1 });
    const m = src.clone(); m.userData = { bwNoCut: true }; m.name = 'ashlar';
    grime(m, 'church');
    m.side = THREE.FrontSide;
    if (S.mats.indexOf(m) < 0) S.mats.push(m);
    return m;
  }
  // a box whose every face is one stone cell of the wall's atlas, turned a random quarter
  function ashlarBox(sx, sy, sz, rnd) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    const uv = g.attributes.uv;
    // the atlas cell is one of the panel's blocks, 0.72 by 0.45 m: a smaller face takes a smaller piece of it
    const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
    for (let f = 0; f < 6; f++) {
      const u0 = ASHLAR_U[(rnd() * ASHLAR_U.length) | 0], v0 = ASHLAR_V[(rnd() * ASHLAR_V.length) | 0], q = (rnd() * 4) | 0;
      const ka = Math.min(1, dims[f][0] / 0.72), kb = Math.min(1, dims[f][1] / 0.45);
      const oa = rnd() * (1 - ka), ob = rnd() * (1 - kb);
      for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        let a = uv.getX(i), b = uv.getY(i);
        for (let r = 0; r < q; r++) { const t = a; a = 1 - b; b = t; }
        uv.setXY(i, u0 + (oa + a * ka) * ASHLAR_CS, v0 + (ob + b * kb) * ASHLAR_CS);
      }
    }
    return g;
  }
  function mergeGeos(list) {
    let nv = 0, ni = 0;
    for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
    let ov = 0, oi = 0;
    for (const g of list) {
      P.set(g.attributes.position.array, ov * 3); N.set(g.attributes.normal.array, ov * 3); U.set(g.attributes.uv.array, ov * 2);
      const ix = g.index.array; for (let k = 0; k < ix.length; k++) I[oi + k] = ix[k] + ov;
      ov += g.attributes.position.count; oi += ix.length; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(P, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    out.setIndex(new THREE.BufferAttribute(I, 1));
    return out;
  }
  /* o: { x (the church-side face), dir (+1 or -1: which way the wall's
   * thickness runs, away from the nave), cz, fy (the floor), hw, top (the
   * hole: straight sides to 55 % of its height and then an arch), W, H (how
   * much wall to lay round it), T (thickness), seed, mat } */
  function brokenWall(o) {
    let h = o.seed | 0 || 1;
    const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
    const halfAt = (v, grow) => {
      if (o.R) { const R = o.R + grow, dv = v - o.cyR; return Math.abs(dv) >= R ? -1 : Math.sqrt(R * R - dv * dv); }   // a round break
      const hw = o.hw + grow, top = o.top + grow, s0 = top * 0.55;
      if (v < s0) return hw;
      const t = (v - s0) / Math.max(0.01, top - s0);
      return t >= 1 ? -1 : hw * Math.sqrt(Math.max(0, 1 - t * t));
    };
    const e = new THREE.Euler(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
    /* AND EACH LEAF IS DRESSED FOR THE ROOM IT FACES (2026-10-15). One material for the whole wall had to be one
     * brightness, and the wall is looked at from two rooms that are dressed sixteen times apart: tuned to the tunnel's
     * rock it was a pale frame round the hole from the nave, tuned to the nave it was a black cut-out from the tunnel.
     * The face leaf wears `o.mat`, the back leaf `o.matBack`. */
    const out = new THREE.Group(); out.name = 'brokenWall';
    const leaves = [[0.0, o.T * 0.52, 0.0, o.mat], [o.T * 0.48, o.T, 0.20, o.matBack || o.mat]];   // [from, to, how much further back it is broken, dressing]
    for (const [d0, d1, grow, leafMat] of leaves) {
      const geos = [];
      let v = -0.30, row = 0;
      while (v < o.H) {
        const ch = row === 0 ? 0.42 : 0.34 + rnd() * 0.14;
        let u = -o.W / 2 - rnd() * 0.5 - (row % 2) * 0.35;
        while (u < o.W / 2) {
          const L = 0.50 + rnd() * 0.42;
          let u0 = u, u1 = u + L;
          u = u1;
          const vc = v + ch / 2;
          // the hole at this course, a hand in or out block by block, so it breaks along joints
          const hh = row === 0 ? -1 : halfAt(vc, grow + (rnd() - 0.5) * 0.30);
          let rim = false;
          if (hh > 0) {
            if (u0 >= -hh && u1 <= hh) continue;                               // knocked out
            if (u1 > -hh && u0 < -hh) { u1 = -hh + (rnd() - 0.35) * 0.14; rim = true; }   // snapped short on the hole's side
            else if (u0 < hh && u1 > hh) { u0 = hh - (rnd() - 0.35) * 0.14; rim = true; }
            else if (Math.min(Math.abs(u0 + hh), Math.abs(u1 - hh)) < 0.35) rim = true;
          } else if (row > 0 && vc < o.top + grow + 0.45 && Math.abs((u0 + u1) / 2) < o.hw * 0.8) rim = true;   // over the crown
          if (u1 - u0 < 0.12) continue;
          const lenK = rim ? 0.86 + rnd() * 0.14 : 1;
          /* the BACK of a wall is never dressed: its blocks stand out of it by whatever they happened to be cut
           * to, and where a round bore meets it that is what breaks the line the two make */
          const proud = d0 > 0 && !rim && rnd() < 0.55 ? Math.pow(rnd(), 1.5) * 0.32 : 0;
          const sx = (d1 - d0) * (rim ? 0.80 + rnd() * 0.2 : 0.97) + proud, sy = ch * (rim ? 0.86 + rnd() * 0.12 : 0.97), sz = (u1 - u0) * lenK - 0.012;
          const g = ashlarBox(sx, sy, sz, rnd);
          const dx = (d0 + d1) / 2 + proud / 2 + (rim ? (rnd() - 0.5) * 0.10 : (rnd() - 0.5) * 0.012);
          e.set(rim ? (rnd() - 0.5) * 0.14 : 0, rim ? (rnd() - 0.5) * 0.16 : 0, rim ? (rnd() - 0.5) * 0.10 : 0);
          m4.compose(new THREE.Vector3(o.x + o.dir * dx, o.fy + vc, o.cz + (u0 + u1) / 2), q.setFromEuler(e), one);
          g.applyMatrix4(m4);
          geos.push(g);
        }
        v += ch; row++;
      }
      const mesh = new THREE.Mesh(mergeGeos(geos), leafMat);
      mesh.name = d0 === 0 ? 'brokenWall' : 'brokenWallBack';
      out.add(mesh);
    }
    return out;
  }
  // the wall that came down: broken blocks, lying where they fell, each sunk a little into what is under it
  function blockHeap(mat, lumps, rndSeed) {
    let h = rndSeed || 17;
    const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
    const e = new THREE.Euler(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
    const geos = [];
    for (const L of lumps) {
      const g = ashlarBox(L.sz * (1.0 + rnd() * 0.6), L.sz * (0.55 + rnd() * 0.35), L.sz * (0.8 + rnd() * 0.5), rnd);
      e.set(L.rot[0] * 0.25, L.rot[1], L.rot[2] * 0.25);
      m4.compose(new THREE.Vector3(L.pos[0], L.pos[1], L.pos[2]), q.setFromEuler(e), one);
      g.applyMatrix4(m4); geos.push(g);
    }
    const mesh = new THREE.Mesh(mergeGeos(geos), mat);
    mesh.name = 'blockHeap';
    return mesh;
  }
  /* ---- AND WHERE A ROUND BORE MEETS A FLAT WALL IT MEETS IT ON A CIRCLE (2026-10-15). From the tunnel the rock ran
   * up to the masonry and stopped on a clean ring — the one perfectly regular line in the place, and what the eye goes
   * to. A tunnel that was dug up to a wall has the wall's foot choked with what came off the face: so the ring is
   * broken by stones of the TUNNEL'S OWN ROCK, sunk half into the rock and half into the masonry, never two the same.
   * Real lumps, not icosahedra (those read as "black pebbles with a shine", this file's own words): a two-times
   * subdivided ball pushed in and out by two octaves of noise taken off its own position, so neighbouring faces
   * agree and the shading rolls. Same fixed hash rule as the spill. */
  function rockLumps(lumps, mat, seed) {
    let h = seed || 31;
    const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
    const e = new THREE.Euler(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    const geos = [];
    for (const L of lumps) {
      /* once subdivided and pushed hard: a ball twice subdivided came out as a row of matching beads round the
       * ring, which is the one thing a heap of broken rock never is. Coarser, rougher, and split — every stone has
       * a flat side where it broke off, which is what makes it read as stone rather than as a pebble */
      const g = new THREE.IcosahedronGeometry(1, 1);
      const p = g.attributes.position, o1 = rnd() * 50, o2 = rnd() * 50;
      const cut = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), cutD = 0.25 + rnd() * 0.35;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const d = (vnoise3(v.x * 1.3 + o1, v.y * 1.3, v.z * 1.3) - 0.5) * 0.95 + (vnoise3(v.x * 3.1 + o2, v.y * 3.1, v.z * 3.1) - 0.5) * 0.35;
        v.multiplyScalar(1 + d);
        const k = v.dot(cut) - cutD; if (k > 0) v.addScaledVector(cut, -k);   // the broken face
        p.setXYZ(i, v.x, v.y, v.z);
      }
      e.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28);
      m4.compose(new THREE.Vector3(L.pos[0], L.pos[1], L.pos[2]), q.setFromEuler(e), new THREE.Vector3(L.sz * L.scl[0], L.sz * L.scl[1], L.sz * L.scl[2]));
      g.applyMatrix4(m4);
      g.setIndex(Array.from({ length: p.count }, (_, i) => i));
      g.computeVertexNormals();
      geos.push(g);
    }
    const mesh = new THREE.Mesh(mergeGeos(geos), mat);
    mesh.name = 'rockLumps';
    return mesh;
  }
  /* the bore's own radius round a point on its axis, in `n` directions across it (group frame, x along the bore) */
  function boreRing(ix, x, cy, cz, n) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, dy = Math.sin(a), dz = Math.cos(a);
      const t = rayHit(ix, x, cy, cz, 0, dy, dz, 6.0);
      out.push({ a, dy, dz, r: t > 0 ? t : -1 });
    }
    return out;
  }
  /* the stones where a bore meets the back of a broken wall: `xB` the wall's back face, `dir` the way into the
   * tunnel from it (-1 at the front door, +1 at the apse), `ay`/`cz` the bore's axis there */
  function junctionStones(ix, xB, dir, ay, cz, mat, seed) {
    let lh = seed;
    const lr = () => { lh = (lh * 1103515245 + 12345) & 0x7fffffff; return lh / 0x7fffffff; };
    const lumps = [];
    /* LOW, AND NOT EVENLY. What comes off a face lies at its foot and banks up the corners; nothing stays on a
     * roof. So the stones are on the lower two thirds of the section, most at the floor's edges, with gaps — the
     * crown's ring is broken by the masonry itself (the back leaf's blocks stand proud by different amounts,
     * `brokenWall`) */
    for (const R of boreRing(ix, xB + dir * 0.30, ay, cz, 34)) {
      if (R.r < 0.6) continue;
      if (R.dy > 0.30) continue;                                           // nothing on the roof
      if (R.dy < -0.45 && Math.abs(R.dz) < 0.75) continue;               // the walkway
      if (lr() < (R.dy < -0.3 ? 0.12 : 0.38)) continue;                   // gaps, fewer at the foot
      const n = R.dy < -0.3 ? (lr() < 0.6 ? 3 : 2) : (lr() < 0.35 ? 2 : 1);
      for (let k = 0; k < n; k++) {
        const sz = 0.12 + Math.pow(lr(), 1.6) * (k ? 0.30 : 0.48), sink = sz * (0.10 + lr() * 0.25);
        const da = (lr() - 0.5) * 0.18, dy = Math.sin(R.a + da), dz = Math.cos(R.a + da);
        const x = xB - dir * 0.04 + dir * (k * (0.25 + lr() * 0.35) + lr() * 0.12);
        /* measured AT the stone, not at the ring: a bore that widens by a hand a metre in left the stones laid
         * further from the wall hanging in the air off it (measured: the exit's flares) */
        const r = rayHit(ix, x, ay, cz, 0, dy, dz, 6.0);
        if (r < 0.6) continue;
        lumps.push({ sz, pos: [x, ay + dy * (r - sink), cz + dz * (r - sink)],
                     scl: [0.7 + lr() * 0.6, 0.45 + lr() * 0.4, 0.7 + lr() * 0.6] });
      }
    }
    if (!lumps.length) return null;
    return rockLumps(lumps, mat, seed);
  }
  const findMat = (root, want) => {
    let hit = null;
    root.traverse((o) => { if (!hit && o.isMesh && o.material && o.material.map && (!want || (o.material.name || '') === want)) hit = o.material; });
    return hit;
  };

  /* A LOW-POLY TUNNEL LIT BY A LIGHT IN YOUR HAND IS A ROOM OF FACETS. These
   * scans ship no normals, and GLTFLoader answers that with `flatShading` —
   * fine under the even lift the tunnels wear on their own, and under the
   * glowstick every face a metre across takes one flat shade and meets its
   * neighbour on a hard line: the owner's "bad edges". Both meshes share
   * their vertices, so a smoothed normal costs one pass and the bore reads
   * as a curved surface under a moving light instead of a set of plates.
   * The grime and the projection never read this — they take their normal
   * off the derivatives — so nothing else moves. */
  function smoothRock(root) {
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m) { m.flatShading = false; m.needsUpdate = true; }
    });
  }
  // the channel's water, both tunnels: a mirror tinted to the altar's candles (the reasons are at the passage's load)
  function waterLook(m) {
    m.color.setHex(0xffa951);
    m.emissive.setHex(0x0d0803);
    m.emissiveIntensity = 1;
    m.roughness = 0.12;
    m.metalness = 0.93;
    m.needsUpdate = true;
  }
  // the tunnels' rock: its own mapping, but laid by world position where that mapping is stretched (see `grime`)
  const unstretch = (root) => root.traverse((o) => {
    if (o.isMesh && o.material && /^Rock01/.test(o.material.name || '')) o.material.userData.bwStretch = 0.087;
  });
  load(opts.passageUrl || 'assets/tunnel.glb', (gltf) => {
    const root = gltf.scene;
    const w = parseWalk(root);
    dress(root, 'cave');
    unstretch(root);
    /* THE WATER IS DRESSING, NOT ROCK — and A MATERIAL WITH NO MAP AND NO
     * LIFT IS BLACK DOWN HERE, which is the lamp-in-a-wall lesson wearing a
     * puddle. The grime pass lifts a surface off its OWN map, and this one
     * has no map at all, so it came through the dress as pure black and read
     * as a hole in the floor the length of the tunnel. Standing water in a
     * dark cave is not black: it is the darkest thing in the room and it is
     * also the only WET thing, so what says water is that it takes a
     * highlight — low roughness, a little metalness, and just enough cold
     * emissive to separate it from the rock it lies on. The carve leaves it
     * alone as well, or the tunnel comes out dry. */
    root.traverse((o) => {
      if (!o.isMesh || !o.material || (o.material.name || '') !== 'Water') return;
      o.userData.bwDecor = true;
      /* AND THE GAME HAS TO KNOW WHERE IT IS, so a footstep in the channel
       * can sound like one. It is MEASURED LATER, in `composeInner`: here the
       * root has not been added to the group yet, so its world matrix is
       * still its local one and `worldToLocal` takes the group's offset off a
       * number that never had it — measured, the box came back three
       * thousand metres out. `Box3.setFromObject` reads `matrixWorld`, and
       * this file has now paid for that four times. */
      S.waterMesh = o;
      const m = o.material;
      /* AND IT COMES DOWN WITH THE ROCK. The water's look is set HERE, after
       * `dress`, so it does not move when `LOOK.cave` does — and with the
       * tunnel taken down to a third of its old level the channel was
       * suddenly the brightest thing in the bore, a pale band at the
       * threshold where the clip cuts it. What has to survive is that it
       * takes a HIGHLIGHT, which is the only thing that says water; the
       * level underneath it can go wherever the stone goes. */
      /* AND WHAT IT REFLECTS IS THE ALTAR. The channel was a cold near-black
       * that took whatever highlight was going — which down the bore is the
       * light in your own hand, so the two smears lying on the water were a
       * reflection of the glowstick and of nothing that is in the room. A
       * reflection takes the colour of the thing it reflects, and the only
       * thing at the end of that tunnel worth reflecting is the altar: the
       * water's SPECULAR is tinted to the candles' own colour (the beacon is
       * 0xffb266 and the two lamps on the altar 0xffa951 / 0xff9a45), which
       * on a metallic surface is what the base colour does. High metalness is
       * the whole trick — METALNESS IS A TRAP for a lit surface and is
       * exactly right for one that is only ever a mirror — so the diffuse
       * term is a sixth of that colour and stays as dark as the rock, and
       * every highlight that lands on it comes back warm. */
      /* AND THE COLOUR IS THE LAMP'S, EXACTLY. It shipped at 0x8a5c2e — the
       * altar lamp's hue at half its level — and the owner asked for the
       * reflection to be the altar's own light. On a mirror the base colour
       * IS the reflected colour, so it is the candles' point light
       * (0xffa951, main.js) at full, with the metalness up so almost none
       * of it is left over as diffuse: what lies on the water is the
       * candlelight and the stone under it stays as dark as the rock. */
      waterLook(m);
    });
    smoothRock(root);
    group.add(root);
    S.passage = { root, walk: w };
    compose();
  });
  load(opts.caveUrl || 'assets/cave.glb', (gltf) => {
    const root = gltf.scene;
    const w = parseWalk(root);
    dress(root, 'cave');
    unstretch(root);
    /* AND THE WAY OUT'S CHANNEL IS THE SAME WATER (2026-10-15). It came through as the export left it — a pale blue
     * matte sheet (0xc8e5ff, rough 1, no metal), which under the glowstick was a flat teal strip of big facets and
     * the brightest thing in the exit bore, and nothing like the dark candlelit mirror you waded in by. */
    root.traverse((o) => { if (o.isMesh && o.material && (o.material.name || '') === 'Water') waterLook(o.material); });
    smoothRock(root);
    group.add(root);
    S.cave = { root, walk: w };
    compose();
  });
  load(opts.churchUrl || 'assets/church.glb', (gltf) => {
    const root = gltf.scene;
    const w = parseWalk(root);
    dress(root, 'church');
    /* A PIECE IS CENTRED ON ITSELF — the tripod camera's lesson, before it
     * bites: the packer bakes every bench's vertices into the church's
     * frame, so the mesh's own position is the church's origin, which is
     * where a thrown body's test and a gib's pivot would put it. Each
     * bench's geometry is moved onto its own box centre and the mesh set
     * there, so the blade's ray, `ragSmash` and the break all agree. */
    root.traverse((o) => {
      if (o.isMesh && o.material && (o.material.name || '') === 'mur-bas.002') S.wallMat = o.material;
      if (!o.isMesh || !/^bench_\d+$/.test(o.name)) return;
      o.geometry.computeBoundingBox();
      const c = o.geometry.boundingBox.getCenter(new THREE.Vector3());
      o.geometry.translate(-c.x, -c.y, -c.z);
      o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();
      o.position.copy(c);
      /* AND A BOX TO SWING AT. A pew is a plank, a back and two ends with air
       * between them, and the blade's ray through the middle of it found
       * the air — four swings, nothing. The prop's raycast walks the mesh's
       * children, so an invisible box the size of the bench rides inside
       * it: the same `hitProxy` every small prop on the beach carries. */
      const bb = o.geometry.boundingBox.getSize(new THREE.Vector3());
      const proxy = new THREE.Mesh(new THREE.BoxGeometry(bb.x, bb.y, bb.z), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      proxy.name = 'hitProxy';
      o.add(proxy);
      S.benches.push({ mesh: o, box: null, n: +o.name.slice(6) });
    });
    S.benches.sort((a, b) => a.n - b.n);
    if (w && w.benches) for (const b of S.benches) b.box = w.benches[b.n] || null;
    group.add(root);
    S.church = { root, walk: w };
    compose();
  });

  /* THE JOIN. The cave's last floor cell along +x is its mouth; the church's
   * door is a box the packer wrote into its walk. The church is moved so the
   * door's floor sits `GAP` past the mouth at the mouth's own height and on
   * the mouth's own z, and a bridge strip answers for the floor between. The
   * church's doorway is already an opening in the scan, so it is FILLED with
   * one black panel that has the tunnel's silhouette cut out of it — see the
   * breach below, and why the box that used to do this job was the wrong
   * shape for the one direction that mattered. */
  const GAP = 0.9;
  /* A DISCARD ANYWHERE IN A SHADER IS PAID FOR EVERYWHERE IT DRAWS. Every
   * material down here went through `grime`, and `grime` carries three
   * discards — the low clip, the high clip and the apse's cut — so every
   * fragment of every surface ran a shader the GPU cannot reject early:
   * hidden-surface removal (Apple's tile deferral, everybody's early-Z) is
   * off for a program that may discard, and the rock, the skin a centimetre
   * behind it and the water over the floor were ALL lit, twelve lamps each,
   * layer on layer. Measured in the exit bore at 1190 x 669: 5.4-9.8 ms of GPU
   * a frame with the discards and 1.2-2.9 without — that is the church
   * tunnel exit lagging. Yet a clip only ever touches the few triangles that
   * cross its line. So each mesh is split once, at the end of the build:
   * triangles wholly past a clip are dropped (they never drew), triangles
   * that cross a clip or the cut keep the discarding material, and the rest
   * — nearly all of it — goes to a clone with `bwNoDisc`, whose program has
   * no discard in it at all. A material no clip can ever touch is simply
   * flagged. */
  function splitDiscards() {
    const matSet = new Set(S.mats);
    const clean = new Map();                 // original -> its no-discard twin
    const twin = (m) => {
      let c = clean.get(m);
      if (c) return c;
      const sh = m.userData.bwSh; m.userData.bwSh = undefined;
      c = m.clone();
      m.userData.bwSh = sh;
      c.userData = Object.assign({}, m.userData, { bwNoDisc: true, bwSh: undefined });   // SHALLOW: the fade vectors stay shared
      c.onBeforeCompile = m.onBeforeCompile;
      const k0 = m.customProgramCacheKey;
      c.customProgramCacheKey = function () { return k0.call(this) + '|nodisc'; };
      c.name = m.name;
      clean.set(m, c); S.mats.push(c);
      if (S.exitMats && S.exitMats.has(m)) S.exitMats.add(c);
      return c;
    };
    const cut = CUT.value, cutOn = cut.w > 0, cx0 = cut.x - CUT_X.value - 0.05, cx1 = cut.x + CUT_X.value + 0.05;
    const seen = new Set(), meshes = [];
    group.updateMatrixWorld(true);
    group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && matSet.has(o.material)) meshes.push(o); });
    const geoUse = new Map();
    for (const o of meshes) geoUse.set(o.geometry, (geoUse.get(o.geometry) || 0) + 1);
    let split = 0, flagged = 0, dropped = 0, moved = 0;
    for (const o of meshes) {
      const m = o.material, U = m.userData;
      const lo = U.bwClipX ?? -1e9, hi = U.bwClipHi ?? 1e9;
      const mCut = cutOn && U.bwKind === 'church' && !U.bwNoCut;
      if (lo < -1e8 && hi > 1e8 && !mCut) {
        if (!U.bwNoDisc) { U.bwNoDisc = true; m.customProgramCacheKey = function () { return this.onBeforeCompile.toString() + '|nodisc' + (this.userData.bwDet ? '|det' : ''); }; m.needsUpdate = true; flagged++; }
        continue;
      }
      const g = o.geometry;
      if (seen.has(g) || geoUse.get(g) > 1 || g.groups.length > 1 || !g.attributes.position) continue;
      seen.add(g);
      const P = g.attributes.position, e = o.matrixWorld.elements;
      const idx = g.index ? g.index.array : null, nTri = (idx ? idx.length : P.count) / 3;
      const wx = (i) => e[0] * P.getX(i) + e[4] * P.getY(i) + e[8] * P.getZ(i) + e[12];
      const keepC = [], keepE = [];
      for (let t = 0; t < nTri; t++) {
        const a = idx ? idx[t * 3] : t * 3, b2 = idx ? idx[t * 3 + 1] : t * 3 + 1, c2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
        const x0 = wx(a), x1 = wx(b2), x2 = wx(c2);
        const xmin = Math.min(x0, x1, x2), xmax = Math.max(x0, x1, x2);
        if (xmax < lo || xmin > hi) { dropped++; continue; }          // wholly clipped: it never drew
        const edge = xmin < lo || xmax > hi || (mCut && xmax >= cx0 && xmin <= cx1);
        (edge ? keepE : keepC).push(a, b2, c2);
      }
      if (!keepC.length) { g.setIndex(keepE); continue; }             // all of it crosses a line: it keeps its discard
      if (!keepE.length) { g.setIndex(keepC); o.material = twin(m); moved++; continue; }
      g.setIndex(keepE);
      const g2 = new THREE.BufferGeometry();
      for (const k in g.attributes) g2.setAttribute(k, g.attributes[k]);
      g2.setIndex(keepC);
      g2.computeBoundingSphere(); g2.computeBoundingBox();
      g.computeBoundingSphere(); g.computeBoundingBox();
      const o2 = new THREE.Mesh(g2, twin(m));
      o2.name = (o.name || 'mesh') + '-clean';
      o2.position.copy(o.position); o2.quaternion.copy(o.quaternion); o2.scale.copy(o.scale);
      o2.frustumCulled = o.frustumCulled; o2.renderOrder = o.renderOrder; o2.visible = o.visible;
      o2.matrixAutoUpdate = o.matrixAutoUpdate; if (!o.matrixAutoUpdate) o2.matrix.copy(o.matrix);
      o.parent.add(o2);
      split++;
    }
    // no re-blend here: the twins carry the bands they were cloned with, and the skin was never given one
    S.discardSplit = { split, flagged, moved, dropped, twins: clean.size };
  }
  /* AND THE BUILD IS SPREAD OVER FRAMES (2026-11-13, the owner: "make sure all load times are fast as possible check every
   * checkpoint"). It ran in one go when the last of its three files came in — 237 ms measured (`tools/loadall.sh`), and
   * after a checkpoint anywhere but down here that file comes in on the paced far rest, a few seconds after you can move:
   * a quarter-second freeze on the beach, the sewer, the dungeon, the catacombs. Now it stops at its seams (`uSlice`) and
   * goes on after the next frame is drawn; `S.composing` says it is under way (main.js's gate counts it). The seams are
   * between whole steps, and nothing reads the build before `S.ready`. */
  const uSlice = () => new Promise((r) => {
    let done = false; const go = () => { if (!done) { done = true; r(); } };
    try { requestAnimationFrame(() => setTimeout(go, 0)); } catch (e) { /* no frames: the timer */ }
    setTimeout(go, 60);                       // (and a stopped frame loop — a hidden tab, the harness's frozen one — never holds it)
  });
  function compose() {
    if (S.composing || S.ready || !S.church || !S.passage || !S.cave) return;
    S.composing = true;
    composeInner().catch((e) => { console.error('[undercroft] compose failed', e); }).finally(() => { S.composing = false; });
  }
  async function composeInner() {
    if (!S.church || !S.passage || !S.cave || S.ready) return;
    /* THE SKIN IS BUILT LAST, BEHIND A MODEL THAT HAS ALREADY BEEN CARVED.
     * Fitted to the uncarved scan it would sit behind faces that the carve
     * then takes away — a hole with the repair a hand's breadth in front of
     * where the rock used to be, which is to say still in the way. */
    const skins = [];
    const ch = S.church.walk, pw = S.passage.walk, cw = S.cave.walk;
    if (!ch || !pw || !cw) return;
    // the mouth: the column with the greatest x that has a floor, and where on it
    /* A column's floor is its LOW floor. The cave's roof has an outside,
     * and where the tunnel under it is too low to walk the grid's floor is
     * the top of the rock — so the cells within a metre of the column's
     * lowest floor are the tunnel, and the spot is the middle of those. */
    const colStats = (w, i) => {
      let zs = [];
      for (let j = 0; j < w.gh; j++) { const f = cellFloor(w, i, j); if (f !== null) zs.push([w.z0 + (j + 0.5) * w.cell, f]); }
      if (!zs.length) return null;
      const lo = Math.min(...zs.map((c) => c[1]));
      zs = zs.filter((c) => c[1] < lo + 1.0);
      zs.sort((a, b) => a[0] - b[0]);
      const mid = zs[Math.floor(zs.length / 2)];
      return { x: w.x0 + (i + 0.5) * w.cell, z: mid[0], y: mid[1], n: zs.length };
    };
    /* AND THE MOUTH IS THE BORE, NOT THE CHAMBER IT OPENS INTO. The last
     * floored column of this model is not the end of a tunnel — it is the
     * middle of a room the tunnel flares into, six and a half metres wide,
     * whose median z sits FIVE METRES off the line you have just walked a
     * hundred and forty metres down. The church was hung off that median,
     * so the last stride of the walk was a five-metre jog sideways: walk
     * straight and you dead-end in rock at x = 71.6 (measured, hands-off),
     * the altar is never on the bore's line, and the flare itself is where
     * every hole in this scan is (nine of sixteen rays out of it hit
     * nothing at all, against zero anywhere on the straight run).
     *
     * So the mouth is taken back to the last station that is still a BORE —
     * the last column whose floored span is a tunnel's width — and its z is
     * the MEDIAN OF THE RUN behind it rather than one column's own, which is
     * the line the player actually walks. The church then stands on that
     * line, the flare is clipped away with the rest of the far end, and the
     * walk from the entrance to the altar is one straight look. */
    const colSpan = (w, i) => {
      let zs = [];
      for (let j = 0; j < w.gh; j++) { const f = cellFloor(w, i, j); if (f !== null) zs.push([w.z0 + (j + 0.5) * w.cell, f]); }
      if (!zs.length) return null;
      const lo = Math.min(...zs.map((c) => c[1]));
      zs = zs.filter((c) => c[1] < lo + 1.0).sort((a, b) => a[0] - b[0]);
      return zs.length ? zs[zs.length - 1][0] - zs[0][0] + w.cell : null;
    };
    let low = null, high = null;
    const BORE_W = 4.6;                       // measured: the bore runs 3.4-4.2 wide, the flare 7.2
    for (let i = 0; i < pw.gw && !high; i++) { const s = colStats(pw, i); if (s && s.n >= 4) high = s; }
    if (!high) return;
    /* THE AXIS IS MEASURED IN THE MIDDLE, WHERE IT IS NOT IN DOUBT. Both
     * ends of this model wander — the entrance swings five metres one way
     * and the far chamber five the other — so the line is taken from the
     * middle sixty per cent of the run, which is a hundred metres of bore
     * whose column medians never leave a cell of each other. Measured: 0.10.
     * A width test ALONE cannot find the mouth, because past the flare the
     * model tapers to a narrow lobe four metres off the line and that lobe
     * is bore-width by the numbers — which is exactly the cell the church
     * was hung off. A station is the mouth only if it is bore-width AND ON
     * THE LINE. */
    let axis = 0;
    {
      const zs = [];
      for (let i = Math.floor(pw.gw * 0.20); i < Math.floor(pw.gw * 0.80); i += 4) {
        const s = colStats(pw, i);
        if (s && s.n >= 4) zs.push(s.z);
      }
      if (!zs.length) return;
      zs.sort((a, b) => a - b); axis = zs[Math.floor(zs.length / 2)];
    }
    for (let i = pw.gw - 1; i >= 0 && !low; i--) {
      const s = colStats(pw, i), sp = colSpan(pw, i);
      if (s && s.n >= 4 && sp !== null && sp <= BORE_W && Math.abs(s.z - axis) <= 1.2) low = s;
    }
    if (!low) for (let i = pw.gw - 1; i >= 0 && !low; i--) { const s = colStats(pw, i); if (s && s.n >= 4) low = s; }
    if (!low) return;
    low.z = axis;                             // the church stands on the line you walk, not on one cell's median
    /* how big the passage's mouth is, for the breach to hug: the floor
     * cells of its last column and the roof over them */
    const mouthCol = { w: 0, h: 0 };
    {
      const i = Math.round((low.x - pw.x0) / pw.cell - 0.5);
      const zs = [];
      for (let j = 0; j < pw.gh; j++) { const f = cellFloor(pw, i, j); if (f !== null && f < low.y + 1.0) zs.push([pw.z0 + (j + 0.5) * pw.cell, pw.ceil[j][i]]); }
      if (zs.length) {
        mouthCol.w = zs[zs.length - 1][0] - zs[0][0] + pw.cell;
        mouthCol.h = Math.max(...zs.map((c) => (c[1] >= 90 ? 0 : c[1] - low.y)));
      }
    }
    // the door, in the church's own frame
    const D = ch.door;
    const doorX = (D[0] + D[3]) / 2, doorZ = (D[2] + D[5]) / 2;
    let doorFloor = null;
    for (let k = 1; k <= 8 && doorFloor === null; k++) doorFloor = gridFloor(ch, doorX + k * 0.25, doorZ);
    if (doorFloor === null) doorFloor = D[1] + 0.3;
    const off = new THREE.Vector3(low.x + GAP - doorX, low.y - doorFloor, low.z - doorZ);
    ch.off.copy(off);
    S.church.root.position.copy(off);
    /* ---- AND A BENCH'S BOX IS IN THE CHURCH'S OWN FRAME UNTIL IT IS MOVED.
     *
     * `w.benches[n]` comes out of the packer in the scan's coordinates, and
     * the church is then translated across the world to meet the tunnel — so
     * every reader of a box was a hundred metres out. The candles paid for
     * it: the pew loop places a taper at the middle of a bench's box, which
     * put THIRTY-TWO of them at x = -6 instead of x = 94 — floating in the
     * tunnel, tagged as belonging to pews they were nowhere near. They were
     * doused correctly when their bench broke, which is why it looked like
     * the feature worked; what you could actually see standing on the pews
     * were the nave clusters, and those knew nothing about any bench.
     * Offset ONCE, here, the moment the church has a position. */
    if (ch.benches) {
      for (const n in ch.benches) {
        const b = ch.benches[n];
        if (!b || b.bwMoved) continue;
        b[0] += off.x; b[3] += off.x;
        b[1] += off.y; b[4] += off.y;
        b[2] += off.z; b[5] += off.z;
        b.bwMoved = true;
      }
    }
    /* THE PASSAGE IS WALKED AS A TUBE AND THE OTHER TWO AS GRIDS. The
     * passage's own grid is used ONCE, to find a centreline; what the walk
     * then uses is a corridor fitted to the tunnel's own drawn surface. */
    /* THE TUNNEL IS THE MODEL, SO THE WALK IS THE MODEL'S OWN FLOOR. The
     * corridor tube was built for the 3DRT passage — 3,848 triangles over
     * 170 m, faces a metre across, decoration slabs floating in the bore —
     * and for THAT a cell grid really is a minefield. local.yany's cave is
     * the other kind of model and the tube was the whole problem: fitted to
     * a floor that falls into a water channel it measured a ledge 0.15 m
     * wide, and what the owner got was a pipe half a metre across down the
     * middle of a four-metre tunnel, which is "I can't even walk through".
     * It is walked the way the exit cave — also a scan — has been walked
     * since the day it went in: by the grid the packer sampled off its own
     * triangles. The floor you stand on is the floor it draws. */
    S.walks = [ch, cw, pw];
    pw.stepMax = 0.75; pw.dropMax = 1.5;
    /* ---- AND THE BORE IS NARROWER AT HEAD HEIGHT THAN AT THE FLOOR.
     *
     * The walk grid is a PLAN of the floor, and an arched tunnel's walls
     * lean in as they rise — so a cell whose floor is perfectly clear can
     * have rock over the outer half of it at eye height. Standing there puts
     * your feet on the ground and your head in the haunch, which is the
     * owner's "I can still clip through". Measured over all 1104 walkable
     * cells of the passage with rays at eye height: 86 of them (7.8 %) had
     * drawn rock within 22 cm of the camera and the worst was 0.00 — the
     * lens inside the wall — and almost every one of them sat at z = +/-1.6,
     * which is exactly where this bore's wall starts to curve over.
     *
     * The answer is the body, not the grid: `bodyR` is how far the walk
     * keeps your centre off a solid cell, and at 0.24 (a shoulder) it lets
     * you stand with your head in the curve. A body's width at the SHOULDER
     * is the wrong measurement for a tunnel you meet with your head. It is
     * the one number, it costs no load time, and it cannot disconnect the
     * walk the way eroding the grid can — the bore is four metres across and
     * this keeps you inside the middle three. */
    pw.bodyR = 0.62;
    pw.bodyRMaxX = Math.min(low.x - 1.2, D[0] + off.x + 0.14 - 0.015 - BREAK_T - 0.45 - 0.7);   // not through the breach, and a body's width short of the broken wall's gate: its ring reads the gate's stone and holds you off the hole
    S.despeckled = despeckle(ch) + despeckle(cw) + despeckle(pw);
    S.unspeckled = despeckleSolid(ch) + despeckleSolid(cw) + despeckleSolid(pw);
    S.filled = fillHoles(ch) + fillHoles(cw) + fillHoles(pw);
    ch.stepMax = 0.40;                  // a pew's seat is 0.45 up, and that is not a step
    cw.stepMax = 1.2; cw.dropMax = 2.0;  // the old cave is rubble
    await uSlice();
    const inbound = buildCorridor(pw, { x: high.x + 2.0, z: high.z }, { x: low.x - 0.4, z: low.z });
    if (!inbound) { console.warn('[undercroft] the passage has no centreline'); return; }
    /* THE JOIN IS BLANKETED, not bridged with a hairline. The passage's
     * walkable floor and the church's are at the same height here (both
     * ~-10.88, measured) but they are separate grids and the flood would
     * not cross between them at the exact seam — the passage frontier sat
     * ten metres short of the door. A wide flat strip the walk answers for,
     * from well back in the tunnel to well inside the nave, is one floor
     * over the join and there is nothing to step across. */
    /* AND THE CORRIDOR GOES ALL THE WAY IN. Handing over to a bridge at the
     * tunnel's last floor cell put a flat strip at one height against a tube
     * climbing at another, and the two would not meet — the walk ended ten
     * metres short of the door. The tube simply CONTINUES instead: a
     * straight run of its own points from where the tunnel's floor gives out
     * to the church's doorway, at the doorway's height. One floor, no seam,
     * nothing to step across. */
    {
      /* THE FIT COMES FIRST. Laid before it, the straight run at the church
       * dragged the last real stations off the tunnel's centre when it was
       * smoothed into them — and those are the narrowest stations in the
       * model, where being a foot off centre is the difference between a
       * corridor and a wall. */
    await uSlice();
      S.passIx = triIndex(S.passage.root);       // kept: the junction's stones are laid off it too
      await fitCorridor(inbound, surfaceBins(S.passage.root), S.passIx);
    await uSlice();
      /* AND THE TUBE IS KEPT ONLY FOR THE SEAM. `walkable` asks the corridor
       * BEFORE the grids, so a tube down the whole tunnel overrides the
       * model's own floor everywhere it reaches — which is exactly the cage
       * this used to be. All it is needed for now is the last few metres:
       * the church's wall is solid across its thickness in the grid, so
       * something has to carry the walk from the tunnel's floor into the
       * nave. Everything before that is the model's. */
      {
        const k0 = inbound.pts.findIndex((q) => q.x >= low.x - 9);
        if (k0 > 0) inbound.pts.splice(0, k0);
      }
      /* AND IT RUNS ALL THE WAY INTO THE NAVE. The last stations are laid
       * straight at the church's doorway at the doorway's own height and a
       * stride PAST its wall, so the bore's mouth is inside the breach and
       * there is no seam to see and nothing to step over. */
      const P = inbound.pts, CE = P[P.length - 1];
      const endX = low.x + GAP + 1.35;
      const dx = endX - CE.x, dz = low.z - CE.z, dy = low.y - CE.y;
      const n = Math.max(3, Math.ceil(Math.hypot(dx, dz) / 2.0));
      for (let k = 1; k <= n; k++) {
        const t = k / n, e = t * t * (3 - 2 * t);
        P.push({ x: CE.x + dx * e, z: CE.z + dz * e, y: CE.y + dy * e,
                 r: CE.r + (1.62 - CE.r) * e, h: CE.h + (2.95 - CE.h) * e });
      }
      // ease the run itself so its start is not a corner — and NOT the fitted
      // stations before it, which are the narrowest in the model
      for (let pass = 0; pass < 6; pass++) for (let k = P.length - n; k < P.length - 1; k++) {
        if (k < 1) continue;
        P[k] = { x: P[k].x * 0.5 + (P[k - 1].x + P[k + 1].x) * 0.25,
                 z: P[k].z * 0.5 + (P[k - 1].z + P[k + 1].z) * 0.25,
                 y: P[k].y * 0.5 + (P[k - 1].y + P[k + 1].y) * 0.25,
                 r: P[k].r, h: P[k].h };
      }
      for (let k = Math.max(0, P.length - n - 1); k < P.length; k++) P[k].open = true;   // the run into the nave was never tunnel floor
      /* AND THE REPAIR IS ONE CONTINUOUS SKIN, NOT A PATCH PER HOLE. Sleeves
       * over the runs the probe called open left black in the frame anyway:
       * "open" is measured on the CENTRELINE, and this model's holes are as
       * often a metre off to one side or a gap in the floor. A tube swept
       * down the whole line at the measured wall plus a hand's breadth sits
       * BEHIND the scan everywhere the scan is there — you never see it —
       * and is the rock everywhere it is not. The cave you look at is still
       * the owner's model; what is behind it is no longer the void. */
      /* AND THE TUNNEL STOPS AT THE CHURCH'S DOOR. local.yany's cave is 147 m
       * of rock and the church is set against the last station the WALK uses,
       * which is not the last rock the model draws — so the far end of the
       * tunnel carried on straight through the doorway and what you saw
       * standing five metres short of the nave was stone filling the frame.
       * "It doesn't match up right when you walk in the church."
       *
       * It is clipped, in world x, in the same shader the church's own far
       * end is clipped in — a hand PAST the doorway, so the bore's mouth is
       * inside the breach and the join has no seam on either side of it. */
      {
        /* AND IT STOPS AT THE WALL, NOT A METRE AND A QUARTER PAST IT.
         * The clip was written as "a hand past the mouth" — `low.x + GAP +
         * 0.55` — and the doorway's filler panel stands at `D[0] + off.x +
         * 0.14`, which measured is 1.21 m BEHIND that. So the last metre of
         * the tunnel's rock came through the hole and hung in the nave: a
         * rounded brown boulder plugging the arch, which is the entry the
         * owner photographed. It is cut on the PANEL'S OWN PLANE now, a
         * finger past it, so from the nave what you see is the church's wall
         * with a hole broken through it and the bore receding into the dark
         * — and from the tunnel the panel faces away and is not drawn, so
         * there is still nothing between you and the room. */
        const hiX = group.localToWorld(new THREE.Vector3(D[0] + off.x + 0.14 - 0.03, 0, 0)).x;   // a hand behind the face: the broken wall's front is what shows in the face's arch, never the bore's rim
        S.passage.root.traverse((o) => {
          if (!o.isMesh) return;
          for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
            if (!m) continue;
            m.userData.bwClipHi = hiX;
            if (m.userData.bwSh && m.userData.bwSh.uniforms.uUcClipHi) m.userData.bwSh.uniforms.uUcClipHi.value = hiX;
          }
        });
        /* AND THE CHANNEL MUST NOT END AT THE DOOR. The water is a flat plane
         * at y = 0.019 lying on a bore floor that runs about -0.05, so it
         * stands the better part of a hand PROUD of what it lies on — which
         * is right in the middle of the tunnel, where it reads as standing
         * water, and wrong at the threshold, where the clip cuts it off
         * square: measured, the church's own flagstones start at -0.071, so
         * the cut edge is a nine-centimetre lip of the one surface down here
         * with a specular highlight on it, lit by the lamps either side of
         * the doorway and pointing straight at the camera. That is the pale
         * band across the bottom of the breach — "this part is too light",
         * and the file had already named it ("a pale band at the threshold
         * where the clip cuts it") and answered it by taking the LEVEL down,
         * which is the one thing that cannot help: the edge is geometry.
         *
         * The channel ends a stride and a half INSIDE the bore instead, well
         * under the arch where neither room's lamps reach, and the last of
         * the tunnel's floor and the church's threshold are the same dry
         * stone. Nothing else moves: the water is still there to wade
         * through for a hundred and forty metres. */
        {
          const wEnd = group.localToWorld(new THREE.Vector3(D[0] + off.x + 0.14 - 0.015 - BREAK_T - 0.03, 0, 0)).x;   // up to the foot of the broken wall's back, and not into its hole
          S.passage.root.traverse((o) => {
            if (!o.isMesh) return;
            for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
              if (!m || (m.name || '') !== 'Water') continue;
              m.userData.bwClipHi = wEnd; m.userData.bwClipRag = WATER_RAG;   // and not on a ruler line: it gives out unevenly, up to WATER_RAG short of it
              if (m.userData.bwSh && m.userData.bwSh.uniforms.uUcClipHi) { m.userData.bwSh.uniforms.uUcClipHi.value = wEnd; m.userData.bwSh.uniforms.uUcClipRag.value = WATER_RAG; }
            }
          });
        }
        /* AND THE TWO DRESSINGS MEET IN THE MIDDLE, NOT ON A LINE. Both
         * sides of the doorway ease over the last three and a half metres
         * to the SAME values — a level between the two, the knee half on,
         * and an emissive that brings the church's 0.9 and the tunnel's
         * 0.055 to the same place — so at the breach itself there is nothing
         * for the seam to draw. It reads as what it should be anyway: the
         * nave's light falling into the mouth of the bore and dying, and the
         * church's own threshold standing in the dark under its arch. */
        const doorX = group.localToWorld(new THREE.Vector3(D[0] + off.x, 0, 0)).x;
        /* AND IT IS RE-RUN AFTER EVERYTHING IS BUILT, because the rubble out
         * of the break and anything else patched in later is not in `S.mats`
         * yet when this first runs — and a lump of unfaded stone lying in a
         * faded doorway is the same seam one object smaller. */
        /* AND THE EXIT IS THE SAME MODEL AS THE ENTRY NOW, WHICH GAVE IT
         * THE WRONG SEAM. The band is a world-x ramp and it was matched by
         * material NAME — so when the way out behind the altar became a
         * second cut of local.yany's tunnel, its `Rock01` was handed the
         * ENTRY doorway's band: `(doorX - 3.6, doorX)`, thirty-five metres
         * away at the other end of the church. Everything past `doorX`
         * clamps to 1, so the whole exit bore was drawn at the seam's own
         * values for its entire length — level 0.45 against the cave's 0.19
         * and its emissive multiplied by 2.3. That is the tan tube in the
         * owner's screenshot: not a join that failed to blend, a tunnel lit
         * as though every metre of it were standing in a doorway.
         *
         * A band belongs to a PLACE, so it is keyed on which root the
         * material came off rather than on what it is called, and the exit's
         * runs the other way — from three and a half metres inside the bore
         * down to the apse. */
        /* AND THE TWO ROOMS MEET IN THE DARK, NOT HALFWAY (2026-10-15, the owner: "the tunnel connections to the
         * church look really bad and some textures are too bright … the connections should not be noticed"). The
         * meeting point used to be halfway between the dressings — a level of 0.45 with the knee half on — and
         * getting there meant BRIGHTENING the tunnel: its rock's lift multiplied by 2.3 over the last three and a half
         * metres, which is the tan collar round the hole from the tunnel side, and at the apse the whole exit bore
         * seen through the break as a pale grey boulder plugging it. The broken masonry, one material for both of its
         * faces, was tuned to that brightened rock — so from the nave it was the brightest thing in view, a pale
         * scalloped frame round the hole on a pale sill, with pale blocks on the floor (measured 1.2-1.5 x the wall
         * under the glowstick).
         *
         * Now the tunnel is left exactly as it is, all the way to the stone, and everything of the CHURCH that comes
         * near a doorway eases DOWN to the tunnel's own look: its level, no knee, and a lift that lands the church's
         * 0.9 on the rock's 0.055 (0.061, measured: the wall at the door 17.6 against the rock through the hole 17.6).
         * The nave's light dies in the doorway, which is what light does, and a seam in the dark is a seam nobody
         * sees. The masonry is dressed by the side it faces: the face leaf, the sill and the spill as the church at
         * that spot, the back leaf as the rock round it. The church's stone runs from one doorway to the other, so it
         * carries both bands and the nearer wins. */
        S.doorBlend = () => {
          const C = LOOK.cave, NONE = new THREE.Vector2(0, 0), OCC_OFF = new THREE.Vector3(0, 1, 0);
          const ALL = new THREE.Vector2(doorX + 100, doorX + 99);          // the whole of the place: the full target everywhere
          const R_OFF = new THREE.Vector4(0, 0, 0, 0);
          /* THE FRONT DOOR FADES ACROSS ITS WHOLE WALL, THE APSE ROUND ITS HOLE. The front's break is in a walled-up
           * doorway five metres high between plain piers, and all of that wall wants the dark (round the hole alone,
           * the panel's top came back at 61 against a hole of 15); the apse's is in a wall of tracery and glass that
           * must keep its own look, so its fade is round the break (`uUcRad1`): full at the hole, gone DOOR_R out. */
          const front = new THREE.Vector2(doorX + 3.6, doorX);
          const apse = S.apseC ? new THREE.Vector4(S.apseC.x, S.apseC.y, S.apseC.z, DOOR_R) : R_OFF;
          /* and the building's OUTSIDE skin, which shows inside the chancel either side of the break as two pale flat
           * wedges at the foot of the wall (measured 30 against the flags' 6-9): the outer wall has no business being
           * lit in there at all, so it goes to the dark over twice the radius */
          const apseExt = S.apseC ? new THREE.Vector4(S.apseC.x, S.apseC.y, S.apseC.z, DOOR_R * 2) : R_OFF;
          const set = (m, f1, mul, r1 = R_OFF, r2 = R_OFF) => {
            m.userData.bwFade = f1; m.userData.bwFade2 = NONE; m.userData.bwRad1 = r1; m.userData.bwRad2 = r2;
            m.userData.bwFadeTo = new THREE.Vector3(C.level, C.knee || 0, mul);   // level, knee, emissive multiplier
            const sh = m.userData.bwSh;
            if (sh && sh.uniforms.uUcFade) {
              sh.uniforms.uUcFade.value = f1; sh.uniforms.uUcFadeTo.value = m.userData.bwFadeTo;
              if (sh.uniforms.uUcFade2) sh.uniforms.uUcFade2.value = NONE;
              if (sh.uniforms.uUcRad1) { sh.uniforms.uUcRad1.value = r1; sh.uniforms.uUcRad2.value = r2; }
            }
          };
          for (const m of S.mats) {
            const n = m.name || '', brk = m.userData.bwBreak, leaf = m.userData.bwLeaf;
            if (brk) {
              if (leaf === 'back') set(m, ALL, ASH_ROCK);                     // seen only from the tunnel, beside its rock
              else if (brk === 'front') set(m, front, CH_MUL);                 // the face, the sill and the spill (the spill's own tone carries the rest: ASH_HEAP_K)
              else set(m, NONE, CH_MUL, apse);
              continue;
            }
            if ((S.exitMats && S.exitMats.has(m)) || /^Rock01/.test(n) || n === 'Water') {   // the tunnels as they are, but dark in the corner at each wall
              set(m, NONE, 1);
              const o = (S.exitMats && S.exitMats.has(m) ? S.occApse : S.occFront) || OCC_OFF;
              m.userData.bwOcc = o;
              if (m.userData.bwSh && m.userData.bwSh.uniforms.uUcOcc) m.userData.bwSh.uniforms.uUcOcc.value = o;
              continue;
            }
            if (m.userData.bwKind === 'church') set(m, front, CH_MUL, /-ext$/.test(n) ? apseExt : apse);
          }
        };
        S.doorBlend();
      }
      /* AND THE HALF YOU NO LONGER WALK IS NOT DRAWN EITHER. Clipping it in
       * world x is the far end's own trick (`uUcClipX` is already the low
       * clip the exit cave uses), but a clip on its own leaves an OPEN
       * cross-section with the black shell behind it — a flat black wall,
       * which is the one thing this file has been told twice not to ship.
       * So a short capped bore is swept at the cut, a shade WIDER than the
       * tunnel there and running a couple of metres forward into it: the
       * scan covers its flanks, its domed cap closes the tube, and what is
       * behind you is rock you crawled through rather than a hole in the
       * world. */
      {
        const cutX = low.x - (low.x - high.x) * 0.5 - 2.6;
        const i = Math.round((cutX - pw.x0) / pw.cell - 0.5);
        let zs = [], roof = 0, fl = null;
        for (let j = 0; j < pw.gh; j++) {
          const f = cellFloor(pw, i, j);
          if (f === null) continue;
          zs.push([pw.z0 + (j + 0.5) * pw.cell, f, pw.ceil[j][i]]);
        }
        if (zs.length) {
          const lo = Math.min(...zs.map((c) => c[1]));
          zs = zs.filter((c) => c[1] < lo + 1.0).sort((a, b) => a[0] - b[0]);
          fl = lo;
          roof = Math.max(...zs.map((c) => (c[2] >= 90 ? 0 : c[2] - lo)));
        }
        if (fl !== null) {
          const halfW = Math.max(1.5, (zs[zs.length - 1][0] - zs[0][0]) * 0.5);
          const cz = (zs[0][0] + zs[zs.length - 1][0]) * 0.5;
          const pts = [];
          for (let d = 0; d <= 3.0; d += 0.75) pts.push({ x: cutX + d, y: fl - 0.06, z: cz, r: halfW + 0.55, h: Math.max(2.6, roof) + 0.55 });
          const plug = makeBore({ pts }, patchMat(findMat(S.passage.root)), { cap: [true, false], measure: false });
          group.add(plug); S.sleeves.push(plug);
          const loW = group.localToWorld(new THREE.Vector3(cutX + 0.10, 0, 0)).x;
          S.passage.root.traverse((o) => {
            if (!o.isMesh) return;
            for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
              if (!m) continue;
              m.userData.bwClipX = loW;
              if (m.userData.bwSh && m.userData.bwSh.uniforms.uUcClipX) m.userData.bwSh.uniforms.uUcClipX.value = loW;
            }
          });
          /* AND THE WALK STOPS WHERE THE ROCK STOPS BEING DRAWN. A clip is a
           * shader, and the grid knows nothing about it — left alone, the
           * floor behind the cap is still walkable and the player strolls
           * out of the world through their own back wall. */
          const iCut = Math.round((cutX + 0.55 - pw.x0) / pw.cell - 0.5);
          for (let j = 0; j < pw.gh; j++) for (let ii = 0; ii <= iCut && ii < pw.gw; ii++) pw.floor[j][ii] = -99;
        }
      }
      gapRuns(inbound);
      /* AND NOTHING IS SWEPT BEHIND IT. A skin exists to close the holes in a
       * model; this one is a closed cave and the owner's word is an exact
       * replica of it. Where it has a hole there is black. */
      corridorBox(inbound);
      S.corridors.push(inbound);
      mouthCol.w = P[P.length - 1].r * 2;
      mouthCol.h = P[P.length - 1].h;
    }
    /* THE BREACH. The church's front doorway is ALREADY AN OPENING in the
     * scan — four metres by five and a half — and the first two builds
     * closed it with black: a BackSide box eight metres deep whose far
     * face stood inside the nave (the black screen you walked into), then
     * a flat black panel with the tunnel's silhouette cut out of it, which
     * the owner read as a picture of a hole. What stands in the doorway
     * now is the CHURCH'S OWN WALL — a panel wearing the end wall's
     * material, its map tiled at the wall's own density — with a rough
     * arch broken out of it where the tunnel comes through, the stone
     * darkening into the break the way a recess shadows its own lip. From
     * the nave the front door has been walled up and something has come
     * through the bottom of it; from the tunnel the panel faces away and
     * is not drawn, so there is never anything between you and the nave.
     * The material is a CLONE of the wall's: the discard belongs to the
     * panel alone, and `Material.clone` drops `onBeforeCompile`, so the
     * grime is put back on it (its copied `userData` would refuse). */
    const FRONT_HOLE = { hw: 1.12, top: 2.75 };
    {
      const wallX = D[0] + off.x + 0.14;                 // the outer face of the end wall, a hand inside it
      const cz = low.z, cy = low.y;
      /* THE WALL'S MAP IS AN ATLAS, NOT A TILE. Tiling it over the panel
       * drew a grid of the scan's baked window bays — the first thing the
       * owner saw. So the panel is ASHLAR: a grid of half-metre blocks,
       * each mapped onto one of the plain-stone cells of the atlas (found
       * by scanning it for 64-px blocks of low variance at the wall's own
       * tone: u 0.375–0.5, v 0.31–0.63), a different cell per block and
       * each one turned a random quarter, so it is the wall's own stone
       * laid as courses, with the seams between blocks reading as joints. */
      const W = 10.8, H = 11.7, BX = 0.72, BY = 0.45, nx = Math.round(W / BX), ny = Math.round(H / BY);
      const P = [], N = [], UVs = [], I = [];
      const cellsU = [0.375, 0.4375], cellsV = [0.3125, 0.375, 0.4375, 0.5, 0.5625];
      let h = 7;
      const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x0 = -W / 2 + i * BX + (j % 2) * BX * 0.5, y0 = -H / 2 + j * BY;   // running bond
        const u0 = cellsU[(rnd() * cellsU.length) | 0], v0 = cellsV[(rnd() * cellsV.length) | 0], q = (rnd() * 4) | 0;
        const cu = [u0, u0 + 0.0625, u0 + 0.0625, u0], cv = [v0, v0, v0 + 0.0625, v0 + 0.0625];
        const base = P.length / 3;
        const corners = [[x0, y0], [x0 + BX, y0], [x0 + BX, y0 + BY], [x0, y0 + BY]];
        for (let k = 0; k < 4; k++) { P.push(corners[k][0], corners[k][1], 0); N.push(0, 0, 1); const kk = (k + q) % 4; UVs.push(cu[kk], cv[kk]); }
        I.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(UVs, 2));
      g.setIndex(I);
      let fm;
      if (S.wallMat) {
        fm = S.wallMat.clone(); fm.userData = {}; fm.name = 'breach';
        grime(fm, 'church');
        tone(fm, ASH_FACE_K);
      } else {
        fm = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
      }
      fm.side = THREE.FrontSide;
      const fill = new THREE.Mesh(g, fm);
      fill.rotation.y = Math.PI / 2;                     // +x normal: the nave sees it, the tunnel never does
      fill.position.set(wallX, cy + 3.2, cz);
      fill.renderOrder = -2;
      const prevC = fm.onBeforeCompile;
      fm.onBeforeCompile = function (sh, rndr) {
        if (prevC) prevC.call(this, sh, rndr);
        /* IN THE PANEL'S OWN FRAME. The first cut measured world space
         * against group-space numbers — three thousand metres apart — and
         * never discarded a pixel; what looked like an arch was the cave's
         * own mouth poking through the panel. Local: x across, y up. */
        // and it HUGS the mouth: cut wider than the cave's rock and the surplus is the void
        /* sized off the passage's own last column: half its floor width
         * with a hand over, and its roof — the cave's numbers (1.12 by 2.25)
         * were the cave's, and a panel cut for one tunnel and stood in
         * front of another is a gap or a wall. */
        /* IT HUGS THE BORE FROM INSIDE. The cut is a little narrower and a
         * little lower than the tunnel's own mouth, so the wall's stone
         * always overlaps the rock's edge; cut it wider and the surplus is
         * a strip of the void. */
        /* AND THE FACING IS BROKEN BACK FURTHER THAN THE CORE. The panel is
         * the wall's face; behind it stands the broken masonry (`brokenWall`)
         * with its own, smaller, jagged hole — so the face's arch is cut half
         * a metre wider and higher, and what you see round the hole from the
         * nave is the ends of blocks stepping in to it. */
        const hw = FRONT_HOLE.hw + 0.50, ht = FRONT_HOLE.top + 0.45;
        sh.uniforms.uArch = { value: new THREE.Vector4(0, -3.2, hw, ht) };
        sh.uniforms.uArchS = { value: new THREE.Vector2(ht * 0.55, -1.20) };
        sh.vertexShader = 'varying vec3 vArchW;\n' + sh.vertexShader
          .replace('#include <fog_vertex>', '#include <fog_vertex>\n  vArchW = transformed;');
        sh.fragmentShader = 'varying vec3 vArchW; uniform vec4 uArch; uniform vec2 uArchS;\n' + sh.fragmentShader
          .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  float archEdge = 9.0;
  {
    float dz = vArchW.x - uArch.x, dy = vArchW.y - uArch.y;   // local x runs ACROSS the panel; its z is zero everywhere
    float t = clamp((dy - uArchS.x) / max(0.001, uArch.w - uArchS.x), 0.0, 1.0);
    float bw = uArch.z * (dy < uArchS.x ? 1.0 : sqrt(max(0.0, 1.0 - t * t)));
    bw *= 0.90 + 0.10 * sin(dy * 5.3 + 1.7) + 0.05 * sin(dy * 11.4 + 0.3);
    if (dy > uArchS.y && dy < uArch.w) {
      if (abs(dz) < bw) discard;
      archEdge = abs(dz) - bw;
    } else {
      archEdge = max(abs(dz) - bw, dy > uArch.w ? dy - uArch.w : 9.0);
    }
  }`)
          // the break's lip: the stone falls into shadow over the last half metre
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.rgb *= mix(0.30, 1.0, smoothstep(0.0, 0.55, archEdge));');
      };
      fm.needsUpdate = true;
      group.add(fill);
      S.doorFill = fill;
      /* THE WALL BEHIND THE FACE, BROKEN THROUGH. Its hole is what you walk
       * through, and it is solid everywhere else (`S.gates`): the tunnel is
       * four metres wide at the church and the grids know nothing about the
       * stone across its end. */
      const ashF = tone(ashlarMat(), ASH_FACE_K); ashF.userData.bwBreak = 'front';
      const ashFS = ashlarMat(); ashFS.userData.bwBreak = 'front';                                     // the sill: flags beside flags, as it is
      const ashFB = ashlarMat(); ashFB.userData.bwBreak = 'front'; ashFB.userData.bwLeaf = 'back';   // the side the tunnel sees
      const ashFH = tone(ashlarMat(), ASH_HEAP_K); ashFH.userData.bwBreak = 'front'; ashFH.userData.bwLeaf = 'heap';   // what fell out of it, on the nave's floor
      const wallB = brokenWall({ x: wallX - 0.015, dir: -1, cz, fy: cy, hw: FRONT_HOLE.hw, top: FRONT_HOLE.top,
        W: Math.max(FRONT_HOLE.hw * 2 + 3.4, mouthCol.w + 2.8), H: Math.max(FRONT_HOLE.top + 1.8, mouthCol.h + 1.4),
        T: BREAK_T, seed: 4411, mat: ashF, matBack: ashFB });
      group.add(wallB); S.frontBreak = wallB;
      /* AND A THRESHOLD UNDER IT. The church's own flags start a quarter of a
       * metre inside the face and the tunnel's rock is clipped behind it, so
       * along the foot of the wall there was a strip of nothing — the pale
       * blue line of the void under the floor, the width of the doorway. */
      {
        let th = 97;
        const trnd = () => { th = (th * 1103515245 + 12345) & 0x7fffffff; return th / 0x7fffffff; };
        const x0 = wallX - 0.015 - BREAK_T - 0.05, x1 = wallX + 1.0, TW = Math.max(FRONT_HOLE.hw * 2 + 3.4, mouthCol.w + 2.8);
        // laid as flags, not one slab: a stone the width of a doorway is a smear of one atlas cell
        const tiles = [], m4 = new THREE.Matrix4();
        const nx = Math.max(1, Math.round((x1 - x0) / 0.6)), nz = Math.max(1, Math.round(TW / 0.62));
        for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
          const dx = (x1 - x0) / nx, dz = TW / nz;
          const t = ashlarBox(dx - 0.012, 0.20, dz - 0.012, trnd);
          t.applyMatrix4(m4.makeTranslation(x0 + (a + 0.5) * dx, cy + 0.014 - 0.10 - trnd() * 0.010, cz - TW / 2 + (b + 0.5) * dz));   // a worn threshold a finger proud of the flags: the scan's floor at the door carries the daylight it was photographed in, a pale blue band
          tiles.push(t);
        }
        const sill = new THREE.Mesh(mergeGeos(tiles), ashFS);
        sill.name = 'breakSill';
        group.add(sill);
      }
      S.gates.push({ x0: wallX - 0.015 - BREAK_T - 0.45, x1: wallX + 0.40, z: cz, hw: FRONT_HOLE.hw - 0.36 });
      /* ---- AND A WALL THAT WAS BROKEN THROUGH LEAVES ITS WALL ON THE FLOOR.
       *
       * With the tunnel cut back to the wall's own plane the arch reads as a
       * hole — and a hole with a clean floor under it reads as a hole that
       * was CUT, which is the wrong story: the front door of this church has
       * been walled up and something has come through the bottom of it. The
       * spoil is what says so. A double handful of broken stone in the
       * WALL'S OWN material, spilling out of the break and thinning into the
       * nave, each lump sunk to half its own depth so nothing sits on the
       * flags like a dropped prop — the beach's caches have settled their
       * clods this way since they went in.
       *
       * It is scattered on a FIXED hash, not `Math.random`: everything in
       * this game is rebuilt from seed on a checkpoint load, and rubble that
       * moves when you die is rubble you notice. */
      {
        let rh = 1337;
        const rnd = () => { rh = (rh * 1103515245 + 12345) & 0x7fffffff; return rh / 0x7fffffff; };
        const doorLumps = [];
        for (let k = 0; k < 26; k++) {
          /* out of the break and into the room: dense at the arch, thinning
           * over three metres, and never further from the line than the
           * opening is wide */
          /* AND IT STAYS AT THE BREAK. Thrown three and a half metres into
           * the nave it is not spoil any more, it is scenery you walk
           * through — and since nothing here has a collider, a lump out on
           * the flags ends up inside your boots. Two metres, thinning. */
          const t = rnd();
          const out = 0.15 + t * t * 1.95;
          const sz = (0.10 + rnd() * 0.30) * (1 - t * 0.45);
          const spread = (0.5 + t * 1.4) * mouthCol.w * 0.32;
          doorLumps.push({ sz, pos: [wallX + out, cy + sz * 0.10, cz + (rnd() - 0.5) * 2 * spread],
                           rot: [rnd() * 3, rnd() * 3, rnd() * 3], scl: [1, 0.62 + rnd() * 0.4, 1] });
        }
        /* and a low bank of it right in the mouth, so the break has a
         * threshold to step over rather than an edge */
        for (let k = 0; k < 9; k++) {
          const sz = 0.16 + rnd() * 0.26;
          doorLumps.push({ sz, pos: [wallX - 0.12 - rnd() * (BREAK_T - 0.2), cy + sz * 0.08, cz + (rnd() - 0.5) * FRONT_HOLE.hw * 1.5],
                           rot: [rnd() * 3, rnd() * 3, rnd() * 3], scl: [1, 0.55 + rnd() * 0.3, 1] });
        }
        const spill = new THREE.Group();
        spill.add(blockHeap(ashFH, doorLumps, 5150));    // what fell out of it is blocks, not lumps
        group.add(spill);
        S.spill = spill;
      }
      /* and the ring where the bore meets the wall's back, broken (`junctionStones`): stones round the bore's own
       * measured section at the masonry, half in the rock and half in the wall, none across the walkway */
      S.occFront = new THREE.Vector3(group.localToWorld(new THREE.Vector3(wallX - 0.015 - BREAK_T, 0, 0)).x, OCC_REACH, OCC_DEPTH);
      if (S.passIx) {
        const lm = junctionStones(S.passIx, wallX - 0.015 - BREAK_T, -1, cy + 1.35, cz, patchMat(findMat(S.passage.root)), 2718);
        if (lm) { group.add(lm); S.frontLumps = lm; }
      }
      if (S.doorBlend) S.doorBlend();        // the rubble is in `S.mats` now
    }
    /* AND NOTHING OUTSIDE IT. Sixteen of fifteen hundred rays cast from
     * the middle of the nave hit no geometry at all — the scan has holes
     * in its vault and its walls, and through them you saw out into the
     * void, which forty metres under a beach is wrong twice. A black
     * BackSide box round both scans closes them. It is drawn FIRST and
     * WITHOUT writing depth (the hall's shell rendered the whole arena
     * black because it wrote depth and sorted late), so it can only ever
     * show where nothing else is drawn. */
    {
      const bb = new THREE.Box3();
      const pb = pw.bounds, hb = ch.bounds;
      bb.expandByPoint(new THREE.Vector3(pb[0][0], pb[0][1], pb[0][2])); bb.expandByPoint(new THREE.Vector3(pb[1][0], pb[1][1], pb[1][2]));
      bb.expandByPoint(new THREE.Vector3(hb[0][0] + off.x, hb[0][1] + off.y, hb[0][2] + off.z));
      bb.expandByPoint(new THREE.Vector3(hb[1][0] + off.x, hb[1][1] + off.y, hb[1][2] + off.z));
      // the exit cave is placed a few lines down; its box is added to the shell there
      S._shellBox = bb;
    }
    /* ---- THE WAY OUT: Valsev's cave, behind the altar.
     * The church's walk runs out a metre and a half short of the apse wall,
     * so the last free cell on the church's axis is the exit's threshold. The
     * cave — turned half round by the packer, its ragged mouth now at its -x
     * end — is put down with that mouth a step past the wall at the
     * threshold's own height, a bridge answers for the floor between, and the
     * WALL IS CUT: a cylinder along x through every church material (the
     * grime shader carries the uniform), walls only, or there is a black disc
     * in the floor under the arch. Its own rock covers the hole from behind
     * and is clipped in world x at the apse's face, so none of it stands in
     * the chancel.
     *
     * AND A COLLAR MAKES IT FLUSH. "The exit cave looks horrible" was two
     * things and neither was the model: one of its three materials carries NO
     * MAP AT ALL (the untextured black), which the projected stone fixes, and
     * a ragged photogrammetry mouth clipped flat against a flat wall is a cut
     * EDGE — so a short built sleeve in the same stone runs from inside the
     * wall out to where the cave's own tube begins, and what you walk into is
     * a piece of tunnel rather than a section through one. */
    let exitEdge = null, exitFloor = null;
    {
      const zc = off.z;
      let lastFree = null;
      /* the search starts BEHIND THE ALTAR. Started ten metres short of the
       * end wall it began on the altar's own plinth and put the way out six
       * metres short of the wall — the cave's rock stood in the chancel. */
      const A0 = findAltar();
      for (let x = (A0 ? A0.x1 + 1.0 : altarX0()); x < ch.bounds[1][0] + off.x; x += 0.1) {
        const f = S.floorAt(x, zc);
        if (f === null) break;
        if (S.blocked(x, zc, 0.24, f)) { if (lastFree !== null) break; else continue; }
        lastFree = x; exitFloor = f;
      }
      if (lastFree !== null) exitEdge = lastFree + 0.55;
    }
    let caveFar = null;
    await uSlice();
    if (exitEdge !== null) {
      let cm = null, cf = null;
      for (let i = 0; i < cw.gw && !cm; i++) { const st = colStats(cw, i); if (st && st.n >= 4) cm = st; }
      for (let i = cw.gw - 1; i >= 0 && !cf; i--) { const st = colStats(cw, i); if (st && st.n >= 4) cf = st; }
      if (cm && cf) {
        const coff = new THREE.Vector3(exitEdge + GAP - cm.x, exitFloor - cm.y, off.z - cm.z);
        cw.off.copy(coff);
        S.cave.root.position.copy(coff);
        /* THE WAY OUT IS THE SAME BORE AS THE WAY IN, AND WANTS THE SAME
         * BODY. At the sparse grid's 0.19 a centre could be walked to the
         * rock at the floor while the arch curved over it, and the lens
         * ended up inside the haunch — measured, 29 spots down this cut
         * within ten centimetres of drawn rock at eye height. The passage's
         * own 0.62, and not in the apse's hole, which is narrower. */
        cw.bodyR = 0.62;
        cw.bodyRMinX = exitEdge + 0.16 + BREAK_T + 0.45 + 0.75;   // a body's width clear of the gate (see `pw.bodyRMaxX`)
        /* ---- AND THE WAY BACK IN IS A RAMP, NOT A SHELF.
         *
         * This bridge was FLAT at the church's own floor and stopped a
         * stride past the threshold — and the cave beyond it climbs: half a
         * metre in the first metre, a metre and a quarter by the third. Off
         * the end of the shelf that is a 0.86 m step UP against the church's
         * own 0.40 limit, so the walk let you out of the apse and would not
         * let you back in. Measured: walking back from the exit you stop
         * dead at x = 109.4 and stall 3552 frames out of 3600.
         *
         * It is one ramp from the church's floor to the cave's own, its far
         * end MEASURED rather than assumed — the first station past the
         * threshold that the cave actually has a floor at. */
        {
          let rx = exitEdge + GAP + 0.8, ry = exitFloor;
          for (let d = 1.0; d <= 5.0; d += 0.4) {
            const x = exitEdge + GAP + d;
            const f = gridFloor(cw, x, off.z);
            if (f === null) continue;
            rx = x; ry = f;
          }
          S.bridges.push({ x0: exitEdge - 1.4, x1: Math.max(rx, exitEdge + GAP + 0.8),
                           z0: off.z - 1.6, z1: off.z + 1.6, y0: exitFloor, y1: ry, axis: 'x' });
        }
        caveFar = { x: cf.x + coff.x, y: cf.y + coff.y, z: cf.z + coff.z };
        const cb = cw.bounds;
        S._shellBox.expandByPoint(new THREE.Vector3(cb[0][0] + coff.x, cb[0][1] + coff.y, cb[0][2] + coff.z));
        S._shellBox.expandByPoint(new THREE.Vector3(cb[1][0] + coff.x, cb[1][1] + coff.y, cb[1][2] + coff.z));
        group.updateMatrixWorld(true);
        /* THE BREAK'S BOTTOM SITS ON THE FLOOR, not a hand under it. Centred
         * 1.05 up with a 1.25 radius the circle reached twenty centimetres
         * BELOW the chancel's own paving, so the last sliver of it was a
         * lune with nothing behind it at all. */
        const CUT_R = 1.42, CUT_Y = 1.46;
        const wc = group.localToWorld(new THREE.Vector3(exitEdge, exitFloor + CUT_Y, off.z));
        CUT.value.set(wc.x, wc.y, wc.z, CUT_R);
        CUT_X.value = 1.3;
        /* and nothing of the building past its own back wall */
        {
          /* MEASURED, NOT PICKED: raycast down the chancel's axis and the first
           * church surface is at exitEdge + 0.06 (its outer skin and the window
           * backdrop behind it, both in the same plane). Clipped any nearer than
           * that the APSE WALL ITSELF goes and the tunnel looks into an open
           * chancel; clipped further and the floor slab — one plane forty metres
           * by twenty-three that runs nearly two metres past the back wall —
           * lies in the mouth of the cave as a pale grey shelf, which is what
           * "the exit is all see through and messed up" was. */
          const hi = group.localToWorld(new THREE.Vector3(exitEdge + 0.14, 0, 0)).x;
          S.church.root.traverse((o) => {
            if (!o.isMesh) return;
            for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
              if (!m) continue;
              m.userData.bwClipHi = hi;
              if (m.userData.bwSh && m.userData.bwSh.uniforms.uUcClipHi) m.userData.bwSh.uniforms.uUcClipHi.value = hi;
            }
          });
        }
        /* AND THE APSE NEEDS A BACK. The church is a single-sided scan, so
         * from the tunnel its end wall is not drawn at all and you look
         * straight through it at the chancel's windows — the cave's own
         * ragged mouth used to cover that and the carve has taken it away.
         * A ring of the cave's own stone in the plane of the wall, with the
         * cut's hole through the middle of it, is the wall from this side:
         * the front door's `breach` panel, at the other end of the church. */
        {
          /* AND THE RING'S INNER RIM IS THE BREAK'S OWN RIM. A round hole in
           * a ragged one leaves a crescent of wall standing over the arch at
           * every angle the two disagree — so the annulus is built to the
           * SAME wobble the shader cuts with, a finger's width inside it, and
           * plugs the wall exactly. It is the wall from the tunnel side (the
           * church is a single-sided scan and its back is simply not drawn)
           * and it is behind the stone from the nave. */
          const NA = 96, pos = [], idx = [];
          const rim = (a) => CUT_R * (0.92 + 0.08 * Math.sin(a * 3.0 + 0.9) + 0.05 * Math.sin(a * 7.0 - 1.3)) - 0.06;
          for (let i = 0; i < NA; i++) {
            const a = i / NA * Math.PI * 2, r0 = rim(a);
            pos.push(0, Math.sin(a) * r0, Math.cos(a) * r0);
            pos.push(0, Math.sin(a) * 9.0, Math.cos(a) * 9.0);
          }
          for (let i = 0; i < NA; i++) {
            const j = (i + 1) % NA, a = i * 2, b = j * 2;
            idx.push(a, a + 1, b + 1, a, b + 1, b);
          }
          const rg = new THREE.BufferGeometry();
          rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          rg.setAttribute('uv', new THREE.Float32BufferAttribute(pos.filter((_, k) => k % 3 !== 0).map((v) => v * 0.3), 2));
          rg.setIndex(idx); rg.computeVertexNormals();
          const ring = new THREE.Mesh(rg, patchMat(findMat(S.cave.root, 'MaterialKEInGLANZ') || findMat(S.cave.root)));
          ring.material.side = THREE.DoubleSide;
          ring.position.set(exitEdge + 0.17, exitFloor + CUT_Y, off.z);   // BEHIND the wall's own plane, or it is a slab hung in the chancel
          ring.renderOrder = -2;
          /* AND THE RING IS NOW THE BROKEN WALL. A flat annulus of cave rock
           * in the wall's plane was the back of the wall with no wall in it;
           * what stands there now is the masonry itself, broken through,
           * the same build as the front door's (`brokenWall`), and it is
           * solid either side of its hole (`S.gates`). */
          const ashA = tone(ashlarMat(), ASH_FACE_K); ashA.userData.bwBreak = 'apse';
          const ashAB = ashlarMat(); ashAB.userData.bwBreak = 'apse'; ashAB.userData.bwLeaf = 'back';
          const ashAH = tone(ashlarMat(), ASH_HEAP_K); ashAH.userData.bwBreak = 'apse'; ashAH.userData.bwLeaf = 'heap';
          /* ROUND, like the skin's own cut, and INSIDE it all the way round
           * (1.15 about 1.30 against 1.42 about 1.46), so a ring of broken
           * blocks shows within the cut at every angle — an arch with
           * straight sides stood in the circle's bottom corners, where it
           * closes in to half a metre at the floor */
          const APSE_HOLE = { hw: 1.15, top: 2.45, R: 1.15, cyR: 1.30 };
          const wallA = brokenWall({ x: exitEdge + 0.16, dir: 1, cz: off.z, fy: exitFloor, hw: APSE_HOLE.hw, top: APSE_HOLE.top, R: APSE_HOLE.R, cyR: APSE_HOLE.cyR,
            W: 7.0, H: 5.4, T: BREAK_T, seed: 8123, mat: ashA, matBack: ashAB });
          group.add(wallA); S.apseBreak = wallA; S.apseAsh = ashA; S.apseHeapMat = ashAH; S.apseHole = APSE_HOLE;
          S.gates.push({ x0: exitEdge - 0.35, x1: exitEdge + 0.16 + BREAK_T + 0.45, z: off.z, hw: 0.62 });
          S.apseRing = ring;
          /* AND THE EXIT'S OWN MATERIALS ARE THE ONES THAT FADE AT THIS END.
           * Collected by ROOT, because the two ends of the church are now
           * cut from the same model and a name cannot tell them apart. */
          S.apseX = group.localToWorld(new THREE.Vector3(exitEdge, 0, 0)).x;
          S.apseC = group.localToWorld(new THREE.Vector3(exitEdge, exitFloor + 1.4, off.z));   // the break's middle, for the fade round it
          S.exitMats = new Set();
          S.cave.root.traverse((o) => {
            if (!o.isMesh || !o.material) return;
            for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m) S.exitMats.add(m);
          });
          S.exitMats.add(ring.material);
          if (S.mats.indexOf(ring.material) < 0) S.mats.push(ring.material);
        }
        /* AND A WALL THAT WAS BROKEN THROUGH LEAVES ITS WALL ON THE FLOOR —
         * the front door's own rule, at the other end of the church. The
         * apse had a ring plugging the cut and nothing else, so the break
         * was a clean ellipse of rock in a clean wall: the one edge in the
         * building with nothing lying under it. Stone out of the break and
         * into the chancel in the WALL'S material, a low bank inside the
         * mouth in the TUNNEL'S, and a handful of bigger lumps hugging the
         * rim itself, which is what the owner meant by covering it — an
         * ellipse stops reading as an ellipse the moment something breaks
         * its outline. On the same fixed hash, for the same reason. */
        {
          let rh = 90210;
          const rnd = () => { rh = (rh * 1103515245 + 12345) & 0x7fffffff; return rh / 0x7fffffff; };
          const cz = off.z, wallX = exitEdge;
          const wallLumps = [];
          /* out of the break, into the chancel, thinning over two metres —
           * BLOCKS, the wall's own: the rim lumps and the icosahedra that used
           * to lie here read as black pebbles with a shine on them, and the
           * broken wall's own jagged outline is what breaks the circle now */
          for (let k = 0; k < 24; k++) {
            const t = rnd(), sz = (0.12 + rnd() * 0.30) * (1 - t * 0.45);
            wallLumps.push({ sz, pos: [wallX - 0.15 - t * t * 2.0, exitFloor + sz * 0.10, cz + (rnd() - 0.5) * (1.0 + t * 2.4) * CUT_R * 0.7],
                             rot: [rnd() * 3, rnd() * 3, rnd() * 3], scl: [1, 1, 1] });
          }
          // and a bank in the hole itself, so there is a threshold rather than an edge
          for (let k = 0; k < 9; k++) {
            const sz = 0.14 + rnd() * 0.22;
            wallLumps.push({ sz, pos: [wallX + 0.25 + rnd() * (BREAK_T - 0.1), exitFloor + sz * 0.08, cz + (rnd() - 0.5) * S.apseHole.hw * 1.5],
                             rot: [rnd() * 3, rnd() * 3, rnd() * 3], scl: [1, 1, 1] });
          }
          const spill = new THREE.Group();
          spill.add(blockHeap(S.apseHeapMat, wallLumps, 9091));
          group.add(spill);
          S.apseSpill = spill;
        }
        // and the exit bore's own ring, where it meets the back of the apse's broken wall
        S.occApse = new THREE.Vector3(group.localToWorld(new THREE.Vector3(exitEdge + 0.16 + BREAK_T, 0, 0)).x, -OCC_REACH, OCC_DEPTH);
        {
          const cIx = triIndex(S.cave.root);
          const lm = junctionStones(cIx, exitEdge + 0.16 + BREAK_T, 1, exitFloor + 1.35, off.z, patchMat(findMat(S.cave.root, 'Rock01') || findMat(S.cave.root)), 6151);
          if (lm) { group.add(lm); S.apseLumps = lm; if (S.exitMats) S.exitMats.add(lm.material); }
        }
        if (S.doorBlend) S.doorBlend();      // the exit's own band, and its rubble
        const clipX = group.localToWorld(new THREE.Vector3(exitEdge + 0.12, 0, 0)).x;
        // and the channel starts at the foot of the broken wall's back, not in its hole
        const clipW = group.localToWorld(new THREE.Vector3(exitEdge + 0.16 + BREAK_T + 0.03, 0, 0)).x;
        S.cave.root.traverse((o) => {
          if (!o.isMesh) return;
          for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
            m.userData.bwClipX = (m.name || '') === 'Water' ? clipW : clipX;
            if ((m.name || '') === 'Water') m.userData.bwClipRag = WATER_RAG;
            if (m.userData.bwSh && m.userData.bwSh.uniforms.uUcClipX) {
              m.userData.bwSh.uniforms.uUcClipX.value = m.userData.bwClipX;
              if (m.userData.bwSh.uniforms.uUcClipRag) m.userData.bwSh.uniforms.uUcClipRag.value = m.userData.bwClipRag || 0;
            }
          }
        });
        /* AND THE OLD CAVE IS WALKED AS A TUBE TOO. Its walkable channel,
         * measured off the packer's grid, is ONE CELL WIDE for most of its
         * length and wanders a metre sideways per metre along — which is a
         * corridor you can only follow by luck, and is the "glitchy" the
         * owner reported at this end as much as at the other. Its own
         * centreline, fitted to its own drawn rock, with a sleeve where the
         * scan has nothing: the same treatment as the passage, and the
         * COLLAR through the apse wall falls out of it for free, because
         * the run from inside the wall to the cave's mouth is a stretch the
         * model does not cover. */
        const outbound = buildCorridor(cw, { x: cm.x + coff.x + 0.5, z: cm.z + coff.z },
                                           { x: cf.x + coff.x - 0.5, z: cf.z + coff.z });
        if (outbound) {
          await fitCorridor(outbound, surfaceBins(S.cave.root));
          /* THE COLLAR STARTS PAST THE WALL, NOT INSIDE IT. Begun a metre
           * inside the apse, the sleeve's own tube — the measured wall plus
           * a hand's breadth, so nearly two metres across — stood in the
           * chancel as a boulder in the middle of the arch, which is what
           * the owner photographed. The cut in the wall is narrower than the
           * sleeve, so starting a hand PAST the face the stone covers its
           * mouth from every angle and nothing of it is in the room. */
          const Q = outbound.pts, X0 = exitEdge + 0.24, F = Q[0];
          const np = Math.max(3, Math.ceil(Math.hypot(F.x - X0, F.z - off.z) / 0.8));
          const pre = [];
          /* AND THE COLLAR IS WIDER THAN THE BREAK WHERE IT MEETS IT. The
           * skin is laid on the rock it can see, and at the threshold there
           * is no rock to see — so what decides it there is the station's own
           * section, and a section narrower than the hole leaves a rim of the
           * break with the ring's far side showing through it. It closes onto
           * the cave's own mouth over a metre and a half. */
          for (let k = 0; k < np; k++) {
            const t = k / np, e = t * t * (3 - 2 * t);
            const wide = CUT_R + 0.22, into = Math.min(1.22, (F.wall ?? 1.42) - BODY_MARGIN);
            pre.push({ x: X0 + (F.x - X0) * t, z: off.z + (F.z - off.z) * t, y: (exitFloor - 0.02) + (F.y - exitFloor + 0.02) * t,
                       r: wide + (into - wide) * e, h: (CUT_Y + CUT_R) + (2.62 - CUT_Y - CUT_R) * e,
                       wall: F.wall ?? 1.42, open: true });
          }
          Q.unshift(...pre);
          gapRuns(outbound);
          skins.push({ C: outbound, root: () => S.cave.root, want: 'MaterialKEInGLANZ', cap: [false, true] });
          corridorBox(outbound);
          /* AND A HEAD IS WIDER THAN A CENTRE. The tube is fitted to the
           * rock at the floor, and a body walked to its edge put the lens
           * a dozen centimetres from the bore's own side at eye height —
           * inside the near plane, which is "clipping through the tunnel". */
          outbound.pad = 0.34;
          S.corridors.push(outbound);
          const E = Q[Q.length - 1];
          caveFar = { x: E.x, y: E.y, z: E.z };
        }
        /* (there was a flat grey plate here to floor the join. The sleeve is
         * the floor now, and the plate was two pale triangles showing
         * through it.) */
      }
    }
    {
      const bb = S._shellBox;
      const size = bb.getSize(new THREE.Vector3()).addScalar(6), c = bb.getCenter(new THREE.Vector3());
      const shell = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z),
        /* (NOT BLACK: the colour of the scan's stone in shadow — 2026-12-14, the owner: "THE CHURCH IS BAD THERES GAPS IN WALLS TOO".
         * Every hole in the scan — slivers where an arch meets its wall, the vault's seams — showed this box, and pure black beside
         * candlelit stone reads as a hole cut in the wall; this dark brown reads as the stone behind it in shadow. `S.shell`) */
        new THREE.MeshBasicMaterial({ color: 0x120e0a, side: THREE.BackSide, fog: false, depthWrite: false }));
      shell.position.copy(c); shell.renderOrder = -5; S.shell = shell; shell.frustumCulled = false;
      group.add(shell);
    }
    // where things are: you arrive a metre in from the high end facing down the tunnel (+x);
    // the way out is behind the altar, at the far end of the nave
    const altarX = ch.bounds[1][0] - 3.2 + off.x;
    await uSlice();
    let altarFloor = S.floorAt(altarX, off.z) ?? (doorFloor + off.y);
    const exitSpot = caveFar ? { x: caveFar.x - 1.4, y: S.floorAt(caveFar.x - 1.4, caveFar.z) ?? caveFar.y, z: caveFar.z, yaw: Math.PI / 2 }
                             : { x: altarX, y: altarFloor, z: off.z, yaw: Math.PI / 2 };
    S.spots = {
      /* A FEW METRES IN, ON THE BORE'S OWN LINE. Set down at a typed offset
       * from the scan's first column the player stood a stride BEHIND the
       * tube's first station, where its radius is already closing into the
       * cap — the third station is inside the cave by construction. */
      /* WHERE YOU CRAWL IN IS THE TUNNEL'S OWN MOUTH, not the corridor's
       * first station — the tube is only the church seam now, so its first
       * point stands a hundred and forty metres away at the FAR end. It is
       * taken off the grid's own first floored column instead, a stride in
       * so you are inside the rock rather than standing in its doorway, and
       * aimed at the column three metres further on. */
      /* AND IT IS HALF THE TUNNEL. A hundred and forty metres of identical
       * bore is not suspense, it is a corridor — the owner's word — so you
       * are set down at the MIDDLE of the straight run and the half behind
       * you is clipped away and capped (`tunnelLo`). What is left is
       * seventy metres, dead straight, with the church's doorway on the
       * line and the altar's candles at the end of it: the whole walk is
       * one look at the thing you are walking toward.
       *
       * And the heading is the BORE'S, not the next column's — the yaw used
       * to be measured off two columns three metres apart, which on a
       * sampler that wanders a cell either way is a few degrees of squint at
       * a light seventy metres off. */
      entry: (() => {
        const ex = low.x - (low.x - high.x) * 0.5;
        const a = colStats(pw, Math.round((ex - pw.x0) / pw.cell - 0.5)) || high;
        /* you stand ON the line and look ALONG it: straight down +x at the
         * doorway, which is where the altar's candles are */
        return { x: a.x, y: a.y, z: low.z, yaw: Math.atan2(-(low.x - a.x), 0) };
      })(),
      tunnelLo: low.x - (low.x - high.x) * 0.5 - 2.6,
      mouth: { x: low.x, y: low.y, z: low.z },
      exit: exitSpot,                                  // the far end of the old cave, behind the altar
      exitEdge: exitEdge === null ? altarX : exitEdge, // where the church ends and the way out begins
      lamps: [],
      passage: [],
    };
    /* AND NEITHER BORE HAS A LAMP IN IT. The owner's word twice over: it
     * should just be a cave, and the only light in it is what you carry. */
    /* A RAYCASTER READS matrixWorld, AND SO DOES A BOX: the church root was
     * moved a line ago and nothing has updated the matrices since, so the
     * bulbs measured in the scan's raw frame and the lamps went to the
     * wrong room. The tripod camera's lesson, with a group in it. */
    group.updateMatrixWorld(true);
    for (const b of S.bulbs) {
      const box = new THREE.Box3().setFromObject(b);
      const c = box.getCenter(new THREE.Vector3());
      group.worldToLocal(c);
      S.spots.lamps.push({ x: c.x, y: c.y, z: c.z, kind: b.material.name === 'ampoule' ? 'church' : 'cave' });
    }
    /* the water channel's plane, in the group's own frame, now that the
     * passage really is in the group and the matrices are up to date */
    if (S.waterMesh) {
      group.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(S.waterMesh);
      const a = group.worldToLocal(bb.min.clone()), b = group.worldToLocal(bb.max.clone());
      S.water = { y: Math.max(a.y, b.y), x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x),
                  z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) };
    }
    /* the model is carved back out of the walk — both tunnels, once both
     * corridors are in `S.corridors` */
    /* AND THE TUNNEL IS NOT CARVED. The carve drops the model's own faces
     * where they poke into the tube, which is right when the tube IS the
     * walk and is vandalism when the walk is the model's own floor: every
     * face it takes is a hole in an exact replica. The exit cave keeps its
     * carve — it is still walked with a tube at the apse. */
    await uSlice();
    S.carved = carveTube(S.cave.root, 0.06, 1.15);
    /* and NOW the skin, on what is left of the rock */
    await uSlice();
    const t0 = performance.now();
    for (const K of skins) {
      const root = K.root();
      const m = makeBore({ pts: K.C.pts }, patchMat((K.want && findMat(root, K.want)) || findMat(root)),
                         { cap: K.cap, measure: false, skin: triIndex(root) });
      /* the skin lies ON the drawn face, not behind it: at the rim of a hole
       * a membrane that starts flush with the face is tangent to it, and the
       * crease that a step of even three centimetres drew under the
       * glowstick is gone. Where the two coincide the depth buffer is told
       * the scan wins. */
      m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.polygonOffsetUnits = -2;
      group.add(m); S.sleeves.push(m);
    }
    S.skinMs = Math.round(performance.now() - t0);
    // the idol on the altar and the candles round it
    await uSlice();
    dressAltar();
    // dust in the air of both tunnels and the nave
    makeMotes(ch, cw, pw);
    await uSlice();
    splitDiscards();
    S.ready = true;
    if (opts.onReady) opts.onReady(S);
  }

  /* ---- THE ALTAR, THE IDOL, AND THE CANDLES ROUND IT.
   * The owner's own `SOL.fbx` — a robed figure in a gold sun mask holding a
   * bleeding heart with eight daggers through it — stands on the church's
   * altar in a ring of lit candles. Three things it takes:
   *
   *   THE ALTAR IS FOUND, NOT TYPED. The church's own walk grid already
   *   knows where it is: the chancel floor is a step up from the nave and
   *   the altar is a metre over THAT, so it is the one plateau in the
   *   chancel a body cannot step onto. Measured off the grid (top -0.21
   *   against a nave at -1.33), which costs nothing and cannot leave the
   *   idol standing in mid-air the day the scan is repacked.
   *
   *   THE CANDLES ARE TWO DRAW CALLS, NOT SIXTY. The wax is one
   *   InstancedMesh (a tapered cylinder scaled per candle) and every flame
   *   is a point in ONE `Points` batch, with the guttering injected into
   *   `PointsMaterial`'s own shader so each flame has its own irregular
   *   count — the bulbs' trick, on a light small enough to be a texture.
   *   Nothing here is a lamp: the two real lights the altar gets live in
   *   the game's own list, because a light entering a scene recompiles
   *   every material in it.
   *
   *   AND HE IS LIT BY A FLAME, WHICH NOTHING ELSE IN HERE IS. The grime
   *   pass takes a third `LOOK` — almost no dirt and a WARM lift — so the
   *   gold reads as gold in candlelight rather than as one more cold stone
   *   surface. */
  const CANDLES = { flames: null, seedAttr: null, mat: null, halo: null, halos: null };
  // where to start looking for the church's back edge: a little past the altar's own column
  function altarX0() { return S.church.walk.bounds[1][0] - 10 + S.church.walk.off.x; }
  /* THE EXIT'S CUT, shared by every church material through the grime shader:
   * a cylinder along x (xyz = centre in WORLD space, w = radius; CUT_X the
   * half-length), zero until the cave is placed. */
  const CUT = { value: new THREE.Vector4(0, 0, 0, 0) };
  const CUT_X = { value: 0 };
  function findAltar() {
    const w = S.church && S.church.walk;
    if (!w) return null;
    /* measured from where the CHURCH ends, not from the way out: the exit
     * spot is the far end of the old cave now, twenty metres past the apse,
     * and a window hung off that found no altar at all */
    const ex = w.bounds[1][0] + w.off.x - 1.0;                       // the church's own end, which is where a chancel is
    const dais = S.floorAt(ex - 6, w.off.z) ?? ((S.floorAt(ex - 9, w.off.z) ?? 0) + 0.34);
    /* AND THE CHANCEL IS NOT TWO PLATEAUX, IT IS A DOZEN. Bucketing the
     * cells by height alone gathered every surface in the apse that happens
     * to stand a metre off the dais — the altar, the reredos ledge, the
     * tops of the stalls, both sides of the sanctuary — into one blob
     * nineteen metres across, and the idol went up on whichever blob won.
     * They have to be FLOOD-FILLED: a plateau is a connected run of cells
     * at the same height, and the altar is the one that is table-shaped
     * (a metre or three both ways, where a ledge is one and a half deep by
     * nearly seven wide) and standing on the church's own axis. */
    const cand = new Map();      // j*gw+i -> y
    for (let j = 0; j < w.gh; j++) {
      for (let i = 0; i < w.gw; i++) {
        const f = w.floor[j][i];
        if (f <= -90) continue;
        const y = f + w.off.y;
        if (y < dais + 0.6 || y > dais + 1.7) continue;
        const x = w.off.x + w.x0 + (i + 0.5) * w.cell;
        if (x < ex - 13 || x > ex - 1.2) continue;
        cand.set(j * w.gw + i, y);
      }
    }
    const seen = new Set();
    let best = null, bs = -1;
    const fit = (v) => (v < 0.8 ? v / 0.8 : v > 3.4 ? 3.4 / v : 1);
    for (const start of cand.keys()) {
      if (seen.has(start)) continue;
      const stack = [start]; seen.add(start);
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, top = -1e9, n = 0;
      while (stack.length) {
        const c = stack.pop(), y = cand.get(c);
        const i = c % w.gw, j = (c - i) / w.gw;
        const x = w.off.x + w.x0 + (i + 0.5) * w.cell, z = w.off.z + w.z0 + (j + 0.5) * w.cell;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
        top = Math.max(top, y); n++;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ii = i + di, jj = j + dj;
          if (ii < 0 || jj < 0 || ii >= w.gw || jj >= w.gh) continue;
          const k = jj * w.gw + ii;
          if (seen.has(k) || !cand.has(k)) continue;
          if (Math.abs(cand.get(k) - y) > 0.12) continue;
          seen.add(k); stack.push(k);
        }
      }
      if (n < 8) continue;
      const dx = x1 - x0 + w.cell, dz = z1 - z0 + w.cell;
      const zc = (z0 + z1) / 2;
      const score = n * fit(dx) * fit(dz) / (1 + Math.abs(zc - w.off.z) * 0.9);   // and it stands on the church's own axis (off.z: the door's z is the axis)
      if (score > bs) { bs = score; best = { x0, x1, z0, z1, y: top, n }; }
    }
    if (!best) return null;
    return { x: (best.x0 + best.x1) / 2, z: (best.z0 + best.z1) / 2, y: best.y,
             x0: best.x0, x1: best.x1, z0: best.z0, z1: best.z1, dais };
  }
  function flameTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 48;
    const x = c.getContext('2d');
    // a teardrop, not a dot: hot and white at the wick, orange at the tip
    const g = x.createRadialGradient(24, 30, 0, 24, 30, 22);
    g.addColorStop(0.00, 'rgba(255,246,214,1)');
    g.addColorStop(0.22, 'rgba(255,196,104,0.92)');
    g.addColorStop(0.55, 'rgba(232,124,40,0.40)');
    g.addColorStop(1.00, 'rgba(120,40,0,0)');
    x.fillStyle = g;
    x.save(); x.translate(24, 30); x.scale(0.78, 1.25); x.beginPath(); x.arc(0, 0, 22, 0, 6.284); x.fill(); x.restore();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function dressAltar() {
    const A = findAltar();
    if (!A) return;
    S.spots.altar = { x: A.x, y: A.y, z: A.z, dais: A.dais };

    /* where the candles stand: a horseshoe on the altar itself, open at the
     * back where the idol is, and a wider ring on the dais at its foot.
     * Nothing is placed at random about the room — a candle is somebody's
     * offering and they are set down where a person could reach. */
    let h = 19;
    const rnd = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff; };
    const spots = [];
    const rx = Math.max(0.42, (A.x1 - A.x0) / 2 - 0.16), rz = Math.max(0.55, (A.z1 - A.z0) / 2 - 0.16);
    for (let k = 0; k < 13; k++) {
      const a = -Math.PI * 0.86 + (k / 12) * Math.PI * 1.72;    // the open side faces down the nave
      const hx = A.x + Math.cos(a) * rx * (0.86 + rnd() * 0.2);
      const hz = A.z + Math.sin(a) * rz * (0.86 + rnd() * 0.2);
      spots.push({ x: hx, z: hz, y: A.y, hgt: 0.13 + rnd() * 0.20, r: 0.026 + rnd() * 0.012 });
    }
    /* AND THE DARK CORNER IS DECIDED BEFORE ANY CANDLE IS PLACED. The wall to
     * the left of the altar is where the knight stands and the whole of the
     * first beat is that you did not see him — so the ring at the foot of the
     * dais is kept out of it as well as the clusters down the nave. It reaches
     * a long way round, and with it in, the nearest flame to him was 0.72 m. */
    /* and the dark he stands in moved down the nave with him: eighteen
     * metres back from the altar, behind the arcade on the left */
    const DARK = { x: A.x - 18, z: A.z - 5.0 }, DARK_R = 6.8;
    const clear = (x, z) => (x - DARK.x) * (x - DARK.x) + (z - DARK.z) * (z - DARK.z) > DARK_R * DARK_R;
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + rnd() * 0.12;
      const q = 0.9 + rnd() * 0.5;
      /* AND THE RING STANDS CLEAR OF THE PLINTH. The altar's step is a wall
       * to the walk (0.65 up against a 0.40 step) and the disc stops a body
       * 0.4 m short of it — right where the first ring stood, so "the
       * candles block me at the altar". Nothing here has ever had a
       * collider; they stand where you can walk through them now. */
      const x = A.x + Math.cos(a) * (A.x1 - A.x0 + 2.0) * 0.5 * q;
      const z = A.z + Math.sin(a) * (A.z1 - A.z0 + 2.2) * 0.5 * q;
      /* A CANDLE'S GROUND IS A LOOKUP, not the height of the thing it is
       * arranged around: the dais is a step and the ring reaches past its
       * front edge, so the ones at the bottom of it stood a third of a
       * metre in the air over the nave floor. The gibs learned this once. */
      if (!clear(x, z)) continue;
      const f = S.floorAt(x, z);
      spots.push({ x, z, y: f === null || Math.abs(f - A.dais) > 1.2 ? A.dais : f,
                   hgt: 0.16 + rnd() * 0.30, r: 0.030 + rnd() * 0.016 });
    }
    /* ---- AND THE REST OF THE ROOM IS LIT BY THEM TOO, EXCEPT ONE CORNER.
     * Thirty-one candles round the altar leave a forty-metre nave that is
     * black past the dais, and the owner asked for the room dimly lit — so
     * there are clusters down it: at the foot of the piers, along both
     * walls, and a few knocked-over handfuls on the floor where somebody
     * stood. They are somebody's offerings, so they go in GROUPS of three to
     * seven with dark between, never scattered evenly: an even scatter reads
     * as lighting and a group reads as people.
     *
     * AND THE DARK CORNER IS KEPT DARK, BY CONSTRUCTION. The wall to the
     * left of the altar is where the knight stands, and the whole of the
     * first beat is that you did not see him — so nothing is placed within
     * `DARK_R` of it. It is derived from the altar the same way his own
     * position is, rather than written down twice. */
    let groups = 0;
    const clusters = [];                  // where a handful of candles stands, for the room's own lamps
    for (let g = 0; g < 30 && groups < 13; g++) {
      // somewhere down the nave, biased to the sides where a pier would be
      const back = 4 + rnd() * 30;                       // metres back from the altar
      const side = (rnd() < 0.5 ? -1 : 1) * (2.2 + rnd() * 5.0);
      const cx = A.x - back, cz = A.z + side;
      if (!clear(cx, cz)) continue;
      const f = S.floorAt(cx, cz);
      if (f === null) continue;
      groups++;
      clusters.push({ x: cx, y: f, z: cz });
      const n = 3 + Math.floor(rnd() * 5);
      for (let k = 0; k < n; k++) {
        const x = cx + (rnd() - 0.5) * 0.85, z = cz + (rnd() - 0.5) * 0.85;
        if (!clear(x, z)) continue;
        const ff = S.floorAt(x, z);
        spots.push({ x, z, y: ff === null ? f : ff, hgt: 0.12 + rnd() * 0.26, r: 0.026 + rnd() * 0.014 });
      }
    }
    /* ---- AND SOME OF THEM ARE STOOD ON THE PEWS. Somebody set them down on
     * the benches, which is what you do with a candle when your hands are
     * full, and it means the room has light down at seat height as well as
     * on the floor. It also means a bench that comes apart takes its candles
     * with it — each one remembers WHICH pew it is on, and `breakBench`
     * throws them off it and puts them out. */
    for (const bch of S.benches) {
      if (!bch.box || rnd() > 0.55) continue;
      const bx = (bch.box[0] + bch.box[3]) / 2, bz = (bch.box[2] + bch.box[5]) / 2, top = bch.box[4];
      if (!clear(bx, bz)) continue;
      const n = 1 + Math.floor(rnd() * 2);
      for (let k = 0; k < n; k++) {
        spots.push({ x: bx + (rnd() - 0.5) * (bch.box[3] - bch.box[0]) * 0.6,
                     z: bz + (rnd() - 0.5) * 0.16, y: top,
                     hgt: 0.10 + rnd() * 0.18, r: 0.024 + rnd() * 0.010, bench: bch.n });
      }
    }
    /* ---- AND A CANDLE THAT ENDED UP ON A PEW KNOWS WHICH PEW.
     *
     * Only the pew loop set `bench`, and it is not the only loop that can
     * put a candle on one: the nave CLUSTERS stand their candles on
     * `S.floorAt`, which over a bench returns the BENCH'S TOP — so a cluster
     * that lands in the pews is standing on them and did not know it, and
     * when the bench came apart those candles stayed in the air. Every spot
     * is checked against every bench's own box at the end, which is the one
     * place that cannot be forgotten by a loop added later. */
    for (const sp of spots) {
      if (sp.bench !== undefined) continue;
      for (const b of S.benches) {
        const bx = b.box; if (!bx) continue;
        if (sp.x < bx[0] - 0.12 || sp.x > bx[3] + 0.12) continue;
        if (sp.z < bx[2] - 0.12 || sp.z > bx[5] + 0.12) continue;
        if (Math.abs(sp.y - bx[4]) > 0.22) continue;      // standing ON it, not beside it
        sp.bench = b.n;
        break;
      }
    }
    // a few burnt down to stubs, because a shrine is old
    for (const sp of spots) if (rnd() < 0.22) sp.hgt *= 0.32;

    const taper = new THREE.CylinderGeometry(0.82, 1.0, 1.0, 7, 1, false);
    taper.translate(0, 0.5, 0);                       // stand it on its own foot
    /* AND THE WAX ITSELF IS LIT FROM INSIDE. A candle is translucent and the
     * flame is IN it — the one at the top glows through the top centimetre
     * of the taper — so a stick of wax that only takes light from outside
     * reads as a peg. The lift is the same trick the whole undercroft uses:
     * do it in the material, not with a lamp. */
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xc4b295, roughness: 0.82, metalness: 0,
                                                    emissive: 0x8a5a26, emissiveIntensity: 1.22, flatShading: true });
    const wax = new THREE.InstancedMesh(taper, waxMat, spots.length);
    const pool = new THREE.CylinderGeometry(1.0, 1.15, 1.0, 8, 1, false);
    pool.translate(0, 0.5, 0);
    const pools = new THREE.InstancedMesh(pool, waxMat, spots.length);
    /* A FLAME THAT IS ONLY A POINT SPRITE CAN BE MISSED. At the retro scale a
     * point is a few pixels, and past ten metres it is one — so the owner's
     * word was "make the candles lit". Every flame has a BODY now: a small
     * lit cone on the wick, unlit by anything (`MeshBasicMaterial`, its own
     * colour), which is on screen from any distance, and the sprite breathes
     * over it. */
    const tongue = new THREE.ConeGeometry(0.018, 0.075, 6); tongue.translate(0, 0.0375, 0);
    const tongueMat = new THREE.MeshBasicMaterial({ color: 0xffb75a, fog: true });
    const tongues = new THREE.InstancedMesh(tongue, tongueMat, spots.length);
    const m4 = new THREE.Matrix4(), qi = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
    const fpos = new Float32Array(spots.length * 3), fseed = new Float32Array(spots.length), fsize = new Float32Array(spots.length);
    spots.forEach((sp, k) => {
      const lean = (rnd() - 0.5) * 0.14;              // nothing hand-set is plumb
      qi.setFromEuler(new THREE.Euler(lean, rnd() * 3, (rnd() - 0.5) * 0.14));
      wax.setMatrixAt(k, m4.compose(pv.set(sp.x, sp.y, sp.z), qi, sv.set(sp.r, sp.hgt, sp.r)));
      pools.setMatrixAt(k, m4.compose(pv.set(sp.x, sp.y + 0.002, sp.z), new THREE.Quaternion(), sv.set(sp.r * 1.5, 0.018 + rnd() * 0.02, sp.r * 1.5)));
      fpos[k * 3] = sp.x; fpos[k * 3 + 1] = sp.y + sp.hgt + 0.045; fpos[k * 3 + 2] = sp.z;
      fseed[k] = rnd() * 90; fsize[k] = 0.16 + rnd() * 0.07;
      tongues.setMatrixAt(k, m4.compose(pv.set(sp.x, sp.y + sp.hgt - 0.005, sp.z), new THREE.Quaternion(), sv.set(1, 1, 1)));
    });
    wax.instanceMatrix.needsUpdate = true; pools.instanceMatrix.needsUpdate = true; tongues.instanceMatrix.needsUpdate = true;
    wax.frustumCulled = false; pools.frustumCulled = false; tongues.frustumCulled = false;
    group.add(wax, pools, tongues);

    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
    fg.setAttribute('aSeed', new THREE.BufferAttribute(fseed, 1));
    fg.setAttribute('aSize', new THREE.BufferAttribute(fsize, 1));
    const fm = new THREE.PointsMaterial({ color: 0xffbe72, size: 1.0, sizeAttenuation: true, map: flameTexture(),
                                          transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
    /* PER-FLAME GUTTERING, IN THE STOCK POINTS SHADER. A flame that breathes
     * on the same count as every other flame is a string of fairy lights;
     * what says "candle" is that they are all out of step. `gl_PointSize` is
     * written by three's own `size` chunk with the resolution scale in it, so
     * the flicker MULTIPLIES what it wrote rather than replacing it — a
     * hand-rolled `300.0 / -mvPosition.z` is right at exactly one canvas
     * height and wrong at every other. */
    fm.onBeforeCompile = (sh) => {
      sh.uniforms.uFlameT = { value: 0 };
      CANDLES.mat = sh;
      sh.vertexShader = 'attribute float aSeed;\nattribute float aSize;\nuniform float uFlameT;\nvarying float vFlame;\n' + sh.vertexShader
        .replace('#include <fog_vertex>', `#include <fog_vertex>
  float fk = 0.62 + 0.30 * sin(uFlameT * 8.7 + aSeed * 6.1) + 0.22 * sin(uFlameT * 3.1 + aSeed * 2.7);
  fk = clamp(fk, 0.34, 1.15);
  vFlame = fk;
  gl_PointSize *= aSize * (0.80 + 0.20 * fk);
  /* AND A POINT SPRITE IS A QUAD THAT GROWS AS 1/z. Walk up to the altar and
   * the nearest flame was a hand-sized orange blob lying on the floor —
   * which is the one thing a candle must never be. A flame is a flame's
   * size; past a metre or so it simply stops getting bigger. */
  gl_PointSize = min(gl_PointSize, 22.0);`);
      sh.fragmentShader = 'varying float vFlame;\n' + sh.fragmentShader
        .replace('#include <premultiplied_alpha_fragment>', '  gl_FragColor.rgb *= vFlame;\n#include <premultiplied_alpha_fragment>');
    };
    const flames = new THREE.Points(fg, fm);
    flames.frustumCulled = false;
    flames.renderOrder = 3;
    group.add(flames);
    CANDLES.flames = flames;
    /* ---- AND EVERY FLAME CARRIES A HALO, WHICH IS WHAT A CANDLE LOOKS
     * LIKE IN A ROOM WITH DUST IN IT. The tongue and the sprite are the
     * flame; what says "this is the only light in here" is the soft bloom
     * of air AROUND it, and without one the candles read as bright pips
     * pasted on a dark room rather than as things lighting it. It is a
     * second Points batch at the same positions — five times the size, a
     * tenth of the brightness, guttering on the SAME seed so a flame and
     * its own glow breathe together — drawn UNDER the flames. */
    const halo = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0.00, 'rgba(255,214,150,0.85)');
      g.addColorStop(0.28, 'rgba(255,170,86,0.30)');
      g.addColorStop(0.65, 'rgba(216,116,36,0.08)');
      g.addColorStop(1.00, 'rgba(160,70,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const hm = new THREE.PointsMaterial({ color: 0xffa653, size: 1.0, sizeAttenuation: true, map: halo,
                                          transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
    hm.onBeforeCompile = (sh) => {
      sh.uniforms.uFlameT = { value: 0 };
      CANDLES.halo = sh;
      sh.vertexShader = 'attribute float aSeed;\nattribute float aSize;\nuniform float uFlameT;\nvarying float vFlame;\n' + sh.vertexShader
        .replace('#include <fog_vertex>', `#include <fog_vertex>
  float hk = 0.62 + 0.30 * sin(uFlameT * 8.7 + aSeed * 6.1) + 0.22 * sin(uFlameT * 3.1 + aSeed * 2.7);
  hk = clamp(hk, 0.34, 1.15);
  vFlame = hk * 0.34;
  gl_PointSize *= aSize * 5.2 * (0.84 + 0.16 * hk);
  gl_PointSize = min(gl_PointSize, 96.0);`);
      sh.fragmentShader = 'varying float vFlame;\n' + sh.fragmentShader
        .replace('#include <premultiplied_alpha_fragment>', '  gl_FragColor.rgb *= vFlame;\n#include <premultiplied_alpha_fragment>');
    };
    const halos = new THREE.Points(fg, hm);
    halos.frustumCulled = false;
    halos.renderOrder = 2;
    group.add(halos);
    CANDLES.halos = halos;
    /* ---- AND YOU SEE IT FROM THE FAR END OF THE TUNNEL.
     *
     * The walk is a hundred metres of dead straight bore with the altar on
     * its line, and the whole point of that line is that the thing you are
     * walking toward is AT THE END OF IT. Fog will not carry it: at 0.030 a
     * surface a hundred metres off is down to nothing, and dropping the
     * density far enough to show the chancel would take the close dark with
     * it — which is the one thing the undercroft has.
     *
     * A bright source does not obey a haze the way a surface does, so the
     * beacon is UNFOGGED and its size and brightness are read off how far
     * away you are: a warm smudge the size of a doorway at seventy metres,
     * shrinking and fading to nothing by the time you are close enough to
     * see the tapers themselves. It is depth-tested like anything else, so
     * a shoulder of rock or the church's own wall hides it — walk off the
     * line and the light goes behind the stone, which is the whole reason it
     * is worth walking the line. */
    {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0.00, 'rgba(255,226,170,0.95)');
      g.addColorStop(0.20, 'rgba(255,178,92,0.52)');
      g.addColorStop(0.52, 'rgba(226,120,36,0.16)');
      g.addColorStop(1.00, 'rgba(150,60,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: 0xffb266, transparent: true,
        opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      sp.position.set(A.x - 0.35, A.y + 0.62, A.z);
      sp.renderOrder = 4;
      sp.frustumCulled = false;
      group.add(sp);
      S.beacon = sp;
    }
    /* what a broken pew needs to take its candles with it: the spots, the two
     * instanced meshes they live in and the flame batch, so the game can put
     * one out and throw it without knowing how any of this is built */
    S.candles = { spots, wax, pools, flames, halos, clusters, mat: waxMat };
    S.douseCandle = (i) => {
      const sp = spots[i];
      if (!sp || sp.out) return null;
      sp.out = true;
      const m = new THREE.Matrix4().makeScale(0, 0, 0);
      wax.setMatrixAt(i, m); pools.setMatrixAt(i, m);
      wax.instanceMatrix.needsUpdate = true; pools.instanceMatrix.needsUpdate = true;
      const fp = flames.geometry.attributes.position;
      fp.setXYZ(i, sp.x, -9999, sp.z);            // the flame goes out with it
      fp.needsUpdate = true;
      return sp;
    };

    /* the idol. It arrives over the network long after the room is composed,
     * so the group is here from the start and the scan lands in it — the
     * captain's head's own arrangement. He faces DOWN THE NAVE (-x): the
     * model's own forward is +z, so that is a quarter turn back. */
    const idol = new THREE.Group();
    idol.position.set(A.x, A.y, A.z);
    idol.rotation.y = -Math.PI / 2;
    group.add(idol);
    S.idol = idol;
    load('assets/sol.glb', (g2) => {
      const m = g2.scene;
      m.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        // his robe ships with transmission, which draws the whole church a second time whenever the altar is in view
        /* DOUBLE-SIDED FROM THE START: when he breaks, every piece is a shell of
         * his own surface, and single-sided a shell is a thing you see straight
         * through from behind. Set here rather than on the break, so the frame
         * he comes apart does not compile a program. */
        for (const mm of mats) { if (mm.transmission) mm.transmission = 0; mm.side = THREE.DoubleSide; grime(mm, 'altar'); S.mats.push(mm); }
      });
      idol.add(m);
    });
  }

  /* THE AIR IS FULL OF IT, AND THE OWNER ASKED FOR MORE. A thousand points
   * drifting very slowly, additive and faint, sized so the retro downscale
   * keeps them as single bright pixels that come and go — dense in the two
   * bores, where you are a metre from the rock and carrying the only light
   * in the world, thinner in the nave, which is big. It is the one thing
   * that says the air down here has not moved in a long time, and it is
   * SUBTLE on purpose: a fog of it reads as snow. */
  /* AND THE TUNNEL HAD NO DUST IN IT. The motes were dealt out to the church,
   * the old cave and the CORRIDORS — and the corridor is not the tunnel any
   * more, it is the nine metres of church seam left over from the day the
   * passage was walked as a tube. So seventy metres of the walk had nothing
   * in the air at all. The passage's own grid takes the biggest share now:
   * it is the one place in this game where the only light is the one in your
   * hand, and dust turning in it is most of what says the air is close. */
  function makeMotes(ch, cw, pw) {
    const N = 1400;
    const pos = new Float32Array(N * 3), seed = new Float32Array(N);
    const putGrid = (k, w, hi) => {
      for (let tries = 0; tries < 40; tries++) {
        const i = Math.floor(Math.random() * w.gw), j = Math.floor(Math.random() * w.gh);
        const f = cellFloor(w, i, j);
        if (f === null) continue;
        pos[k * 3] = w.off.x + w.x0 + (i + Math.random()) * w.cell;
        pos[k * 3 + 1] = f + 0.15 + Math.random() * hi;
        pos[k * 3 + 2] = w.off.z + w.z0 + (j + Math.random()) * w.cell;
        return true;
      }
      return false;
    };
    const putBore = (k) => {
      const C = S.corridors[(Math.random() * S.corridors.length) | 0];
      if (!C) return false;
      const P = C.pts, i = (Math.random() * (P.length - 1)) | 0, t = Math.random();
      const a = P[i], b = P[i + 1];
      const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = a.y + (b.y - a.y) * t;
      const r = (a.r + (b.r - a.r) * t) * 0.92, th = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * r;
      pos[k * 3] = x + Math.cos(th) * rr;
      pos[k * 3 + 1] = y + 0.1 + Math.random() * (a.h * 0.9);
      pos[k * 3 + 2] = z + Math.sin(th) * rr;
      return true;
    };
    for (let k = 0; k < N; k++) {
      if (k < N * 0.32) { if (!(pw && putGrid(k, pw, 2.3))) putGrid(k, ch, 6.5); }      // the tunnel you crawl
      else if (k < N * 0.40) { if (!putBore(k)) putGrid(k, ch, 6.5); }                  // the church seam and the exit bore
      else if (k < N * 0.52) { if (!putGrid(k, cw, 2.4)) putGrid(k, ch, 6.5); }         // the old cave behind the altar
      else putGrid(k, ch, 6.5);
      seed[k] = Math.random() * 100;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    // a soft dot, not a square: a point sprite is a quad, and up close a quad is a quad
    const dot = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 32;
      const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 32, 32);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const m = new THREE.PointsMaterial({ color: 0xc9c2b4, size: 0.018, sizeAttenuation: true, transparent: true, opacity: 0.55,
                                         map: dot, alphaTest: 0.02, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    group.add(pts);
    S.motes = { pts, pos, seed, base: Float32Array.from(pos), t: 0 };
  }
  const _bcam = new THREE.Vector3();
  S.update = (dt, camWorld) => {
    DET.org.value.setFromMatrixPosition(group.matrixWorld);
    /* the beacon: big and warm down the bore, gone by the time you are at
     * the rail. NEAR is where the candles themselves start to read. */
    if (S.beacon && camWorld) {
      group.worldToLocal(_bcam.copy(camWorld));
      const d = Math.hypot(_bcam.x - S.beacon.position.x, _bcam.z - S.beacon.position.z);
      const FAR = 62, NEAR = 15;
      const k = Math.max(0, Math.min(1, (d - NEAR) / (FAR - NEAR)));
      const e = k * k * (3 - 2 * k);
      S.beacon.material.opacity = 0.80 * e;
      const w = 1.1 + 5.4 * e;
      S.beacon.scale.set(w, w * 0.92, 1);
      S.beacon.visible = e > 0.01;
    }
    /* AND ITS LIGHT ON THE WATER (2026-12-14, the owner: "THE REFLECTION SHOULD LOOK BETTER"). The water is a near-mirror with nothing
     * to mirror — no picture of the place behind it — so all it showed was the lamps' hard specular streak. The beacon is the one
     * bright thing down the bore: its image in the water is where your eye's ray to the beacon mirrored under the surface crosses
     * it, and there a long, broken, rippling column of its glow is laid, as a light on black water is seen. */
    if (S.beacon && S.water && camWorld) {
      let R = S.beaconRefl;
      if (!R) {
        const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(64, 256);
        let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        const bands = []; for (let y = 0; y < 256; y++) bands.push(0.35 + 0.65 * Math.pow(rnd(), 0.6));
        for (let y = 0; y < 256; y++) { const v = y / 255, ay = Math.exp(-Math.pow((v - 0.22) / 0.3, 2)) * (v < 0.22 ? Math.exp(-Math.pow((v - 0.22) / 0.09, 2)) / Math.exp(-Math.pow((v - 0.22) / 0.3, 2)) : 1);
          const wob = Math.sin(y * 0.9) * 3 + Math.sin(y * 0.31) * 2;
          for (let xx = 0; xx < 64; xx++) { const u = (xx - 32 - wob) / 32, ax = Math.exp(-u * u * (5 + 9 * v)); const a = ax * ay * bands[y] * (0.6 + 0.4 * Math.abs(Math.sin(y * 0.55 + xx * 0.08)));
            const o = (y * 64 + xx) * 4; im.data[o] = 255; im.data[o + 1] = 200; im.data[o + 2] = 130; im.data[o + 3] = Math.round(255 * Math.min(1, a)); } }
        x.putImageData(im, 0, 0);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
        /* (flat ON the water, long toward you — a sprite facing the eye stood behind the nearer water and was hidden below its
         * middle; lying in the surface, perspective draws it as the column a light makes on black water) */
        const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
        R = S.beaconRefl = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: 0xffa860, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }));
        R.renderOrder = 4; R.frustumCulled = false; R.userData.t = 0; group.add(R);
      }
      const W = S.water, B = S.beacon.position, my = 2 * W.y - B.y, cy = _bcam.y;
      const t = (cy - W.y) / Math.max(1e-4, cy - my), px = _bcam.x + (B.x - _bcam.x) * t, pz = _bcam.z + (B.z - _bcam.z) * t;
      const on = S.beacon.visible && cy > W.y + 0.05 && t > 0 && t < 1 && px > W.x0 - 0.5 && px < W.x1 + 0.5 && pz > W.z0 - 0.5 && pz < W.z1 + 0.5;
      R.visible = on;
      if (on) { R.userData.t += dt; const T = R.userData.t;
        const dx = _bcam.x - px, dz = _bcam.z - pz, dd = Math.hypot(dx, dz) || 1, ux = dx / dd, uz = dz / dd;
        const len = Math.min(26, 2.5 + dd * 0.55), wid = S.beacon.scale.x * (0.36 + 0.03 * Math.sin(T * 2.3));
        R.position.set(px + ux * len * 0.28, W.y + 0.012, pz + uz * len * 0.28);
        R.rotation.set(0, Math.atan2(ux, uz), 0);
        R.scale.set(wid, 1, len);
        R.material.opacity = S.beacon.material.opacity * (0.7 + 0.12 * Math.sin(T * 3.1) + 0.07 * Math.sin(T * 7.7));
        R.material.map.offset.x = 0.012 * Math.sin(T * 1.9); }
    }
    if (S.motes) {
      const M = S.motes; M.t += dt;
      const p = M.pos, b = M.base, s = M.seed, t = M.t;
      for (let k = 0; k < s.length; k++) {
        const q = s[k];
        p[k * 3] = b[k * 3] + Math.sin(t * 0.21 + q) * 0.22;
        p[k * 3 + 1] = b[k * 3 + 1] + Math.sin(t * 0.13 + q * 1.7) * 0.16 - ((t * 0.02 + q) % 1.0) * 0.4;
        p[k * 3 + 2] = b[k * 3 + 2] + Math.cos(t * 0.17 + q * 0.6) * 0.22;
      }
      M.pts.geometry.attributes.position.needsUpdate = true;
    }
    // the candles
    if (CANDLES.mat) CANDLES.mat.uniforms.uFlameT.value += dt;
    if (CANDLES.halo) CANDLES.halo.uniforms.uFlameT.value += dt;   // a flame and its own glow breathe together
    // the bulbs gutter, each on its own count
    const tt = performance.now() * 0.001;
    for (let k = 0; k < S.bulbs.length; k++) {
      const m = S.bulbs[k].material;
      const f = 0.55 + 0.45 * Math.max(0, Math.sin(tt * 7.3 + k * 1.9) * Math.sin(tt * 2.1 + k * 0.7) + 0.6);
      m.emissiveIntensity = (m.name === 'ampoule' ? 0.9 : 1.6) * f;
    }
  };
  S.clearBench = (n) => {
    const b = S.benches[n]; const w = S.church && S.church.walk;
    if (!b || !b.box || !w) return;
    const [x0, , z0, x1, , z1] = b.box;
    // (the box is in the undercroft's frame and the grid in the church's, `w.off` apart — 94 m: without it a broken pew's cells were
    // never cleared and its footprint stood in the nave, 2026-11-28)
    const ox = (w.off && w.off.x) || 0, oz = (w.off && w.off.z) || 0;
    const i0 = Math.floor((x0 - ox - 0.1 - w.x0) / w.cell), i1 = Math.floor((x1 - ox + 0.1 - w.x0) / w.cell);
    const j0 = Math.floor((z0 - oz - 0.1 - w.z0) / w.cell), j1 = Math.floor((z1 - oz + 0.1 - w.z0) / w.cell);
    for (let j = Math.max(0, j0); j <= Math.min(w.gh - 1, j1); j++) {
      for (let i = Math.max(0, i0); i <= Math.min(w.gw - 1, i1); i++) {
        w.floor[j][i] = w.floor0[j][i];
        w.solid[j][i] = 0;
      }
    }
  };
  return group;
}
