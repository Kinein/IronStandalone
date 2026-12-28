"""Bake the equipped Noble palfrey using the project's riding horse exporter.

Run in background Blender with Noble-01.blend open. No changes are saved
to the source. An optional path after -- overrides the destination.
"""
from pathlib import Path
import runpy
import sys
import tempfile

import bpy


def assemble(scene, rig, select):
    if bpy.context.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    rig.data.pose_position = 'REST'
    rig.animation_data.action = bpy.data.actions['Idle']
    scene.frame_set(1)
    # A Blender-only illustration pose. Do not expose it as a seventh game clip.
    bpy.data.actions.remove(bpy.data.actions['Study'])
    originals = [obj for col in scene.collection.children if col.name[:2] in {'01', '02', '03'}
                 for obj in col.objects if obj.type == 'MESH']
    assert len(originals) == 21
    for obj in scene.objects:
        obj.hide_render = True
    for obj in originals:
        for mod in obj.modifiers:
            mod.show_viewport = mod.type == 'TRIANGULATE'
    deps = bpy.context.evaluated_depsgraph_get()
    models = []
    for original in originals:
        part = original.copy()
        part.data = bpy.data.meshes.new_from_object(
            original.evaluated_get(deps), preserve_all_data_layers=True, depsgraph=deps)
        part.modifiers.clear()
        part.parent = None
        part.hide_render = False
        # Allow enough range for the gold thread over dark fabric. The fabric
        # shader uses its own image and does not read the solid viewport colour.
        if original.name == 'Saddlecloth • garnet':
            for sample in part.data.color_attributes['Pigment'].data:
                sample.color = (1, 1, 1, 1)
        models.append(part)

    for part in models:
        scene.collection.objects.link(part)
    model = models[0]
    select(model)
    for part in models:
        part.select_set(True)
    bpy.ops.object.join()
    model.name = model.data.name = 'Noble'
    assert len(model.data.loop_triangles) == 5000
    assert max(v.co.y for v in model.data.vertices) <= 1.e-6
    return model


def main(out):
    assert bpy.app.background and out.suffix == '.glb'
    shared = Path(__file__).resolve().parents[2] / 'Human-13/Iteration-04/export.py'
    horse = runpy.run_path(str(shared))
    scene = bpy.context.scene
    rig = bpy.data.objects['Noble • Rig']
    model = assemble(scene, rig, horse['select'])
    horse['paint_skin'](scene, model)
    model.data.materials[0].name = 'Noble • Coat and tack'
    horse['select'](model)
    mirror = model.modifiers.new('Complete skin', 'MIRROR')
    mirror.use_axis = (False, True, False)
    mirror.merge_threshold = .000001
    mirror.use_mirror_vertex_groups = True
    bpy.ops.object.modifier_apply(modifier=mirror.name)
    assert len(model.data.loop_triangles) == 10000
    assert all(0 < len(v.groups) <= 4 and abs(sum(g.weight for g in v.groups) - 1) < 1.e-5
               for v in model.data.vertices)
    with tempfile.TemporaryDirectory(dir=out.parent) as staging:
        staged = Path(staging) / out.name
        horse['write_skin'](rig, model, staged)
        horse['verify'](staged, rig)
        staged.replace(out)
    print('Verified', out)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    main(Path(args[0]).resolve() if args else Path(bpy.data.filepath).with_suffix('.glb'))
