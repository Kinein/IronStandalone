"""Blender study, painted master and game exports for Greenhollow.
Use -- study NAME, -- build NAME, then -- game NAME in separate versions.
"""
import bpy
import sys
from pathlib import Path
from mathutils import Vector as V

sys.path.insert(0,str(Path(__file__).resolve().parent))
import costume
from tailor import roles,layout
from attire import Clothing

mode,version,*extra=sys.argv[sys.argv.index('--')+1:]
crew=extra==['crew']
field=extra==['field']
if crew:
    from crew import Travellers as Clothing
    roles=Clothing.sizes
elif field:
    from workers import Fieldhands as Clothing
    roles=Clothing.sizes
elif extra:
    raise ValueError('Expected -- study|build|game VERSION [crew|field]')
out=Path(__file__).resolve().parents[3]/'local-specs'/'greenhollow-brook'/version
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='Hollowbrook pens' if field else 'The expedition and Brackenford' if crew else 'Redmasks and miners'
scene.unit_settings.system='METRIC'
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Glen')
scene.world.color=(.148,.174,.209)


def lining(mesh,h):
    """Gentle occlusion at seams. Bake into the painted corners, so the hood,
    crest and armour read under a canopy without another pass or texture.
    Keep the shadows very short. The arms will move away from the torso.
    """
    from math import sqrt,sin,cos
    from mathutils.bvhtree import BVHTree
    m=mesh.data
    tree=BVHTree.FromPolygons([v.co for v in m.vertices],[p.vertices[:] for p in m.polygons])
    paint=m.color_attributes['Paint'].data
    rays=[]
    for i in range(32):
        a=(i+.5)*2.39996323
        z=(i+.5)/16-1
        radius=sqrt(1-z*z)
        rays.append(V((radius*sin(a),radius*cos(a),z)))
    cache={}
    reach=.127*h
    for face in m.polygons:
        normal=face.normal
        for loop,index in zip(face.loop_indices,face.vertices):
            p=m.vertices[index].co
            if index not in cache:
                # The shared vertex sample washes the tone across adjacent
                # facets. The normal bias keeps sharp bevels intact.
                shade=0
                n=m.vertices[index].normal
                origin=p+n*.003
                for d in rays:
                    cosine=d.dot(n)
                    if cosine<=.05:continue
                    point,hit,number,t=tree.ray_cast(origin,d,reach)
                    if point is not None:shade+=cosine*max(0,1-t/reach)
                cache[index]=min(1,shade/7.88)
            occlusion=cache[index]
            # A restrained warm-to-cool gradient and dark hems. Preserve
            # light trim and pupils in the shadows of hats.
            r,g,b,a=paint[loop].color_srgb
            t=max(0,min(1,p.z/h/1.94))
            oblique=.022*normal.z-.011*normal.x
            weight=min(.342,max(.033,.421*(1-max(0,max(r,g,b)-.62)*1.917)))
            gain=.927+.131*t+oblique-weight*occlusion
            if t>.823:gain=max(.811,gain)
            tone=1-gain
            paint[loop].color_srgb=(r*gain,g*(gain+tone*.038),b*(gain+tone*.248),a)
    m.update()


def model(role,lod):
    outfit=costume.surface(role,rig,joints,mat,Clothing(role,lod))
    if lod!='Study':lining(outfit,h)
    return outfit


def export(role,lod):
    outfit=model(role,lod)
    mesh=outfit.data
    costume.publish(outfit,rig,out/(role+'-'+lod+'.glb'))
    bpy.data.objects.remove(outfit,do_unlink=True)
    bpy.data.meshes.remove(mesh)


def stance(rig):
    from mathutils import Matrix
    from costume import point
    # Elbows clear the hip pouches in the working gallery. Export the
    # neutral bind first, so this standing pose is never in the game data.
    for s,k in ((1,'L'),(-1,'R')):
        for name,angle,axis in [('upperArm',s*.224,(0,0,1)),('foreArm',-.24,(1,0,0)),
                                ('thigh',s*.047,(0,0,1)),('foot',-s*.047,(0,0,1))]:
            bone=rig.pose.bones[name+k]
            local=bone.bone.matrix_local.to_3x3()
            bone.rotation_quaternion=(local.inverted()@Matrix.Rotation(angle,3,point(axis))@local).to_quaternion()
    bpy.context.view_layer.update()


for i,(role,(h,w,limb)) in enumerate(roles.items()):
    joints=layout(h,w)
    rig=costume.skeleton(role,joints)
    mat=costume.palette(role+' • Palette')
    hero=model(role,'Study' if mode=='study' else 'Paint')
    if mode=='game':
        for level in ('Nearby','Distant'):
            export(role,level)
    stance(rig)
    rig.location.y=((len(roles)-1)*.5-i)*1.072
    rig.select_set(False)


guide=bpy.data.texts.new('Posing • '+scene.name)
guide.write(f"""GREENHOLLOW    /    {scene.name.upper()}
The masters are separate single-mesh outfits. Front -X, ground Z=0.
Choose the corresponding Rig in Pose Mode. Start at pelvis, then spine,
chest and neck. Head controls all hair and headgear. Feet share the boot
contact height used by the game. Hand L and R are the weapon sockets.
All rigs have the same 17 joint names and order as the live campaign.
The game drives the stance, gait and gestures. Change the gear directly
on the Paint mesh. Alt G, Alt R, Alt S on all bones reset the pose.
The Paint corner layer is shared with the runtime. Never export the
gallery offset. Use redmasks.py to bake the two gameplay levels at origin.
""")
for scr in bpy.data.screens:
    for area in scr.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.type='SOLID'
            view.shading.color_type='VERTEX'
            view.shading.light='STUDIO'
            view.overlay.show_overlays=False
            view.region_3d.view_location=(0,0,1.06)
            view.region_3d.view_distance=3.636 if field else 4.462 if crew else 6.184
            view.region_3d.view_rotation=V((1,.086,-.113)).to_track_quat('-Z','Y')
scene.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/('Fieldhands.blend' if field else 'Travellers.blend' if crew else 'Redmasks.blend')),compress=True)
