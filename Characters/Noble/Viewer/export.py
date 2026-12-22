"""Rebuild file:// compatible viewer snapshots using Blender's bundled Python."""
from pathlib import Path
from base64 import b64encode
import gzip
import hashlib
import json
import sys

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
CHARACTERS = HERE.parents[1]
OUT = HERE / 'assets'
OUT.mkdir(exist_ok=True)


def read(data, key, width, dtype='f'):
    a = np.empty((len(data), width), dtype)
    data.foreach_get(key, a.ravel())
    return a


def register(key, data):
    # Classic scripts also work in Safari and Chrome with no local web server.
    path = OUT / (key + '.js')
    path.write_text('Noble.load(' + json.dumps(key) + ',' +
                    json.dumps(data, separators=(',', ':')) + ')\n')


def image_asset(img, name):
    data = img.packed_file.data
    assert data.startswith(b'\x89PNG')
    register(name, 'data:image/png;base64,' + b64encode(data).decode())


def shared_texture(image, prefix):
    name = prefix + '-' + hashlib.sha256(image.packed_file.data).hexdigest()[:10]
    image_asset(image, name)
    return name


def attribute(m, key):
    return read(m.attributes[key].data, 'vector', 3)


def sample(image, uv):
    w, h = image.size
    pixels = np.empty((h, w, 4), 'f')
    image.pixels.foreach_get(pixels.ravel())
    x, y = np.clip(uv[:, :2], 0, .999999).T
    t = pixels[(y*h).astype(int), (x*w).astype(int)]
    if image.colorspace_settings.name == 'sRGB':
        t[:, :3] = ((t[:, :3] + .055) / 1.055)**2.4
    return t


def surface(m, loops, female):
    """Approximate the painted layers in rest coordinates before orbit lighting."""
    colors = read(m.color_attributes['Color'].data, 'color', 4)[:, :3]
    if 'Plane color' in m.color_attributes:
        corner = read(m.color_attributes['Plane color'].data, 'color', 4)
        counts = np.maximum(1, np.bincount(loops, minlength=len(colors)))
        colors = np.stack([np.bincount(loops, weights=v, minlength=len(colors))
                           / counts for v in corner[:, :3].T], axis=1)
    if female:
        artwork = next(i for i in bpy.data.images if 'approved v8' in i.name)
        for tag in ('Coral   /   figure', 'Coral   /   profile'):
            coords = attribute(m, tag)
            tone = sample(artwork, coords)
            keep = np.clip((tone[:, 0] - tone[:, 1] - .25) * 7.8, 0, 1)
            colors += (tone[:, :3] - colors) * (coords[:, 2] * keep)[:, None]
        face = next(i for i in bpy.data.images if 'portrait study' in i.name)
        coords = attribute(m, 'Ivory   /   features')
        paint = sample(face, coords)[:, :3]
        if 'Ivory   /   reflected' in m.attributes:
            uv = attribute(m, 'Ivory   /   reflected')
            paint += (sample(face, uv)[:, :3] - paint) * uv[:, 2:]
        colors += (paint - colors) * coords[:, 2:]
        mouths = read(m.polygons, 'material_index', 1, 'i').ravel() == 1
        if mouths.any():
            colors[np.unique([i for f in np.flatnonzero(mouths) for i in m.polygons[int(f)].vertices])] = [.055, .007, .01]
    else:
        # Projected colors recur on both the hand and body slots. Apply once.
        used = set()
        for mat in m.materials:
            for node in mat.node_tree.nodes:
                if node.type != 'TEX_IMAGE' or not node.inputs[0].is_linked:
                    continue
                tag = node.inputs[0].links[0].from_node.attribute_name
                if tag in used or node.image.colorspace_settings.name != 'sRGB':
                    continue
                used.add(tag)
                coords = attribute(m, tag)
                paint = sample(node.image, coords)
                colors += (paint[:, :3] - colors) * np.clip(paint[:, 3:] * coords[:, 2:], 0, 1)
        if 'Pectoral coordinates' in m.attributes:
            distance = np.linalg.norm(attribute(m, 'Pectoral coordinates'), axis=1)
            colors *= 1 - .41 * np.clip((1.06 - distance[:, None])*5, 0, 1)
    return colors


def bake_skin(body, scene, key):
    """Sample Blender's painted layers per texel so small landmarks survive export."""
    context = bpy.context
    scene.frame_set(1)
    mesh = body.data
    source = read(mesh.uv_layers['UVMap'].data, 'uv', 2)
    tile = np.floor(source).astype(int)
    ids = tile[:, 0] + tile[:, 1]*10
    # Reserve four cells each for the two halves of the head. The existing
    # overlapping fingertip islands retain their per-vertex hand color.
    cells = {0: (0, 0, 2), 20: (2, 0, 2)}
    free = [(x, y, 1) for y in range(5) for x in range(6) if y >= 2 or x >= 4]
    remaining = sorted(set(ids) - {0, 20, 39})
    assert len(remaining) == len(free)
    cells.update(zip(remaining, free))
    coords = np.zeros_like(source)
    for code, (x, y, size) in cells.items():
        take = ids == code
        coords[take] = ((source[take] - tile[take])*(size - .04) + [x+.02, y+.02]) / [6, 5]
    layer = mesh.uv_layers.new(name='Viewer', do_init=False)
    layer.data.foreach_set('uv', coords.ravel())
    mesh.uv_layers.active = layer
    layer.active_render = True
    image = bpy.data.images.new('Skin bake', width=3072, height=2560, alpha=False)
    for mat in mesh.materials:
        tree = mat.node_tree
        nodes = tree.nodes
        output = next(n for n in nodes if n.type == 'OUTPUT_MATERIAL')
        bsdf = output.inputs['Surface'].links[0].from_node
        color = bsdf.inputs['Base Color'].links[0].from_socket
        unlit = nodes.new('ShaderNodeEmission')
        tree.links.new(color, unlit.inputs['Color'])
        tree.links.new(unlit.outputs[0], output.inputs['Surface'])
        dest = nodes.new('ShaderNodeTexImage')
        dest.image = image
        nodes.active = dest
    bpy.ops.object.select_all(action='DESELECT')
    body.select_set(True)
    context.view_layer.objects.active = body
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 1
    scene.cycles.device = 'CPU'
    context.view_layer.update()
    result = bpy.ops.object.bake(type='EMIT', margin=6, margin_type='EXTEND', uv_layer=layer.name)
    if 'FINISHED' not in result:
        raise RuntimeError(f'Skin bake failed for {key}')
    image.pack()
    name = 'skin-' + key
    image_asset(image, name)
    return name


def unpack_mesh(obj, key, appearance, planes):
    m = obj.data
    loop = read(m.loops, 'vertex_index', 1, 'i').ravel()
    triangles = read(m.loop_triangles, 'loops', 3, 'i')
    uv = np.zeros((len(loop), 2), 'f')
    strength = np.zeros(len(m.vertices))
    kind = 0
    painted = key.startswith('h')  # Halflings and the human base mesh
    if painted:
        # Preserve the vertex mask, painted layers and separate iris map.
        # Older garments use repeating fabrics across UV seams.
        layer = m.uv_layers.active
        if layer:
            uv = read(layer.data, 'uv', 2)
        if 'Glaze' in m.color_attributes:
            kind = 9
            glaze = read(m.color_attributes['Glaze'].data, 'color', 4)
            strength = glaze[:, 3]
        elif obj.name.startswith(('Shorts', 'Bodice', 'Waistband', 'Underband')):
            kind = 10 if obj.name.startswith(('Shorts', 'Bodice')) else 11
            if np.max(np.abs(uv)) > 8:
                # The female waistband spans 18 repeats. Shift whole polygons
                # by integer tiles so interpolation across each face is intact.
                starts = read(m.polygons, 'loop_start', 1, 'i').ravel()
                sizes = read(m.polygons, 'loop_total', 1, 'i').ravel()
                uv -= np.repeat(np.rint(uv[starts] / 8) * 8, sizes, axis=0)
            assert np.max(np.abs(uv)) <= 8
            uv = uv/16 + .5
        elif obj.name.startswith('Eyes') and layer:
            kind = 12
        elif obj.name.startswith(('Piping', 'Shoulder tape')):
            kind = 13
    elif obj.name.startswith('01'):
        if 'Silk' in m.uv_layers:
            kind = 1
            uv = read(m.uv_layers['Silk'].data, 'uv', 2)
        elif 'Viewer' in m.uv_layers:
            kind = 8
            uv = read(m.uv_layers['Viewer'].data, 'uv', 2)
        elif key == 'mB2':
            kind = 7
    elif obj.name.startswith(('Royal', 'Crown', 'Ribbon')):
        if key.startswith('f'):
            kind = 2
            crest = attribute(m, 'Silk   /   crest')
            uv = crest[loop, :2]
            strength = crest[:, 2]
        else:
            kind = 3 if key in ['m1', 'm2', 'mB', 'mB2'] else 4 if key == 'mB3' else 5
            uv = read(m.uv_layers['Tailoring'].data, 'uv', 2)
    elif obj.name.startswith('Eye.'):
        kind = 6

    uv = np.rint(uv.clip(0, 1) * 65535).astype('<u2')
    codes = (loop.astype('uint64') << 32) + (uv[:, 0].astype('uint64') << 16) + uv[:, 1]
    garment = m.uv_layers.get('Basewear')
    accents = m.uv_layers.get('Accents')
    has_layer = painted and (garment is not None or accents is not None)
    if has_layer:
        # The two paintings occupy disjoint faces. Carry one extra UV per
        # corner and split at the boundaries in exactly the same order in both poses.
        layer = read(garment.data, 'uv', 2) if garment else np.zeros((len(loop), 2), 'f')
        detail = np.zeros(len(loop), bool)
        if accents:
            marks = read(accents.data, 'uv', 2)
            detail = np.any(marks != 0, axis=1)
            assert np.all(np.ptp(detail[triangles].astype(int), axis=1) == 0)
            layer[detail] = marks[detail]
        layer = np.rint(layer.clip(0, 1) * 65535).astype('<u2')
        codes = np.rec.fromarrays([codes, layer[:, 0], layer[:, 1], detail])
    elif painted and len(m.materials) > 1:
        slots = np.repeat(read(m.polygons, 'material_index', 1, 'i').ravel(),
                          read(m.polygons, 'loop_total', 1, 'i').ravel())
        codes |= slots.astype('uint64') << 48
    _, first, indices = np.unique(codes, return_index=True, return_inverse=True)
    split = loop[first]
    tris = indices[triangles]
    matrix = np.array(obj.matrix_world)
    pos = read(m.vertices, 'co', 3) @ matrix[:3, :3].T + matrix[:3, 3]
    normal = read(m.vertices, 'normal', 3) @ np.linalg.inv(matrix[:3, :3])
    normal /= np.maximum(1e-10, np.linalg.norm(normal, axis=1))[:, None]

    def swizzle(v):
        return v[:, [0, 2, 1]] * [1, 1, -1]
    p = swizzle(pos[split]) - [0, .94, 0]
    n = swizzle(normal[split])
    if not appearance:
        return p, n, tris

    if painted:
        if kind == 9:
            colors = glaze[split, :3]
        elif 'Expression tint' in m.color_attributes:
            colors = read(m.color_attributes['Expression tint'].data, 'color', 4)[split, :3]
        elif 'Hair' in m.color_attributes:
            colors = read(m.color_attributes['Hair'].data, 'color', 4)[split, :3]
        else:
            palette = np.array([mat.diffuse_color[:3] for mat in m.materials])
            colors = palette[slots[first]] if len(palette) > 1 else np.broadcast_to(palette, (len(split), 3))
    else:
        colors = (surface(m, loop, key.startswith('f')) if obj.name.startswith('01')
                  else read(m.color_attributes['Color'].data, 'color', 4)[:, :3])[split]
    color_bytes = np.rint(np.clip(colors, 0, 1)**(1/2.2)*255).astype('u1')
    kinds = np.full(len(split), kind, 'B')
    if painted and obj.name.startswith('Bodice'):
        # The same mesh carries both repeating checks and solid neckline binding.
        kinds[slots[first] == 1] = 13
    extra = np.column_stack((color_bytes, kinds,
                             np.rint(strength[split].clip(0, 1)*255).astype('B')))
    if planes:
        # Carry rest-space projections across both poses. Eyes, lashes and brows
        # share the buffer but have no contribution from the skin material.
        coords = np.zeros((len(split), 3), '<u2')
        weights = np.zeros((len(split), 3), 'u1')
        # Keep the newer skin smooth outside the two painted regions.
        if (key == 'hf12' and has_layer) or ((key == 'hf13' or key.startswith('hu')) and kind == 9):
            extra[:, 3] = 15
        if kind == 1:
            coords[:] = np.rint(attribute(m, 'Plane coordinates')[split].clip(0, 1)*65535)
            weights[:] = np.rint(attribute(m, 'Plane weights')[split].clip(0, 1)*255)
        elif has_layer:
            # Reuse the projection buffer for the garment or accent UVs.
            coords[:, :2] = layer[first]
            extra[np.any(coords[:, :2], axis=1), 3] = 14
            extra[detail[first], 3] = 16
        return p, n, tris, extra, uv[first], coords, weights
    return p, n, tris, extra, uv[first]


def pose(scene, objects, key, frame, appearance, planes=False):
    scene.frame_set(frame)
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    rows = []
    offset = 0
    for ob in objects:
        p, n, tri, *other = unpack_mesh(ob.evaluated_get(dg), key, appearance, planes)
        rows.append((p, n, tri+offset, *other))
        offset += len(p)
    return tuple(np.concatenate(field) for field in zip(*rows))


def occlusion(p, n, faces):
    """Sample short-range contact shadows around joints, eyelids and fingers."""
    tree = BVHTree.FromPolygons(p.tolist(), faces.tolist(), all_triangles=True)
    points = (p+n*.00032).tolist()
    amount = np.zeros(len(n))
    count = 24
    for j in range(count):
        theta = j*2.39996323
        z = (j+.5)*2/count-1
        r = (1-z*z)**.5
        direction = [r*np.cos(theta), r*np.sin(theta), z]
        cosine = n @ direction
        for i in np.flatnonzero(cosine > .01):
            d = tree.ray_cast(points[i], direction, .075)[3]
            if d is not None:
                amount[i] += cosine[i]*(1-d/.075)**2
    v = np.clip(amount*4/count, 0, 1)
    a = faces.ravel()
    b = faces[:, [1, 2, 0]].ravel()
    for _ in range(2):
        v = .48*v+.52*np.bincount(a, weights=v[b], minlength=len(p))/np.maximum(1, np.bincount(a, minlength=len(p)))
    return np.rint(v*255).astype('u1')


def export(key, path):
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False, use_scripts=False)
    sc = bpy.context.scene
    objs = [o for o in sc.objects if o.type == 'MESH' and o.parent and
            o.parent.type == 'ARMATURE' and not o.hide_render and
            not any(c.hide_render for c in o.users_collection)]
    assert sum(o.name.startswith('01') for o in objs) == 1
    body = next(o for o in objs if o.name.startswith('01'))
    baked = 'Silk' in body.data.uv_layers
    skin = bake_skin(body, sc, key) if key in {'mB8', 'mB9', 'mB10', 'mB11', 'mB12', 'mB13'} else None
    first = 1 if key in ('m1', 'm2', 'mB', 'mB2') else 17
    basewear = 'Basewear' in body.data.uv_layers
    planes = basewear or 'Plane coordinates' in body.data.attributes
    p, n, tri, colors, uv, *projection = pose(sc, objs, key, first, True, planes)
    q, normal, standing = pose(sc, objs, key, 41, False)
    assert q.shape == p.shape and standing.shape == tri.shape and len(p) < 65535
    assert np.ptp(p[:, 0]) > 1.6 and np.ptp(q[:, 0]) < (1.35 if key.startswith('h') else .9)
    ao = occlusion(q, normal, standing)
    ao_t = occlusion(p, n, tri)
    # Column-major lanes help gzip. Each pose has its own evaluated triangulation.
    fields = [np.rint(a*29000).astype('<i2') for a in (q, p)]
    assert max(np.abs(p).max(), np.abs(q).max()) < 32767/29000
    fields += [uv, np.rint(normal*127).astype('i1'), np.rint(n*127).astype('i1'),
               colors, ao, ao_t]
    fields.extend(projection)
    for f in (standing, tri):
        fields.append(np.diff(f.ravel(), prepend=0).astype('<u2'))
    raw = b''.join(a.T.tobytes() for a in fields)
    assert len(raw) == (38 if planes else 29)*len(p) + 12*len(tri)
    if key in ('f10', 'mB7'):
        image_asset(next(i for i in bpy.data.images if 'approved v8' in i.name), 'art-'+key[0])
        if key == 'f10':
            image_asset(next(i for i in bpy.data.images if 'portrait study' in i.name), 'portrait-f')
    details = None
    if key.startswith('hu'):
        assert basewear and len(tri) <= 30000
        skin = 'art-huf' if key.startswith('huf') else 'art-hu'
        image_asset(next(i for i in bpy.data.images if i.name.startswith('Reference')), skin)
        nodes = body.data.materials[0].node_tree.nodes
        name = shared_texture(nodes['Painted layer'].image, 'human')
        iris = next(i for i in bpy.data.images if i.name.startswith('Eyes'))
        if 'Accents' in nodes:
            details = [shared_texture(nodes['Accents'].image, 'human'),
                       shared_texture(iris, 'human')]
        else:
            details = [None, shared_texture(iris, 'halfling')]
    elif key.startswith('h'):
        def layer(prefix):
            image = next(im for im in bpy.data.images if im.name.startswith(prefix))
            return shared_texture(image, 'halfling')

        skin = 'art-hf' if key.startswith('hf') else 'art-h'
        image_asset(next(i for i in bpy.data.images if i.name.startswith('Reference')), skin)
        if basewear:
            nodes = body.data.materials[0].node_tree.nodes
            name = shared_texture(nodes['Painted layer'].image, 'halfling')
        else:
            name = layer('Shirting')
        details = [layer(tag) for tag in ('Embroidery', 'Eyes', 'Pigment')]
    else:
        garment = body if baked else next(o for o in objs if o.name.startswith('Royal'))
        img = next(node.image for node in garment.data.materials[0].node_tree.nodes
                   if node.type == 'TEX_IMAGE' and ('Silk' not in garment.data.uv_layers or 'Court silk' in node.image.name))
        name = shared_texture(img, 'silk')
    packed = gzip.compress(raw, 6, mtime=0)
    asset = dict(count=len(p), triangles=len(tri), texture=name, data=b64encode(packed).decode())
    if details:
        asset['details'] = details
        if key.startswith('hf'):
            # The female face is centered at x=399.8 on v5. Her pigment map
            # uses a gain after sampling, and 02 adds gamma to the iris.
            nodes = body.data.materials[0].node_tree.nodes
            gain = next(n.inputs['Scale'].default_value for n in nodes
                        if n.type == 'VECT_MATH' and n.operation == 'SCALE')
            eyes = next(o for o in objs if o.name.startswith('Eyes') and o.data.uv_layers.active)
            gamma = next((n.inputs[1].default_value for n in eyes.data.materials[0].node_tree.nodes
                          if n.type == 'GAMMA'), 1.)
            asset['facePaint'] = [399.8 - 64, 10, round(gain, 4), round(gamma, 4)]
    if basewear:
        asset['planes'] = 0
    elif planes:
        assert baked and not skin
        skin = 'planes-' + key
        nodes = body.data.materials[0].node_tree.nodes
        image_asset(nodes['Front and back'].image, skin)
        asset['planes'] = nodes['Plane strength'].inputs[0].default_value
    if skin:
        asset['skin'] = skin
    register(key, asset)
    print(key, len(p), len(tri), name, len(packed), flush=True)


def build():
    requested = set(sys.argv[sys.argv.index('--')+1:]) if '--' in sys.argv else set()
    paths = {
        'hf01': CHARACTERS/'Halfling-Female/Iteration-01/Halfling-Female-01.blend',
        'hf02': CHARACTERS/'Halfling-Female/Iteration-02/Halfling-Female-02.blend',
        'hf03': CHARACTERS/'Halfling-Female/Iteration-03/Halfling-Female-03.blend',
        'hf04': CHARACTERS/'Halfling-Female/Iteration-04/Halfling-Female-04.blend',
        'hf05': CHARACTERS/'Halfling-Female/Iteration-05/Halfling-Female-05.blend',
        'hf06': CHARACTERS/'Halfling-Female/Iteration-06/Halfling-Female-06.blend',
        'hf07': CHARACTERS/'Halfling-Female/Iteration-07/Halfling-Female-07.blend',
        'hf08': CHARACTERS/'Halfling-Female/Iteration-08/Halfling-Female-08.blend',
        'hf09': CHARACTERS/'Halfling-Female/Iteration-09/Halfling-Female-09.blend',
        'hf10': CHARACTERS/'Halfling-Female/Iteration-10/Halfling-Female-10.blend',
        'hf12': CHARACTERS/'Halfling-Female/Iteration-12/Halfling-Female-12.blend',
        'hf13': CHARACTERS/'Halfling-Female/Iteration-13/Halfling-Female-13.blend',
        'h01': CHARACTERS/'Halfling-Male/Iteration-01/Halfling-Male-01.blend',
        'h02': CHARACTERS/'Halfling-Male/Iteration-02/Halfling-Male-02.blend',
        'h03': CHARACTERS/'Halfling-Male/Iteration-03/Halfling-Male-03.blend',
        'huf01': CHARACTERS/'Human-Female/Iteration-01/Human-Female-01.blend',
        'huf02': CHARACTERS/'Human-Female/Iteration-02/Human-Female-02.blend',
        'huf03': CHARACTERS/'Human-Female/Iteration-03/Human-Female-03.blend',
        'huf04': CHARACTERS/'Human-Female/Iteration-04/Human-Female-04.blend',
        'huf05': CHARACTERS/'Human-Female/Iteration-05/Human-Female-05.blend',
        'huf06': CHARACTERS/'Human-Female/Iteration-06/Human-Female-06.blend',
        'huf07': CHARACTERS/'Human-Female/Iteration-07/Human-Female-07.blend',
        'huf08': CHARACTERS/'Human-Female/Iteration-08/Human-Female-08.blend',
        'hu01': CHARACTERS/'Human-Male/Iteration-01/Human-Male-01.blend',
        'hu02': CHARACTERS/'Human-Male/Iteration-02/Human-Male-02.blend',
        'hu03': CHARACTERS/'Human-Male/Iteration-03/Human-Male-03.blend',
        'hu04': CHARACTERS/'Human-Male/Iteration-04/Human-Male-04.blend',
        'hu05': CHARACTERS/'Human-Male/Iteration-05/Human-Male-05.blend',
        'hu06': CHARACTERS/'Human-Male/Iteration-06/Human-Male-06.blend',
        'hu07': CHARACTERS/'Human-Male/Iteration-07/Human-Male-07.blend',
        'hu08': CHARACTERS/'Human-Male/Iteration-08/Human-Male-08.blend',
        'hu09': CHARACTERS/'Human-Male/Iteration-09/Human-Male-09.blend',
        'hu10': CHARACTERS/'Human-Male/Iteration-10/Human-Male-10.blend',
        'hu11': CHARACTERS/'Human-Male/Iteration-11/Human-Male-11.blend',
        'hu12': CHARACTERS/'Human-Male/Iteration-12/Human-Male-12.blend',
        'hu13': CHARACTERS/'Human-Male/Iteration-13/Human-Male-13.blend',
        'm1': CHARACTERS/'Noble-Male/Iteration-01/Noble-Male-01.blend',
        'm2': CHARACTERS/'Noble-Male/Noble-Male.blend',
    }
    for sex, versions in [('Female', [f'{v:02}' for v in range(1, 17)]),
                          ('Male', ['B'] + [f'B{v}' for v in range(2, 14)])]:
        for v in versions:
            paths[sex[0].lower()+v] = CHARACTERS/f'Noble-{sex}/Iteration-{v}/Noble-{sex}-{v}.blend'
    if requested - paths.keys():
        raise ValueError(requested - paths.keys())
    for key in (sorted(requested) if requested else paths):
        export(key, paths[key])


if __name__ == '__main__':
    build()
