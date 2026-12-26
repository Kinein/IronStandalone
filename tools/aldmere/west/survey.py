"""One survey-accurate Blender placement scene, separate from the local stills."""
import json
from random import Random
from craft import REVIEWS, assets, bpy, cos, hypot, pi, rgb, sin, zones
from stage import SITE_PATHS, native, placed
import landscape

# Survey names for the eight exterior sets. Interiors, the gorge and the
# spider den have their own local height systems. Only their mouths belong here.
STILLS={'wagon':'wagon','scouts':'scouts','town':'brackenford','dyers':'yard',
        'silk':'birchwalk','moths':'glade','lodge':'lodge','oak':'oakheart'}


def outskirts(site,put):
    """Smaller stops along the road, each with its own group pivot."""
    if site=='boars':
        for s in (-1,1):
            for i in range(5):
                put('Apple tree',s*(4.471+.547*sin(i*1.6)),4.479*i-8.241,0,i*1.81,1+.12*sin(i*2.7))
                put('Tuft',s*(3.348+.417*sin(i*.5)),4.389*i-8.273,0,i*2.33,1.251)
            put('Split rail',s*3.294,9.573,0,-s*.083)
        put('Hay cart',-1.771,-4.271,0,.316)
        put('Packing crate',-2.332,-2.14,0,.053,.884)
        put('Lost basket',-1.573,-1.827,0,-.418)
    elif site=='raiders':
        # The three captains share an enclosed camp and a single main fire.
        for i in range(3):
            a=(i-1)*1.347
            x,z=6.947*sin(a),-6.947*cos(a)
            put('Scout tent',x,z,0,-a,1.298 if i==1 else 1)
            put('Lantern',x-3.116*cos(a),z-3.116*sin(a),0,-a)
        put('Campfire',.272,-.898)
        put('Trestle table',.332,-3.071)
        put('Candles',-.418,-3.237,.908)
        put('Rope coil',.606,-3.024,.908)
        put('Bench',1.486,-1.875,0,-.821)
        put('Open chest',2.982,-3.614,0,-1.071)
        for i in [-1,1]:
            for j in range(4):
                put('Split rail',i*(3.591+3.683*j),5.583-.624*j,0,.173*i)
            put('Oak',i*10.614,-6.982,0,.455*i,1.33)
            put('Supply barrel',i*4.881,2.184)
            put('Packing crate',i*3.429,2.882,0,.251*i)
            put('Packing crate',i*3.411,2.889,.878,.555*i,.758)
        put('Hay cart',-7.441,3.151,0,1.712,.88)
    elif site in ('dry','spring','den','spiders'):
        web=site=='spiders'
        for i in range(6):
            a=(i-2.5)*.49
            x,z=8.368*sin(a),-1.721-8.77*cos(a)
            put('Cut bank',x,z,-.349,-a,(1.27,1.557 if i in (2,3) else 1.112,1.112))
            put('Mossy boulder',x*.716,z*.674,-.166,a,1.417)
        for s in [-1,1]:
            column='Column' if web else 'Bare column'
            put(column,3.626*s,-.526,0,-s*.679,1.217 if site!='den' else .782)
            put(column,3.783*s,-4.195,0,s*.991,1.156 if site!='den' else .821)
            put('Silver birch' if web else 'Oak',8.846*s,.689,0,.968*s,1.018)
            put('Mossy boulder',5.303*s,1.448,-.084,-.581*s,1.486)
            put('Fern',s*4.226,2.212,0,.163*s,1.183)
        for i in range(3):
            put('Vault',0,-.577-i*3.073,0,.054*i,1.176 if site!='den' else (1.14,1.043,.902))
        for j in range(20):
            put('Rock chips',3.004*sin(2.16*j),-3.934+cos(j*1.27)*3.47,0,j*.321,.721+.337*sin(j))
        for j in range(13):
            put('Paving',2.722*cos(2.37*j),-4.447+j*.433,0,j*1.471,1.854+.776*cos(j*2.39))
        if web:
            put('Torn sheet',0,-.454,0,0,1.057)
            put('Broken basket',1.286,1.669,0,.552,.924)
            put('Broken basket',-.881,2.951,0,-.231)
            put('Broken basket',-.376,5.291,0,-.345,.821)
        elif site=='den':
            put('Woodland oak',-4.411,-.472,0,-.663,.911)
            for i in range(3):
                put('Paired boots',-.878+i*.491,2.776+.215*sin(i),0,3.012+.16*i)
                put('Rock chips',1.235+i*.261,1.221+i*.536,0,i)
        else:
            put('Pit props',0,.151)
            if site=='spring':
                put('Old sluice',-3.148,3.527,0,.752,.893)
                put('Spring run',-3.148,3.527,0,.752,.893)
                put('Lantern',2.743,3.699,0,-.69)
                for i in range(6):
                    put('Fern',.795+i*.719,4.582+.837*cos(i),0,i*2.396)
            else:
                put('Haul track',-.129,2.724)
                put('Haul track',-.129,-3.276)
                put('Ore tub',-.129,3.018,.169,pi/2)
                put('Packing crate',3.41,2.849)
                put('Supply barrel',2.466,2.291)
                put('Rope coil',3.416,2.87,.878)
    elif site=='sleeper':
        for s in [-1,1]:
            for j in range(4):
                put('Apple tree',s*(5.974+.506*cos(j)),4.561*j-7.86,0,2.143*j)
                put('Daisies',3.182*s,-6.311+j*3.692,0,1.281*j)
        for i in [-1,0,1]:
            put('Thorn fence' if not i else 'Split rail',1.974,3.681*i,0,-pi/2)
        put('Mossy boulder',1.374,-2.247,-.084,1.123,.832)
        put('Rose campion',1.451,-1.739)
    else:
        raise KeyError(site)


def verge(site,put):
    # The orchard and small excursions have no separate exterior lighting
    # scene. Frame each clearing and keep its centre free for the quest.
    rng=Random('Verge · '+site)
    orchard=site in ('boars','sleeper')
    if site=='sleeper':
        for j in range(5):
            put('Footprints',-.706+.398*j,5.67-.917*j,.016,2.733+.034*j,1.103)
    if site=='raiders':
        put('Log pile',-5.156,-6.552,0,.616)
        put('Chopping block',-4.744,-4.271,0,.362)
        put('Flour sack',4.403,3.546)
        put('Flour sack',3.762,3.914,0,.441,.865)
        put('Pail',-2.114,-1.691)
    if site=='boars':
        put('Garden gate',1.479,9.996,0,-.214)
        put('Flour sack',-2.474,-1.288,0,.426)
    species='Silver birch' if site=='spiders' else 'Woodland oak' if site=='den' else 'Oak'
    for i in range(10):
        a=(i-4.5)*.359+rng.uniform(-.041,.041)
        r=rng.uniform(14.634,19.388)
        put(species,sin(a)*r,-cos(a)*r,0,rng.uniform(0,2*pi),rng.uniform(.769,1.427))
    for j in range(172):
        x,z=rng.uniform(-13.341,13.341),rng.uniform(-13.315,12.715)
        if abs(x)<(2.162 if orchard else 4.195) or (site=='raiders' and abs(x)<9.627 and z<6.136):
            continue
        if orchard:
            kind=rng.choice(['Tuft']*4+['Mossy boulder','Daisies','Rose campion'])
        else:
            kind=rng.choice(['Tuft']*3+['Mossy boulder','Fern','Rock chips'])
        put(kind,x,z,0,rng.uniform(0,2*pi),rng.uniform(.522,1.223))


def road_bridge(bridge,put):
    count=round(bridge['length']/8.15)
    assert abs(count*8.15-bridge['length'])<.001
    for j in range(count):
        x=(j-(count-1)*.5)*8.15
        put('Bridge span',x,0,.16)
        if j%5==2:
            for sign in (-1,1):
                put('Lantern',x,4.011*sign,.16,0 if sign<0 else pi)


def site_objects(scene,data,stills,camera):
    lookup={name.split(' · ')[-1]:obj for name,obj in assets.items()}
    for index,site in enumerate(data['sites']+data['bridges']):
        bridge='river' in site
        label='West road bridge' if bridge else site['name']
        site_id='bridge' if bridge else site['id']
        region='West road' if bridge else zones[site['region']]
        key=f'{index+1:02} · {label}'
        group=bpy.data.collections.new('Site '+key)
        scene.collection.children.link(group)
        anchor=bpy.data.objects.new(key,None)
        group.objects.link(anchor)
        anchor['site']=site_id
        anchor['region']=region
        anchor['purpose']='Move this parent to relocate all linked scenery at this site.'
        anchor.empty_display_type='CIRCLE'
        anchor.empty_display_size=17
        anchor.show_name=True
        anchor.location=native(site['x'],site['deck'],site['y']) if bridge else native(site['x'],site['y'],site['z'])
        if bridge:
            anchor.rotation_euler.z=-site['angle']

        def put(name,x,z,y=0,yaw=0,s=1):
            part=bpy.data.objects.new(f'{site_id} · {name}',lookup[name].data)
            group.objects.link(part)
            part.parent=anchor
            return placed(part,x,y,z,yaw,0,0,s)

        if bridge:
            road_bridge(site,put)
        elif site_id in STILLS:
            source=stills[STILLS[site_id]]
            placed_meshes={}
            for collection in source.collection.children:
                if not collection.name.endswith((' · Landmarks',' · Footpath',' · Understorey',' · Canopy')):
                    continue
                for ob in collection.objects:
                    if ob.parent:
                        # Fittings use local positions. Preserve the hierarchy in
                        # the survey so the four houses can move with their contents.
                        if ob.parent in placed_meshes:
                            part=put(ob.data.name.split(' · ')[-1],0,0)
                            part.parent=placed_meshes[ob.parent]
                            part.matrix_basis=ob.matrix_basis.copy()
                            placed_meshes[ob]=part
                        continue
                    x,z,y=ob.location
                    if hypot(x,z)>19.134:
                        continue
                    if collection.name.endswith(' · Canopy') and (
                            (site_id=='oak' and -5.8<z<4.96) or
                            (site_id=='silk' and x>1.3 and z<.14) or
                            (site_id=='dyers' and (1.536<x<9 and z<1.73 or abs(x)<1.86)) or
                            (site_id=='town' and (abs(x)<3 or (x<-10 and -7<z<-3))) or
                            (site_id=='lodge' and (-6<x<-.01 and z<.1 or 3.18<x<9.06)) or
                            (site_id=='dyers' and (hypot(x+11.349,z-6.471)<5 or hypot(x-11.861,z+6.224)<5))):
                        continue
                    if site_id=='silk' and ob.data.name.startswith('Web trail'):
                        continue
                    # Keep the local slope at Birch Walk in the lighting study.
                    # In this survey each outdoor anchor has a flat site pad.
                    part=put(ob.data.name.split(' · ')[-1],x,-z)
                    placed_meshes[ob]=part
                    if 'door_mark' in ob:
                        part['door_mark']=ob['door_mark']
                        part.name=site_id+' · '+ob.name[5:]
                    part.matrix_basis=ob.matrix_basis.copy()
                    if site_id=='silk' or collection.name.endswith((' · Understorey',' · Canopy',' · Footpath')):
                        part.location.z=0
            if site_id=='dyers':
                put('Cottage',-11.349,-6.471,0,.692)
                put('Cottage',11.861,6.224,0,-2.061)
            if site_id=='lodge':
                put('Woodland oak',.617,-3.558,0,.663,1.818)
        else:
            outskirts(site_id,put)
            verge(site_id,put)

        if not bridge:
            paths=SITE_PATHS.get(STILLS.get(site_id),[])
            landscape.footpaths(site_id,group,anchor,paths)

        # Timeline markers switch between static inspection cameras.
        # Parent each camera so it follows its site during layout edits.
        distance=178 if bridge else 35 if site_id in ('town','dyers') else 23
        elevation=.414 if site_id in ('den','spiders','spring','dry','oak','dyers','silk','moths') else .879
        angle={'dyers':.09,'town':.207,'sleeper':-.136,'silk':-.116,'boars':.168,'lodge':.061}.get(site_id,.417)
        view=camera(scene,(distance*angle,distance*elevation,distance),(0,1,0),39)
        view.name='View '+key
        view.parent=anchor
        view.data.clip_end=7600
        marker=scene.timeline_markers.new(label,frame=index+2)
        marker.camera=view
        assert any(p.type=='MESH' for p in anchor.children)
    scene.frame_end=1+len(data['sites'])+len(data['bridges'])


def relief_mesh(scene,data):
    section=bpy.data.collections.new('Survey · Land, water and roads')
    scene.collection.children.link(section)
    mat=bpy.data.materials.new('Survey · Heightfield')
    mat.use_nodes=True
    nt=mat.node_tree
    pigment=nt.nodes.new('ShaderNodeVertexColor')
    pigment.layer_name='Paint'
    pigment.location=(-271,80)
    shader=nt.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.97
    nt.links.new(pigment.outputs[0],shader.inputs['Base Color'])
    rng=Random('Three western zones')
    palettes=[('869941','97af42','99b746','90a541','9fb842','abb957'),
              ('548f54','6c9c4c','77ae5c','83ad5e','8db969','a8c887'),
              ('264334','2e5144','375d4b','426646','49794d','537e55')]

    def publish(name):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(coords,[],faces)
        mesh.update()
        assert not mesh.validate(),name
        color=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
        mesh.color_attributes.active_color=color
        for face,tint in zip(mesh.polygons,colors,strict=True):
            c=(*rgb(tint),1)
            for i in face.loop_indices:
                color.data[i].color_srgb=c
        mesh.materials.append(mat)
        ob=bpy.data.objects.new(name,mesh)
        section.objects.link(ob)
        ob.hide_select=True

    step=data['step']
    for surface in (False,True):
        coords,faces,colors,lookup=[],[],[],{}
        for x,z,zone,bed,water,road,bank in data['grid']:
            if surface and water is None:
                continue
            heights=water if surface else bed
            f=[]
            for j,h in enumerate(heights):
                pos=native(x+(j//2)*step,h,z+(j%2)*step)
                if pos not in lookup:
                    lookup[pos]=len(coords)
                    coords.append(pos)
                f.append(lookup[pos])
            if surface:
                c='4c9fb0' if bank<-8 else '63b2b4'
            elif bank<=11:
                c='b19b68'
            elif max(bed)-min(bed)>4.39:
                c='826f5c' if zone==0 else '536255' if zone==1 else '465246'
            else:
                q=2.771+sin(x*.0132)*.692+cos(z*.0189)*.841+sin(x*.019+z*.007)*.544
                q+=.541*sin(.041*z-.056*x)+rng.uniform(-.347,.347)
                c=palettes[zone][min(5,max(0,int(q)))]
            faces.extend(((f[0],f[1],f[2]),(f[2],f[1],f[3])))
            colors.extend((rgb(c,rng.uniform(.964,1.04)),c))
        publish('Survey · River surface' if surface else 'Survey · Ground')
    coords,faces,colors=[],[],[]
    for route in data['roads']:
        start=None
        for row in route['strip']:
            k=len(coords)
            coords.extend(native(*p) for p in row)
            if start is not None:
                for i in (0,1):
                    faces.append((start+i,k+i,k+i+1,start+i+1))
                    colors.append('d9af75')
            start=k
    publish('Survey · Paths')


def build(stills,studio,camera):
    data=json.loads((REVIEWS/'survey.json').read_text())
    sc=bpy.data.scenes.new('14 · Western survey')
    sc['region']='Greenhollow, Silkwood, Deepwood'
    sc['purpose']='Frame 1 covers three zones. Frames 2 to 17 inspect individual sites.'
    studio(sc,day=1.374,strength=.924,azimuth=36)
    relief_mesh(sc,data)
    site_objects(sc,data,stills,camera)
    landscape.plant(sc,data)
    sc['placement']='Use the Survey · Woods collection to toggle the trees and rock outcrops.'
    wide=camera(sc,(-4216,6342,-681),(-4320,0,-2676),44)
    wide.name='Survey · Overview'
    wide.data.type='ORTHO'
    wide.data.ortho_scale=6083
    wide.data.clip_end=16000
    sc.timeline_markers.new('Overview',frame=1).camera=wide
    sc.frame_set(1)
    sc.render.filepath='//stills/survey.png'
    return sc
