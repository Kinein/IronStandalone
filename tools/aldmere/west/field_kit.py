"""Build the separate, reusable collection of field pieces. Run in Blender 5.3."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'fieldwalks')]
from craft import bpy, bmesh, assets, prepare, V, PROJECT
from compose import studio, camera, save
import catalogue

args = sys.argv[sys.argv.index('--') + 1:]
mode = args[0]
out = PROJECT / 'local-specs' / 'aldmere-game' / 'field-kit' / (args[1] if len(args) > 1 else 'build')
out.mkdir(exist_ok=True, parents=True)
catalogue.REVIEWS = out


def arrange(scene):
    rows = [('tree', 3.2, 0), ('rock', 1.38, 10.1), ('find', 1.12, 16.8)]
    for kind, step, depth in rows:
        def shelf(o):
            return 'rock' if o['kind'] == 'tree' and not o.get('trunk_radius') else o['kind']
        exhibits = [o for o in assets.values() if shelf(o) == kind]
        widths = []
        for obj in exhibits:
            coords = [p.co.x for p in obj.data.vertices]
            widths.append((min(coords), max(coords)))
        cursor = -.5*(sum(hi-lo+step for lo,hi in widths)-step)
        for obj,(lo,hi) in zip(exhibits,widths):
            obj.location = (cursor-lo, -depth, 0)
            cursor += hi-lo+step
    studio(scene, day=1.27, strength=.98)
    view = camera(scene,(6,26,54),(0,3.8,5.7),39)
    view.data.type = 'ORTHO'
    # Frame the actual gallery, including the roots and the fallen bole.
    bpy.context.view_layer.update()
    inv = view.matrix_world.inverted()
    corners = [inv @ o.matrix_world @ V(p) for o in assets.values() for p in o.bound_box]
    lo = V(tuple(min(p[i] for p in corners) for i in range(3)))
    hi = V(tuple(max(p[i] for p in corners) for i in range(3)))
    centre = (hi+lo)/2
    view.location = view.matrix_world @ V((centre.x,centre.y,0))
    view.data.ortho_scale = max(hi.x-lo.x,(hi.y-lo.y)*1.6)*1.08
    scene.render.filepath = '//field-kit.png'
    catalogue.startup(scene)


def validate(scene, final=False):
    import math
    names = set()
    assert not bpy.data.libraries
    assert all(im.packed_file for im in bpy.data.images if im.source == 'FILE')
    for o in scene.objects:
        if o.type != 'MESH':
            continue
        m = o.data
        assert o.asset_data and m.name == o.name and o['socket']
        key = o.name.split(' · ')[-1]
        assert key not in names and o['kind'] in {'rock','tree','find'}
        names.add(key)
        assert m.color_attributes.active_color.name == 'Paint'
        assert m.uv_layers.active.name == 'Brushwork'
        assert all(0 <= f <= 1 for loop in m.uv_layers.active.data for f in loop.uv)
        assert all(math.isfinite(f) for v in m.vertices for f in v.co)
        if key == 'Copper vein':
            from mathutils.bvhtree import BVHTree
            rock = scene.objects['Field · Split slate'].data
            host = BVHTree.FromPolygons([v.co for v in rock.vertices],[list(f.vertices) for f in rock.polygons])
            # The removable seam shares the rock's pivot, above ground.
            # Require both a buried portion and an exposed face.
            depths = []
            for v in m.vertices:
                x,y,z = v.co
                hit = host.ray_cast((x,-4,z),(0,1,0),6)[0]
                assert hit is not None, v.co
                depths.append(hit.y-y)
            assert min(depths) < -.05 and max(depths) > .05
        else:
            assert min(v.co.z for v in m.vertices) <= .005, o.name
        assert not final or o.preview and o.preview.image_size[0] >= 128, o.name
        assert o.scale[:] == (1.,1.,1.)
        bm = bmesh.new()
        bm.from_mesh(m)
        broken = sum(not e.is_manifold or not e.is_contiguous for e in bm.edges)
        tiny = sum(f.calc_area()<1e-12 for f in bm.faces)
        bm.free()
        assert broken == tiny == 0, (key,broken,tiny)
        print('Field',key,len(m.loop_triangles),'tris',tuple(round(v,2) for v in o.dimensions),flush=True)
    print('Checked',len(names),'assets in',scene.name,flush=True)


def build():
    import field_trees, field_stone, field_finds
    scene = prepare('Field kit · Aldmere')
    for module,kind in [(field_trees,'tree'),(field_stone,'rock'),(field_finds,'find')]:
        module.build(mode != 'draft')
        for obj in assets.values():
            if 'kind' not in obj:
                obj['kind'] = kind
                obj.asset_data.tags.new(kind.title())
    arrange(scene)
    validate(scene)
    save(out/'Study.blend')


if mode in ('draft','build'):
    build()
elif mode == 'verify':
    validate(bpy.context.scene, True)
else:
    scene = bpy.context.scene
    assets.update((ob.name,ob) for ob in scene.objects if ob.asset_data)
    if mode == 'icons':
        catalogue.thumbnails(studio,camera,args[2:])
    elif mode == 'finish':
        catalogue.fill_previews()
        note = bpy.data.texts.new('Using this kit')
        note.write("""ALDMERE    /    Field kit

Open the Asset Browser and select Current File to drag pieces into another scene.
Select an object and use Frame Selected to inspect its geometry. All models use
metres, +Z up and -Y forward. The ground or the shared prop pivot is at the
origin of each model. Look in the object's custom properties for its socket.

The full and spent versions share a pivot. Use the same transform for both.
The removable ore fits the front of the split slate. Place the two at the
same origin. The empty coffer includes the raised lid.

Game placement and encounters are described separately in field-sites.js.
The western route library and the campaign save are independent of this file.
""")
        validate(scene,True)
        save(out/'Field-Kit.blend')
    else:
        raise ValueError(mode)
