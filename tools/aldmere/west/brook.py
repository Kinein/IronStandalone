"""Hollowbrook · Greenhollow's second placeable gallery.

The footbridge runs down Z with its deck at y=0. The water is 55 cm below.
The traveller is 1.8 m. A right-handed frame with Y up maps to Blender Z up.
Use only from a new background Blender process. Output is always a study.
"""
from pathlib import Path
import sys
from math import cos, sin, tau, pi
here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(here), str(here.parents[1] / 'fieldwalks')]
from craft import (b, bpy, bmesh, V, PROJECT, HOLLOW, assets, asset, prepare,
                   at, beam, loft, lathe, hoop, pin, plank, oval, rod, strip,
                   quilt, relief, chain, finish, cable, rgb, pick, rand, TIMBER, BOARDS, CLAY,
                   GOLD, CREAM, DARK, IRON, WOOD, STONE, LIME, BRONZE, MOSS)
from compose import studio, camera, save
import catalogue, woodlot, orchard, windthrow, highmill, mouths, meridian, charcoal, cleft, aqueduct, stockyard, wildflowers

mode, version, *options = sys.argv[sys.argv.index('--') + 1:]
kit = {'bramble':'Bramble','garth':'Garth'}[options[0]] if options else 'Hollowbrook'
out = PROJECT / 'local-specs' / 'greenhollow-brook' / version
out.mkdir(exist_ok=True, parents=True)
catalogue.REVIEWS = out
study = mode == 'study'
sand = ('bd9166','ccaa7a','d5ba95','c39e7a','b79579','b88f71')
cedar = ('b46d41','b87946','cb8d50','c48446','ac6c36','ce955e','bb7b42')


def span():
    with asset('Wash bridge', HOLLOW, 'Lay over 4.7 m of water. Its surface and origin coincide. Add the rail on the same socket.'):
        for s in (-1,1):
            plank('78462d',s*.851,-.29,0,.225,.261,6.122,.027)
            with finish(STONE):
                for i in range(3):
                    loft(pick(sand),[(i-1,-1.13,s*2.39,.62,.48),(i-1,-.563,s*2.43,.67,.514),
                         (i-1,-.36,s*2.4,.546,.436)],6,.065,.17)
        for i in range(23):
            y=-.086-.063*(abs(i-11)/11)**3
            with at(rand(-.061,.061),y,(i-11)*.271,yaw=rand(-.008,.008),roll=rand(-.012,.012)):
                c=pick(cedar)
                length=rand(2.316,2.458)
                if i in (0,4,8,17,22):
                    length+=.142
                plank(c,0,0,0,length,.168,rand(.249,.266),.017)
                if study:
                    continue
                # Bare nail heads sit above the runners. Dark tapered checks
                # open at the cut ends. They never cross the walking strip.
                for s in (-1,1):
                    with finish(surface='iron'):
                        lathe('524542',.873*s,.037,[(.079,.024),(.091,.027),(.095,.018)],6)
                    if i%4!=3:
                        with at(s*length*.494,.084,rand(-.083,.076),yaw=rand(-.099,.099)):
                            rod(pick(TIMBER),(0,0,0),(-s*rand(.134,.45),.002,0),.014,.002,5)
                if i in (2,7,14,17,21):
                    # Small, polished variations where water follows the
                    # grain, below ankle height. The centre stays level.
                    for x,z,d in [(-.617,-.024,.23),(.412,.033,.18)]:
                        rod('d59959',(x-d,.084,z),(x+d,.085,z+.03),.008,.002,5)
                if i in (1,6,9,13,19):
                    with at(.18,.083,-.09,yaw=.004):
                        for r,t in ((.047,.016),(.025,.007)):
                            loft('915630' if r>.03 else '683824',[(0,-.015,0,r,t),(0,.003,0,r,t)],8,.043)
        if not study:
            for s in (-1,1):
                for i in (-1,1):
                    with at(i*.831,-.326,s*1.939):
                        beam('6b4230',(0,-.419,0),(0,.141,-.663*s),.125)
                        beam('785034',(-.179,-.079,.25*s),(.171,-.079,.25*s),.146)
                    with finish(STONE):
                        loft(pick(sand),[(i*1.291,-1.23,s*2.347,.498,.65),
                             (i*1.427,-.416,s*2.341,.49,.5),(i*1.354,-.029,s*2.329,.377,.405),
                             (i*1.406,.039,s*2.359,.301,.296)],7,.162)
                    with finish(LIME):
                        oval(pick(MOSS),i*1.368,.034,2.37*s,.25,.064,.185,7,.161)

    with asset('Washer rail', HOLLOW, 'Stand on the right when walking south. Mirror the whole bridge by a half turn.'):
        for s in (-1,1):
            rod('875536',(-1.07,-.923,s*2.244),(-1.113,1.116,s*2.247),.134,.109,8)
        rod('9d6336',(-1.01,.935,-2.61),(-1.013,1.03,2.596),.096,.086,9)
        if study:
            with finish(LIME,'linen'):
                plank('4e97ac',-.935,.694,-.4,.054,.77,.431)
            return
        # A low, slack stay spans the long opening. The open upstream
        # edge is still an unobstructed route down to the stones.
        cable('926136',[(-1.076,.646,-2.241),(-1.102,.404,-1.216),
              (-1.124,.331,.143),(-1.095,.405,1.235),(-1.095,.651,2.246)],.028,7)
        for s in (-1,1):
            with finish(surface='iron'):
                hoop('58473e',-1.098,.213,2.242*s,.134,.027,.107,12)
                pin(-1.094,.208,2.242*s+.142,.031,'b08259')
            # Two courses of splayed rope cross over the handrail and back
            # around the stanchion. Trim the proud ends of the post.
            lathe('c5864e',-1.11,2.247*s,[(1.113,.092),(1.122,.087)],8)
            for i in range(4):
                z=s*(2.069+i*.104)
                h=.982+.0184*z
                with at(-1.023,h,z,pitch=pi/2):
                    hoop('d8ac65',0,0,0,.114,.032,.029,11)
                hoop('ba8759',-1.105,h-.193-.038*i,2.25*s,.127,.036,.034,10)
            for i in range(3):
                t=.041*i
                cable('d5ab73',[(-1.214,h-.241,2.234*s),(-1.184,h+.074,(2.21+t)*s),
                      (-1.077,h+.146,(2.317+t)*s),(-.935,h+.069,(2.39+t)*s),
                      (-.897,h-.046,(2.38+t)*s),(-1.002,h-.241,2.285*s)],.022)
            for i in range(3):
                with at(-1.012,.975+.05*s,s*2.601,pitch=pi/2):
                    lathe(('b1703b','d0955c','89552d')[i],0,0,
                          [(s*(.007+i*.008),.078-i*.022),(s*(.017+i*.008),.077-i*.022)],9)
        # A strip of the expedition blue, snagged over the rail.
        # Build the two tails as a single folded shell.
        cloth=[]
        path=[(-1.177,.48),(-1.149,.544),(-1.157,.62),(-1.17,.791),(-1.118,1.043),
              (-1.06,1.092),(-.96,1.1),(-.894,1.045),(-.877,.872),(-.841,.74),
              (-.89,.553),(-.861,.42),(-.824,.363),(-.854,.301)]
        for j,(x,y) in enumerate(path):
            row=[]
            for i in range(12):
                u=i/11
                z=-.591+.489*u+.047*sin(4*y)
                fringe=(abs(i-4)<2)*.079+.029*sin(i*3.47)
                t=1-abs(j-6)/8
                row.append((x+(.019+.023*(1-t))*cos(17*u+.53*y),y+
                            (fringe if j in (0,13) else .009*sin(2*i+1.4*y)),z))
            cloth.append(row)
        back=[[(x+.018*(1 if i<6 else -1),y-(.019 if i in (5,6,7) else .004),z)
               for x,y,z in row] for i,row in enumerate(cloth)]
        def fold(i,j):
            if i in (2,12) or j==2:
                return 'efcf7f'
            return ('527c9e','4d8db2','3080ab','418eb7','69aacc','418db1')[j%6]
        with finish(LIME,'linen'):
            quilt(fold,cloth,back)


def banks():
    with asset('Shingle',HOLLOW,'Top at zero. Turn each stone to offer the broadest dry step.',STONE,.129):
        loft('aa937a',[(0,-.799,0,.66,.54),(0,-.18,0,.733,.6),
             (0,-.051,0,.639,.515),(.017,.003,-.019,.48,.41)],8,.132,.146)
    with asset('Marl',HOLLOW,'Long broken blocks of the limestone bed. Bury the base and let the high edge show.',STONE,.162):
        windthrow.marl()
    with asset('Wheelstone',HOLLOW,'Exposed road stone. Sit at the surface and match the camber.',STONE,.044):
        loft(pick(sand),[(0,-.167,0,.393,.289),(0,-.003,0,.468,.312),
             (0,.039,0,.382,.279),(-.019,.045,.02,.28,.206)],7,.144,.32)


def shallows():
    from wild import blade
    reeds=('457043','648443','77953b','909c41','719038')
    with asset('Rushes',HOLLOW,'Feather the bank. Seat at water level.',LIME,.053):
        for i in range(18):
            with at(rand(-.32,.32),-.127,rand(-.18,.18),yaw=rand(-pi,pi)):
                h=rand(.493,1.31)
                blade(pick(reeds),(0,0,0),(.068,h,rand(.241,.68)),(.047,.021,0),(-.012,.192,-.12))
        for i in range(4):
            x=rand(-.23,.187)
            z=rand(-.16,.13)
            h=rand(.827,1.09)
            rod('92a140',(x,-.198,z),(x*1.41,h,z+.1),.019,.011,5)
            rod('984e24',(x*1.37,h-.036,z+.095),(x*1.46,h+.139,z+.122),.036,.025,7)
            rod('cdae67',(x*1.46,h+.128,z+.12),(x*1.49,h+.206,z+.136),.011,.006,5)
    with asset('Pool leaves',HOLLOW,'One small flowering group, resting on the water.',LIME,.032):
        for i,(x,z,s) in enumerate([(0,0,.309),(-.442,.052,.204),(.292,-.304,.19),(.113,-.622,.137)]):
            y=(i%2)*.012+.027
            with at(x,y,z,yaw=rand(-2,2)):
                c=pick(('668641','82a549','567640','80a544'))
                for k in range(9):
                    a,b=k*tau/10,(k+1)*tau/10
                    vertices=[(s*cos(d),.024,s*sin(d)) for d in (a,b)]
                    strip(c,[[tuple(v*.05 for v in p) for p in vertices],vertices],(0,-.02,0))
        with at(.07,.058,0):
            for i in range(11):
                with at(yaw=i*tau/11):
                    blade('fef3d8' if i%2 else 'efa09f',(0,0,.006),(.008,.123,.149),
                          (.054,.007,0),(0,-.026,.026))
            oval('f7c665',0,.069,0,.07,.07,.064,6)
    with asset('Wayleaf spires',HOLLOW,'Medicinal wayleaf. The three bent ivory flower spikes face the light.',LIME,.066):
        for i in range(23):
            with at(yaw=i*2.48):
                h=rand(.258,.55)
                t=rand(.287,.646)
                blade(pick(('297151','4c9350','649a45','35714a','7eaa39')),
                      (0,-.118,.06),(.02,h,t),(.118,0,0),(.01,.146,-.067))
                if i%4==0:
                    chain('a7c456',[(0,-.036,.06),(-.01,h*.58+.083,t*.5),(.016,h,t)],
                          [.017,.012,.003],5)
        for i,(x,z,h) in enumerate([(-.251,.084,.813),(-.071,-.127,1.04),(.271,.16,.743),(.212,-.214,.873)]):
            chain('528442',[(.06*x,-.071,.06*z),(.66*x,h*.51,.69*z),
                    (x,h,z),(x*1.128,h+.074,z)],[.024,.022,.014,.009],6)
            for k in range(5):
                with at(x*(1.106-.08*k),h+.064-k*.06,z*(1-.058*k),yaw=i+k*2.57):
                    rod('a7c563',(0,0,0),(0,.021,.081),.01,.012,n=5)
                    with at(0,.026,.067,roll=.03,pitch=.756):
                        loft(pick(('fcecb1','fdf7d4','fff6cd')),
                            [(0,-.021,0,.026,.024),(0,.045,0,.047,.048),
                             (0,.081,0,.061,.059),(0,.089,0,.027,.023)],7,.07,.16)
                        lathe('f4b545',0,0,[(.079,.024),(.096,.022)],6)
    with asset('Reed float',HOLLOW,'A cocked hazel rod and a wicker creel for a sheltered bank.',WOOD,.08):
        for h in range(11):
            r=.242+.06*sin(h*.39)
            hoop('b57b3f' if h%2 else 'daa959',.38,.043+h*.043,.062,r,.034,.045,12)
        for j in range(12):
            with at(.38,0,.062,yaw=j*tau/12):
                chain('714325',[(0,.017,.24),(.01,.179,.31),(.003,.328,.302),(0,.499,.202)],[.019]*4,5)
        plank('a57344',.38,.036,.061,.412,.082,.392,.022)
        rod('ad7442',(-.117,-.261,.228),(-.123,1.34,-1.051),.033,.016,8)
        chain('834626',[(-.123,1.33,-1.046),(-.095,1.581,-1.681),(-.064,1.634,-2.015)],
              [.021,.013,.008],6)
        rod('dac7a2',(-.064,1.634,-2.015),(-.071,-.617,-2.15),.005,n=5)
        for i in range(4):
            y=.056+.043*i
            rod('633a29',(-.117,y,-.021-i*.034),(-.117,y+.032,-.047-i*.034),.047,n=7)
        with finish(LIME):
            lathe('bb3c2b',-.071,-2.15,[(-.433,.034),(-.286,.077),(-.221,.023)],8)
            lathe('f9d091',-.071,-2.15,[(-.333,.074),(-.285,.074)],8)


def validate(scene):
    for o in scene.objects:
        if o.type!='MESH': continue
        m=o.data
        m.calc_loop_triangles()
        print('Piece',o.name,len(m.vertices),len(m.loop_triangles),'tris',flush=True)
        assert o.asset_data and m.name==o.name and o['socket']
        assert m.color_attributes.active_color.name=='Paint' and m.uv_layers.active.name=='Brushwork'
        assert all(0<=f<=1 for loop in m.uv_layers.active.data for f in loop.uv)
        bm=bmesh.new()
        bm.from_mesh(m)
        broken=sum(not e.is_manifold or not e.is_contiguous for e in bm.edges)
        tiny=sum(f.calc_area()<1e-12 for f in bm.faces)
        bm.free()
        assert broken==tiny==0,(o.name,broken,tiny)
        if mode in ('finish','verify'):
            assert o.preview and o.preview.image_size[0]>=128
    assert all(im.packed_file for im in bpy.data.images if im.source=='FILE')


def hollowbrook():
    span()
    banks()
    shallows()
    woodlot.build(study)
    orchard.build(study)
    windthrow.build(study)
    highmill.build(study)
    mouths.build(study)
    meridian.build(study)
    charcoal.build(study)
    cleft.build(study)
    aqueduct.build(study)
    stockyard.build(study)
    wildflowers.build(study)
    axes={'Wash bridge':(-7,1,1.05),'Washer rail':(-7,1,1.05),'Shingle':(-4.3,1,.46),
          'Marl':(-4.6,4,.65),'Wheelstone':(-4.4,-1.45,.05)}
    axes.update({'Rushes':(-3.31,3.8,0),'Pool leaves':(-3.2,2.1,0),
                 'Wayleaf spires':(-3.01,.9,0),'Reed float':(-9.51,-1,0)})
    axes.update(woodlot.axes)
    axes.update(orchard.axes)
    axes.update(windthrow.axes)
    axes.update(highmill.axes)
    axes.update(mouths.axes)
    axes.update(meridian.axes)
    axes.update(charcoal.axes)
    axes.update(cleft.axes)
    axes.update(aqueduct.axes)
    axes.update(stockyard.axes)
    axes.update(wildflowers.axes)
    return axes


def build():
    scene=prepare('Greenhollow · '+kit)
    if kit=='Garth':
        import linden, street
        linden.build(study)
        street.build(study)
        axes={**linden.axes,**street.axes}
    elif kit=='Bramble':
        import bramble, grain
        bramble.build(study)
        grain.build(study)
        axes={**bramble.axes,**grain.axes}
    else:
        axes=hollowbrook()
    for name,o in assets.items():
        o['kit']=kit
        o.location=axes[name]
    studio(scene,day=1.28,strength=1.07)
    view=camera(scene,(7,21,53),(2,2.66,-2),46)
    view.data.type='ORTHO'
    view.data.ortho_scale={'Bramble':45,'Garth':45}.get(kit,63)
    catalogue.startup(scene)
    validate(scene)
    save(out/'Study.blend')


if mode in ('build','study'):
    build()
elif mode=='verify':
    validate(bpy.context.scene)
else:
    scene=bpy.context.scene
    assets.update((ob.name,ob) for ob in scene.objects if ob.asset_data)
    if mode=='icons':
        catalogue.thumbnails(studio,camera,[])
    elif mode=='finish':
        catalogue.fill_previews()
        validate(scene)
        save(out/(kit+'.blend'))
    else:
        raise ValueError(mode)
