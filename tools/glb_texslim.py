#!/usr/bin/env python3
"""THE MODELS' PICTURES STORED SMALLER, THE SAME PIXELS (2026-12-13, the owner: "slim down anything to make more space for us
but do not make things look much different at all").

Every picture inside every .glb is stored again only where what the browser decodes from it is EXACTLY what it decoded before:
  - a PNG becomes a LOSSLESS WebP (declared the way `gem-ring.glb` already is: `EXT_texture_webp`, required; three's
    GLTFLoader reads it, every browser the game runs in decodes it) — decoded and compared with the PNG pixel for pixel,
    alpha included, before it is kept;
  - a JPEG is passed through `jpegtran -optimize -copy all` (its Huffman tables rebuilt, its markers kept, still baseline —
    a progressive one decodes slower on the load) — a lossless transform, and compared all the same.
A picture that does not come back identical, or does not get smaller, is left as it was. Not touched: a PNG carrying a colour
profile or a gamma (the browser applies those, PIL does not, so "identical" could not be checked), anything not 8 bits a
channel, a model with more than one buffer or with compressed buffer views, and `assets/whale-tooth/` (shipped byte for byte).
A file that was gzipped is written gzipped again (`bwio`).

    python3 tools/glb_texslim.py            (a dry run: what it would save, per model)
    python3 tools/glb_texslim.py --write     [files…]"""
import sys, os, io, json, struct, glob, subprocess, tempfile, gzip
sys.path.insert(0, os.path.dirname(__file__))
import bwio
from PIL import Image

WRITE = '--write' in sys.argv
ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
FILES = ARGS or sorted(glob.glob('assets/*.glb'))
JPEGTRAN = '/opt/homebrew/bin/jpegtran'


def png_chunks(b):
    out, i = [], 8
    while i + 8 <= len(b):
        n = struct.unpack('>I', b[i:i + 4])[0]; t = b[i + 4:i + 8].decode('latin1'); out.append(t); i += 12 + n
        if t == 'IEND': break
    return out


def pixels(data):
    im = Image.open(io.BytesIO(data)); im.load()
    mode = 'RGBA' if (im.mode in ('RGBA', 'LA', 'PA') or (im.mode == 'P' and 'transparency' in im.info) or 'transparency' in im.info) else 'RGB'
    return im.size, mode, im.convert(mode).tobytes()


def slim_png(data):
    ch = png_chunks(data)
    if any(c in ch for c in ('iCCP', 'gAMA', 'cHRM')): return None, 'profile'
    im = Image.open(io.BytesIO(data))
    if im.mode not in ('RGB', 'RGBA', 'P', 'L', 'LA'): return None, 'mode ' + im.mode
    size, mode, px = pixels(data)
    src = Image.frombytes(mode, size, px)
    if mode == 'RGBA' and src.getchannel('A').getextrema() == (255, 255):   # (an alpha that is all opaque says nothing)
        pass
    o = io.BytesIO(); src.save(o, 'WEBP', lossless=True, quality=100, method=6, exact=True); w = o.getvalue()
    s2, m2, p2 = pixels(w)
    if s2 != size: return None, 'size'
    if m2 != mode:
        # (a WebP made from an opaque RGBA decodes as RGB: the same picture, alpha 255 everywhere)
        if mode == 'RGBA' and m2 == 'RGB' and Image.frombytes(mode, size, px).getchannel('A').getextrema() == (255, 255):
            if Image.frombytes(mode, size, px).convert('RGB').tobytes() != p2: return None, 'differs'
        else: return None, 'mode %s->%s' % (mode, m2)
    elif p2 != px: return None, 'differs'
    return w, 'webp'


def slim_jpeg(data):
    with tempfile.NamedTemporaryFile(suffix='.jpg') as f:
        f.write(data); f.flush()
        r = subprocess.run([JPEGTRAN, '-optimize', '-copy', 'all', f.name], capture_output=True)
    if r.returncode != 0 or not r.stdout: return None, 'jpegtran'
    w = r.stdout
    if pixels(w)[2] != pixels(data)[2]: return None, 'differs'
    return w, 'jpegtran'


def run(path):
    raw = open(path, 'rb').read(); gz = raw[:2] == b'\x1f\x8b'
    b = bwio.read_bytes(path)
    if b[:4] != b'glTF': return 0, 'not glb'
    jl = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + jl])
    bl = struct.unpack('<I', b[20 + jl:24 + jl])[0]; BIN = b[28 + jl:28 + jl + bl]
    if len(J.get('buffers', [])) != 1: return 0, 'buffers'
    if any('extensions' in v for v in J.get('bufferViews', [])): return 0, 'compressed views'
    views = J['bufferViews']; new = {}; webp = set(); notes = []
    for ii, im in enumerate(J.get('images', [])):
        if 'bufferView' not in im: continue
        v = views[im['bufferView']]; o = v.get('byteOffset', 0); data = BIN[o:o + v['byteLength']]
        mt = im.get('mimeType', '')
        if mt == 'image/png': w, why = slim_png(data)
        elif mt == 'image/jpeg': w, why = slim_jpeg(data)
        else: continue
        if w is None or len(w) >= len(data): notes.append(why if w is None else 'no gain'); continue
        new[im['bufferView']] = w
        if why == 'webp': webp.add(ii); im['mimeType'] = 'image/webp'
    if not new: return 0, ','.join(sorted(set(notes))) or 'nothing'
    # the buffer again, view by view in their order, each on a 4-byte boundary (every accessor's offset is inside its view)
    out = bytearray()
    for k, v in enumerate(views):
        o = v.get('byteOffset', 0); d = new.get(k, BIN[o:o + v['byteLength']])
        while len(out) % 4: out.append(0)
        v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d
    while len(out) % 4: out.append(0)
    J['buffers'][0]['byteLength'] = len(out)
    if webp:
        for t in J.get('textures', []):
            if t.get('source') in webp:
                s = t.pop('source'); t.setdefault('extensions', {})['EXT_texture_webp'] = {'source': s}
            elif (t.get('extensions') or {}).get('EXT_texture_webp'): pass
        for key in ('extensionsUsed', 'extensionsRequired'):
            L = J.setdefault(key, [])
            if 'EXT_texture_webp' not in L: L.append('EXT_texture_webp')
    js = json.dumps(J, separators=(',', ':')).encode('utf-8')
    while len(js) % 4: js += b' '
    glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(out)) + b'BIN\x00' + bytes(out)
    final = gzip.compress(glb, 9, mtime=0) if gz else glb
    if not gz:
        z = gzip.compress(glb, 9, mtime=0)
        if len(z) < len(glb) * 0.97 and not path.endswith('strong-knight.glb'): final = z
    saved = len(raw) - len(final)
    if saved <= 0: return 0, 'no gain'
    if WRITE:
        tmp = path + '.slimtmp'; open(tmp, 'wb').write(final); os.replace(tmp, path)
    return saved, '%d pictures (%d webp)%s' % (len(new), len(webp), ('; left: ' + ','.join(sorted(set(notes)))) if notes else '')


tot = 0
for f in FILES:
    if 'whale-tooth' in f: continue
    try: s, why = run(f)
    except Exception as e: s, why = 0, 'ERROR %r' % e
    tot += s
    if s or 'ERROR' in why: print('%7.2f MB  %-34s %s' % (s / 1048576, os.path.basename(f), why))
print(('saved' if WRITE else 'would save'), '%.2f MB' % (tot / 1048576))
