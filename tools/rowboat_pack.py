#!/usr/bin/env python3
"""The owner's "Rowboat - Wolf. Old Blood" by Nazar Okruzhko (CC-BY-4.0, Sketchfab) -> assets/rowboat.glb, the
fisherman's boat at the dock's sea end (2026-11-27).
   python3 -I tools/rowboat_pack.py <extracted dir> assets/rowboat.glb
It came skinned (eight joints, every vertex on one of them at full weight, bind pose = rest pose) with the oars run out
3.3 m either side; a boat tied up at a pier has them shipped. So the skin is baked here, and the two oars are turned
onto their backs and laid fore-and-aft inside the hull on the way, blades to the bow (where the lantern hangs).
Out: four plain meshes in metres, Y up, the boat's own origin (keel line, amidships), named hull / fittings / lantern /
glass; the colour and normal maps down to 1024 px JPEG (512 for the lantern), the glass's little PNG as it came. The
spec-gloss maps are left behind: the game sets its own roughness. stdlib + sips, gzipped like every glb (bwio)."""
import json, os, struct, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bwio
src, out = sys.argv[1], sys.argv[2]
g = json.load(open(os.path.join(src, 'scene.gltf')))
B = open(os.path.join(src, 'scene.bin'), 'rb').read()
sk = g['skins'][0]
jname = [g['nodes'][j]['name'] for j in sk['joints']]


def acc(i):
    a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    f = {5126: 'f', 5123: 'H', 5121: 'B', 5125: 'I'}[a['componentType']]
    st = bv.get('byteStride', struct.calcsize(f) * n)
    return [struct.unpack_from('<' + f * n, B, off + k * st) for k in range(a['count'])]


# the shipped oars (model space: x fore-and-aft, + to the bow; y athwartships; z up; centimetres).
# Each oar runs out along y from its handle at |y| = 12; it comes home along x, handle aft, its blade flat.
OAR_IN = 62.0      # how far off the centreline each lies, inside the gunwale (half beam ~103)
OAR_DROP = 34.0    # down from where it was rowed onto the thwarts
HANDLE_X = -150.0


def oar(v, n, side):
    x, y, z = v
    u = side * y - 12.0                       # along the oar from its handle
    t, w = x - 45.5, z - 84.0                 # its thickness and its blade's width
    P = (HANDLE_X + u, side * (OAR_IN + w), 84.0 - OAR_DROP + t)
    nx, ny, nz = n
    N = (side * ny, side * nz, nx)            # the same turn (a proper rotation for either side)
    return P, N


def bake(v, n, j):
    nm = jname[j]
    if nm == 'oar_left_01': return oar(v, n, -1)
    if nm == 'oar_right_02': return oar(v, n, 1)
    return v, n


def toY(p):                                    # z-up centimetres -> y-up metres (x, z, -y)
    return (p[0] / 100, p[2] / 100, -p[1] / 100)


def toYn(n):
    return (n[0], n[2], -n[1])


tmp = tempfile.mkdtemp()


def jpg(uri, px):
    o = os.path.join(tmp, os.path.basename(uri) + '.jpg')
    subprocess.run(['sips', '-Z', str(px), '-s', 'format', 'jpeg', '-s', 'formatOptions', '86',
                    os.path.join(src, uri), '--out', o], check=True, stdout=subprocess.DEVNULL)
    return open(o, 'rb').read(), 'image/jpeg'


blob = bytearray(); views = []; accs = []


def pad4():
    while len(blob) % 4: blob.append(0)


def view(data, target=None):
    pad4(); v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}
    if target: v['target'] = target
    blob.extend(data); views.append(v); return len(views) - 1


def accessor(vals, typ, ctype, target, minmax=False):
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[typ]; f = {5126: 'f', 5125: 'I'}[ctype]
    flat = [c for t in vals for c in (t if n > 1 else (t,))]
    a = {'bufferView': view(struct.pack('<%d%s' % (len(flat), f), *flat), target), 'componentType': ctype,
         'count': len(vals), 'type': typ}
    if minmax: a['min'] = [min(t[i] for t in vals) for i in range(n)]; a['max'] = [max(t[i] for t in vals) for i in range(n)]
    accs.append(a); return len(accs) - 1


NAMES = ['hull', 'fittings', 'lantern', 'glass']
images, textures, materials, meshes, nodes = [], [], [], [], []
texcache = {}


def tex(uri, px):
    if uri in texcache: return texcache[uri]
    if uri.endswith('glass_diffuse.png'): data, mime = open(os.path.join(src, uri), 'rb').read(), 'image/png'
    else: data, mime = jpg(uri, px)
    images.append({'bufferView': view(data), 'mimeType': mime}); textures.append({'source': len(images) - 1})
    texcache[uri] = len(textures) - 1; return texcache[uri]


for mi, me in enumerate(g['meshes']):
    p = me['primitives'][0]; A = p['attributes']
    P, N, U = acc(A['POSITION']), acc(A['NORMAL']), acc(A['TEXCOORD_0'])
    J, W = acc(A['JOINTS_0']), acc(A['WEIGHTS_0'])
    I = [i[0] for i in acc(p['indices'])]
    PP, NN = [], []
    for v, n, j, w in zip(P, N, J, W):
        k = max(range(4), key=lambda i: w[i])
        q, m = bake(v, n, j[k])
        PP.append(toY(q)); NN.append(toYn(m))
    gm = g['materials'][p['material']]; sg = gm['extensions']['KHR_materials_pbrSpecularGlossiness']
    px = 512 if mi >= 2 else 1024
    mat = {'name': 'rowboat.' + NAMES[mi], 'doubleSided': True,
           'pbrMetallicRoughness': {'baseColorTexture': {'index': tex(g['images'][g['textures'][sg['diffuseTexture']['index']]['source']]['uri'], px)},
                                    'metallicFactor': 0.0, 'roughnessFactor': 0.85}}
    if 'normalTexture' in gm:
        mat['normalTexture'] = {'index': tex(g['images'][g['textures'][gm['normalTexture']['index']]['source']]['uri'], px)}
    if gm.get('alphaMode') == 'BLEND':
        mat['alphaMode'] = 'BLEND'; mat['pbrMetallicRoughness']['baseColorFactor'] = [1, 1, 1, 0.5]
    materials.append(mat)
    prim = {'attributes': {'POSITION': accessor(PP, 'VEC3', 5126, 34962, True), 'NORMAL': accessor(NN, 'VEC3', 5126, 34962),
                           'TEXCOORD_0': accessor([tuple(u) for u in U], 'VEC2', 5126, 34962)},
            'indices': accessor(I, 'SCALAR', 5125, 34963), 'material': len(materials) - 1}
    meshes.append({'name': NAMES[mi], 'primitives': [prim]})
    nodes.append({'name': NAMES[mi], 'mesh': len(meshes) - 1})
    xs = [q[0] for q in PP]; ys = [q[1] for q in PP]; zs = [q[2] for q in PP]
    print(NAMES[mi], len(PP), 'x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f' % (min(xs), max(xs), min(ys), max(ys), min(zs), max(zs)))

pad4()
G = {'asset': {'version': '2.0', 'generator': 'rowboat_pack.py',
               'copyright': '"Rowboat - Wolf. Old Blood" by Nazar Okruzhko, CC-BY-4.0'},
     'scene': 0, 'scenes': [{'nodes': [len(nodes)]}],
     'nodes': nodes + [{'name': 'rowboat', 'children': list(range(len(nodes)))}],
     'meshes': meshes, 'materials': materials, 'textures': textures, 'images': images,
     'samplers': [], 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
del G['samplers']
js = json.dumps(G, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
glb = struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js \
    + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)
bwio.write_bytes(out, glb)
print(out, os.path.getsize(out), 'raw', len(glb))
