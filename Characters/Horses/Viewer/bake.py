"""Bake contact lighting into a separate UV layer on a temporary evaluated mesh."""

import bpy
import numpy as np


def contact_map(points, faces, corners, bare):
    # This runs after mesh and stance capture. All changes stay in this process.
    scene = bpy.context.scene
    bpy.ops.object.select_all(action='DESELECT')
    for obj in scene.objects:
        obj.hide_render = True
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 32
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    scene.cycles.seed = 13
    bake = scene.render.bake
    bake.margin = 5
    bake.margin_type = 'EXTEND'
    bake.use_clear = True
    bake.use_selected_to_active = False
    bake.target = 'IMAGE_TEXTURES'
    resolution = 2048
    image = bpy.data.images.new("Contact bake", resolution, resolution, alpha=False, float_buffer=True)
    image.colorspace_settings.name = 'Non-Color'
    material = bpy.data.materials.new("Contact")
    if not material.use_nodes:
        material.use_nodes = True
    nodes = material.node_tree.nodes
    ao = nodes.new('ShaderNodeAmbientOcclusion')
    ao.inputs['Distance'].default_value = .116
    ao.samples = 2
    emission = nodes.new('ShaderNodeEmission')
    material.node_tree.links.new(ao.outputs['AO'], emission.inputs[0])
    output = next(n for n in nodes if n.type == 'OUTPUT_MATERIAL')
    material.node_tree.links.new(emission.outputs[0], output.inputs[0])
    target = nodes.new('ShaderNodeTexImage')
    target.image = image
    nodes.active = target

    def temporary(count):
        mesh = bpy.data.meshes.new("Evaluated horse")
        point_count = int(faces[:count].max()) + 1
        mesh.from_pydata(points[:point_count].tolist(), [], faces[:count].tolist())
        mesh.materials.append(material)
        mesh.update()
        obj = bpy.data.objects.new("Contact", mesh)
        scene.collection.objects.link(obj)
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        return obj

    # Unwrap once. The bare model uses the same prefix of the corner buffer.
    obj = temporary(len(faces))
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.00275, margin_method='FRACTION', area_weight=.25)
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.empty((faces.size, 2), dtype='f')
    obj.data.uv_layers.active.data.foreach_get('uv', uv.ravel())
    assert uv.min() >= 0 and uv.max() <= 1

    lighting = []
    for count in (len(faces), bare):
        if count == bare:
            bpy.data.objects.remove(obj, do_unlink=True)
            obj = temporary(count)
            obj.data.uv_layers.new().data.foreach_set('uv', uv[:3*count].ravel())
        obj.data.polygons.foreach_set('use_smooth', np.ones(count, dtype='?'))
        obj.data.normals_split_custom_set(corners[:3*count].tolist())
        bpy.context.view_layer.update()
        status = bpy.ops.object.bake(type='EMIT')
        assert status == {'FINISHED'}
        pixels = np.empty((resolution, resolution, 4), dtype='f')
        image.pixels.foreach_get(pixels.ravel())
        values = pixels[:, :, 0]
        assert np.isfinite(values).all() and values.min() < .05 and values.max() > .95
        lighting.append(values.copy())

    # Store separate visibility fields in R (equipped) and G (bare). Reducing
    # low-amplitude noise before PNG packing keeps the offline copy smaller.
    combined = bpy.data.images.new("Visibility", resolution, resolution, alpha=False)
    combined.colorspace_settings.name = 'Non-Color'
    pixels[:, :, :2] = np.round(np.stack(lighting, axis=2) * 63) / 63
    pixels[:, :, 2] = 0
    pixels[:, :, 3] = 1
    combined.pixels.foreach_set(pixels.ravel())
    combined.update()
    combined.pack()
    return uv, combined.packed_file.data
