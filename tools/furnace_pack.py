"""THE OWNER'S FURNACE (2026-12-11): "Old Furnace" by Wacky (Sketchfab, CC-BY-4.0) — the wreck's stove, packed for the game.
It is a small pixel-art model: three meshes (its body, its door, its pipe), three 128² maps. The maps stay PNG and stay 128² — pixel
art through JPEG is mush, and at 128 they are 5 KB each. The metal/roughness maps go (no environment map: METALNESS IS A TRAP), metal
0 and rough 0.85. The three meshes are joined into one object with three slots (one node to place), all parents' transforms baked,
stood on its feet at z 0 (Blender's up), centred on its footprint, and scaled from its own units to `--h` metres tall.
  /Applications/Blender.app/Contents/MacOS/Blender -b -P tools/furnace_pack.py -- <scene.gltf> <out.glb> <height m> [still.png]
"""
import bpy, sys, os, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
src, out, H = argv[0], argv[1], float(argv[2])
still = argv[3] if len(argv) > 3 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
print('FN meshes', [(o.name, len(o.data.vertices), [m.name for m in o.data.materials]) for o in meshes])
for ob in meshes:
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o, do_unlink=True)
for ob in meshes:
    ws = [Vector(v.co) for v in ob.data.vertices]
    print('FN part', ob.name, [round(min(v[i] for v in ws), 2) for i in range(3)], [round(max(v[i] for v in ws), 2) for i in range(3)])
bpy.ops.object.select_all(action='DESELECT')
for ob in meshes: ob.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
ws = [Vector(v.co) for v in ob.data.vertices]
mn = Vector((min(v.x for v in ws), min(v.y for v in ws), min(v.z for v in ws)))
mx = Vector((max(v.x for v in ws), max(v.y for v in ws), max(v.z for v in ws)))
print('FN raw bbox', tuple(round(c, 3) for c in mn), tuple(round(c, 3) for c in mx))
k = H / (mx.z - mn.z)
cx, cy = (mn.x + mx.x) / 2, (mn.y + mx.y) / 2
for v in ob.data.vertices: v.co = Vector(((v.co.x - cx) * k, (v.co.y - cy) * k, (v.co.z - mn.z) * k))
ws = [Vector(v.co) for v in ob.data.vertices]
print('FN size m', round((mx.x - mn.x) * k, 3), round((mx.y - mn.y) * k, 3), round((mx.z - mn.z) * k, 3))
# the height profile: how wide it is at each height (to find the body's top and where the pipe starts)
for zz in [i / 10 * H for i in range(11)]:
    sl = [v for v in ws if abs(v.z - zz) < H * 0.06]
    if sl: print('FN slice z', round(zz, 2), 'x', round(min(v.x for v in sl), 3), round(max(v.x for v in sl), 3), 'y', round(min(v.y for v in sl), 3), round(max(v.y for v in sl), 3))
ob.name = 'furnace'
for mat in ob.data.materials:
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    for inp in ('Normal', 'Metallic', 'Roughness'):
        for l in list(bsdf.inputs[inp].links): nt.links.remove(l)
    bsdf.inputs['Metallic'].default_value = 0.0
    bsdf.inputs['Roughness'].default_value = 0.85
    for n in list(nt.nodes):
        if n.type in ('NORMAL_MAP', 'SEPARATE_COLOR', 'SEPRGB', 'SEPARATE_RGB'): nt.nodes.remove(n)
    for n in list(nt.nodes):
        if n.type == 'TEX_IMAGE' and n.image and not any(l.to_node == bsdf for o in n.outputs for l in o.links): nt.nodes.remove(n)
    for n in nt.nodes:
        if n.type == 'TEX_IMAGE': n.interpolation = 'Closest'; print('FN tex', mat.name, n.image.name, tuple(n.image.size))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='AUTO',
                          export_normals=True, export_tangents=False, export_materials='EXPORT', use_selection=False,
                          export_apply=True, export_yup=True)
print('FN wrote', out, os.path.getsize(out))
if still:
    sc = bpy.context.scene
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    d = H * 2.6
    cam.location = (d * 0.75, -d * 0.85, H * 0.9)
    cam.rotation_euler = (math.radians(75), 0, math.radians(41))
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3; sun.rotation_euler = (0.7, 0.2, 0.5); sc.collection.objects.link(sun)
    sc.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
    sc.render.resolution_x = 480; sc.render.resolution_y = 480
    sc.world = bpy.data.worlds.new('w'); sc.world.color = (0.3, 0.3, 0.32)
    sc.render.filepath = still
    bpy.ops.render.render(write_still=True)
    print('FN still', still)
