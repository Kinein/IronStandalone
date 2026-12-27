"""Native Blender entry point for the western story kit. See README.md."""
from pathlib import Path
import sys

here=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path[:0]=[str(here),str(here.parents[1]/'fieldwalks')]
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
from craft import REVIEWS, V, assets, b, bpy, mats, prepare, radians
import road, frames, thread, wild, stone, lodge, keepsakes, den, crossing, errands


def camera(scene,eye,aim,lens):
    def world(p):
        return V((p[0],-p[2],p[1]))
    data=bpy.data.cameras.new(scene.name+' · Lens')
    obj=bpy.data.objects.new(scene.name+' · View',data)
    scene.collection.objects.link(obj)
    data.lens=lens
    data.clip_end=350
    obj.location=world(eye)
    obj.rotation_euler=(world(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=obj
    return obj


def studio(sc,day=1.0,ambience=(.61,.78,1),strength=.81,azimuth=36):
    sc.unit_settings.system='METRIC'
    sc.world=bpy.data.worlds.new(sc.name+' · Daylight')
    sc.world.use_nodes=True
    node=sc.world.node_tree.nodes.get('Background')
    node.inputs['Color'].default_value=(*ambience,1)
    node.inputs['Strength'].default_value=strength
    data=bpy.data.lights.new(sc.name+' · Key','SUN')
    data.energy=day*3.86
    data.angle=.12
    data.color=(1,.835,.602)
    light=bpy.data.objects.new(sc.name+' · Sun',data)
    light.rotation_euler=(.72,-.45,radians(azimuth)-.56)
    light.location=(-12,-8,18)
    sc.collection.objects.link(light)
    sc.render.engine='CYCLES'
    sc.cycles.samples=12
    sc.cycles.max_bounces=4
    sc.cycles.diffuse_bounces=2
    sc.cycles.use_denoising=True
    sc.cycles.use_adaptive_sampling=True
    sc.render.resolution_x=1440
    sc.render.resolution_y=900
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG'
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'


def capture(sc,name,width=800,samples=6):
    sc.render.resolution_x=width
    sc.render.resolution_y=round(width*.625)
    sc.cycles.samples=samples
    sc.render.filepath=str(REVIEWS/(name+'.png'))
    bpy.ops.render.render(scene=sc.name,write_still=True)


def save(dest):
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)


def main():
    mode=args[0] if args else 'library'
    if mode not in {'library','icons','stage','look'}:
        raise ValueError(f'Unsupported command {mode}')
    if mode!='library':
        import route,catalogue
        assets.update((ob.name,ob) for ob in bpy.context.scene.objects if ob.asset_data)
        b.material=mats['paint']=bpy.data.materials['Aldmere · brushwork × paint']
        mats.update((m.name[7:].lower(),m) for m in bpy.data.materials if m.name.startswith('West | '))
        if mode=='icons':
            catalogue.thumbnails(studio,camera,args[1:])
            return
        if mode=='stage':
            import survey
            catalogue.fill_previews()
            catalogue.arrange(bpy.context.scene)
            scenes=route.make(studio,camera,[])
            survey.build({sc['still']:sc for sc in scenes},studio,camera)
            catalogue.guide()
            catalogue.startup(scenes[0])
            for sc in bpy.data.scenes:
                sc.cycles.samples=36
                sc.cycles.adaptive_threshold=.033
            save(REVIEWS/'Western-Route.blend')
            return
        for sc in route.make(studio,camera,args[1:]):
            capture(sc,'layout-'+sc['still'],800,7)
        return
    sc=prepare('00 · Western route')
    REVIEWS.mkdir(parents=True,exist_ok=True)
    for module in (road,frames,thread,wild,stone,lodge,keepsakes,den,crossing,errands):
        module.build()
        print('Finished',module.__name__,len(assets),flush=True)
    studio(sc)
    camera(sc,(14,14,33),(-1,2,-1),48)
    save(REVIEWS/"Library.blend")


if __name__ == '__main__':
    main()
