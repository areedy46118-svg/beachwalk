/* THE CASTLE'S BLOOD, DRAWN ONCE (2026-12-11, the owner: "make the castle blood near the strong knight more natural and real all different
 * have it all over the walls too", with a still of red ink splatters as the look). 64 marks in an 8x8 atlas of 256 px cells, no two alike,
 * baked to `assets/blood-atlas.webp` by `tools/bloodatlas.js` (the game only loads the picture: drawing it cost 0.6 s at 1024).
 * Each mark is a soft field drawn with the canvas (lobes, crown spikes, tailed drops, strokes, prints), cut per pixel by noise into a ragged
 * edge, coloured by how thick it lies (deep where thick, dried dark at the rim, a wet glint), its age its own.
 *   cells  0-15 splats (a body of it, a crown of spikes, drops flung round, like the owner's picture)
 *         16-23 pools        24-31 thrown spatter (one way)     32-35 cast off a swung blade
 *         36-41 drags (along v)   42-44 a boot's prints (along v)   45-47 hands (along v; slid down, on a wall)
 *         48-59 up a wall and run (upright)   60-63 old stains */
window.__bloodAtlas = function (W = 2048) {
  const mul = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const N = 8, C = W / N, k = C / 256, cv = document.createElement('canvas'); cv.width = cv.height = W;
  const g = cv.getContext('2d'), r = mul(0xb100d3);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, W);
  const blob = (x, y, rad, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.55, `rgba(255,255,255,${a * 0.75})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill(); };
  const ell = (x, y, rx, ry, ang, a = 1) => { g.save(); g.translate(x, y); g.rotate(ang); g.scale(1, ry / rx); blob(0, 0, rx, a); g.restore(); };
  const lobes = (x, y, R0, a = 0.85, n = 6 + ((r() * 6) | 0)) => { for (let i = 0; i < n; i++) { const t = r() * 6.283, d = R0 * (0.15 + r() * 0.6); ell(x + Math.cos(t) * d, y + Math.sin(t) * d, R0 * (0.3 + r() * 0.5), R0 * (0.2 + r() * 0.38), r() * 3.14, a); } };
  const drop = (x, y, ang, len, wid, a = 1) => {
    ell(x, y, wid * 1.2, wid, ang, a);
    g.save(); g.translate(x, y); g.rotate(ang); g.filter = 'blur(0.6px)'; g.fillStyle = `rgba(255,255,255,${a * 0.95})`;
    g.beginPath(); g.moveTo(wid * 0.5, -wid * 0.85); g.quadraticCurveTo(-len * 0.35, -wid * 0.3, -len, 0); g.quadraticCurveTo(-len * 0.35, wid * 0.3, wid * 0.5, wid * 0.85); g.fill(); g.restore(); g.filter = 'none';
  };
  const spike = (x, y, a, L, w0) => {   // a tapered finger of it thrown out from the body, ending in a bead or not
    g.save(); g.translate(x, y); g.rotate(a); g.filter = 'blur(0.8px)'; g.fillStyle = 'rgba(255,255,255,0.95)';
    const bend = (r() - 0.5) * L * 0.25;
    g.beginPath(); g.moveTo(0, -w0); g.quadraticCurveTo(L * 0.5, -w0 * 0.45 + bend, L, bend * 0.6); g.quadraticCurveTo(L * 0.5, w0 * 0.45 + bend, 0, w0); g.fill(); g.restore(); g.filter = 'none';
    if (r() < 0.55) { const bx = x + Math.cos(a) * L * (1.02 + r() * 0.12), by = y + Math.sin(a) * L * (1.02 + r() * 0.12); blob(bx, by, w0 * (0.5 + r() * 0.6), 1); }
  };
  const ring = (cx, cy, R0, n, dmin, dmax, smin, smax) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = R0 * (dmin + Math.pow(r(), 0.8) * (dmax - dmin)), s = smin + Math.pow(r(), 2.2) * (smax - smin);
    if (r() < 0.3) drop(cx + Math.cos(a) * d, cy + Math.sin(a) * d, a + Math.PI, s * (2 + r() * 3), s, 0.95); else blob(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, 1); } };
  const kind = [], age = [];
  for (let c = 0; c < N * N; c++) {
    const ox = (c % N) * C, oy = Math.floor(c / N) * C, cx = ox + C / 2, cy = oy + C / 2;
    g.save(); g.beginPath(); g.rect(ox + 3, oy + 3, C - 6, C - 6); g.clip(); g.translate(ox, oy); g.scale(k, k); g.translate(-ox / k + ox / k, 0);
    g.restore(); g.save(); g.beginPath(); g.rect(ox + 3, oy + 3, C - 6, C - 6); g.clip(); g.globalCompositeOperation = 'lighter';
    // (all drawn in a 256-px cell's numbers, `k` up to the real one)
    const X = (v) => ox + v * k, Y = (v) => oy + v * k, S = (v) => v * k;
    const mx = X(128 + (r() - 0.5) * 30), my = Y(128 + (r() - 0.5) * 30);
    let kd = 'splat';
    if (c < 16) {                                     // SPLATS: a body, a crown of spikes, drops flung round — every one its own size and temper
      const R0 = S(22 + r() * 30), ns = 5 + ((r() * 12) | 0);
      lobes(mx, my, R0, 0.9, 5 + ((r() * 7) | 0));
      for (let i = 0; i < ns; i++) { const a = r() * 6.283; spike(mx + Math.cos(a) * R0 * 0.55, my + Math.sin(a) * R0 * 0.55, a, R0 * (0.5 + Math.pow(r(), 1.5) * 1.6), S(2 + r() * 5)); }
      ring(mx, my, R0, 20 + ((r() * 50) | 0), 1.2, 3.6, S(1), S(3 + r() * 6));
      if (r() < 0.5) lobes(mx + (r() - 0.5) * R0 * 2.4, my + (r() - 0.5) * R0 * 2.4, R0 * (0.3 + r() * 0.3), 0.85, 4);   // (a second, smaller)
    } else if (c < 24) {                              // POOLS: lobes run together, a bent run or two off the edge, drops round it
      const R0 = S(30 + r() * 26); lobes(mx, my, R0, 0.8, 7 + ((r() * 6) | 0));
      for (let i = 0; i < 1 + r() * 3; i++) { const a = r() * 6.283; spike(mx + Math.cos(a) * R0 * 0.6, my + Math.sin(a) * R0 * 0.6, a, R0 * (0.4 + r() * 0.6), S(4 + r() * 4)); }
      ring(mx, my, R0, 8 + ((r() * 14) | 0), 1.3, 2.4, S(1.5), S(5));
      kd = 'pool';
    } else if (c < 32) {                              // THROWN: one way, the strike's own splat, fingers and tailed drops further out
      const dir = r() * 6.283, sx = mx - Math.cos(dir) * S(55), sy = my - Math.sin(dir) * S(55);
      lobes(sx, sy, S(16 + r() * 14), 0.85);
      for (let i = 0; i < 6 + r() * 8; i++) { const a = dir + (r() - 0.5) * 1.1; spike(sx, sy, a, S(20 + r() * 45), S(2 + r() * 3.5)); }
      for (let i = 0; i < 40 + r() * 50; i++) { const a = dir + (r() - 0.5) * (0.4 + r() * 1.0), d = S(30) + Math.pow(r(), 0.7) * S(150), w = Math.max(S(1.4), (S(5.5) - d * 0.028) * (0.6 + r() * 0.8));
        drop(sx + Math.cos(a) * d, sy + Math.sin(a) * d, a + Math.PI, w * (2 + d / k * 0.05), w, 0.95); }
      kd = 'spat';
    } else if (c < 36) {                              // CAST OFF: an arc of drops off a swung blade, big to small
      const R1 = S(80 + r() * 30), a0 = r() * 6.283, span = 1.4 + r() * 1.0, n = 18 + ((r() * 14) | 0), cx2 = X(128 - Math.cos(a0 + span / 2) * 40), cy2 = Y(128 - Math.sin(a0 + span / 2) * 40);
      for (let i = 0; i < n; i++) { const t = i / (n - 1), a = a0 + span * t, wv = S(5.5) * (1 - t) + S(1.2); drop(cx2 + Math.cos(a) * R1, cy2 + Math.sin(a) * R1, a + Math.PI / 2, wv * 3.5, wv, 0.95);
        if (r() < 0.3) blob(cx2 + Math.cos(a) * R1 + (r() - 0.5) * S(14), cy2 + Math.sin(a) * R1 + (r() - 0.5) * S(14), S(1 + r() * 2), 1); }
      kd = 'spat';
    } else if (c < 42) {                              // DRAGS (along v): where he lay, then the smear thinning, the cloth combing it, gaps as it runs out
      const y0 = Y(34), L = S(200 - r() * 40), ph = r() * 6.283, wob = S(6 + r() * 12), W0 = S(40 + r() * 30);
      lobes(X(128), y0, S(28), 0.9);
      const lt = [], rt = [];
      for (let y = 0; y <= L; y += S(4)) { const q = y / L, wv = W0 * Math.pow(1 - q, 0.55) * (0.8 + 0.4 * Math.sin(y / k * 0.07 + ph * 2)) + S(5), x = X(128) + Math.sin(y / k * 0.025 + ph) * wob;
        lt.push([x - wv / 2 + (r() - 0.5) * S(3), y0 + y]); rt.push([x + wv / 2 + (r() - 0.5) * S(3), y0 + y]); }
      const gr = g.createLinearGradient(0, y0, 0, y0 + L); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0.25)');
      g.fillStyle = gr; g.filter = 'blur(1px)'; g.beginPath(); lt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = rt.length - 1; i >= 0; i--) g.lineTo(rt[i][0], rt[i][1]); g.closePath(); g.fill(); g.filter = 'none';
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 12; i++) { const u = (r() - 0.5) * W0 * 0.9; g.strokeStyle = `rgba(0,0,0,${0.3 + r() * 0.4})`; g.lineWidth = S(1 + r() * 2.5); g.beginPath();
        for (let y = 0; y < L; y += S(6)) { const x = X(128) + Math.sin(y / k * 0.025 + ph) * wob + u * Math.pow(1 - y / L, 0.55); if (y === 0) g.moveTo(x, y0 + y); else g.lineTo(x, y0 + y); } g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,0.9)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(X(128 + (r() - 0.5) * 30), y0 + L * (0.4 + r() * 0.6), S(10 + r() * 20), S(4 + r() * 10), 0, 0, 6.283); g.fill(); }
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) blob(X(128 + (r() - 0.5) * 70), y0 + r() * L, S(1.5 + r() * 3.5), 0.9);
      kd = 'drag';
    } else if (c < 45) {                              // A BOOT'S PRINTS (along v), the blood leaving the sole
      const n = 3 + ((r() * 2) | 0), st = S(56 + r() * 10);
      for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, x = X(128) + sd * S(20), y = Y(222) - i * st, a = 0.95 - i * 0.18;
        g.save(); g.translate(x, y); g.rotate(sd * 0.07 + (r() - 0.5) * 0.12); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${a})`; g.filter = 'blur(1px)';
        g.beginPath(); g.ellipse(0, -S(12), S(15), S(24), 0, 0, 6.283); g.fill(); g.beginPath(); g.ellipse(0, S(24), S(12), S(12), 0, 0, 6.283); g.fill();
        g.filter = 'none'; g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,0.85)';
        for (let t = -S(30); t < S(36); t += S(7)) g.fillRect(-S(16), t, S(32), S(2.5));
        if (i > 0) for (let q = 0; q < 4 + i * 5; q++) { g.beginPath(); g.arc((r() - 0.5) * S(26), (r() - 0.5) * S(60), S(3 + r() * 6), 0, 6.283); g.fill(); }
        g.restore(); g.globalCompositeOperation = 'lighter'; }
      kd = 'prints';
    } else if (c < 48) {                              // HANDS (along v): palms and fingers, slid
      for (let i = 0; i < 1 + ((r() * 3) | 0); i++) { const x = X(80 + i * 48 + (r() - 0.5) * 20), y = Y(70 + (r() - 0.5) * 30), a = 0.9 - i * 0.1;
        g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.5); g.scale(k * 1.4, k * 1.4); g.fillStyle = `rgba(255,255,255,${a})`; g.filter = 'blur(1.5px)';
        g.beginPath(); g.ellipse(0, 10, 14, 17, 0, 0, 6.283); g.fill();
        for (let f = 0; f < 4; f++) { g.beginPath(); g.ellipse(-10 + f * 7, -14 - (f === 1 || f === 2 ? 5 : 0), 3, 11, 0, 0, 6.283); g.fill(); }
        g.beginPath(); g.ellipse(17, 4, 3.5, 9, -0.9, 0, 6.283); g.fill();
        g.strokeStyle = `rgba(255,255,255,${a * 0.6})`; g.lineWidth = 3; for (let f = 0; f < 5; f++) { g.beginPath(); g.moveTo(-11 + f * 6, 18); g.lineTo(-11 + f * 6 + (r() - 0.5) * 6, 40 + r() * 60); g.stroke(); }
        g.restore(); g.filter = 'none'; }
      kd = 'hand';
    } else if (c < 60) {                              // UP A WALL: a splat struck there, and the runs down from it, each to its bead
      const bx = X(128 + (r() - 0.5) * 40), by = Y(60 + r() * 40), R0 = S(18 + r() * 22);
      lobes(bx, by, R0, 0.85);
      for (let i = 0; i < 4 + r() * 10; i++) { const a = r() * 6.283; spike(bx + Math.cos(a) * R0 * 0.5, by + Math.sin(a) * R0 * 0.5, a, R0 * (0.5 + r() * 1.3), S(1.5 + r() * 3.5)); }
      ring(bx, by, R0, 15 + ((r() * 30) | 0), 1.3, 3.4, S(1), S(4));
      for (let i = 0; i < 3 + r() * 9; i++) { const x = bx + (r() - 0.5) * R0 * 1.6, y0 = by + (r() - 0.2) * R0 * 0.6, Lr = S(30) + r() * (Y(250) - y0 - S(30)), wv = S(1.6 + r() * 3.4);
        g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = wv; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + (r() - 0.5) * S(4), y0 + Lr * 0.3, x + (r() - 0.5) * S(5), y0 + Lr * 0.7, x + (r() - 0.5) * S(4), y0 + Lr); g.stroke(); blob(x, y0 + Lr, wv * 1.4, 1); }
      kd = 'drip';
    } else {                                          // OLD: broad, faint, gone brown
      lobes(mx, my, S(45 + r() * 25), 0.5, 8);
      ring(mx, my, S(40), 10, 1.2, 2.4, S(2), S(6));
      kd = 'old';
    }
    kind.push(kd); age.push(kd === 'old' ? 1 : r() * 0.6);
    g.restore();
  }
  // every pixel: the field cut by noise into a ragged edge, coloured by how thick it lies and how old it is
  const im = g.getImageData(0, 0, W, W), D = im.data, NS = 256, nz = new Float32Array(NS * NS), nz2 = new Float32Array(NS * NS);
  const lat = (s, sd) => { const rr = mul(sd), L = new Float32Array(s * s); for (let i = 0; i < L.length; i++) L[i] = rr(); return L; };
  const octs = [[8, 0.5, lat(8, 11)], [16, 0.25, lat(16, 12)], [32, 0.15, lat(32, 13)], [64, 0.1, lat(64, 14)]];
  for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) {
    let v = 0;
    for (const [s, wgt, L] of octs) { const fx = x / NS * s, fy = y / NS * s, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = L[(iy % s) * s + ix % s], b2 = L[(iy % s) * s + (ix + 1) % s], c2 = L[((iy + 1) % s) * s + ix % s], d = L[((iy + 1) % s) * s + (ix + 1) % s];
      v += wgt * ((a + (b2 - a) * sx) + ((c2 + (d - c2) * sx) - (a + (b2 - a) * sx)) * sy); }
    nz[y * NS + x] = v; nz2[((y * 7) % NS) * NS + ((x * 5 + 31) % NS)] = v;
  }
  const ss = (a, b2, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b2 - a))); return t * t * (3 - 2 * t); };
  const sc = Math.max(1, Math.round(k));
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, f = D[i] / 255; if (f < 0.04) { D[i + 3] = 0; continue; }
    const ci = Math.floor(y / C) * N + Math.floor(x / C), kk = kind[ci], ag = age[ci];
    const n = nz[((y / sc) & 255) * NS + ((x / sc) & 255)], n2 = nz2[(((y * 3) / sc) & 255) * NS + (((x * 3) / sc) & 255)];
    const v = f + (n - 0.5) * (kk === 'drag' || kk === 'old' ? 0.55 : 0.3);
    const al = ss(0.4, 0.46, v), th = ss(0.46, 0.85, v), rim = 1 - ss(0.46, 0.55, v);
    let R = (96 + 40 * th) * (1 - ag * 0.35), G = 8 + 5 * th, B = 9 + 5 * th;          // deep red where it lies thick; older, darker
    R = R * (1 - rim * 0.45) + 34 * rim * 0.45; G = G * (1 - rim * 0.45) + 9 * rim * 0.45;   // the rim dried dark, browner
    R *= 0.86 + n2 * 0.28;
    let A = al * (0.8 + 0.18 * th + 0.1 * rim);
    if (kk === 'old') { R = 66 + 20 * n2; G = 26 + 8 * n2; B = 14; A *= 0.5; }
    else if (kk === 'drag' || kk === 'prints' || kk === 'hand') A *= 0.8 + 0.2 * n2;
    else if ((kk === 'pool' || kk === 'splat') && th > 0.6 && n2 > 0.72) { const gl = (n2 - 0.72) * 3 * (1 - ag); R += 70 * gl; G += 22 * gl; B += 22 * gl; }   // (a wet glint)
    D[i] = Math.min(255, R); D[i + 1] = Math.min(255, G); D[i + 2] = Math.min(255, B); D[i + 3] = Math.min(255, A * 255);
  }
  g.putImageData(im, 0, 0);
  return cv;
};
