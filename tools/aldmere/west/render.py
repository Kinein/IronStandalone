"""Render selected saved cameras in background Blender. No project edits."""
from pathlib import Path
import bpy
import sys
import json
from bpy_extras.object_utils import world_to_camera_view

out=Path(__file__).resolve().parents[3]/'local-specs'/'west-route'
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
prefix,width,samples,selection=(args[0],int(args[1]),int(args[2]),args[3:]) if args else ('final',1440,32,[])
root=out/prefix
root.mkdir(exist_ok=True,parents=True)


def atlas(sc):
    """A transparent, square survey with exact landmark positions for review."""
    project=[]
    cam=sc.camera
    scale=cam.data.ortho_scale
    cam.data.ortho_scale=4032
    sc.render.resolution_y=sc.render.resolution_x
    sc.render.film_transparent=True
    sc.render.image_settings.color_mode='RGBA'
    bpy.context.view_layer.update()
    for marker in sorted(sc.timeline_markers,key=lambda marker:marker.frame):
        if marker.frame==1:
            continue
        site=marker.camera.parent
        x,y,_=world_to_camera_view(sc,cam,site.location)
        assert 0<x<1 and 0<y<1
        project.append(dict(site=site['site'],name=marker.name,region=site['region'],
                            frame=marker.frame,left=round(100*x,3),top=round(100*(1-y),3)))
    (root/'atlas.json').write_text(json.dumps(project,indent=2,ensure_ascii=False)+'\n')
    return scale


def capture(sc,name):
    sc.render.resolution_x=width
    sc.render.resolution_y=round(width*.625)
    sc.render.resolution_percentage=100
    sc.cycles.samples=samples
    sc.render.filepath=str(root/(name+'.png'))
    print('Rendering',name,sc.camera.name,flush=True)
    if name=='atlas':
        scale=atlas(sc)
    bpy.ops.render.render(scene=sc.name,write_still=True)
    if name=='atlas':
        sc.camera.data.ortho_scale=scale
        sc.render.film_transparent=False
        sc.render.image_settings.color_mode='RGB'


for key in selection or [sc['still'] for sc in bpy.data.scenes if 'still' in sc]:
    if key.startswith('survey') or key=='atlas':
        sc=bpy.data.scenes['14 · Western survey']
        bpy.context.window.scene=sc
        sc.frame_set(int(key[6:]) if len(key)>6 else 1)
    else:
        sc=next(sc for sc in bpy.data.scenes if sc.get('still','gallery' if sc.name.startswith('00') else '')==key)
        bpy.context.window.scene=sc
    capture(sc,key)
