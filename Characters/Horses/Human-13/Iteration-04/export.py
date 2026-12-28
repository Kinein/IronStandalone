"""Build the skinned mount GLB in an isolated Blender session.

Run with the source .blend open in background mode. This works on a
temporary copy of the evaluated negative Y side and never saves the scene.
"""
import json
import math
from pathlib import Path
import struct
import sys
import tempfile

import bpy
import numpy as np


def select(obj):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def collect(scene, armature):
    """Keep authored normals, UVs, and skin weights. Pack the two sides together."""
    if bpy.context.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    armature.data.pose_position = 'REST'
    scene.frame_set(1)
    groups = [c for c in scene.collection.children if c.name[:2] in {'01', '02', '03'}]
    objects = [ob for c in groups for ob in c.objects if ob.type == 'MESH']
    assert len(objects) == 19
    assert not bpy.data.objects['Cinnamon • anatomy']['Relaxed stance']
    for obj in scene.objects:
        obj.hide_render = True
    # Apply triangulation before the Y mirror, as in the editable model.
    for obj in objects:
        for mod in obj.modifiers:
            if mod.type != 'TRIANGULATE':
                mod.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get()
    parts = []
    for obj in objects:
        part = obj.copy()
        part.data = bpy.data.meshes.new_from_object(
            obj.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        part.modifiers.clear()
        part.parent = None
        part.hide_render = False
        part.hide_viewport = False
        parts.append(part)
    for part in parts:
        scene.collection.objects.link(part)
    obj = parts[0]
    select(obj)
    for part in parts[1:]:
        part.select_set(True)
    bpy.ops.object.join()
    obj.name = 'Cinnamon'
    obj.data.name = 'Cinnamon'
    assert len(obj.data.loop_triangles) == 5000
    assert max(v.co.y for v in obj.data.vertices) < 1.e-6
    return obj


def prepare_surface(obj):
    mesh = obj.data
    # Keep the planes crisp at a distance. Bake pigment-relative detail into
    # non-overlapping islands, and carry the broad colour changes on COLOR_0.
    source = mesh.color_attributes['Pigment']
    assert source.domain == 'CORNER'
    paint = np.empty((len(mesh.loops), 4), dtype='f')
    source.data.foreach_get('color', paint.ravel())
    paint[:, :3] = np.minimum(1., np.sqrt(np.maximum(paint[:, :3], .009)) + .084)
    paint[:, 3] = 1.
    base = mesh.color_attributes.new(name='Game tint', type='FLOAT_COLOR', domain='CORNER')
    base.data.foreach_set('color', paint.ravel())
    layer = mesh.uv_layers.new(name='Game')
    mesh.uv_layers.active = layer
    select(obj)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.145, area_weight=.2, island_margin=.0032,
                             margin_method='FRACTION', correct_aspect=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh.uv_layers['Game'].active_render = True


def bake(scene, obj, packed):
    size = 1024 if packed else 2048
    image = bpy.data.images.new('Tack and coat ORM' if packed else 'Tack and coat',
                                width=size, height=size, alpha=False)
    if packed:
        image.colorspace_settings.name = 'Non-Color'
    for material in obj.data.materials:
        nodes = material.node_tree.nodes
        links = material.node_tree.links
        shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
        output = next(n for n in nodes if n.type == 'OUTPUT_MATERIAL')
        emit = nodes.new('ShaderNodeEmission')
        if packed:
            # A little contact shadow at the girth, bridle, hairline and joints.
            ao = nodes.new('ShaderNodeAmbientOcclusion')
            ao.inputs['Distance'].default_value = .109
            ao.samples = 3
            falloff = nodes.new('ShaderNodeMath')
            falloff.operation = 'MULTIPLY_ADD'
            falloff.inputs[1].default_value = .69
            falloff.inputs[2].default_value = .31
            links.new(ao.outputs['AO'], falloff.inputs[0])
            orm = nodes.new('ShaderNodeCombineXYZ')
            links.new(falloff.outputs[0], orm.inputs[0])
            for i, key in enumerate(('Roughness', 'Metallic'), 1):
                param = shader.inputs[key]
                if param.is_linked:
                    links.new(param.links[0].from_socket, orm.inputs[i])
                else:
                    orm.inputs[i].default_value = param.default_value
            links.new(orm.outputs[0], emit.inputs['Color'])
        else:
            attr = nodes.new('ShaderNodeVertexColor')
            attr.layer_name = 'Game tint'
            ratio = nodes.new('ShaderNodeMixRGB')
            ratio.blend_type = 'DIVIDE'
            ratio.inputs[0].default_value = 1.
            links.new(shader.inputs['Base Color'].links[0].from_socket, ratio.inputs[1])
            links.new(attr.outputs[0], ratio.inputs[2])
            links.new(ratio.outputs[0], emit.inputs['Color'])
        links.new(emit.outputs[0], output.inputs['Surface'])
        dest = nodes.new('ShaderNodeTexImage')
        dest.image = image
        nodes.active = dest
    select(obj)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 16 if packed else 1
    scene.cycles.use_denoising = False
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.seed = 13
    status = bpy.ops.object.bake(type='EMIT', use_clear=True, use_selected_to_active=False,
                                 margin_type='EXTEND', margin=8 if packed else 14, uv_layer='Game')
    assert status == {'FINISHED'}
    image.pack()
    return image


def paint_skin(scene, obj):
    prepare_surface(obj)
    # An unselected mirrored half casts contact shadows across the centre seam.
    other = obj.copy()
    other.scale.y = -1.
    scene.collection.objects.link(other)
    colour = bake(scene, obj, False)
    packed = bake(scene, obj, True)
    bpy.data.objects.remove(other, do_unlink=True)
    mesh = obj.data
    mesh.uv_layers.remove(mesh.uv_layers['Surface'])
    mesh.color_attributes.remove(mesh.color_attributes['Pigment'])
    mesh.color_attributes.active_color = mesh.color_attributes['Game tint']
    mesh.materials.clear()
    mat = bpy.data.materials.new('Cinnamon • Coat and tack')
    mat.use_backface_culling = True
    mesh.materials.append(mat)
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    base = nodes.new('ShaderNodeTexImage')
    base.image = colour
    tint = nodes.new('ShaderNodeVertexColor')
    tint.layer_name = 'Game tint'
    mix = nodes.new('ShaderNodeMixRGB')
    mix.blend_type = 'MULTIPLY'
    mix.inputs[0].default_value = 1.
    links.new(base.outputs['Color'], mix.inputs[1])
    links.new(tint.outputs['Color'], mix.inputs[2])
    links.new(mix.outputs['Color'], shader.inputs['Base Color'])
    texture = nodes.new('ShaderNodeTexImage')
    texture.image = packed
    split = nodes.new('ShaderNodeSeparateColor')
    links.new(texture.outputs[0], split.inputs[0])
    links.new(split.outputs[1], shader.inputs['Roughness'])
    links.new(split.outputs[2], shader.inputs['Metallic'])
    group = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    group.interface.new_socket(name='Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    extra = nodes.new('ShaderNodeGroup')
    extra.node_tree = group
    links.new(split.outputs[0], extra.inputs['Occlusion'])


def reflect(obj):
    select(obj)
    mirror = obj.modifiers.new('Complete skin', 'MIRROR')
    mirror.use_axis = (False, True, False)
    mirror.use_clip = True
    mirror.merge_threshold = .000001
    mirror.use_mirror_vertex_groups = True
    bpy.ops.object.modifier_apply(modifier=mirror.name)
    mesh = obj.data
    assert (len(mesh.vertices), len(mesh.loop_triangles)) == (5142, 10000)
    assert all(0 < len(v.groups) <= 4 and abs(sum(g.weight for g in v.groups) - 1.) < 1.e-5
               for v in mesh.vertices)


def sample_controls(scene, factor=4):
    # Solve before sampling. Interpolating sparse FK rotations alone lets hooves
    # sink between frames, even when the IK controllers are perfectly planted.
    for action in bpy.data.actions:
        first, last = action.frame_range
        assert first == 1
        bag = action.layers[0].strips[0].channelbags[0]
        for curve in bag.fcurves:
            for key in reversed(curve.keyframe_points):
                key.co.x = first + (key.co.x - first) * factor
            curve.update()
        action.frame_end = first + (last - first) * factor
    scene.render.fps *= factor
    scene.frame_end *= factor


def write_skin(armature, obj, out):
    select(obj)
    obj.parent = armature
    modifier = obj.modifiers.new('Game skin', 'ARMATURE')
    modifier.object = armature
    armature.select_set(True)
    armature.hide_render = False
    sample_controls(bpy.context.scene)
    armature.data.pose_position = 'POSE'
    # The character faces -X in the studio and +Z in the riding controller.
    armature.rotation_euler.z = math.pi / 2
    bpy.context.scene.frame_set(1)
    bpy.context.view_layer.update()
    result = bpy.ops.export_scene.gltf(
        filepath=str(out), export_format='GLB', use_selection=True,
        export_texcoords=True, export_normals=True, export_skins=True,
        export_vertex_color='NAME', export_vertex_color_name='Game tint', export_all_vertex_colors=False,
        export_morph=False, export_materials='EXPORT',
        export_def_bones=True, export_armature_object_remove=True, export_influence_nb=4, export_leaf_bone=False,
        export_animations=True, export_animation_mode='ACTIONS',
        export_force_sampling=True, export_frame_range=False,
        export_anim_slide_to_zero=True, export_optimize_animation_size=True,
        export_optimize_animation_keep_anim_armature=False,
        export_rest_position_armature=True, export_current_frame=False)
    assert result == {'FINISHED'} and out.is_file()


def verify(path, rig):
    """Keep the runtime layout consistent if the Blender exporter changes."""
    with path.open('rb') as stream:
        magic, version, size, length, kind = struct.unpack('<4sIII4s', stream.read(20))
        assert (magic, version, size, kind) == (b'glTF', 2, path.stat().st_size, b'JSON')
        data = json.loads(stream.read(length))
    mesh, = data['meshes']
    draw, = mesh['primitives']
    skin, = data['skins']
    material, = data['materials']
    attrs = draw['attributes']
    assert draw.get('mode', 4) == 4 and data['accessors'][draw['indices']]['count'] == 30000
    assert {'POSITION', 'NORMAL', 'COLOR_0', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0'} <= attrs.keys()
    assert 'JOINTS_1' not in attrs and 'WEIGHTS_1' not in attrs
    assert 'occlusionTexture' in material
    pbr = material['pbrMetallicRoughness']
    assert 'baseColorTexture' in pbr and 'metallicRoughnessTexture' in pbr
    assert all('bufferView' in image for image in data['images'])
    joints = {data['nodes'][i]['name'] for i in skin['joints']}
    assert joints == {bone.name for bone in rig.data.bones if bone.use_deform}
    assert {'Root', 'Seat', 'Bit.L', 'Bit.R', 'Footrest.L', 'Footrest.R'} <= joints
    clips = {a['name'] for a in data['animations']}
    assert {'Idle', 'Walk', 'Trot', 'Canter', 'Gallop', 'Jump'} <= clips
    assert clips == {a.name for a in bpy.data.actions}


def main(out):
    assert bpy.app.background and out.suffix == '.glb'
    scene = bpy.context.scene
    rig = bpy.data.objects['Cinnamon • Rig']
    mesh = collect(scene, rig)
    paint_skin(scene, mesh)
    reflect(mesh)
    with tempfile.TemporaryDirectory(dir=out.parent) as staging:
        staged = Path(staging) / out.name
        write_skin(rig, mesh, staged)
        verify(staged, rig)
        staged.replace(out)
    print('Verified', out)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    main(Path(args[0]).resolve() if args else Path(bpy.data.filepath).with_suffix('.glb'))
