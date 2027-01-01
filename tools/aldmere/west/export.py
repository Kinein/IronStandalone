"""Read the approved western scenes and pack their meshes for world.html.

Run on Western-Route.blend in Blender, without saving. Coordinates in the
package are metres, X east, Y up, Z south. See README for the full rebuild.
"""
from base64 import b64encode
from hashlib import sha256
import json
from math import degrees
from pathlib import Path
import struct
import bmesh
import bpy
from mathutils.bvhtree import BVHTree
import numpy as np

OUT = Path(__file__).resolve().parents[3] / 'local-specs' / 'aldmere-game'
OUT.mkdir(exist_ok=True, parents=True)
SCENES = {s.name[:2]: s for s in bpy.data.scenes}
LIBRARY = {o.data: o.name.split(' · ')[-1] for o in SCENES['00'].objects if o.asset_data and o.type == 'MESH'}
assert len(LIBRARY) == len(set(LIBRARY.values())) == 84
MATERIALS = ['Paint', 'Iron', 'Copper', 'Glow', 'Linen', 'Silk', 'Thread', 'Water']
STANDS = {'Silver birch', 'Oak', 'Woodland oak', 'Apple tree', 'Cedar', 'Cut bank', 'Mossy boulder'}
# Pass over the low items, brush past the foliage and walk through the rent in the web.
SOLID = {
    'Broken wagon', 'Supply barrel', 'Open chest', 'Packing crate', 'Scout tent', 'Torn shelter',
    'Watch bell', 'Well', 'Garden gate', 'Split rail', 'Thorn fence', 'Cider press', 'Hay cart',
    'Cottage', 'Open house', 'Translator', 'Lodge', 'Dye house', 'Chopping block', 'Log pile',
    'Trestle table', 'Bench', 'Flour sack', 'Bolt shelf', 'Drying frame', 'Indigo rack',
    'Campfire', 'Last shroud', 'Cut window', 'Copper vat', 'Bare column', 'Column', 'Old sluice',
    'Ore tub', 'Pit props', 'Pit winch', 'Elder', 'Lintel', 'Lantern', 'Cut bank', 'Bridge span',
    'Grist mill', 'Breached watch', 'Apple loft', 'Drystone', 'Hurdle', 'Hayrick', 'Wash line', 'Dovecote', 'Orchard fork',
    'Red fold', 'Hay crib', 'Stock trough', 'Wool hurdles', 'Southgate watch',
    'Rest chapel', 'Lychgate', 'Wheat marker', 'Old tablet',
    'Sun shelf', 'River stones', 'Split slate', 'Lichen tor', 'Moss slab', 'Rock shelter', 'Hollow snag',
    'Nurse log', 'Trail coffer', 'Empty coffer',
    'Fold post', 'Fold bars', 'Slate scarp', 'Washer rail', 'Skid log', 'Saw block', 'Marl', 'Fallen cart', 'Riven slate', 'Log shelter', 'Ore windlass',
    'Bee house', 'Picker ladder', 'Crook light', 'High shelf', 'Windthrow', 'Shield and pack', 'Windpump', 'Pump trough',
    'Red Sail fork', 'Ore headframe', 'Rail stop', 'Alder flume', 'Blast face', 'Blue schist', 'Wolf oak', 'Sun wheel', 'Lost hour',
    'Charcoal kiln', 'Ash awning', 'Charcoal basket', 'Cleaved billets',
    'Watch glass', 'Chart desk', 'Sheaf oven', 'Hearth hook', 'Oven shelter', 'Bakeboard',
    'Boundary wall', 'Lane stile', 'Rook ward', 'Writing bench', 'Cider stall', 'Kiln jars'
}

# The old river walk and the new road share the same Drystone pivot.
# A far copy only changes what is submitted to the GPU. Footprints,
# picking indices and all working Blender meshes stay at full detail.
VILLAGE_LODS = {
    # distance in metres, triangle budget
    'Drystone': (37, 292), 'Boundary wall': (42, 834),
    'High shelf': (44, 582), 'Blue schist': (41, 640), 'Bramble': (24, 1780),
    'Cottage': (61, 4600), 'Open house': (59, 5150), 'Translator': (64, 5620)
}
data = bytearray()
meshes = {}
colliders = {}


def fetch(collection, attribute, channels, dtype=np.float32):
    a = np.empty(len(collection)*channels, dtype=dtype)
    collection.foreach_get(attribute, a)
    return a.reshape(-1,channels)


def position(pts):
    return pts[:, [0,2,1]] * [1,1,-1]


def add_block(a):
    # The reader can address each block with native typed arrays.
    offset = len(data)
    data.extend(a if isinstance(a, bytes) else a.tobytes())
    data.extend(bytes(-len(data) % 4))
    return offset


def footprint(key, mesh, coords):
    """Sample the body-height slice. Never seal a doorway with a bounding box."""
    low, high = (.37, 1.94)
    if key in ('Open house', 'Translator', 'Lodge', 'Dye house'):
        low, high = .52, 2.065
    if key == 'Elder':
        low = .67
    if key == 'Bridge span':
        low = .40
    vertices = coords.tolist()
    tree = BVHTree.FromPolygons(vertices, [list(f.vertices) for f in mesh.polygons])
    unit = .08
    min_x, _, min_z = np.floor(coords.min(axis=0)/unit).astype(int)-4
    max_x, _, max_z = np.ceil(coords.max(axis=0)/unit).astype(int)+4
    mask = np.zeros((max_z-min_z+1, max_x-min_x+1), dtype=bool)
    # Vertical rays include tabletops, wheels and lintels. A near-surface check
    # also catches the vertical sides of walls taller than the traveller.
    for j in range(3, len(mask)-3):
        z = (j+min_z)*unit
        for i in range(3, len(mask[0])-3):
            x = (i+min_x)*unit
            if (tree.ray_cast((x,low,z), (0,1,0), high-low)[0] is not None or
                tree.find_nearest((x,1.08,z), .063)[0] is not None or
                tree.find_nearest((x,low+.02,z), .063)[0] is not None):
                mask[j,i] = True
    solid = mask.copy()
    for i in range(-3,4):
        for j in range(-3,4):
            if i*i+j*j <= 9:
                solid |= np.roll(mask, (j,i), axis=(0,1))
    # Rows are contiguous. The unused bits are only at the end of the last row.
    assert solid.any(), key
    colliders[key] = [round(min_x*unit,4), round(min_z*unit,4), unit, solid.shape[1], solid.shape[0],
                      b64encode(np.packbits(solid,bitorder='little')).decode()]
    # The camera can see over a bench and past the low corners of a tent.
    # Trace the uneven silhouettes once, at 5 cm height resolution, using
    # the existing footprint grid. Flat low pieces use mesh bounds instead.
    if key in ('Scout tent','Torn shelter','Broken wagon','Campfire','Well',
               'Watch bell','Hurdle','Wool hurdles','Hay cart','Thorn fence','Hayrick',
               'Split rail','Drystone','Garden gate','Log pile','Nurse log','Moss slab',
               'River stones','Sun shelf','Split slate','Stock trough','Empty coffer','Chopping block',
               'Fold post','Fold bars','Slate scarp','Washer rail','Skid log','Saw block','Marl','Fallen cart','Riven slate','High shelf','Windthrow','Shield and pack','Pump trough',
               'Rail stop','Alder flume','Blast face','Blue schist','Wolf oak','Ore headframe','Lost hour',
               'Charcoal kiln','Charcoal basket','Cleaved billets','Bakeboard','Chart desk','Watch glass',
               'Boundary wall','Lane stile','Rook ward','Writing bench','Cider stall','Kiln jars'):
        tops = np.zeros_like(solid, dtype=np.uint8)
        start = float(coords[:,1].max())+.15
        for j,i in zip(*np.nonzero(solid)):
            ray = ((i+min_x)*unit, start, (j+min_z)*unit)
            hit = tree.ray_cast(ray, (0,-1,0))[0]
            if hit is not None:
                tops[j,i] = int(max(0,min(255,np.ceil(hit.y*20))))
        # At a fence, use the same boot radius for support and for the
        # solid slice. A short ray fringe is sufficient at tent ropes.
        radius = 1 if key in ('Scout tent','Torn shelter','Broken wagon','Campfire','Well','Watch bell') else 3
        crown = np.maximum.reduce([np.roll(tops,(j,i),axis=(0,1))
                                   for j in range(-radius,radius+1) for i in range(-radius,radius+1)
                                   if radius == 1 or i*i+j*j <= radius*radius])
        colliders[key].append(b64encode(crown.tobytes()).decode())


def pack(key, mesh, detail=True):
    assert key not in meshes
    mesh.calc_loop_triangles()
    triangles = mesh.loop_triangles
    assert len(mesh.vertices) < 65536
    points = position(fetch(mesh.vertices,'co',3))
    if key in SOLID:
        footprint(key, mesh, points)
    # Quantize each model independently. Blender's local pivot is preserved.
    lo = points.min(axis=0)
    width = np.maximum(.001, points.max(axis=0)-lo)
    p = add_block(np.rint((points-lo)/width*65535).astype('<u2'))
    f = add_block(fetch(triangles,'vertices',3,np.int32).astype('<u2'))
    loops = fetch(triangles,'loops',3,np.int32)
    pigments = fetch(mesh.color_attributes['Paint'].data,'color_srgb',4)
    colors = np.rint(pigments[loops,:3]*255).clip(0,255).astype('u1')
    uniform = bool((colors == colors[:,0:1,:]).all())
    c = add_block(colors[:,0] if uniform else colors)
    brush = mesh.uv_layers.get('Brushwork') if detail else None
    uv = None
    if brush:
        coords = fetch(brush.data,'uv',2)[loops]
        assert coords.min() >= 0 and coords.max() <= 1, key
        uv = add_block(np.rint(coords*65535).astype('<u2'))
    kinds = [MATERIALS.index(m.name.split(' | ')[1].split('.')[0]) if m.name.startswith('West | ') else 0
             for m in mesh.materials]
    mat = None
    if any(kinds):
        mat = add_block(np.array(kinds, dtype='u1')[fetch(triangles,'material_index',1,np.int32)])
    meshes[key] = dict(n=len(points), t=len(triangles), lo=list(lo), width=list(width),
                       p=p, f=f, c=c, uniform=uniform, uv=uv, mat=mat)
    if key in VILLAGE_LODS:
        distance, budget = VILLAGE_LODS[key]
        meshes[key]['range'] = distance
        reduced(key, mesh, retain=True, levels=[('~', budget)])


def reduced(key, mesh, retain=False, levels=None):
    """Remove small detached leaf tips before simplifying the larger crowns."""
    bm = bmesh.new()
    bm.from_mesh(mesh)
    hidden = []
    for first in bm.verts:
        if first.tag:
            continue
        first.tag = True
        island = [first]
        for v in island:
            for e in v.link_edges:
                other = e.other_vert(v)
                if not other.tag:
                    other.tag = True
                    island.append(other)
        if not retain and len(island) < (12 if key == 'Cedar' else 24):
            hidden.extend(island)
    bmesh.ops.delete(bm,geom=hidden,context='VERTS')
    temp = mesh.copy()
    bm.to_mesh(temp)
    bm.free()
    model = bpy.data.objects.new('Distance study',temp)
    bpy.context.scene.collection.objects.link(model)
    decimate = model.modifiers.new('Silhouette','DECIMATE')
    temp.calc_loop_triangles()
    initial = len(temp.loop_triangles)
    for mark, budget in levels or [('~',1150),('^',194)]:
        if mesh.name.endswith('boulder') and mark == '~':
            continue
        decimate.ratio = min(1.,budget/max(1,initial))
        target = model.evaluated_get(bpy.context.evaluated_depsgraph_get())
        simplified = target.to_mesh()
        pack(mark + key, simplified, key in VILLAGE_LODS and key != 'Bramble')
        target.to_mesh_clear()
    bpy.data.objects.remove(model, do_unlink=True)
    bpy.data.meshes.remove(temp)


def part(o, parent=None):
    x,z,y = o.location
    sx,sz,sy = o.scale
    pitch,roll,yaw = o.rotation_euler
    assert o.rotation_mode == 'ZXY' or abs(pitch)+abs(roll)<1e-6
    key = LIBRARY.get(o.data,o.data.name)
    if key not in meshes:
        pack(key,o.data)
    item = [key, x, y, -z, degrees(yaw), sx, sy, sz, degrees(pitch), -degrees(roll)]
    row = [v if i == 0 else round(v,5) for i,v in enumerate(item)]
    if parent is not None:
        row.append(parent)
    return row


def site(group):
    anchor = next(o for o in group.objects if o.type == 'EMPTY')
    rows = []
    # Emit parent first, keeping the local coordinate system of its fittings.
    def visit(o, parent=None):
        row = part(o,parent)
        slot = len(rows)
        rows.append(row)
        for child in o.children:
            if child.type == 'MESH':
                visit(child,slot)
    for o in group.objects:
        if o.parent == anchor and o.type == 'MESH':
            visit(o)
    assert len(rows) == sum(o.type == 'MESH' for o in group.objects)
    x,z,y = anchor.location
    return anchor['site'], dict(at=[x,y,-z,degrees(anchor.rotation_euler.z)], items=rows)


def stand(obj):
    m = obj.data
    xyz = position(fetch(m.vertices,'co',3))
    scale = fetch(m.attributes['Scale'].data,'vector',3)
    yaw = fetch(m.attributes['Rotation'].data,'vector',3)[:,2]
    pts = np.column_stack((xyz,np.degrees(yaw),scale[:,0],scale[:,2]))
    assert np.allclose(scale[:,0],scale[:,1])
    return obj.name.split(' · ')[1], np.round(pts,4).tolist()


def chamber(scene):
    rows = []
    for o in scene.objects:
        if o.type == 'MESH' and not o.hide_render and not o.name.endswith(' · Mist'):
            assert not o.parent
            rows.append(part(o))
    return rows


def field_models(source):
    """Append only the primary meshes. Neither Blender source is saved by this export."""
    with bpy.data.libraries.load(str(source), link=False) as (library, loaded):
        loaded.objects = sorted(library.objects)
    kit = {}
    for obj in loaded.objects:
        if obj.type != 'MESH' or not obj.asset_data:
            continue
        key = obj.name.split(' · ')[-1]
        kit[key] = dict(kind=obj['kind'], radius=obj.get('trunk_radius', 0))
        pack(key, obj.data)
        if kit[key]['radius']:
            reduced(key, obj.data)
    assert len(kit) == 20
    return kit


def pasture_models(source, walks):
    """Use the existing field walks at their true local pivots. Never bake gallery transforms."""
    with bpy.data.libraries.load(str(source), link=False) as (library, loaded):
        loaded.objects = sorted(library.objects)
    parts = []
    for obj in loaded.objects:
        if obj.type != 'MESH' or obj.get('kit') != 'Grist':
            continue
        key = obj.name.split('.')[0]
        pack(key, obj.data)
        parts.append(key)
    assert 'Grist mill' in parts and 'Windshaft' in parts
    shared = ['WindOak','WaysideOak','HillOak','Spelt','FarSpelt','Drystone',
              'Hedgerow','FarHedgerow','Hayrick','Meadow','CiderCart','Russet',
              'Daisy','Poppy','Foxglove','WoodSorrel','Thistle','Bramble','Cypress',
              'Dovecote','Basket','Jug','Scree','Boulder','Moss']
    with bpy.data.libraries.load(str(walks), link=False) as (library, loaded):
        loaded.meshes = shared[:]
    trees = {'WindOak':.79,'WaysideOak':.56,'HillOak':.42,'Russet':.49,'Cypress':.29}
    # The field walks already have matched low silhouettes. These keep
    # the small disconnected oak crowns that the older decimator pruned.
    middle = [key for key in trees if key != 'Russet']
    with bpy.data.libraries.load(str(walks), link=False) as (_, low):
        low.meshes = ['Far' + key for key in middle]
    simplified = dict(zip(middle, low.meshes, strict=True))
    for key, mesh in zip(shared, loaded.meshes, strict=True):
        assert mesh, key
        pack(key, mesh)
        if key in trees:
            reduced(key, simplified.get(key,mesh), retain=key in simplified)
    def gallery(name, expected, canopies):
        path = source.with_name(name + '.blend')
        with bpy.data.libraries.load(str(path), link=False) as (library, loaded):
            loaded.objects = sorted(library.objects)
        pieces = []
        for obj in loaded.objects:
            if obj.type != 'MESH' or obj.get('kit') != name:
                continue
            key = obj.name.split('.')[0]
            assert key not in meshes, key
            pack(key, obj.data)
            pieces.append(key)
            if key in canopies:
                trees[key] = canopies[key]
                reduced(key, obj.data)
        assert len(pieces) == expected, (name, len(pieces))
        return sha256(path.read_bytes()).hexdigest(), pieces

    brook, brook_pieces = gallery('Hollowbrook', 76, {
        'Barked alder':.206, 'Late pear':1.074, 'Cliff pine':.581, 'Scarp yew':.583})
    bramble, bramble_pieces = gallery('Bramble', 25, {'Crest oak':1.427, 'Briar apple':.506})
    garth, garth_pieces = gallery('Garth', 25, {'Summer lime':1.636})
    return dict(pieces=parts, shared=shared, trees=trees, source=sha256(source.read_bytes()).hexdigest(),
                brook=brook, brookPieces=brook_pieces, bramble=bramble, bramblePieces=bramble_pieces,
                garth=garth, garthPieces=garth_pieces,
                walks=sha256(walks.read_bytes()).hexdigest())


for mesh, key in sorted(LIBRARY.items(),key=lambda entry:entry[1]):
    pack(key,mesh)
    if key in STANDS:
        reduced(key,mesh)

survey = SCENES['14']
sites = dict(site(group) for group in survey.collection.children if group.name.startswith('Site '))
woods = dict(stand(obj) for obj in survey.collection.children['Survey · Woods'].objects)
rooms = {name:chamber(SCENES[number]) for name,number in [('gorge','05'),('webs','08'),('roots','13')]}
assert len(sites)==16 and set(woods)==STANDS
assert set(LIBRARY.values()) <= {r[0] for rows in [s['items'] for s in sites.values()]+list(rooms.values()) for r in rows}
atlas = bpy.data.images['brushwork.jpg'].packed_file.data
field_source = Path(__file__).with_name('Field-Kit.blend')
field = field_models(field_source)
pasture = pasture_models(field_source.with_name('Greenhollow.blend'),
                         field_source.parents[2] / 'fieldwalks' / 'Field-Walks.blend')
header = dict(format=1,source=sha256(Path(bpy.data.filepath).read_bytes()).hexdigest(),
              fieldSource=sha256(field_source.read_bytes()).hexdigest(), field=field, pasture=pasture,
              materials=MATERIALS, models=sorted(LIBRARY.values()), meshes=meshes, woods=woods,
              sites=sites, rooms=rooms, masks=colliders, brush=[add_block(atlas),len(atlas)])
meta = json.dumps(header,separators=(',',':'),allow_nan=False).encode()
meta += b' '*(-len(meta)%4)
with (OUT/'Western-Route.bin').open('wb') as stream:
    stream.write(struct.pack('<I',len(meta)))
    stream.write(meta)
    stream.write(data)
print('West', len(meshes),'meshes including distances and terrain,',len(colliders),'collision masks,',
      sum(len(g['items']) for g in sites.values()),'site pieces,',sum(map(len,woods.values())),'woodland instances')
print('Triangle counts', {k:v['t'] for k,v in meshes.items() if k[0] in '~^'})
print('Wrote',OUT/'Western-Route.bin',len(data)+len(meta)+4,'bytes')
