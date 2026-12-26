"""Link library meshes into independent lighting and placement studies.

Terrain, lighting and cameras belong to the studies. Nothing in this module
changes a library mesh. Distance coordinates use the survey's X, height, Z.
"""
from craft import (DEEP, STONE, V, assets, atan2, b, bpy, cos, hypot, loft, mats, plank, polygon, rgb,
    sin, studies, tau, variation)
from random import Random
from contextlib import contextmanager

# Share the physical lane boundaries with the outdoor survey.
SITE_PATHS={}
LIGHT_GRASS=('708533','899f34','96a93b','94a736','879734','abb242','9ba83a')
BIRCH_GRASS=('56823d','779339','99b242','92a435','8faa47','7a993e')
PINE_NEEDLES=('425739','4d622c','425534','5b6d2b','445032','455937')
ROAD=('b08b60','c99967','ceac76','c49c64','cba979','ad8a62','ba9262')
RIVER_ROCK=('304951','405860','405660','526263','434c53')
COLD_ROCK=('3a3b43','4e4b54','494449','454448','3e3940','4a4547')


def clamp(t):
    return max(0,min(1,t))


def nearest(x,z,path):
    distance=1e6
    for (a,b,r),(c,d,s) in zip(path,path[1:]):
        u,v=c-a,d-b
        t=clamp(((x-a)*u+(z-b)*v)/max(.001,u*u+v*v))
        distance=min(distance,hypot(x-a-u*t,z-b-v*t)-r-(s-r)*t)
    return distance


def native(x,y,z):
    return (x,-z,y)


def placed(obj,x,y,z,yaw,pitch,roll,size):
    obj.location=native(x,y,z)
    obj.rotation_mode='ZXY'
    obj.rotation_euler=(pitch,-roll,yaw)
    obj.scale=(size,)*3 if isinstance(size,(float,int)) else size
    return obj


def gradient(scene):
    # The camera sees a blue zenith and a pale horizon. Shadow fill still
    # comes from the same world background for all the outdoor scenes.
    nt=scene.world.node_tree
    def add(kind,x,y):
        node=nt.nodes.new('ShaderNode'+kind)
        node.location=(x,y)
        return node
    sky=add('Background',355,335)
    sky.inputs[1].default_value=1.44
    vec=add('NewGeometry',-638,440)
    split=add('SeparateXYZ',-402,429)
    factor=add('Math',-227,412)
    factor.operation='MULTIPLY'
    factor.inputs[1].default_value=-2.5
    ramp=add('ValToRGB',-4,442)
    ramp.color_ramp.elements[0].color=(.66,.866,1,1)
    ramp.color_ramp.elements[1].color=(.125,.437,.901,1)
    mask=add('LightPath',194,77)
    mix=add('MixShader',622,194)
    old=nt.nodes.get('Background')
    old.location=(373,-235)
    out=nt.nodes.get('World Output')
    out.location=(864,192)
    for a,d in [(vec.outputs['Incoming'],split.inputs[0]),(split.outputs['Z'],factor.inputs[0]),
                (factor.outputs[0],ramp.inputs[0]),(ramp.outputs[0],sky.inputs[0]),
                (mask.outputs['Is Camera Ray'],mix.inputs[0]),(old.outputs[0],mix.inputs[1]),
                (sky.outputs[0],mix.inputs[2]),(mix.outputs[0],out.inputs[0])]:
        nt.links.new(a,d)


class Set:
    """One edit space with a single camera and links to gallery objects."""

    def __init__(self,name,slug,zone,view,studio,camera,**light):
        self.sc=bpy.data.scenes.new(name)
        self.sc['region']=zone
        self.sc['still']=slug
        self.slug=slug
        self.zone=zone
        self.rng=Random('Western road · '+name)
        self.u=self.rng.uniform
        self.pick=self.rng.choice
        self.eye=view[0]
        self.paths=[]
        self.height=lambda x,z:0
        self.lots={}
        self.parent=None
        self.index={key.split(' · ')[-1]:ob for key,ob in assets.items()}
        assert len(self.index)==len(assets)
        studio(self.sc,**light)
        camera(self.sc,*view)
        if light.get('day',1)>.01:
            gradient(self.sc)
        self.sc.render.filepath='//stills/'+slug+'.png'

    def group(self,tag):
        if tag not in self.lots:
            group=bpy.data.collections.new(self.sc.name[:2]+' · '+tag)
            self.sc.collection.children.link(group)
            self.lots[tag]=group
        return self.lots[tag]

    @contextmanager
    def inside(self,parent):
        """Set a building's local origin for the fittings that move with it."""
        old=self.parent
        self.parent=parent
        try:
            yield
        finally:
            self.parent=old

    def put(self,key,x,z,y=None,yaw=0,s=1,pitch=0,roll=0,tag='Landmarks'):
        src=self.index[key]
        ob=bpy.data.objects.new(self.sc.name[:2]+' · '+key,src.data)
        self.group(tag).objects.link(ob)
        ob.parent=self.parent
        if y is None:
            y=self.height(x,z)
        return placed(ob,x,y,z,yaw,pitch,roll,s)

    def lamp(self,xyz,energy,color=(1,.44,.12),radius=.39,title='Lantern',target=None):
        data=bpy.data.lights.new(self.sc.name[:2]+' · '+title,'AREA' if target else 'POINT')
        data.energy=energy
        data.color=color
        ob=bpy.data.objects.new(data.name,data)
        ob.parent=self.parent
        ob.location=native(*xyz)
        self.group('Light').objects.link(ob)
        if target:
            data.shape='DISK'
            data.size=radius
            ob.rotation_euler=(V(native(*target))-ob.location).to_track_quat('-Z','Y').to_euler()
        else:
            data.shadow_soft_size=radius

    def scatter(self,key,x,z,s=1,y=None):
        return self.put(key,x,z,y,self.u(0,tau),s,tag='Understorey')

    def mist(self,density,tint=(.72,.862,.948),size=(118,52,124),at=(0,6,-6)):
        # A local medium gives depth to the long path and filters sunlight.
        mat=bpy.data.materials.new(self.sc.name+' · Air')
        mat.use_nodes=True
        nt=mat.node_tree
        nt.nodes.clear()
        node=nt.nodes.new('ShaderNodeVolumeScatter')
        node.inputs['Density'].default_value=density
        node.inputs['Color'].default_value=(*tint,1)
        node.inputs['Anisotropy'].default_value=.28
        out=nt.nodes.new('ShaderNodeOutputMaterial')
        out.location=(252,24)
        nt.links.new(node.outputs[0],out.inputs['Volume'])
        obj=self.box('Mist',at,size,'e6f4f4')
        obj.data.materials[0]=mat
        obj.display_type='WIRE'
        obj.hide_select=True
        obj.hide_viewport=True
        self.sc.cycles.volume_bounces=1
        self.sc.cycles.volume_step_rate=2

    def steam(self,vat,index):
        # A low-density, closed volume. Its pivot stays on the vat so the
        # steam travels with the copper bowl. Hide the Air collection for cold dye.
        name='06 · Vapour '+str(index+1)
        b.collection=self.group('Air')
        with variation(name),b.model(name,ao=0):
            for i in range(2):
                profile=[]
                for j in range(12):
                    t=j/11
                    x=(i-.5)*.381+.216*sin(t*6.341+index+i*1.517)*t+.132*t
                    y=.993+t*(.783+.206*cos(index+i*2.347))
                    z=.112-.193*i+.162*t*sin(t*5.856+i*1.773)
                    r=(.187+.083*cos(t*10.627+index))*(1-t**1.842)+.014
                    profile.append((x,y,z,r,.881*r))
                loft('f0f0ef',profile,8,.112)
        obj=bpy.data.objects[name]
        obj.parent=vat
        obj.display_type='WIRE'
        obj.hide_viewport=True
        obj.hide_select=True
        mat=bpy.data.materials.get('Yard · Hot dye')
        if not mat:
            mat=bpy.data.materials.new('Yard · Hot dye')
            mat.use_nodes=True
            nt=mat.node_tree
            nt.nodes.clear()
            node=nt.nodes.new('ShaderNodeVolumeScatter')
            node.inputs['Density'].default_value=1.469
            node.inputs['Color'].default_value=(.955,.986,1,1)
            node.inputs['Anisotropy'].default_value=.1
            out=nt.nodes.new('ShaderNodeOutputMaterial')
            out.location=(260,0)
            nt.links.new(node.outputs[0],out.inputs['Volume'])
        obj.data.materials[0]=mat

    def box(self,name,center,size,color,material='paint',kind=STONE):
        b.collection=self.group('Setting')
        key=self.sc.name[:2]+' · '+name
        with b.model(key,ao=0):
            plank(color,*center,*size)
        obj=bpy.data.objects[key]
        obj.data.materials[0]=mats[material]
        studies.unwrap(obj,[kind]*len(obj.data.polygons))
        return obj

    def ground(self,paths=(),grass=LIGHT_GRASS,road=ROAD,level=0,hills=1,shelf=None,
               extent=32,step=.656,flat=8.3):
        self.paths=paths
        SITE_PATHS[self.slug]=paths
        def height(x,z):
            bumpy=.69*cos(x*.347)+.512*sin(z*.514+x*.19)+.68*sin(z*.219-x*.155)
            d=hypot(x,z)
            outer=clamp((d-flat)*.131)
            return level-.009+hills*(outer*(.41+bumpy*.53)+.029*max(d-20,0)**1.421+
                                    min(1,d*.092)*bumpy*.013)+(shelf(x,z) if shelf else 0)
        self.height=height
        n=round(extent/step)
        b.collection=self.group('Setting')
        name=self.sc.name[:2]+' · Ground'
        def spacing(i):
            return step*i*(1+max(abs(i)-24,0)**2*.0011)
        grid=[]
        for i in range(-n,n+1):
            row=[]
            for j in range(-n,n+1):
                x=spacing(j)+self.u(-.211,.211)*step
                z=spacing(i)+self.u(-.211,.211)*step
                row.append((x,height(x,z),z))
            grid.append(row)
        with variation(name),b.model(name,ao=0):
            for i in range(1,len(grid)):
                for j in range(1,len(grid)):
                    quad=[grid[i-1][j-1],grid[i][j-1],grid[i][j],grid[i-1][j]]
                    x,y,z=V(quad[0]).lerp(V(quad[2]),.5)
                    path=self.distance(x,z)<self.u(-.193,.193)
                    palette=road if path else grass
                    k=.483+.157*sin(.736*x+.436*z)+.209*cos(.713*z-.158*x)+.07*sin(2.347*z)
                    c=palette[int(clamp(k)*(.999*len(palette)))]
                    polygon(rgb(c,self.u(.946,1.083)),*quad)
            edge=grid[0]+[r[-1] for r in grid[1:-1]]+grid[-1][::-1]+[r[0] for r in grid[-2:0:-1]]
            rim=[(x,level-8,z) for x,y,z in edge]
            b.join('624b36',edge,rim,cap=False)
            polygon('634b39',*rim)
        ob=bpy.data.objects[name]
        studies.unwrap(ob,[STONE]*len(ob.data.polygons))
        ob.hide_select=True

    def distance(self,x,z):
        return min((nearest(x,z,line) for line in self.paths),default=100)

    def garden(self,box,count,fern=.08,bloom=.14,boulders=.067,keep=()):
        """Scatter off the path, leaving footprints around all working areas."""
        x1,z1,x2,z2=box
        for i in range(count):
            x,z=self.u(x1,x2),self.u(z1,z2)
            if self.distance(x,z)<.164 or any((x-a)**2+(z-b)**2<r*r for a,b,r in keep):
                continue
            q=self.u(0,1)
            if q<boulders:
                self.scatter('Mossy boulder',x,z,self.u(.283,.938))
            elif q<boulders+fern:
                self.scatter('Fern',x,z,self.u(.39,1.032))
            elif q<boulders+fern+bloom:
                self.scatter(self.pick(['Daisies','Rose campion','Daisies']),x,z,self.u(.62,1.27))
            else:
                self.scatter('Tuft',x,z,self.u(.47,1.166))

    def trees(self,species,count,near,far,scale=(.75,1.42),arc=(-1.84,1.84),keep=()):
        for i in range(count):
            a=self.u(*arc)
            d=self.u(near,far)
            x,z=sin(a)*d,-cos(a)*d
            if (self.distance(x,z)<.694 or any((x-u)**2+(z-v)**2<r*r for u,v,r in keep)):
                continue
            self.put(self.pick(species),x,z,yaw=self.u(0,tau),s=self.u(*scale),tag='Canopy')

    def pave(self,lines=None,step=.673,scale=1,skip=.144):
        for line in lines or self.paths:
            for (x,z,r),(a,d,k) in zip(line,line[1:]):
                run=hypot(x-a,z-d)
                if run<.1:
                    continue
                count=max(1,int(run/step))
                for i in range(count):
                    u=i/count
                    w=(1-u)*r+u*k
                    for j in range(-1,2):
                        if self.u(0,1)<skip*(1+abs(j)*1.77):
                            continue
                        offset=.583*j*w+self.u(-.206,.206)
                        p=x+(a-x)*u+offset*(z-d)/run
                        q=z+(d-z)*u+offset*(a-x)/run
                        stone='Paving' if self.zone==DEEP or self.u(0,1)<.25 else 'Road stone'
                        self.put(stone,p,q,self.height(p,q)+self.u(-.006,.018),
                                 yaw=atan2(a-x,d-z)+self.u(-.37,.37),s=scale*self.u(.65,1.06),
                                 tag='Footpath')
