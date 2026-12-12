#!/usr/bin/env python3
"""The strong knight's slam crater, from a photographed broken pavement (2026-12-11, the owner: "the slam marks he leaves in the ground
look way too fake and ai generated find one from the internet if u cant make it better").

Source: ambientCG "Tiles130" (CC0, https://ambientcg.com/view?id=Tiles130), its 1K-JPG maps: Color, Displacement, NormalGL, AO.
    python3 -I tools/make_stk_crater.py <folder with the Tiles130_1K-JPG_*.jpg maps>
writes assets/stk-crater.webp (the decal: RGB + alpha) and assets/stk-crater-n.webp (its normal map), 512 x 512.

The slabs' own gaps (low in the height map) are what shows of the cracks — the paving under the decal shows through the slab faces,
shaded a little as if lifted — and the middle is crushed, darkest; the edge goes where whole slabs end (the gaps carry further out than
the faces), so the broken ground has the photograph's edges and no drawn ring.
"""
import sys, math, os
from PIL import Image, ImageFilter
src = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
N = 512
def load(n, mode):
    im = Image.open(os.path.join(src, 'Tiles130_1K-JPG_%s.jpg' % n)).convert(mode)
    # the most broken square of it: the left half's middle (the photograph is 2:1)
    w, h = im.size
    return im.crop((int(w * 0.04), 0, int(w * 0.04) + h, h)).resize((N, N), Image.LANCZOS)
col, disp, nor, ao = load('Color', 'RGB'), load('Displacement', 'L'), load('NormalGL', 'RGB'), load('AmbientOcclusion', 'L')
blur = disp.filter(ImageFilter.GaussianBlur(24))          # (low-frequency: which way the edge wanders)
C, D, B, A, Nn = col.load(), disp.load(), blur.load(), ao.load(), nor.load()
out = Image.new('RGBA', (N, N)); O = out.load()
nout = Image.new('RGB', (N, N)); NO = nout.load()
def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
for y in range(N):
    for x in range(N):
        dx, dy = (x - N / 2) / (N / 2), (y - N / 2) / (N / 2)
        r = math.hypot(dx, dy)
        wob = (B[x, y] / 255.0 - 0.5) * 0.35
        rr = r + wob
        d = D[x, y] / 255.0
        gap = max(ss(0.58, 0.42, d), ss(0.80, 0.62, A[x, y] / 255.0))   # 1 in the gaps between slabs (low in the height, dark in the AO)
        lum = sum(C[x, y]) / (3 * 255.0)
        occ = A[x, y] / 255.0
        core = ss(0.20, 0.05, rr)                            # the crushed middle
        far = ss(0.95, 0.55, rr)                             # how far the cracks carry
        face = ss(0.70, 0.35, rr)                            # the slabs' faces shaded nearer in
        a = max(core * 0.92, gap * far * 0.97, face * (1 - gap) * 0.32)
        # colour: cold grey stone (the court's), the gaps near black, the middle crushed dark with the photograph's grit
        g = 0.08 + 0.52 * lum
        rgb = [g * 0.86, g * 0.88, g * 0.95]
        dark = max(gap * 0.88, core * 0.55)
        rgb = [c * (1 - dark) * (0.55 + 0.45 * occ) for c in rgb]
        O[x, y] = tuple(int(max(0, min(255, c * 255))) for c in rgb) + (int(a * 255),)
        # the normal: the photograph's, flattened where the decal fades
        n = Nn[x, y]; k = max(a, 0.0)
        NO[x, y] = tuple(int(128 + (v - 128) * k) if i < 2 else int(255 - (255 - v) * k) for i, v in enumerate(n))
out.save(os.path.join(root, 'stk-crater.webp'), 'WEBP', quality=88, method=6)
nout.save(os.path.join(root, 'stk-crater-n.webp'), 'WEBP', quality=88, method=6)
print('wrote', os.path.getsize(os.path.join(root, 'stk-crater.webp')), os.path.getsize(os.path.join(root, 'stk-crater-n.webp')))
