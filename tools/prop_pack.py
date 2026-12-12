"""A SKETCHFAB PROP, PACKED FOR THE GAME (2026-12-11): the owner's bucket ("Bucket" by AJAY DHUNGANA) and rope ("Rope LowPoly Model
With Texture" by Md.saifulislam), both CC-BY-4.0, for the wreck. Every mesh joined into one object (one node to place), every parent's
transform baked, stood on its feet at z 0 (Blender's up), centred on its footprint, scaled to `height` metres tall (or, with a
negative height, to that many metres across its widest). Colour down to `tex`² JPEG; the normal map kept at half that (relief is low
frequency and this game renders at 0.62); the metal/roughness map dropped, metal 0, rough 0.85 (no environment map: METALNESS IS A TRAP).
  /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/prop_pack.py -- <scene.gltf> <out.glb> <height m> <tex> <name> [still.png]
Env: PP_DEC=0.5 decimates (collapse) to that share of its triangles; PP_AGE=1 weathers every colour map (2026-12-11, the owner's
life ring: "giev it some wear to make it look old") — sun-faded and chalked, whites gone yellow-grey, grime in patches, scuffs through
to a dirty underlayer, mildew peppered in patches, all of it noise fields (nothing round); PP_AGE_<material>=k scales one map's wear.
"""
import bpy, sys, os, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
src, out, H, TEX, NAME = argv[0], argv[1], float(argv[2]), int(argv[3]), argv[4]
still = argv[5] if len(argv) > 5 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
print('PP meshes', [(o.name, len(o.data.vertices), len(o.data.polygons), [m.name for m in o.data.materials]) for o in meshes])
for ob in meshes:
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.select_all(action='DESELECT')
for ob in meshes: ob.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
DEC = float(os.environ.get('PP_DEC', '0') or 0)
if 0 < DEC < 1:
    md = ob.modifiers.new('dec', 'DECIMATE'); md.ratio = DEC; md.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=md.name)
ws = [Vector(v.co) for v in ob.data.vertices]
mn = Vector((min(v.x for v in ws), min(v.y for v in ws), min(v.z for v in ws)))
mx = Vector((max(v.x for v in ws), max(v.y for v in ws), max(v.z for v in ws)))
print('PP raw bbox', tuple(round(c, 3) for c in mn), tuple(round(c, 3) for c in mx))
k = H / (mx.z - mn.z) if H > 0 else -H / max(mx.x - mn.x, mx.y - mn.y)
cx, cy = (mn.x + mx.x) / 2, (mn.y + mx.y) / 2
for v in ob.data.vertices: v.co = Vector(((v.co.x - cx) * k, (v.co.y - cy) * k, (v.co.z - mn.z) * k))
print('PP size m', round((mx.x - mn.x) * k, 3), round((mx.y - mn.y) * k, 3), round((mx.z - mn.z) * k, 3), 'tris', sum(len(p.vertices) - 2 for p in ob.data.polygons))
ob.name = NAME
def age(img, k, seed):
    import numpy as np
    w, h = img.size; px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4); c = px[..., :3]
    rng = np.random.default_rng(seed + 7)
    def fbm(base, octs):                     # tileable value noise, octaves summed and normalised to 0..1
        out = np.zeros((h, w), np.float32); amp, tot, f = 1.0, 0.0, base
        for _ in range(octs):
            g = rng.random((f, f)).astype(np.float32)
            ys = np.arange(h) * f / h; xs = np.arange(w) * f / w; y0 = ys.astype(int); x0 = xs.astype(int); ty = (ys - y0)[:, None]; tx = (xs - x0)[None, :]
            ty = ty * ty * (3 - 2 * ty); tx = tx * tx * (3 - 2 * tx); y1 = (y0 + 1) % f; x1 = (x0 + 1) % f
            a = g[y0][:, x0]; b = g[y0][:, x1]; cc = g[y1][:, x0]; d = g[y1][:, x1]
            out += amp * ((a * (1 - tx) + b * tx) * (1 - ty) + (cc * (1 - tx) + d * tx) * ty); tot += amp; amp *= 0.5; f *= 2
        return out / tot
    ss = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
    lum = (c[..., 0] * 0.3 + c[..., 1] * 0.59 + c[..., 2] * 0.11)[..., None]
    sat = c.max(-1, keepdims=True) - c.min(-1, keepdims=True)
    # sun: colour faded toward its own grey and chalked paler; whites (low saturation, bright) gone yellow-grey
    fade = 0.38 * k
    c = c * (1 - fade) + lum * fade
    c = c * (1 - 0.18 * k) + np.array([0.80, 0.72, 0.66], np.float32) * 0.18 * k * (sat > 0.25)
    white = (1 - ss(0.12, 0.3, sat)) * ss(0.55, 0.8, lum)
    c = c * (1 - white * 0.35 * k) + c * np.array([0.88, 0.84, 0.72], np.float32) * white * 0.35 * k
    # grime: patches, and a finer dirt through them
    G = ss(0.42, 0.78, fbm(4, 5))[..., None]; Fd = fbm(24, 3)[..., None]
    c = c * (1 - (G * 0.38 + (Fd - 0.5) * 0.16) * k)
    # scuffs and chips through to the dirty foam under the skin
    ch = ss(0.66, 0.70, fbm(16, 4) * 0.6 + fbm(64, 2) * 0.4)[..., None]
    c = c * (1 - ch * 0.75 * k) + np.array([0.42, 0.39, 0.33], np.float32) * ch * 0.75 * k
    # mildew, peppered, only where it is damp
    m = (ss(0.70, 0.80, fbm(96, 2)) * ss(0.5, 0.68, fbm(3, 4)))[..., None]
    c = c * (1 - m * 0.6 * k) + np.array([0.16, 0.18, 0.13], np.float32) * m * 0.6 * k
    px[..., :3] = np.clip(c, 0, 1); img.pixels[:] = px.ravel(); img.update()
    print('PP aged', img.name, 'k', k)
for mat in ob.data.materials:
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    for inp in ('Metallic', 'Roughness'):
        for l in list(bsdf.inputs[inp].links): nt.links.remove(l)
    bsdf.inputs['Metallic'].default_value = 0.0
    bsdf.inputs['Roughness'].default_value = 0.85
    for n in list(nt.nodes):
        if n.type in ('SEPARATE_COLOR', 'SEPRGB', 'SEPARATE_RGB'): nt.nodes.remove(n)
    for n in list(nt.nodes):
        if n.type != 'TEX_IMAGE' or not n.image: continue
        used = any(l.to_node == bsdf or l.to_node.type == 'NORMAL_MAP' for o in n.outputs for l in o.links)
        if not used: nt.nodes.remove(n); continue
        normal = any(l.to_node.type == 'NORMAL_MAP' for o in n.outputs for l in o.links)
        sz = TEX // 2 if normal else TEX
        n.image.scale(sz, sz)
        if not normal and os.environ.get('PP_AGE'): age(n.image, float(os.environ.get('PP_AGE_' + mat.name, '1')), abs(hash(mat.name)) % 1000)
        n.image.file_format = 'JPEG'
        print('PP tex', mat.name, n.image.name, sz, 'normal' if normal else 'colour')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=82,
                          export_normals=True, export_tangents=False, export_materials='EXPORT', use_selection=False,
                          export_apply=True, export_yup=True)
print('PP wrote', out, os.path.getsize(out))
if still:
    sc = bpy.context.scene
    hh = (mx.z - mn.z) * k; ww = max(mx.x - mn.x, mx.y - mn.y) * k; R = max(hh, ww)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    d = R * 2.4
    cam.location = (d * 0.7, -d * 0.7, hh * 0.5 + d * 0.45)
    dirv = Vector((0, 0, hh * 0.45)) - cam.location
    cam.rotation_euler = dirv.to_track_quat('-Z', 'Y').to_euler()
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (0.7, 0.2, 0.5); sc.collection.objects.link(sun)
    sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
    sc.render.resolution_x = 480; sc.render.resolution_y = 480
    sc.world = bpy.data.worlds.new('w'); sc.world.color = (0.3, 0.3, 0.32)
    sc.render.filepath = still
    bpy.ops.render.render(write_still=True)
    print('PP still', still)
