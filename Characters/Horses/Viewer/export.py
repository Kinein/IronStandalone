"""Export the evaluated Human 13 meshes for the local Aldmere viewer."""
from base64 import b64encode
import gzip
import json
from pathlib import Path
import runpy
import sys

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
HORSE = HERE.parent / "Human-13"
# Import only the shared helpers. The Noble script runs its batch in __main__.
helpers = runpy.run_path(str(HERE.parents[1] / "Noble/Viewer/export.py"))
read, occlusion = helpers["read"], helpers["occlusion"]


# Material numbers above the shared renderer's range identify the paint layers
# from revision 03 onward. The earlier snapshots retain their original numbers.
MATERIALS = {
    'Sorrel & mealy muzzle': 20, 'Mahogany locks': 21, 'Burnished hide': 22,
    'Woven flax': 23, 'Old brass': 24, 'Glass': 25, 'Glint': 26, 'Oiled leather': 27,
    'Saddle leather': 28,
}


def geometry(group, deps, painted=False):
    points, normals, triangles, corner_normals, paint = [], [], [], [], []
    coords = []
    offset = 0
    for original in sorted(group.objects, key=lambda ob: ob.name):
        if original.type != "MESH" or original.hide_render:
            continue
        obj = original.evaluated_get(deps)
        mesh = obj.data
        matrix = np.asarray(obj.matrix_world)
        linear = matrix[:3, :3]
        points.append(read(mesh.vertices, "co", 3) @ linear.T + matrix[:3, 3])
        normals.append(read(mesh.vertices, "normal", 3) @ np.linalg.inv(linear))
        loops = read(mesh.loop_triangles, "loops", 3, 'i').ravel()
        triangles.append(read(mesh.loops, "vertex_index", 1, 'i')[loops].reshape(-1, 3) + offset)
        offset += len(mesh.vertices)
        corner_normals.append(read(mesh.corner_normals, "vector", 3)[loops] @ np.linalg.inv(linear))
        attr = mesh.color_attributes["Pigment"]
        assert attr.domain == "CORNER"
        color = read(attr.data, "color", 4)[loops, :3]
        # Noble.Stage uses sRGB pigment, glossy eyes (6) and cloth (13).
        kind = 6 if obj.name.startswith("Eyes") else (0 if group.name.startswith("01") else 13)
        surface = mesh.uv_layers.get('Surface')
        if surface:
            # The shared renderer's first texture overlays the corner pigment.
            kind = 1
            coords.append(read(surface.data, 'uv', 2)[loops])
        else:
            coords.append(np.zeros((len(loops), 2)))
        if painted:
            kind = MATERIALS[mesh.materials[0].name.split('/')[-1].strip()]
            assert bool(surface) == (kind in (20, 21, 22, 23, 28))
        paint.append(np.column_stack((np.clip(color, 0, 1)**(1/2.2)*255, np.full(len(loops), kind))))
    return tuple(np.concatenate(items) for items in (points, normals, triangles, corner_normals, paint, coords))


def export(revision='04'):
    if revision not in ('01', '02', '03', '04'):
        raise ValueError('Specify one horse revision from 01 through 04')
    original = revision == '01'
    painted = revision in ('03', '04')
    source = HORSE / ('Human-13.blend' if original else f'Iteration-{revision}/Human-13-{revision}.blend')
    bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    # The drawing comparisons use the original post-mirror stance controls.
    # An animator may have left any action and frame active in the riding rig.
    if bpy.context.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    for obj in scene.objects:
        for mod in obj.modifiers:
            if mod.type == 'ARMATURE':
                mod.show_viewport = False
    deps = bpy.context.evaluated_depsgraph_get()
    groups = [next(c for c in scene.collection.children if c.name.startswith(key))
              for key in ("01 ", "02 ", "03 ")]
    blocks = [geometry(group, deps, painted) for group in groups]
    # The body always comes first, so removing all equipment uses a shorter draw.
    bare = len(blocks[0][2])
    offset = 0
    for p, _, faces, *_ in blocks:
        faces += offset
        offset += len(p)
    points, normals, faces, corners, colors, uv = [np.concatenate(field) for field in zip(*blocks)]
    assert len(faces) == (10000 if revision == '04' else 20000) and faces.size <= 65536
    normals /= np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-8)
    corners /= np.maximum(np.linalg.norm(corners, axis=1, keepdims=True), 1e-8)
    covered = occlusion(points, normals, faces)
    size = len(blocks[0][0])
    exposed = occlusion(points[:size], normals[:size], faces[:bare])
    # Blender X/Z/-Y becomes right/up/toward the eye in the side view.
    # Center and uniformly scale to the signed-short range of the Noble renderer.
    center = [-.216, 0., 1.012]
    scale = .84
    swizzle = lambda xyz: xyz[:, [0, 2, 1]] * [1, 1, -1]
    index = faces.ravel()
    xyz = np.rint(swizzle(points[index] - center) * scale * 29000)
    assert np.abs(xyz).max() < 32768
    # Keep corner normals and pigment discontinuities on adjacent coat facets.
    fields = [xyz.astype('<i2'), np.rint(swizzle(corners) * 127).astype('i1'),
              np.rint(colors).astype('u1'), covered[index], exposed[index[:bare*3]]]
    snapshot = dict(triangles=len(faces), bare=bare, scale=scale)
    if not original:
        label = 'Saddlery and coat' if painted else 'Grain and flax'
        texture = bpy.data.images['Cinnamon • ' + label].packed_file.data
        assert texture.startswith(b'\x89PNG') and uv.min() >= 0 and uv.max() <= 1
        snapshot['atlas'] = b64encode(texture).decode('ascii')
        fields.append(np.rint(uv * 65535).astype('<u2'))
        # The profile moves the feet along X. In 03 and 04 the rein also lifts along Z.
        body = bpy.data.objects['Cinnamon • anatomy']
        assert body['Relaxed stance'] == 0
        body['Relaxed stance'] = 1.
        body.update_tag()
        bpy.context.view_layer.update()
        posed, _, topology, shading, _, _ = geometry(groups[0], bpy.context.evaluated_depsgraph_get())
        assert np.array_equal(topology, faces[:bare])
        assert np.array_equal(posed[:, 1:], points[:size, 1:])
        shift = posed[:, 0] - points[:size, 0]
        assert shift.min() < -.15 and shift.max() > .08
        x = np.rint((posed[index[:bare*3], 0] - center[0]) * scale * 29000)
        dx = x - xyz[:bare*3, 0]
        shading /= np.maximum(np.linalg.norm(shading, axis=1, keepdims=True), 1e-8)
        dn = np.rint(swizzle(shading) * 127).astype('i1') - fields[1][:bare*3]
        fields.extend([dx.astype('<i2'), dn])
        if painted:
            posed, _, topology, shading, _, _ = geometry(groups[2], bpy.context.evaluated_depsgraph_get())
            count = topology.size
            start = len(points) - len(posed)
            assert np.array_equal(topology + start, faces[-len(topology):])
            assert np.array_equal(posed[:, :2], points[start:, :2])
            height = np.rint((posed[topology.ravel(), 2] - center[2]) * scale * 29000)
            vertical = height - xyz[-count:, 1]
            assert vertical.min() == 0 and vertical.max() > 1500
            shading /= np.maximum(np.linalg.norm(shading, axis=1, keepdims=True), 1e-8)
            normals_delta = np.rint(swizzle(shading) * 127).astype('i1') - fields[1][-count:]
            snapshot['bridle'] = count
            fields.extend([vertical.astype('<i2'), normals_delta])
        if revision == '04':
            # The rear study reverses the stance and turns the head, mane and
            # reins together. Use Blender's exact evaluated pose for all corners.
            body['Relaxed stance'] = -1.
            body.update_tag()
            bpy.context.view_layer.update()
            offset = 0
            rear = []
            for group in groups:
                pt, _, tri, shade, *_ = geometry(group, bpy.context.evaluated_depsgraph_get())
                tri += offset
                offset += len(pt)
                rear.append((pt, tri, shade))
            pt, tri, shade = (np.concatenate(block) for block in zip(*rear))
            assert np.array_equal(tri, faces)
            shade /= np.maximum(np.linalg.norm(shade, axis=1, keepdims=True), 1e-8)
            position = np.rint(swizzle(pt[index] - center) * scale * 29000)
            assert np.abs(position).max() < 32768
            snapshot['rear'] = True
            fields.extend([(position - xyz).astype('<i2'),
                           np.rint(swizzle(shade) * 127).astype('i1') - fields[1]])
            body['Relaxed stance'] = 0.
            body.update_tag()
            bpy.context.view_layer.update()
    if painted:
        bake = runpy.run_path(str(HERE / 'bake.py'))
        light_uv, visibility = bake['contact_map'](points, faces, corners, bare)
        snapshot['visibility'] = b64encode(visibility).decode('ascii')
        fields.append(np.rint(light_uv * 65535).astype('<u2'))
    packed = gzip.compress(b''.join(a.T.tobytes() for a in fields), compresslevel=9, mtime=0)
    snapshot['data'] = b64encode(packed).decode('ascii')
    path = HERE / 'assets' / ('human13.js' if original else f'human13-{revision}.js')
    path.parent.mkdir(exist_ok=True)
    var = 'ridingHorse' if original else 'ridingHorse' + revision
    path.write_text(f'const {var} = ' + json.dumps(snapshot, separators=(',', ':')) + ';\n')
    print(f'{path.name} — {len(faces):,} equipped, {bare:,} bare triangles')


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    if len(args) > 1:
        raise ValueError('Export one revision at a time')
    export(*args)
