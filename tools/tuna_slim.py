#!/usr/bin/env python3
"""assets/tuna.glb, slimmed for the load (2026-11-30, the owner: "the game is taking a while to load can we optimize these new
additions"). The fish lie still in his crate, taken in their rest pose (`gut` in the fisherman's build), so the rig and both clips are
dead weight on the boot: the animations, the skin, the joints/weights, the tangents (no tangent-space shading here: the game's normal
maps use derivatives) and the second UV set go, and every buffer view nothing refers to with them; the body's colour map comes down
1024 -> 512 px and its normal map 512 -> 256 (a 0.42 m fish at a metre or more). stdlib + sips.
    python3 -I tools/tuna_slim.py assets/tuna.glb assets/tuna.glb"""
import json, os, struct, subprocess, sys, tempfile
src, out = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read()
jl = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + jl]); off = 20 + jl
bl = struct.unpack('<I', b[off:off + 4])[0]; binb = b[off + 8:off + 8 + bl]
g.pop('animations', None); g.pop('skins', None)
for n in g.get('nodes', []): n.pop('skin', None)
for m in g['meshes']:
    for p in m['primitives']:
        for k in ('JOINTS_0', 'WEIGHTS_0', 'TANGENT', 'TEXCOORD_1'): p['attributes'].pop(k, None)
tmp = tempfile.mkdtemp()
def shrink(view_bytes, px, q):
    a = os.path.join(tmp, 'a.jpg'); o = os.path.join(tmp, 'o.jpg'); open(a, 'wb').write(view_bytes)
    subprocess.run(['sips', '-Z', str(px), '-s', 'format', 'jpeg', '-s', 'formatOptions', str(q), a, '--out', o], check=True, stdout=subprocess.DEVNULL)
    return open(o, 'rb').read()
# which accessors / views are still used
used_acc = set()
for m in g['meshes']:
    for p in m['primitives']:
        used_acc.update(p['attributes'].values())
        if 'indices' in p: used_acc.add(p['indices'])
acc_map, accs = {}, []
for i, a in enumerate(g['accessors']):
    if i in used_acc: acc_map[i] = len(accs); accs.append(a)
for m in g['meshes']:
    for p in m['primitives']:
        p['attributes'] = {k: acc_map[v] for k, v in p['attributes'].items()}
        if 'indices' in p: p['indices'] = acc_map[p['indices']]
views = g['bufferViews']; blob = b''; new_views = []; vmap = {}
def pad(x, c=b'\0'): return x + c * (-len(x) % 4)
def take(vi, data=None):
    global blob
    if vi in vmap: return vmap[vi]
    v = dict(views[vi]); d = data if data is not None else binb[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    v['byteOffset'] = len(blob); v['byteLength'] = len(d); blob += pad(d)
    vmap[vi] = len(new_views); new_views.append(v); return vmap[vi]
for a in accs: a['bufferView'] = take(a['bufferView'])
g['accessors'] = accs
sizes = {0: (512, 82), 1: (256, 86)}            # image 0 the body's colour, 1 its normal (`tuna_pack.py`'s order)
for i, im in enumerate(g['images']):
    v = views[im['bufferView']]; d = binb[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    if i in sizes: d = shrink(d, *sizes[i])
    im['bufferView'] = take(im['bufferView'], d)
g['bufferViews'] = new_views; g['buffers'] = [{'byteLength': len(blob)}]
js = pad(json.dumps(g, separators=(',', ':')).encode(), b' ')
outb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob
open(out, 'wb').write(outb)
print('wrote', out, len(outb), 'bytes')
