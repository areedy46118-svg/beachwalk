#!/usr/bin/env python3
"""The owner's "Seagull" by Bwinji Shamutete (CC-BY-4.0, Sketchfab) -> assets/seagull.glb (the lighthouse's sitting gulls).
   python3 -I tools/seagull_pack.py <extracted dir> assets/seagull.glb
The mesh is kept vertex for vertex (6484, a standing gull, wings folded). Its colour map comes down to 1024 px JPEG and its
normal map to 512 px JPEG; the metallic-roughness/occlusion PNG is dropped (METALNESS IS A TRAP here: no environment map),
so the material is metalness 0, roughness 0.85. stdlib + sips."""
import json, os, struct, subprocess, sys, tempfile
src, out = sys.argv[1], sys.argv[2]
g = json.load(open(os.path.join(src, 'scene.gltf')))
binb = open(os.path.join(src, 'scene.bin'), 'rb').read()
tmp = tempfile.mkdtemp()
def jpg(uri, px, q):
    p = os.path.join(tmp, os.path.basename(uri) + '.jpg')
    subprocess.run(['sips', '-Z', str(px), '-s', 'format', 'jpeg', '-s', 'formatOptions', str(q), os.path.join(src, uri), '--out', p], check=True, stdout=subprocess.DEVNULL)
    return open(p, 'rb').read()
M = g['materials'][0]
base_uri = g['images'][g['textures'][M['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['uri']
norm_uri = g['images'][g['textures'][M['normalTexture']['index']]['source']]['uri']
imgs = [jpg(base_uri, 1024, 84), jpg(norm_uri, 512, 90)]
def pad(b, c=b'\0'): return b + c * (-len(b) % 4)
blob = pad(binb); views = list(g['bufferViews'])
g['images'] = []
for im in imgs:
    views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(im)}); blob += pad(im)
    g['images'].append({'bufferView': len(views) - 1, 'mimeType': 'image/jpeg'})
g['bufferViews'] = views; g['buffers'] = [{'byteLength': len(blob)}]
g['textures'] = [{'source': 0, 'sampler': 0}, {'source': 1, 'sampler': 0}]
g['samplers'] = [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}]
g['materials'] = [{'name': 'seagull', 'doubleSided': True, 'normalTexture': {'index': 1, 'scale': M['normalTexture'].get('scale', 1)},
                   'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0.0, 'roughnessFactor': 0.85}}]
g['asset']['copyright'] = '"Seagull" by Bwinji Shamutete, CC-BY-4.0'
js = pad(json.dumps(g, separators=(',', ':')).encode(), b' ')
with open(out, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)))
    f.write(struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)
print(out, os.path.getsize(out), [len(i) for i in imgs])
