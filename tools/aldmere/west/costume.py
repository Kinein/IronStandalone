"""Painted mesh helpers shared by the western wolf and humanoid outfits.
One mesh, a single corner-colour layer and up to four influences per vertex.
"""
import bpy
import bmesh


def point(p):
    x,y,z=p
    return -z,-x,y


def skeleton(label,joints):
    arm=bpy.data.armatures.new(label)
    rig=bpy.data.objects.new(label+' • Rig',arm)
    bpy.context.scene.collection.objects.link(rig)
    arm.display_type='STICK'
    rig.show_in_front=False
    rig.select_set(True)
    bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(parent,p,q) in joints.items():
        joint=arm.edit_bones.new(name)
        joint.head=point(p)
        joint.tail=point(q)
        joint.use_deform=True
        if parent:
            joint.parent=arm.edit_bones[parent]
            joint.use_connect=(joint.head-joint.parent.tail).length<.00001
    bpy.ops.object.mode_set(mode='OBJECT')
    rig.select_set(False)
    return rig


def mix(a,b,t):
    return {a:1-t,b:t}


def rgba(h):
    if isinstance(h,str):return tuple(n/255 for n in bytes.fromhex(h))
    return h


def palette(label):
    mat=bpy.data.materials.new(label)
    mat.use_nodes=True
    shader=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Roughness'].default_value=.893
    node=mat.node_tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name='Paint'
    node.location=(-462,175)
    mat.node_tree.links.new(node.outputs['Color'],shader.inputs['Base Color'])
    return mat


def surface(label,rig,joints,mat,coat):
    coat.build()
    m=bpy.data.meshes.new(label)
    m.from_pydata(coat.pts,[],coat.faces)
    assert not m.validate(verbose=True)
    paint=m.color_attributes.new('Paint','BYTE_COLOR','CORNER')
    for f,color in zip(m.polygons,coat.colors,strict=True):
        for j in f.loop_indices:paint.data[j].color_srgb=color
    m.materials.append(mat)
    mesh=bpy.data.objects.new(m.name,m)
    bpy.context.scene.collection.objects.link(mesh)
    mesh.parent=rig
    for name in joints:
        mesh.vertex_groups.new(name=name)
    for i,weights in enumerate(coat.weights):
        assert len(weights)<=4 and min(weights.values())>0 and abs(sum(weights.values())-1)<1e-5
        for name,w in weights.items():
            mesh.vertex_groups[name].add([i],w,'REPLACE')
    mod=mesh.modifiers.new('Stance','ARMATURE')
    mod.object=rig
    bm=bmesh.new()
    bm.from_mesh(m)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    errors=sum(not e.is_contiguous or not e.is_manifold for e in bm.edges)
    tiny=sum(f.calc_area()<1e-11 for f in bm.faces)
    assert errors==tiny==0,(errors,tiny)
    bm.to_mesh(m)
    bm.free()
    m.update()
    m.calc_loop_triangles()
    m.color_attributes.active_color_index=0
    m.color_attributes.render_color_index=0
    print(label,len(m.vertices),'vertices',len(m.loop_triangles),'tris',flush=True)
    return mesh


def publish(model,rig,path):
    bpy.ops.object.select_all(action='DESELECT')
    model.select_set(True)
    rig.select_set(True)
    names=bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
    opts=dict(filepath=str(path),export_format='GLB',
        use_selection=True,export_yup=True,export_skins=True,
        export_animations=False,export_all_influences=False,export_influence_nb=4,
        export_vertex_color='ACTIVE',export_all_vertex_colors=False,
        export_materials='EXPORT',export_attributes=False,export_colors=True)
    status=bpy.ops.export_scene.gltf(**{key:v for key,v in opts.items() if key in names})
    assert 'FINISHED' in status
    model.select_set(False)
    rig.select_set(False)
