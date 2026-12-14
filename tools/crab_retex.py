#!/usr/bin/env python3
"""The crab's colour map, repainted toward artofmickey's own renders of CRAB 001 (2026-12-13, the owner: "can we texture that
first crab model so it looks better and have it like that in the log"). The scan's albedo in the file is a washed-out grey-beige;
his store renders show a red-brown shell with darker creases and pale speckles. This keeps the scan's own detail (its speckles,
its grain) and recolours it: the albedo's brightness through a brown ramp, a little of its own hue for variation, the creases
from the normal map's tilt darkened. The normal map is left alone; the roughness map is lifted (matte, as in his renders). Writes assets/crab.glb (gzipped, as before)
from the ORIGINAL (`--src`, default assets/crab.glb.orig if it is there). PIL only (no numpy on this machine).
    python3 tools/crab_retex.py --src <orig glb> [--out assets/crab.glb] [--preview dir]"""
import argparse, gzip, io, json, os, struct
from PIL import Image, ImageChops, ImageOps, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('--src', required=True); ap.add_argument('--out', default='assets/crab.glb'); ap.add_argument('--preview')
ap.add_argument('--size', type=int, default=2048)
ap.add_argument('--lift', type=float, default=1.0)                # (undoing dressCrab's reexpose 0.52 in the map: too dark — its map is its emissive too)                 # the game caps every map at TEX_CAP 2048 anyway
a = ap.parse_args()

raw = open(a.src, 'rb').read()
if raw[:2] == b'\x1f\x8b': raw = gzip.decompress(raw)
JL = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + JL]); B0 = 20 + JL + 8
BL = struct.unpack('<I', raw[20 + JL:24 + JL])[0]; BIN = bytearray(raw[B0:B0 + BL])
def img(n):
    bv = J['bufferViews'][J['images'][n]['bufferView']]; o = bv.get('byteOffset', 0)
    return Image.open(io.BytesIO(bytes(BIN[o:o + bv['byteLength']]))).convert('RGB')
names = [i.get('name', '') for i in J['images']]
ia, inn = next(i for i, n in enumerate(names) if 'Albedo' in n), next(i for i, n in enumerate(names) if 'Normal' in n)
S = a.size
A = img(ia).resize((S, S), Image.LANCZOS); N = img(inn).resize((S, S), Image.LANCZOS)

# brightness, stretched (the scan's is squeezed into its top third)
# (in two parts: the broad light of each part squeezed into a narrow band, so the legs — the scan's palest — stay brown with the
# shell; and the fine detail (its speckles, its grain) kept apart, to be painted as what it is)
L0 = A.convert('L'); BL = L0.filter(ImageFilter.GaussianBlur(S / 80))
base = ImageOps.autocontrast(BL, cutoff=(2, 1)).point(lambda v: int(70 + v * 0.36))
hp = ImageChops.subtract(L0, BL, 1, 128)                           # the fine detail about 128
L = ImageChops.add(base, hp.point(lambda v: max(0, int((v - 128) * 1.2 + 128))), 1, -128)
# (2026-12-13, round two — "it looks cheap": a flat brown. Now the shell as in his renders: an orange-brown with a darker, redder
# mottle, cream speckles standing out of it, dark pits, deep creases)
C = ImageOps.colorize(L, black=(36, 20, 12), mid=(132, 84, 56), white=(214, 172, 128), blackpoint=0, midpoint=120, whitepoint=255)
# the mottle: a slow, darker and redder wash over half of it, off the scan's own broad light at another scale
mot = ImageOps.autocontrast(L0.filter(ImageFilter.GaussianBlur(S / 40)), cutoff=3)
dark = ImageChops.multiply(C, Image.new('RGB', C.size, (172, 138, 122)))
C = Image.composite(C, dark, mot.point(lambda v: int(min(255, max(0, (v - 70) * 2.2)))))
# a little of the scan's own hue (its pinker and greyer patches), multiplied in
hue = ImageOps.autocontrast(A, cutoff=1)
C = Image.blend(C, ImageChops.multiply(C, hue).point(lambda v: min(255, int(v * 1.5))), 0.15)
# the speckles cream, the pits dark: off the fine detail alone
spk = hp.point(lambda v: int(min(255, max(0, (v - 136) * 9))))
pit = hp.point(lambda v: int(min(255, max(0, (118 - v) * 7))))
C = Image.composite(Image.new('RGB', C.size, (230, 204, 160)), C, spk)
C = Image.composite(Image.new('RGB', C.size, (46, 22, 14)), C, pit.point(lambda v: int(v * 0.8)))
# the creases: where the normal map tilts away from flat (its blue under ~0.92), darker, softened a touch
cav = N.split()[2].point(lambda v: 255 if v >= 238 else max(70, int(255 - (238 - v) * 2.8))).filter(ImageFilter.GaussianBlur(1.0))
C = ImageChops.multiply(C, Image.merge('RGB', (cav, cav, cav)))
if a.preview: os.makedirs(a.preview, exist_ok=True); C.resize((1024, 1024)).save(os.path.join(a.preview, 'albedo_target.png'))
# and darkened by the inverse of the lift the game draws it through (`dressCrab`: reexpose 0.52 — pow on the LINEAR colour), so
# on screen it comes out as painted above and not washed grey-pink: per channel, sRGB -> linear -> ^(1/g) -> sRGB
G = a.lift
def _inv(v):
    x = v / 255.0; lin = x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
    lin = lin ** (1.0 / G); y = lin * 12.92 if lin <= 0.0031308 else 1.055 * lin ** (1 / 2.4) - 0.055
    return int(round(max(0, min(1, y)) * 255))
LUT = [_inv(v) for v in range(256)]
C = C.point(LUT * 3)
buf = io.BytesIO(); C.save(buf, 'JPEG', quality=88, optimize=True); new = buf.getvalue()
# and the shell matte, as in his renders (it shone like wet plastic): roughness (glTF's green) lifted toward 1
ir = next(i for i, n in enumerate(names) if 'Rough' in n)
R0 = img(ir).resize((S, S), Image.LANCZOS).point(lambda v: int(150 + v * 0.41))
rb = io.BytesIO(); R0.save(rb, 'JPEG', quality=86, optimize=True); newR = rb.getvalue()
if a.preview:
    os.makedirs(a.preview, exist_ok=True); C.resize((1024, 1024)).save(os.path.join(a.preview, 'albedo_new.png'))

# lay the new map in: rebuild the binary chunk with that buffer view swapped, every later view moved along
bvA = J['images'][ia]['bufferView']; bvR = J['images'][ir]['bufferView']; V = J['bufferViews']
order = sorted(range(len(V)), key=lambda k: V[k].get('byteOffset', 0))
out = bytearray(); 
for k in order:
    v = V[k]; o = v.get('byteOffset', 0); d = new if k == bvA else newR if k == bvR else bytes(BIN[o:o + v['byteLength']])
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
while len(out) % 4: out.append(0)
J['buffers'][0]['byteLength'] = len(out)
js = json.dumps(J, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(out)) + b'BIN\x00' + bytes(out)
open(a.out, 'wb').write(gzip.compress(glb, 9))
print('albedo', S, 'jpeg', len(new), 'glb', len(glb), 'gz', os.path.getsize(a.out))
