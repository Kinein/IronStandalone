"""Validate the saved Blender file, not just the generator's in-memory data."""
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector
import json
import math

root=Path(__file__).resolve().parents[3]/'local-specs'/'west-route'
survey=json.loads((root/'survey.json').read_text())
gallery=bpy.data.scenes['00 · Western route']
layout=bpy.data.scenes['14 · Western survey']
library={obj.data.name:obj for obj in gallery.objects if obj.type=='MESH'}
shots={sc['still']:sc for sc in bpy.data.scenes if 'still' in sc}
assert len(shots)==13
assert bpy.context.scene==shots['wagon'],bpy.context.scene
assert all(sc.camera and sc.unit_settings.system=='METRIC' for sc in bpy.data.scenes)
assert all(sc.get('region') in ('Greenhollow','Silkwood','Deepwood') for sc in shots.values())
assert all(im.packed_file for im in bpy.data.images if im.source=='FILE')
assert len(bpy.data.libraries)==0
assert not any(obj.type=='ARMATURE' for obj in bpy.data.objects)
assert all(ob.asset_data for ob in library.values())

catalogue=[]
for name,ob in sorted(library.items()):
    m=ob.data
    assert ob.name==name and ob['socket'] and ob['region']
    assert ob.asset_data.description==ob['socket'],ob.name
    assert ob.preview and ob.preview.image_size[0]>=128,ob.name
    assert m.color_attributes.active_color.name=='Paint'
    assert m.uv_layers.active.name=='Brushwork'
    assert len(m.uv_layers.active.data)==len(m.loops)
    assert all(0<=a<=1 for uv in m.uv_layers.active.data for a in uv.uv),name
    assert all(math.isfinite(x) for v in m.vertices for x in v.co)
    assert all(slot for slot in m.materials)
    bm=bmesh.new()
    bm.from_mesh(m)
    bad_edges=[e for e in bm.edges if not e.is_manifold or not e.is_contiguous]
    bad_faces=[f for f in bm.faces if f.calc_area()<1e-12]
    assert not bad_edges and not bad_faces,(name,len(bad_edges),len(bad_faces))
    bm.free()
    catalogue.append(dict(name=name,zone=ob['region'],pivot=ob['socket'],vertices=len(m.vertices),
                          triangles=len(m.loop_triangles),size=[round(v,3) for v in ob.dimensions]))
print('Editable models',len(library),'triangles',sum(entry['triangles'] for entry in catalogue),flush=True)

# Mesh data must be shared, while transforms stay independent. The unlinked
# objects below are the site-specific studio ground, lights and map surfaces.
placements=0
used=set()
for scene in [*shots.values(),layout]:
    for ob in scene.objects:
        if ob.type!='MESH' or ob.data.name not in library:
            continue
        base=library[ob.data.name]
        assert ob.data==base.data and ob!=base
        assert ob.asset_data is None
        assert min(ob.scale)>0
        used.add(ob.data.name)
        placements+=1
    assert scene.camera.name in scene.objects
print('Linked placements',placements,'of',len(used),'different models')
assert not set(library)-used,sorted(set(library)-used)


def named(s,stem):
    return [ob for ob in s.objects if ob.type=='MESH' and ob.data.name.endswith(' · '+stem)]


assert len(library)==84
for sc in (shots['brackenford'],layout):
    assert len(named(sc,'Open house'))==3
    for ob in named(sc,'Open house')+named(sc,'Translator'):
        assert any(p.type=='MESH' and p.data.name=='Carving · '+ob['door_mark'] for p in ob.children)
        assert any(p.type=='MESH' and p.location.z>.23 for p in ob.children)
    assert len(named(sc,'Flour drawing'))==1
    gates=named(sc,'Garden gate')
    assert len(gates)==(2 if sc==layout else 1)
    if sc==layout:
        assert {gate.parent['site'] for gate in gates}=={'town','boars'}
    assert len(named(sc,'Well'))==1
    assert named(sc,'Loose board')==[] or named(sc,'Loose board')[0].parent.data.name=='Greenward · Lodge'
assert all(ob.parent==named(shots['table'],'Lodge')[0] for ob in named(shots['table'],'Supper place'))
assert len(named(shots['den'],'Broken basket'))==3
assert len(named(shots['den'],'Empty cocoon'))==3
assert len(named(shots['wagon'],'Footprints'))==5
assert len(named(shots['brackenford'],'Translator'))==1
assert len(named(shots['brackenford'],'Watch bell'))==1
assert len(named(shots['table'],'Supper place'))==2
assert len(named(shots['yard'],'Drying frame'))==1
vapour=[ob for ob in shots['yard'].objects if ob.name.startswith('06 · Vapour')]
assert len(vapour)==3 and all(ob.parent.data.name=='Yard · Copper vat' for ob in vapour)
assert len(named(shots['birchwalk'],'Lost basket'))==3
assert len(named(layout,'Thorn fence'))==1
assert len(named(layout,'Bridge span'))==20
for key in ('wagon','scouts','brackenford','yard','oakheart','lodge','glade','roots'):
    assert len(shots[key].objects)>10

pivots={ob['site']:ob for ob in layout.objects if 'site' in ob}
assert len(pivots)==len(survey['sites'])+len(survey['bridges'])
for site in survey['sites']:
    parent=pivots[site['id']]
    assert (parent.location-Vector((site['x'],-site['z'],site['y']))).length<.001
    assert any(p.type=='MESH' for p in parent.children)
    if site['id'] not in ('spiders','silk'):
        assert not any(c.type=='MESH' and c.data.name.startswith('Web trail · Torn') for c in parent.children)
bpy.context.window.scene=layout
for marker in layout.timeline_markers:
    layout.frame_set(marker.frame)
    assert layout.camera==marker.camera,marker.name
assert len(layout.timeline_markers)==1+len(pivots)
layout.frame_set(1)
bpy.context.view_layer.update()
stands=bpy.data.collections['Survey · Woods']
assert all(ob.modifiers[0].node_group and not list(ob.modifiers[0].node_warnings) for ob in stands.objects)
assert sum(len(ob.data.vertices) for ob in stands.objects)==layout['stands']
graph=bpy.context.evaluated_depsgraph_get()
repeats=sum(1 for child in graph.object_instances if child.is_instance)
print('Survey instances',repeats,'expected',layout['stands'],flush=True)
assert repeats==layout['stands']>0
print('Survey',len(survey['grid']),'cells,',len(pivots),'parents and',len(layout.timeline_markers),'matched cameras')
bpy.context.window.scene=gallery
bpy.context.view_layer.update()
for obj in (library['Brackenford · Translator'],library['Brackenford · Open house'],library['Greenward · Lodge']):
    for x in [-.5,0,.5]:
        height=next((h for h in range(32,301,2)
                    if obj.ray_cast((x,-5,h/100),(0,1,0),distance=4.5)[0]),301)
        print(obj.name,'lowest obstruction at',x,'is',height,'cm above ground')
        assert height>=216,(obj.name,x,height)
tree=library['Oakheart · Elder']
for x in range(-68,69,2):
    assert not any(tree.ray_cast((x/100,-9,h/100),(0,1,0),distance=18)[0]
                   for h in range(0,231,3)),x
print('Cottage and lodge thresholds clear. Oakheart clears 1.36 × 2.30 m along local Y.')
(root/'catalogue.json').write_text(json.dumps(catalogue,indent=2,ensure_ascii=False)+'\n')
print('Saved-file verification passed')
