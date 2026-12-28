"""Bake the equipped Noble palfrey using the project's riding horse exporter.

Run in background Blender with Noble-02.blend open. No changes are saved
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
    assert len(originals) == 24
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


def overlaps(mesh):
    """Return faces that overlap within the editable half of the atlas."""
    bpy.context.scene.tool_settings.use_uv_select_sync = True
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_mode(type='FACE')
    bpy.ops.mesh.select_all(action='DESELECT')
    bpy.ops.uv.select_overlap(extend=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return {f.index for f in mesh.polygons if f.select}


def unwrap(model):
    """Allocate extra resolution to the portrait, goldwork and embroidered cloth."""
    mesh = model.data
    mesh.uv_layers.active = mesh.uv_layers.new(name='Game')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=.71, area_weight=.18, island_margin=.0014,
                             margin_method='FRACTION', correct_aspect=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    # Smart Project can fold an island back over itself near a tight return.
    # Split the flagged triangles before packing. Mirror only after baking.
    isolated = {face: i for i, face in enumerate(sorted(overlaps(mesh)))}
    materials = [m.name.rsplit('/', 1)[-1].strip() for m in mesh.materials]
    density = {'Sunlit gold': .78, 'Sapphire': 1.9, 'Reflection': 6.45, 'Horn': .62,
               'Ear velvet': 1.36, 'Silk folds': .76, 'Cordovan': 1.32,
               'Claret': 1.85, 'Chased gold': 1.48}
    tint = mesh.color_attributes.new(name='Game tint', type='FLOAT_COLOR', domain='CORNER')
    pigment = mesh.color_attributes['Pigment'].data
    game = mesh.uv_layers['Game'].data
    # Scaling by chart preserves continuity within each material. The crest
    # lights, lapis and blaze must be free to exceed the local pigment.
    for face in mesh.polygons:
        material = materials[face.material_index]
        scale = density[material]
        portrait = face.center.x < -1.01
        if portrait and material in {'Sunlit gold', 'Cordovan'}:
            scale = 1.64
        painted = material in {'Silk folds', 'Claret'} or (material == 'Sunlit gold' and portrait)
        for corner in face.loop_indices:
            game[corner].uv *= scale
            if face.index in isolated:
                # A temporary grid beyond the scaled atlas makes each return
                # an independent island. The packer places it back in 0..1.
                game[corner].uv.x += 8 + isolated[face.index] % 8
                game[corner].uv.y += 8 + isolated[face.index] // 8
            if painted:
                tint.data[corner].color = (1, 1, 1, 1)
            else:
                rgb = pigment[corner].color[:3]
                tint.data[corner].color = (*(max(.003, c) for c in rgb), 1)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', shape_method='AABB',
                            margin_method='FRACTION', margin=.00145)
    bpy.ops.object.mode_set(mode='OBJECT')
    assert not overlaps(mesh), 'Overlapping islands before the mirror bake'
    mesh.uv_layers['Game'].active_render = True


def paint(scene, model, bake):
    """Bake the bespoke half atlas with the other half present for contact shadows."""
    unwrap(model)
    other = model.copy()
    other.scale.y = -1.
    scene.collection.objects.link(other)
    colour = bake(scene, model, False)
    packed = bake(scene, model, True)
    bpy.data.objects.remove(other, do_unlink=True)
    mesh = model.data
    mesh.uv_layers.remove(mesh.uv_layers['Surface'])
    mesh.color_attributes.remove(mesh.color_attributes['Pigment'])
    mesh.color_attributes.active_color = mesh.color_attributes['Game tint']
    mesh.materials.clear()
    material = bpy.data.materials.new('Noble • Coat and tack')
    material.use_backface_culling = True
    mesh.materials.append(material)
    nodes = material.node_tree.nodes
    link = material.node_tree.links.new
    shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    base = nodes.new('ShaderNodeTexImage')
    base.image = colour
    tint = nodes.new('ShaderNodeVertexColor')
    tint.layer_name = 'Game tint'
    mix = nodes.new('ShaderNodeMixRGB')
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = 1.
    link(base.outputs['Color'], mix.inputs[1])
    link(tint.outputs['Color'], mix.inputs[2])
    link(mix.outputs[0], shader.inputs['Base Color'])
    orm = nodes.new('ShaderNodeTexImage')
    orm.image = packed
    channels = nodes.new('ShaderNodeSeparateColor')
    link(orm.outputs['Color'], channels.inputs[0])
    link(channels.outputs[1], shader.inputs['Roughness'])
    link(channels.outputs[2], shader.inputs['Metallic'])
    group = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    group.interface.new_socket(name='Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    extra = nodes.new('ShaderNodeGroup')
    extra.node_tree = group
    link(channels.outputs[0], extra.inputs['Occlusion'])


def main(out):
    assert bpy.app.background and out.suffix == '.glb'
    shared = Path(__file__).resolve().parents[2] / 'Human-13/Iteration-04/export.py'
    horse = runpy.run_path(str(shared))
    scene = bpy.context.scene
    rig = bpy.data.objects['Noble • Rig']
    model = assemble(scene, rig, horse['select'])
    paint(scene, model, horse['bake'])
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
