#!/usr/bin/env python3
"""The rope and its holder out of the owner's "Dock House" (`assets/dock.glb`, no longer loaded since the pier was built,
2026-11-27) -> assets/dock-rope-model.glb, for the pier's ropes in place of the hand-made coils (the owner: "get rid of these
little claude made ropes … use a model i had to have given you").
   python3 -I tools/rope_pack.py assets/dock.glb assets/dock-rope-model.glb
Each mesh's whole node chain is baked into its vertices (metres, Y up, as the old dock stood), then each is moved to its own
origin: `rope` with its middle at 0 (bounding box), `ropeHold` the same. Base colour and normal maps carried as they came."""
import json, os, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bwio

src, out = sys.argv[1], sys.argv[2]
B = bwio.read_bytes(src)
n = struct.unpack_from('<I', B, 12)[0]
g = json.loads(B[20:20 + n])
binoff = 20 + n + 8
BIN = B[binoff:]


def acc(i):
    a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    f = {5126: 'f', 5123: 'H', 5125: 'I', 5121: 'B'}[a['componentType']]
    st = bv.get('byteStride', struct.calcsize(f) * k)
    return [struct.unpack_from('<' + f * k, BIN, off + j * st) for j in range(a['count'])]


def mat_of(nd):
    if 'matrix' in nd: m = nd['matrix']; return [[m[c * 4 + r] for c in range(4)] for r in range(4)]
    t = nd.get('translation', [0, 0, 0]); q = nd.get('rotation', [0, 0, 0, 1]); s = nd.get('scale', [1, 1, 1])
    x, y, z, w = q
    R = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
         [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
         [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]
    return [[R[r][0] * s[0], R[r][1] * s[1], R[r][2] * s[2], t[r]] for r in range(3)] + [[0, 0, 0, 1]]


def mul(A, Bm): return [[sum(A[r][k] * Bm[k][c] for k in range(4)) for c in range(4)] for r in range(4)]


parent = {}
for i, nd in enumerate(g['nodes']):
    for c in nd.get('children', []): parent[c] = i


def world(i):
    M = mat_of(g['nodes'][i])
    while i in parent: i = parent[i]; M = mul(mat_of(g['nodes'][i]), M)
    return M


blob = bytearray(); views = []; accs = []; images = []; textures = []; materials = []; meshes = []; nodes = []; imcache = {}


def pad4():
    while len(blob) % 4: blob.append(0)


def view(data, target=None):
    pad4(); v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}
    if target: v['target'] = target
    blob.extend(data); views.append(v); return len(views) - 1


def accessor(vals, typ, ctype, target, minmax=False):
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[typ]; f = {5126: 'f', 5125: 'I'}[ctype]
    flat = [c for t in vals for c in (t if k > 1 else (t,))]
    a = {'bufferView': view(struct.pack('<%d%s' % (len(flat), f), *flat), target), 'componentType': ctype, 'count': len(vals), 'type': typ}
    if minmax: a['min'] = [min(t[i] for t in vals) for i in range(k)]; a['max'] = [max(t[i] for t in vals) for i in range(k)]
    accs.append(a); return len(accs) - 1


def tex(ti):
    si = g['textures'][ti]['source']
    if si in imcache: return imcache[si]
    im = g['images'][si]; bv = g['bufferViews'][im['bufferView']]
    data = BIN[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']]
    images.append({'bufferView': view(bytes(data)), 'mimeType': im['mimeType']}); textures.append({'source': len(images) - 1})
    imcache[si] = len(textures) - 1; return imcache[si]


def take(name, node_idx):
    M = world(node_idx)
    me = g['meshes'][g['nodes'][node_idx]['mesh']]
    for p in me['primitives']:
        A = p['attributes']
        P = [tuple(sum(M[r][k] * v[k] for k in range(3)) + M[r][3] for r in range(3)) for v in acc(A['POSITION'])]
        N = [tuple(sum(M[r][k] * v[k] for k in range(3)) for r in range(3)) for v in acc(A['NORMAL'])]
        N = [tuple(c / max(1e-9, (x * x + y * y + z * z) ** 0.5) for c in (x, y, z)) for (x, y, z) in N]
        cx = [(min(q[i] for q in P) + max(q[i] for q in P)) / 2 for i in range(3)]
        P = [(q[0] - cx[0], q[1] - cx[1], q[2] - cx[2]) for q in P]
        U = acc(A['TEXCOORD_0'])
        I = [i[0] for i in acc(p['indices'])]
        gm = g['materials'][p['material']]
        mat = {'name': 'dockRope.' + name, 'pbrMetallicRoughness': {'baseColorTexture': {'index': tex(gm['pbrMetallicRoughness']['baseColorTexture']['index'])},
                                                                  'metallicFactor': 0.0, 'roughnessFactor': 0.9}, 'doubleSided': True}
        if 'normalTexture' in gm: mat['normalTexture'] = {'index': tex(gm['normalTexture']['index'])}
        materials.append(mat)
        prim = {'attributes': {'POSITION': accessor(P, 'VEC3', 5126, 34962, True), 'NORMAL': accessor(N, 'VEC3', 5126, 34962),
                               'TEXCOORD_0': accessor([tuple(u) for u in U], 'VEC2', 5126, 34962)},
                'indices': accessor(I, 'SCALAR', 5125, 34963), 'material': len(materials) - 1}
        meshes.append({'name': name, 'primitives': [prim]}); nodes.append({'name': name, 'mesh': len(meshes) - 1})
        print(name, len(P), 'size', [round(max(q[i] for q in P) - min(q[i] for q in P), 3) for i in range(3)], 'was centred at', [round(c, 3) for c in cx])


ids = {nd.get('name'): i for i, nd in enumerate(g['nodes'])}
take('rope', next(i for i, nd in enumerate(g['nodes']) if nd.get('mesh') is not None and i in parent and parent[i] == ids['Rope_13']))
take('ropeHold', next(i for i, nd in enumerate(g['nodes']) if nd.get('mesh') is not None and i in parent and parent[i] == ids['RopeHold_15']))
pad4()
G = {'asset': {'version': '2.0', 'generator': 'rope_pack.py'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}],
     'nodes': nodes, 'meshes': meshes, 'materials': materials, 'textures': textures, 'images': images,
     'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
js = json.dumps(G, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
glb = struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
bwio.write_bytes(out, glb)
print(out, os.path.getsize(out))
