"""Rebuild the movable Greenhollow trees with Blender 5.3 in a fresh session.

    python3 nursery.py /tmp/Greenhollow-Trees.blend

Needs Node, Python Playwright, Chrome and Blender. Set BLENDER and CHROME
to override the application paths. The browser only paints two in-memory
canvases. All source geometry and all colours come from the local game.
"""
from pathlib import Path
import json
import os
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROWS = [
    ['WindOak', 'WaysideOak', 'HillOak', 'Pasture oak', 'Oak'],
    ['River birch', 'Silver birch', 'Bank willow', 'Barked alder', 'Hazel'],
    ['Apple tree', 'Russet', 'Briar apple', 'Late pear'],
    ['Cliff pine', 'Bent pine', 'Cedar', 'Terrace cedar', 'Scarp yew', 'Cypress'],
    ['Summer lime', 'Crest oak'],
]
NAMES = [item for row in ROWS for item in row]
LEVELS = ['01 · Footpath', '02 · Meadow', '03 · Ridge']


def bake(path):
    import base64
    import tempfile
    from playwright.sync_api import sync_playwright
    if path.suffix.lower() != '.blend' or path.exists():
        raise ValueError('Choose a new .blend path')
    with tempfile.TemporaryDirectory() as working:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.environ.get(
                'CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'))
            page = browser.new_page()
            page.context.set_offline(True)
            page.add_script_tag(content=(HERE / 'grove.js').read_text())
            source = HERE.parents[1] / 'fieldwalks/concepts/leafwork.png'
            for name, data in page.evaluate(
                """async url=>{
                    const sprigs=new Image();
                    sprigs.src=url;
                    await sprigs.decode();
                    return Object.entries(greenhollowPaint(sprigs)).map(([k,c])=>[k,c.toDataURL()]);
                }""", 'data:image/png;base64,' + base64.b64encode(source.read_bytes()).decode('ascii')
            ):
                (Path(working) / (name + '.png')).write_bytes(base64.b64decode(data.split(',')[1]))
            browser.close()
        blender = os.environ.get('BLENDER', '/Applications/Blender.app/Contents/MacOS/Blender')
        subprocess.run([blender, '-b', '--factory-startup', '--disable-autoexec', '-t', '1',
                        '--python-exit-code', '1', '-P', __file__, '--', str(path), working], check=True)


def shapes():
    # Stream one tree at a time. Keep full precision for smooth loop normals.
    js = """
        const build=require('./sapwood.js'),describe=require('./arbor.js');
        for(const name of JSON.parse(process.argv[1])){
          const tree=describe(name);
          for(const i of [0,1,2]){
            const {pos,normal,color,uv,surface,index}=build(tree,name==='Hazel'?2:i);
            console.log(JSON.stringify({name,i,pos,normal,color,uv,surface,index}));
          }
        }
    """
    with subprocess.Popen(['node', '-e', js, json.dumps(NAMES)], cwd=HERE,
                          stdout=subprocess.PIPE) as process:
        for line in process.stdout:
            yield json.loads(line)
        if process.wait():
            raise RuntimeError('Tree mesher exited early')


def brush(path, label):
    im = bpy.data.images.load(str(path))
    im.name = label
    im.colorspace_settings.name = 'Non-Color'
    im.pack()
    im.filepath = '//' + path.name
    return im


def make_material(name, image=None, leaves=False):
    mat = bpy.data.materials.new(name)
    if not mat.node_tree:
        mat.use_nodes = True
    nodes, wire = mat.node_tree.nodes, mat.node_tree.links.new
    nodes.clear()

    def node(kind, x, y=0):
        obj = nodes.new('ShaderNode'+kind)
        obj.location = x, y
        return obj
    out = node('OutputMaterial', 580)
    lit = node('BsdfPrincipled', 245)
    lit.inputs['Roughness'].default_value = .91
    lit.inputs['Specular IOR Level'].default_value = .11
    wire(lit.outputs[0], out.inputs['Surface'])
    paint = node('VertexColor', -790, 284)
    paint.layer_name = 'Brush colour'
    tint = paint.outputs['Color']
    if image:
        texture = node('TexImage', -810)
        texture.image = image
        tone = node('Math', -446)
        tone.operation = 'MULTIPLY_ADD'
        tone.inputs[1].default_value = 1.59 if leaves else 1.67
        tone.inputs[2].default_value = -.058 if leaves else -.071
        wire(texture.outputs[0], tone.inputs[0])
        lower = node('Math', -240)
        lower.operation = 'MAXIMUM'
        lower.inputs[1].default_value = .19 if leaves else .32
        wire(tone.outputs[0], lower.inputs[0])
        grain = node('VectorMath', -34, 240)
        grain.operation = 'SCALE'
        wire(lower.outputs[0], grain.inputs['Scale'])
        wire(tint, grain.inputs[0])
        tint = grain.outputs[0]
        if leaves:
            mask = node('Math', -185, -230)
            mask.operation = 'GREATER_THAN'
            mask.inputs[1].default_value = .45
            wire(texture.outputs['Alpha'], mask.inputs[0])
            wire(mask.outputs[0], lit.inputs['Alpha'])
            mat.surface_render_method = 'DITHERED'
            mat.use_transparency_overlap = False
    wire(tint, lit.inputs['Base Color'])
    wire(tint, lit.inputs['Emission Color'])
    lit.inputs['Emission Strength'].default_value = .237 if leaves else .12 if image else .371
    return mat


def triples(flat):
    return list(zip(*[iter(flat)]*3))


def to_zup(flat):
    return [(x, -z, y) for x, y, z in triples(flat)]


def tree(data, materials, collection, loc):
    label = data['name']
    i = data['i']
    title = label if not i else label + ' · ' + ('Meadow' if i == 1 else 'Ridge')
    m = bpy.data.meshes.new(title)
    m.from_pydata(to_zup(data['pos']), [], triples(data['index']), shade_flat=False)
    if m.validate():
        raise ValueError('Invalid tree topology ' + title)
    for mat in materials:
        m.materials.append(mat)
    tags = data['surface']
    m.polygons.foreach_set('material_index', [
        2 if tags[j] < 0 else int(tags[j] > 1) for j in data['index'][::3]])
    uv = data['uv']
    m.uv_layers.new(name='Brush coordinates').data.foreach_set(
        'uv', [uv[j*2+k] for j in data['index'] for k in (0, 1)])
    col = m.color_attributes.new('Brush colour', 'FLOAT_COLOR', 'POINT')
    col.data.foreach_set('color', [v for rgb in triples(data['color']) for v in (*rgb, 1.)])
    m.color_attributes.active_color = col
    m.normals_split_custom_set_from_vertices(to_zup(data['normal']))
    m.update()
    obj = bpy.data.objects.new(title, m)
    obj.location = loc
    if label == 'Hazel':
        # A typical planting. These sockets use a sunken pivot.
        obj.scale = (.28, .28*.91, .28*.61)
        obj.location.z = -2.14*.28
    if label == 'Barked alder':
        obj.location.z = -.36  # Its separate stool stays in Hollowbrook.
    obj['socket'] = label
    obj['detail'] = LEVELS[i]
    obj['triangles'] = len(m.polygons)
    if not i:
        obj.asset_mark()
        obj.asset_data.description = 'Greenhollow · ' + label + ' · metre scale with aligned origin'
        obj.asset_data.tags.new('Greenhollow')
    collection.objects.link(obj)
    return obj


def studio(scene, width):
    from mathutils import Vector
    from math import radians
    scene.unit_settings.system = 'METRIC'
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 12
    scene.cycles.max_bounces = 2
    scene.cycles.transparent_max_bounces = 14
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1720
    scene.render.resolution_y = 1070
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = 'Standard'
    scene.world = bpy.data.worlds.new('Morning sky')
    if not scene.world.node_tree:
        scene.world.use_nodes = True
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value = (.578, .737, .845, 1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value = 1.
    scene.display.shading.color_type = 'VERTEX'
    lamp = bpy.data.lights.new('Sun through the hedges', 'SUN')
    lamp.color = (1., .91, .74)
    lamp.energy = 3.27
    lamp.angle = radians(18)
    key = bpy.data.objects.new('Studio · sun', lamp)
    key.rotation_euler = Vector((.516, .46, -.801)).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(key)
    lens = bpy.data.cameras.new('Gallery')
    lens.type = 'ORTHO'
    lens.ortho_scale = width
    lens.clip_end = 500.
    cam = bpy.data.objects.new('Studio · camera', lens)
    cam.location = (7, -139, 137)
    cam.rotation_euler = (Vector((0, 34, 6))-cam.location).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(cam)
    scene.camera = cam


def floor_plane():
    mat = bpy.data.materials.new('Studio · moss')
    if not mat.node_tree:
        mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (.286, .321, .258, 1)
    bsdf.inputs['Roughness'].default_value = .92
    mesh = bpy.data.meshes.new('Studio · ground')
    mesh.from_pydata([(-240,-240,0), (240,-240,0), (240,240,0), (-240,240,0)], [], [(0,1,2,3)])
    mesh.materials.append(mat)
    ground = bpy.data.objects.new(mesh.name, mesh)
    ground.hide_select = True
    return ground


def thumbnails(scene, directory):
    # Render the actual shading, including cutout alpha. Automatic previews
    # can show solid cards instead. The shots use a temporary photo setup.
    from mathutils import Vector
    import tempfile
    assets = [o for o in scene.objects if o.asset_data]
    cam = scene.camera
    origin, rotation = cam.location.copy(), cam.rotation_euler.copy()
    width, samples, dest = cam.data.ortho_scale, scene.cycles.samples, scene.render.filepath
    px, py = scene.render.resolution_x, scene.render.resolution_y
    scene.render.resolution_x = scene.render.resolution_y = 256
    scene.cycles.samples = 5
    scene.render.image_settings.file_format = 'PNG'
    view = Vector((.117, -1, .269)).normalized()
    cam.rotation_euler = (-view).to_track_quat('-Z', 'Y').to_euler()
    for obj in assets:
        obj.hide_render = True
    bpy.context.view_layer.update()
    with tempfile.TemporaryDirectory(dir=directory) as tmp:
        scene.render.filepath = str(Path(tmp) / 'preview.png')
        for obj in assets:
            corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
            top = max(c.z for c in corners)
            center = sum(corners, Vector()) / len(corners)
            center.z = .51 * top
            cam.location = center + view * 65
            w, d, _ = obj.dimensions
            cam.data.ortho_scale = max(w + d*.11, top + d*.16) * 1.05
            obj.hide_render = False
            bpy.ops.render.render(scene=scene.name, write_still=True)
            with bpy.context.temp_override(id=obj):
                bpy.ops.ed.lib_id_load_custom_preview(filepath=scene.render.filepath)
            if not obj.preview or obj.preview.image_size[0] < 128:
                raise RuntimeError('Missing preview for ' + obj.name)
            obj.hide_render = True
    for obj in assets:
        obj.hide_render = False
    cam.location, cam.rotation_euler = origin, rotation
    cam.data.ortho_scale, scene.cycles.samples, scene.render.filepath = width, samples, dest
    scene.render.resolution_x, scene.render.resolution_y = px, py


def library(path, directory):
    if path.exists():
        raise ValueError('Choose a fresh output file')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    levels = [bpy.context.scene] + [bpy.data.scenes.new(title) for title in LEVELS[1:]]
    art = [make_material('Sapwood', brush(directory/'bark.png', 'Bark grain')),
           make_material('Leaf fans', brush(directory/'atlas.png', 'Leaf brush'), True),
           make_material('Fruit, flowers and the two axe cuts')]
    bins = {}
    ground = floor_plane()
    for i, scene in enumerate(levels):
        scene.name = LEVELS[i]
        studio(scene, 135)
        scene.collection.objects.link(ground)
        for j, row in enumerate(ROWS):
            group = bpy.data.collections.new(['Valley oaks', 'Riverside', 'Orchard',
                                              'High ground', 'Landmarks'][j]+' · '+str(i+1))
            scene.collection.children.link(group)
            for k, label in enumerate(row):
                x = (k-(len(row)-1)*.5)*(36 if j == 4 else 19)
                # Keep the small hazel clear of the upland oak in front.
                if j == 1:
                    x += 9.5
                bins[i, label] = (group, (x, j*18, 0))
    for data in shapes():
        tree(data, art, *bins[data['i'], data['name']])
    thumbnails(levels[0], directory)
    notes = bpy.data.texts.new('Start here')
    notes.write('''GREENHOLLOW    /    WALKING TREES

The three scenes share sockets and a camera. Use Material Preview or
F12 for leaf cutouts. The solid view shows the geometry below the paint.

Each named tree is a separate mesh. Select a Footpath asset and append
it or drag it from the Asset Browser. Keep the origin when swapping a
Meadow or Ridge version. Hazel is shown at a typical planting scale.
Its origin sits 0.599 m below the ground. The two axe cuts belong to
Barked alder. Move it up 0.36 m onto its separate stool in Hollowbrook.
For the giant lime, the companion ivy is in Garth.

The source of the game is arbor.js, sapwood.js and grove.js. This gallery
is generated by nursery.py. Local sculpt edits stay in the working copy
until transferred to the shared recipe. Wind, fog, the narrow birch
markings and the last few metres of canopy cutaway are game shaders.
''')
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.region_3d.view_perspective = 'CAMERA'
            space.overlay.show_overlays = False
            space.shading.color_type = 'VERTEX'
            space.shading.type = 'MATERIAL'
            space.shading.use_scene_lights = True
            space.shading.use_scene_world = True
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True, relative_remap=False)


if __name__ == '__main__':
    if '--' in sys.argv:
        import bpy
        library(*(Path(v) for v in sys.argv[sys.argv.index('--')+1:]))
    else:
        bake(Path(sys.argv[1]).resolve())
