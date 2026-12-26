"""Survey approaches and editable stands of real, instanced library meshes."""
from collections import defaultdict
from math import floor
from random import Random
from craft import assets, bpy, cos, rgb, sin, tau
from stage import nearest, native

# Join the road strip at the edge of the level pad. Three sets of lane
# waypoints use the same local coordinates as the prop placements.
APPROACHES={
    'wagon':[[(2.03,5.518,1.486),(6.74,7.292,1.263),(11.481,6.604,1.121),(15.298,8.287,1.236)]],
    'town':[
        [(.417,14.407,1.402),(2.827,16.297,1.802),(3.948,17.332,1.923)],
        [(-1.878,-1.62,1.463),(-6.813,-2.962,1.019),(-11.634,-3.681,1.122),(-16.741,-8.512,1.262)],
        [(2.22,-8.155,1.203),(.32,-13.859,1.236),(-3.287,-16.155,1.531),(-8.507,-16.059,1.663)]],
    'dyers':[
        [(.827,7.618,1.383),(.043,12.722,1.281),(-1.097,17.292,1.778)],
        [(.448,2.063,1.129),(.076,-1.794,1.063),(-.676,-7.589,1.079),
         (-.6,-11.988,1.376),(.515,-17.879,1.663)]],
    'lodge':[
        [(.553,7.777,1.386),(-.351,10.433,1.344),(-3.568,12.894,1.361),(-5.537,16.772,1.914)],
        [(.02,5.316,1.114),(3.657,5.791,.812),(6.949,4.418,1.09),
         (7.362,.192,1.141),(5.036,-4.432,1.191),(4.34,-10.652,1.381),(6.617,-17.314,1.978)]],
    'boars':[[(.182,12.994,.651),(.477,7.881,1.206),(-.917,-2.449,1.577),(.61,-9.491,.75)]],
    'raiders':[[(.36,9.643,.85),(.127,4.153,1.417),(.264,-1.06,3.892),(.033,-5.151,1.746)],
               [(-5.203,-1.267,1.213),(4.947,-.885,1.577)]],
    'sleeper':[[(.665,10.101,.397),(-.679,5.821,1.067),(.319,.247,1.375),(-1.53,-9.81,.559)]],
    'dry':[[(.231,10.41,.671),(-.094,4.183,1.492),(-.1,-7.01,2.28)]],
    'spring':[[(.137,9.795,.576),(.361,5.411,1.127),(-.139,-7.135,2.1)]],
    'den':[[(1.936,7.914,.286),(-.113,2.786,1.306),(-.617,-6.79,1.975)]],
    'spiders':[[(1.747,9.106,.439),(-.173,3.811,1.344),(.005,-7.192,2.043)]]
}


def footpaths(key,group,parent,lanes):
    """Irregular painted infill only where a footpath crosses a flat pad."""
    paths=list(lanes)+APPROACHES.get(key,[])
    if key=='town':
        # The northern leg curves west above the translator's cottage.
        paths[0]=paths[0][:-1]
    if key=='dyers':
        # The main lane winds between the shed and the drying frames.
        paths[1]=[paths[1][0],(-1.258,.926,.826),(-1.06,-.737,.731)]
    if key in ('scouts','boars','raiders','sleeper','dry','spring','den','spiders','moths','silk','oak'):
        # Fade out the unpaved approaches without sending new roads into
        # the orchards, spider den or the clearing behind Oakheart.
        for i,path in enumerate(paths):
            if path[0][1]>6:
                paths[i]=[(path[0][0]+.16,path[0][1]+3.564,.073),*path]
            if path[-1][1]<-8:
                paths[i]=[*paths[i],(path[-1][0]-.231,path[-1][1]-2.515,.056)]
        if key=='scouts':
            paths[0]=[(-.895,13.364,.16),(-.49,9.021,.661),*paths[0][2:]]
    if not paths:
        return
    rng=Random('Path · '+key)
    step=.387
    # Visit a strip around each segment, combining overlaps at junctions.
    cells=set()
    for path in paths:
        for a,b in zip(path,path[1:]):
            w=max(a[2],b[2])+step
            def span(axis):
                return range(floor((min(a[axis],b[axis])-w)/step),floor((max(a[axis],b[axis])+w)/step)+1)
            for i in span(0):
                for j in span(1):
                    if nearest((i+.5)*step,(j+.5)*step,(a,b))<rng.uniform(-.17,.23):
                        cells.add((i,j))
    ids,verts,faces,tints={},[],[],[]
    base='8e7152' if key in ('oak','lodge','spiders') else 'cca375'
    for i,j in sorted(cells):
        corners=[]
        for a,b in [(i,j),(i,j+1),(i+1,j+1),(i+1,j)]:
            if (a,b) not in ids:
                ids[a,b]=len(verts)
                verts.append(native(a*step+rng.uniform(-.097,.097),.007,b*step+rng.uniform(-.097,.097)))
            corners.append(ids[a,b])
        faces.append(corners)
        tints.append((*rgb(base,rng.uniform(.917,1.068)),1))
    mesh=bpy.data.meshes.new(key+' · Lane')
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    assert not mesh.validate(),key
    mesh.materials.append(bpy.data.materials['Survey · Heightfield'])
    color=mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    mesh.color_attributes.active_color=color
    for face,c in zip(mesh.polygons,tints,strict=True):
        for i in face.loop_indices:
            color.data[i].color_srgb=c
    lane=bpy.data.objects.new(mesh.name,mesh)
    group.objects.link(lane)
    lane.parent=parent
    lane.hide_select=True


def instancer():
    """Only store one point per tree, with a yaw and size for later edits."""
    graph=bpy.data.node_groups.new('West · Plant a stand','GeometryNodeTree')
    graph.interface.new_socket(name='Points',in_out='INPUT',socket_type='NodeSocketGeometry')
    model=graph.interface.new_socket(name='Model',in_out='INPUT',socket_type='NodeSocketObject')
    graph.interface.new_socket(name='Trees',in_out='OUTPUT',socket_type='NodeSocketGeometry')

    def node(kind,x,y):
        result=graph.nodes.new(kind)
        result.location=(x,y)
        return result

    src=node('NodeGroupInput',-656,36)
    info=node('GeometryNodeObjectInfo',-405,-71)
    info.transform_space='ORIGINAL'
    info.inputs['As Instance'].default_value=True
    place=node('GeometryNodeInstanceOnPoints',148,88)
    out=node('NodeGroupOutput',417,99)
    link=graph.links.new
    link(src.outputs['Points'],place.inputs['Points'])
    link(src.outputs['Model'],info.inputs['Object'])
    link(info.outputs['Geometry'],place.inputs['Instance'])
    link(place.outputs['Instances'],out.inputs['Trees'])
    for j,key in enumerate(('Rotation','Scale')):
        attr=node('GeometryNodeInputNamedAttribute',-114,-129-216*j)
        attr.data_type='FLOAT_VECTOR'
        attr.inputs['Name'].default_value=key
        link(attr.outputs['Attribute'],place.inputs[key])
    return graph,model.identifier


def plant(scene,data):
    section=bpy.data.collections.new('Survey · Woods')
    scene.collection.children.link(section)
    kit={name.split(' · ')[-1]:ob for name,ob in assets.items()}
    rng=Random('Western plantings')
    samples=defaultdict(list)
    for x,z,zone,bed,water,road,bank in data['grid']:
        if road<17 or water or bank<14 or min(bed)<6:
            continue
        if any((x-site['x'])**2+(z-site['z'])**2<40**2 for site in data['sites']):
            continue
        # Low-frequency patches leave pasture in the west and shady pockets
        # in the east. Deepwood has the tallest and closest canopy.
        shade=(.53*sin(.019*x+.008*z)+.41*sin(.027*z-.012*x)+.29*cos(.058*z+.024*x)
               +.143*sin(.171*x-.118*z))
        density=(.042,.157,.293)[zone]+shade*(.172,.191,.273)[zone]
        slope=max(bed)-min(bed)
        if slope>3.64 or bank<24:
            if rng.random()>.266:
                continue
            name='Cut bank' if slope>5.661 else 'Mossy boulder'
            scale=rng.uniform(.832,1.592) if name=='Cut bank' else rng.uniform(1.621,4.227)
            recess=scale*(1.47 if name=='Cut bank' else .23)
        else:
            if rng.random()>density:
                continue
            name=rng.choice([['Oak','Oak','Apple tree'],['Silver birch']*5+['Oak'],
                             ['Woodland oak','Woodland oak','Cedar']][zone])
            scale=rng.uniform(.911,1.719)*(.95,1.17,1.44)[zone]
            recess=.145*scale
        a,b=rng.uniform(.13,.87),rng.uniform(.13,.87)
        # Interpolate on the same pair of triangles as the survey surface.
        if a+b<=1:
            h=bed[0]*(1-a-b)+bed[1]*b+bed[2]*a
        else:
            h=bed[2]*(1-b)+bed[1]*(1-a)+bed[3]*(a+b-1)
        pos=native(x+data['step']*a,h-recess,z+data['step']*b)
        samples[name].append((pos,(0,0,rng.uniform(0,tau)),(scale,scale,scale*rng.uniform(.853,1.216))))
    graph,slot=instancer()
    for name,points in samples.items():
        mesh=bpy.data.meshes.new('Stand · '+name)
        mesh.from_pydata([p[0] for p in points],[],[])
        for i,key in enumerate(('Rotation','Scale'),1):
            values=mesh.attributes.new(key,'FLOAT_VECTOR','POINT')
            values.data.foreach_set('vector',[v for p in points for v in p[i]])
        mesh.update()
        obj=bpy.data.objects.new(mesh.name,mesh)
        section.objects.link(obj)
        mod=obj.modifiers.new('Repeat '+name,'NODES')
        mod.node_group=graph
        getattr(mod.properties.inputs,slot).value=kit[name]
        obj['trees']=len(points)
        obj['placement']='In Edit Mode, move a vertex to relocate its instance.'
        print('Stand',name,len(points),flush=True)
    scene['stands']=sum(len(p) for p in samples.values())
