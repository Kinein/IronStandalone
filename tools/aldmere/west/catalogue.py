"""Production helpers for Blender's Asset Browser and saved view."""
from craft import REVIEWS, V, assets, bpy, zones


def thumbnails(studio,camera,keys):
    """Render the meshes themselves for the Asset Browser. No engine exports."""
    sc=bpy.data.scenes.new('Preview studio')
    studio(sc,day=1.382,strength=1.157,azimuth=36)
    sc.render.film_transparent=True
    sc.render.image_settings.color_mode='RGBA'
    sc.render.resolution_y=sc.render.resolution_x=192
    sc.cycles.samples=6
    sc.cycles.use_denoising=True
    view=camera(sc,(5,3.8,11),(0,0,0),43)
    view.data.type='ORTHO'
    floor={'Twin cedars','Flour drawing','Loose board','Cellar doors','Rope coil','Supper place',
           'Rock chips','Paving','Road stone','Thrown wheel','Paired boots','Footprints','Well stones','Worn sill'}
    root=REVIEWS/'previews'
    root.mkdir(exist_ok=True)
    for name,obj in assets.items():
        key=name.split(' · ')[-1]
        if keys and key not in keys:
            continue
        eye=V((.349,-.379,1.128) if key in floor else (.482,-1,.366))
        if key in ('Old sluice','Drying frame','Last shroud','Torn sheet','Cut window','Indigo rack'):
            eye=V((.154,-1,.137))
        if key in ('Dye house','Bridge span','Lodge','Translator'):
            eye=V((.811,-1,.509))
        if key=='Thrown wheel':
            eye=V((.34,-1,.145))
        rot=(-eye).to_track_quat('-Z','Y')
        view.rotation_euler=rot.to_euler()
        inv=rot.inverted()
        samples=[inv@v.co for v in obj.data.vertices]
        minimum=V(tuple(min(p[i] for p in samples) for i in range(3)))
        maximum=V(tuple(max(p[i] for p in samples) for i in range(3)))
        center=rot@((minimum+maximum)*.5)
        view.location=center+eye.normalized()*49
        view.data.ortho_scale=max((maximum-minimum).xy)*1.12
        inst=bpy.data.objects.new('Preview mesh',obj.data)
        sc.collection.objects.link(inst)
        sc.render.filepath=str(root/(key+'.png'))
        bpy.ops.render.render(scene=sc.name,write_still=True)
        bpy.data.objects.remove(inst,do_unlink=True)


def fill_previews():
    for name,obj in assets.items():
        path=REVIEWS/'previews'/(name.split(' · ')[-1]+'.png')
        with bpy.context.temp_override(id=obj):
            result=bpy.ops.ed.lib_id_load_custom_preview(filepath=str(path))
        assert result=={'FINISHED'} and obj.preview and obj.preview.image_size[0]>0,name


def startup(scene):
    bpy.context.window.scene=scene
    bpy.context.view_layer.objects.active=None
    for area in bpy.context.screen.areas:
        if area.type!='VIEW_3D':
            continue
        view=area.spaces.active
        view.clip_end=16000
        view.clip_start=.035
        view.shading.type='SOLID'
        view.shading.light='STUDIO'
        view.shading.color_type='VERTEX'
        view.shading.show_cavity=True
        view.shading.cavity_type='WORLD'
        view.shading.show_object_outline=False
        view.overlay.show_overlays=False
        view.camera=scene.camera
        view.region_3d.view_distance=9
        view.region_3d.view_location=(0,0,1.55)
        view.region_3d.view_perspective='CAMERA'
        view.region_3d.view_camera_zoom=10


def arrange(scene):
    # The gallery is a set of shelves. Spacing follows the bounds of the
    # actual objects, including outlying roots and cloth, not their pivots.
    y=0
    for zone in zones:
        remaining=[ob for ob in assets.values() if ob['region']==zone]
        remaining.sort(key=lambda o:(max(o.dimensions),o.name))
        while remaining:
            row=[]
            used=0
            depth=0
            while remaining and used+remaining[0].dimensions.x+1.6<59:
                item=remaining.pop(0)
                used+=item.dimensions.x+1.6
                depth=max(depth,item.dimensions.y)
                row.append(item)
            x=-used*.5
            for item in row:
                x+=.8
                lo=V(tuple(min(p[i] for p in item.bound_box) for i in range(3)))
                item.location=(x-lo.x,y+.5*(depth-item.dimensions.y)-lo.y,0)
                x+=item.dimensions.x+.8
            y+=depth+2.8
        y+=4
    cam=scene.camera
    aim=V((0,y*.471,2))
    cam.location=aim+V((16,-44,128))
    cam.rotation_euler=(aim-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=y*1.72
    scene.render.filepath='//stills/gallery.png'


def guide():
    note=bpy.data.texts.new('Start here')
    note.write("""ALDMERE    /    The western route

Use the scene menu to step through the 13 studies in story order.
Render a still with F12. The opening solid view uses the Paint colours.

00  Original assets
Search Current File in the Asset Browser. Filter by Greenhollow,
Silkwood, Deepwood or Wayside. Drag the thumbnail into another scene.
All models use metres. Each object's socket property describes its pivot.

01–05   Greenhollow      The wagon to Hollowbank
06–09   Silkwood         The blue vat to the last shroud
10–13   Deepwood         The carved cedars to the Root Room

14  Western survey
Frame 1 covers the three regions. Frames 2–16 focus on the fifteen
outdoor sites. Frame 17 shows the bridge. Select a site parent in
the Outliner to move the entire location, or move a child on its own.
House fittings move with the house. Each also has its own transform.
Toggle the Survey · Woods collection to hide or show the large stands.
Each vertex in a stand places one tree or rock from the gallery.
Move and rotate objects freely. Mesh edits propagate to linked copies.
Use Object > Relations > Make Single User to edit a variant in isolation.

The location studies have their own lighting, dressing and transforms.
The game scene and player data are separate. See README.md for details.
""")
