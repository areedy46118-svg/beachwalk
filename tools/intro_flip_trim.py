#!/usr/bin/env python3
"""THE SKETCHBOOK'S FLIPS, TRIMMED AGAIN (2026-12-07, the owner: "clean up the trims on the start cutscene"). Two things
`intro_book_clean.py` left on the shipped left sheets, both on the paper, never on his hand:
  * THE BLOCK AT THE BOOK'S RIGHT CORNER: where the book reaches the clip's right border the packer carried the border's last
    column on out to the canvas edge (edge replication), so the book's slanting right end stopped slanting and ended in a pale
    slab with a straight upright cut (65-66 s in the game). The replicated run is found (columns at the right whose opaque rows
    stay the same), and the book's own top and bottom edges, measured just inside it, are carried on across it: the corner
    tapers the way the book does.
  * LUMPS OFF THE RAISED PAGE'S TOP EDGE: white blobs and nubs standing over the page's top line (180, 184, 186, 187, 191 ...).
    The top line is fitted (Theil-Sen over the columns' first opaque row, the middle of the page) and paper-coloured pixels more
    than `TOL` over it go — not skin, nothing near his hand, and only in pieces small beside the page; then specks apart.
    /usr/bin/python3 -E tools/intro_flip_trim.py [preview_dir [frames]]   (with a dir: before/after sheet there, nothing saved)"""
import sys, json, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd

PREV = sys.argv[1] if len(sys.argv) > 1 else None
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else None
M = json.load(open('assets/intro/cut.json')); L = M['L']; F = L['frames']; K = L['k']
CW = int(round(L['canvas'][0] * K))
TOL = 5
sheets, dirty, stats = {}, set(), []


def sheet(i):
    if i not in sheets: sheets[i] = np.asarray(Image.open(f'assets/intro/left-{i}.webp').convert('RGBA')).copy()
    return sheets[i]


def masks(fr):
    rgb, a = fr[..., :3], fr[..., 3]
    hsv = cv2.cvtColor(np.ascontiguousarray(rgb), cv2.COLOR_RGB2HSV); h, s, v = [hsv[..., i].astype(int) for i in range(3)]
    on = a > 30
    hand = on & ((h <= 12) | (h >= 168)) & (s >= 18) & (v > 60)
    lb, n = nd.label(hand)
    if n: sz = nd.sum(hand, lb, range(1, n + 1)); hand = np.isin(lb, [i + 1 for i in range(n) if sz[i] > 400])
    sleeve = on & (v < 90) & (s < 60)
    paper = on & (s < 40) & (v > 150) & ~hand
    return on, hand, sleeve, paper


def right_corner(fr, dx):
    """the replicated run at the canvas's right border, given the book's slant"""
    a = fr[..., 3]; W = a.shape[1]
    xr = CW - 1 - dx                                    # (the canvas's right edge, in this frame's own pixels)
    if xr >= W or xr < 60: return 0
    def span(x):
        ys = np.where(a[:, x] > 30)[0]
        return (ys.min(), ys.max()) if len(ys) else None
    s0 = span(xr)
    if not s0: return 0
    x0 = xr
    while x0 - 1 > xr - 80:
        s = span(x0 - 1)
        if not s or abs(s[0] - s0[0]) > 1 or abs(s[1] - s0[1]) > 6: break   # (its top holds to a pixel; its bottom wobbles a few)
        x0 -= 1
    if xr - x0 < 3: return 0
    xs = [x for x in range(x0 - 26, x0 - 1) if span(x)]
    if len(xs) < 10: return 0
    tops = np.array([span(x)[0] for x in xs]); bots = np.array([span(x)[1] for x in xs])
    kt = np.polyfit(xs, tops, 1)[0]; kb = np.polyfit(xs, bots, 1)[0]
    on, hand, sleeve, paper = masks(fr)
    t0, b0 = s0
    if paper[t0:b0 + 1, x0:xr + 1].mean() < 0.5: return 0   # (only the book's paper: his arm is carried past its edges on purpose)
    n = 0
    for x in range(x0, xr + 1):
        yt = t0 + kt * (x - x0); yb = b0 + kb * (x - x0)
        col = fr[:, x, 3]
        cut = np.ones(col.shape, bool); lo, hi = int(np.ceil(yt)), int(np.floor(yb))
        if hi >= lo: cut[lo:hi + 1] = False
        n += int((col[cut] > 0).sum()); col[cut] = 0
        # (a soft edge on the new slant: half a pixel either side)
        if 0 <= lo - 1 < len(col) and hi >= lo: col[lo] = col[lo] // 2
        if 0 <= hi + 1 < len(col) and hi >= lo: col[hi] = col[hi] // 2
    return n


def theil_sen(xs, ys):
    idx = np.random.default_rng(1).choice(len(xs), size=(min(4000, len(xs) * 4), 2))
    dx = xs[idx[:, 0]] - xs[idx[:, 1]]; ok = dx != 0
    k = np.median((ys[idx[ok, 0]] - ys[idx[ok, 1]]) / dx[ok])
    return k, np.median(ys - k * xs)


def top_lumps(fr):
    on, hand, sleeve, paper = masks(fr)
    a = fr[..., 3]; H, W = a.shape
    cols = np.where(on.any(0))[0]
    if len(cols) < 100: return 0
    first = np.array([np.argmax(on[:, x]) for x in cols])
    # the page's top line: the middle 60 % of the columns whose first row is paper
    pap = np.array([paper[first[i], x] for i, x in enumerate(cols)])
    lo, hi = np.percentile(cols, 20), np.percentile(cols, 80)
    sel = pap & (cols >= lo) & (cols <= hi)
    if sel.sum() < 60: return 0
    k, b = theil_sen(cols[sel].astype(float), first[sel].astype(float))
    resid = np.abs(first[sel] - (k * cols[sel] + b))
    if np.median(resid) > 3: return 0                         # (no straight top: a page mid-turn, curled)
    yy, xx = np.mgrid[0:H, 0:W]
    over = paper & (yy < k * xx + b - TOL); outside = yy < k * xx + b - 1
    # and past the page's right edge near its top (187's diamond sat on the corner): that edge fitted over the rows 60-250
    # under the top line, the lumps looked for in the 70 rows round the corner
    ytop = int(max(0, np.min(k * cols + b)))
    rows = np.arange(ytop + 60, min(H, ytop + 250))
    last = np.array([np.where(on[y])[0].max() if on[y].any() else -1 for y in rows])
    okr = (last >= 0) & np.array([paper[y, x] if x >= 0 else False for y, x in zip(rows, last)])
    if okr.sum() > 60:
        kr, br = theil_sen(rows[okr].astype(float), last[okr].astype(float))
        if np.median(np.abs(last[okr] - (kr * rows[okr] + br))) <= 3:
            over |= paper & (xx > kr * yy + br + TOL) & (yy < ytop + 70); outside |= (xx > kr * yy + br + 1) & (yy < ytop + 70)
    nearhand = nd.binary_dilation(hand | sleeve, iterations=14)
    over &= ~nearhand
    lb, n = nd.label(over)
    if not n: return 0
    total = on.sum(); cut = 0
    for i in range(1, n + 1):
        c = lb == i; m = c.sum()
        if m < 0.02 * total:
            grow = nd.binary_dilation(c, iterations=2) & on & ~hand & ~nearhand & outside
            a[grow] = 0; cut += int(grow.sum())
    return cut


def specks(fr):
    """pieces apart from the book and him — told apart after a small opening, since a faint pixel or two of alpha joined the
    diamond off 187's page to it"""
    a = fr[..., 3]; on = a > 30
    core = nd.binary_opening(on, iterations=2)
    lb, n = nd.label(core)
    if n < 2: return 0
    sz = nd.sum(core, lb, range(1, n + 1)); big = sz.max()
    small = np.isin(lb, [i + 1 for i in range(n) if sz[i] < 0.004 * big])
    keep = nd.binary_dilation(np.isin(lb, [i + 1 for i in range(n) if sz[i] >= 0.004 * big]), iterations=3)
    rm = nd.binary_dilation(small, iterations=3) & on & ~keep
    c = int((a[rm] > 0).sum()); a[rm] = 0
    return c


keys = ONLY or [k for k in F if F[k] and not isinstance(F[k], str) and ((k.isdigit() and 119 <= int(k) <= 245) or k.startswith('b'))]
prev = []
for k in keys:
    r = F[k]
    if isinstance(r, str): continue
    x, y, w, hh, dx, dy, sh = r
    cur = sheet(sh)[y:y + hh, x:x + w]
    new = cur.copy()
    c1 = right_corner(new, dx); c2 = top_lumps(new); c3 = specks(new)
    if c1 or c2 or c3: stats.append(f'{k}: corner {c1} lumps {c2} specks {c3}')
    if PREV:
        if c1 or c2 or c3: prev.append((k, cur.copy(), new))
        continue
    if c1 or c2 or c3: sheet(sh)[y:y + hh, x:x + w] = new; dirty.add(sh)
print('\n'.join(stats)); print(len(stats), 'frames changed')
if PREV:
    tiles = []
    for k, cur, new in prev[:40]:
        t = []
        for im in (cur, new):
            bg = np.zeros(im.shape[:2] + (3,), np.float32); bg[:] = (255, 0, 255); al = im[..., 3:4] / 255
            t.append((bg * (1 - al) + im[..., :3] * al).astype(np.uint8))
        im = np.concatenate(t, 1); cv2.putText(im, k, (6, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 0), 2)
        tiles.append(cv2.resize(im, (im.shape[1] // 3, im.shape[0] // 3), interpolation=cv2.INTER_AREA))
    wmax = max(t.shape[1] for t in tiles); hmax = max(t.shape[0] for t in tiles)
    tiles = [np.pad(t, ((0, hmax - t.shape[0]), (0, wmax - t.shape[1] + 4), (0, 0))) for t in tiles]
    rows = [np.concatenate(tiles[i:i + 4] + [np.zeros_like(tiles[0])] * (4 - len(tiles[i:i + 4])), 1) for i in range(0, len(tiles), 4)]
    Image.fromarray(np.concatenate(rows, 0)).save(f'{PREV}/fliptrim.jpg', quality=85); print('preview', f'{PREV}/fliptrim.jpg'); sys.exit(0)
for i in sorted(dirty):
    Image.fromarray(sheets[i]).save(f'assets/intro/left-{i}.webp', 'WEBP', quality=84, method=6, alpha_quality=90)   # (intro_book_clean.py's settings)
    print('left', i, 'resaved')
