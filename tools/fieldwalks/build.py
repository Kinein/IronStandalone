"""Model the Aldmere field kit in Blender. Run with factory startup. See README.md."""
import bpy
import math
import random
import sys
from contextlib import contextmanager
from math import cos, sin, pi, tau, sqrt
from mathutils import Vector as V, Matrix
from pathlib import Path
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[1]
sys.dont_write_bytecode=True
sys.path.insert(0, str(HERE))
from publish import publish

rng = random.Random(73219)
pick, rand = rng.choice, rng.uniform
wood = ['734328', '84482a', '77422b', '935736', '975b33']
dark = '452a24'
oak = '905333'
iron = '4c4240'
gold = 'e89b36'
lemon = 'ffd75e'
cream = 'f7d697'
stone = ['a6927d', '99836f', 'ad9784', 'b4a08c', '8a796d']
roof = ['bb4a29', 'b44325', 'd46732', 'c7562a', 'd05729', 'd77239', 'ab4225']
leaf = ['95ac37','b4bd38','95a82b','d3c849','779331','96a93b']
fern = ['738b31','83972c','698337','b1bc37','93a331']
bark = ['523627','4b352a','654430','604431','74543b']

def rgb(c, f=1):
    if isinstance(c, str):
        c = [int(c[i:i+2],16)/255 for i in [0,2,4]]
    return tuple(min(1,v*f) for v in c)

# Author in engine coordinates. The conversion to Blender Z-up is a proper rotation.
basis = Matrix.Identity(4)
@contextmanager
def at(x=0,y=0,z=0,yaw=0,roll=0,pitch=0,scale=1):
    global basis
    before = basis
    basis = (before @ Matrix.Translation((x,y,z)) @ Matrix.Rotation(yaw,4,'Y') @
             Matrix.Rotation(roll,4,'Z') @ Matrix.Rotation(pitch,4,'X') @ Matrix.Scale(scale,4))
    yield
    basis = before

def point(p):
    x,y,z = basis @ V(p)
    return (x,-z,y)

def polygon(c,*p):
    ids=[]
    for v in p:
        q=point(v)
        if q not in lookup:
            lookup[q]=len(verts)
            verts.append(q)
        ids.append(lookup[q])
    if len(set(ids))!=len(ids):
        raise ValueError((part, p))
    faces.append(ids)
    colors.append(rgb(c))

def join(c,a,b,shade=.06,cap=True):
    for i in range(len(a)):
        polygon(rgb(c,rand(1-shade,1+shade)),a[i-1],a[i],b[i],b[i-1])
    if cap:
        polygon(rgb(c,.82),*reversed(a))
        polygon(rgb(c,1.05),*b)

def plank(c,x,y,z,w,h,d,bevel=0):
    lookup.clear()
    a,b=w/2,d/2
    k=min(a*.84,b*.84,bevel)
    edge=[(-a,-b),(-a,b),(a,b),(a,-b)] if not k else [
        (-a+k,-b),(-a,-b+k),(-a,b-k),(-a+k,b),(a-k,b),(a,b-k),(a,-b+k),(a-k,-b)]
    def ring(yy,f=0):
        return [(x+u*(1-f/a),yy,z+v*(1-f/b)) for u,v in edge]
    l,r=y-h*.5,y+h*.5
    k=min(k,h*.33)
    if k:
        join(rgb(c,.86),ring(l,k*.73),ring(l+k),cap=False)
        join(c,ring(l+k),ring(r-k),cap=False)
        join(rgb(c,1.12),ring(r-k),ring(r,k*.73),cap=False)
        polygon(rgb(c,1.08),*ring(r,k*.73))
        polygon(rgb(c,.78),*reversed(ring(l,k*.73)))
    else:
        join(c,ring(l),ring(r),.025)

def loft(c,sections,n=8,noise=0,phase=0,shade=.07):
    lookup.clear()
    for j,(x,y,z,w,d) in enumerate(sections):
        row=[]
        for i in range(n):
            angle=phase-tau*i/n
            k=rand(1-noise,1+noise)
            row.append((x+w*cos(angle)*k,y,z+d*sin(angle)*k))
        if j: join(c,last,row,shade,False)
        else: polygon(rgb(c,.77),*reversed(row))
        last=row
    polygon(rgb(c,1.06),*last)

def oval(c,x,y,z,w,h=None,d=None,n=7,noise=.04):
    h=h or w
    d=d or w
    loft(c,[(x,y+h*dy,z,w*r,d*r) for dy,r in [(-.98,.32),(-.49,.86),(.23,1),(.78,.68),(.98,.27)]],n,noise)

def rod(c,a,b,r,t=None,n=7):
    lookup.clear()
    a,b=V(a),V(b)
    axis=(b-a).normalized()
    u=axis.cross(V((0,1,0)) if abs(axis.y)<.98 else V((0,0,1))).normalized()
    v=axis.cross(u)
    unit=[u*cos((i+.5)*tau/n)+v*sin((i+.5)*tau/n) for i in range(n)]
    join(c,[a+s*r for s in unit],[b+s*(r if t is None else t) for s in unit])

def beam(c,a,b,w):
    rod(c,a,b,w*.7071,n=4)

def chain(c,points,widths,n=7):
    lookup.clear()
    # Shared rings follow the tangent through bends.
    ps=list(map(V,points))
    for j,p in enumerate(ps):
        axis=(ps[min(j+1,len(ps)-1)]-ps[max(j-1,0)]).normalized()
        if not j: u=axis.orthogonal().normalized()
        v=axis.cross(u).normalized()
        u=v.cross(axis).normalized()
        row=[p+widths[j]*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n)]
        if j: join(c,prev,row,.09,False)
        else: polygon(c,*reversed(row))
        prev=row
    polygon(c,*row)

def relief(c,outline,z,d):
    lookup.clear()
    join(c,[(x,y,z-d*.5) for x,y in outline],[(x,y,z+d*.5) for x,y in outline])

def ring(c,x,y,z,r,w,n=12):
    for i in range(n):
        def p(j): return (x+r*cos(j*tau/n),y+r*sin(j*tau/n),z)
        rod(c,p(i),p(i+1),w,n=5)

def diamond(c,x,y,z,r):
    relief(c,[(x-r,y),(x,y-r),(x+r,y),(x,y+r)],z,.15*r)

def leafblade(c,a,b,w,side=(1,0,0),bend=(0,.02,0)):
    a,b=V(a),V(b)
    s=V(side)*w
    t=a.lerp(b,.39)
    m=t+V(bend)
    for k in (-1,1):
        p=t+s*k
        q=a.lerp(b,.72)+s*k*.65
        polygon(rgb(c,1+k*.08),a,p,m)
        polygon(rgb(c,1+k*.09),m,p,q,b)

# Short rays bake contact into the corner colours. Distant landscape, cloth and foliage
# receive most of their contrast from the world's sun, fog and nearby lanterns.
rays=[V((sqrt(1-z*z)*cos(i*2.4),sqrt(1-z*z)*sin(i*2.4),z)) for i in range(16) for z in [(i+.5)/8-1]]
def finish(name,ao=.28):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    assert not mesh.validate(verbose=True), name
    color=mesh.color_attributes.new(name="Paint",type="BYTE_COLOR",domain="CORNER")
    mesh.color_attributes.active_color=color
    tree=BVHTree.FromPolygons(verts,faces) if ao else None
    corner_ao=tree and (name.startswith("Draft ") or name in (embellishments.keys() | {
        "BankStone","MillRail","RaceWall","Lichen","Indigo","Lancet","GatePier","WaysideOak"}))
    visibility={}
    for p,c in zip(mesh.polygons,colors):
        k=1
        if tree:
            pos=p.center+p.normal*.004
            hits=sum(1-d/ao for ray in rays if ray.dot(p.normal)>.04
                     for d in [tree.ray_cast(pos,ray,ao)[3]] if d is not None)
            k=max(.56,1-hits*.069)
        # Blend the face sample with occlusion from all adjoining surfaces.
        # Reuse a single visibility measurement per vertex on detailed props.
        for i in p.loop_indices:
            light=k
            if corner_ao:
                idx=mesh.loops[i].vertex_index
                if idx not in visibility:
                    v=mesh.vertices[idx]
                    pos=v.co+v.normal*.009
                    hits=sum(1-d/ao for ray in rays if ray.dot(v.normal)>.08
                             for d in [tree.ray_cast(pos,ray,ao)[3]] if d is not None)
                    visibility[idx]=max(.46,1.08-hits*.112)
                light=k*(.34+.66*visibility[idx])
            color.data[i].color_srgb=(*rgb(c,light),1)
    mesh.materials.append(material)
    obj=bpy.data.objects.new(name,mesh)
    collection.objects.link(obj)
    obj.location=point(layout)
    return obj

@contextmanager
def model(name,x=0,z=0,y=0,ao=.28):
    global part,verts,faces,colors,lookup,layout
    part,verts,faces,colors,lookup,layout=name,[],[],[],{},(x,y,z)
    yield
    detail = embellishments.get(name)
    if detail:
        with variation(name):
            detail()
    finish(name,ao)

def group(name):
    global collection
    collection=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(collection)

def wings(x,y,z,r):
    for s in (-1,1):
        with at(x,y,z):
            for i in range(3):
                with at(s*(.55+i*.12)*r,i*r*.25,0,roll=s*(.10+i*.11),scale=r):
                    relief([gold,'ffba39',lemon][i],[(0,0),(s*(.45+i*.08),.09),(s*(.61+i*.12),.36),(.04*s,.32)],0,.17)

def mailbox():
    with model("Wingpost",0,0,ao=.13):
        plank(wood[2],0,.44,0,.15,1.03,.15,.009)
        for y in [.2,.78]: plank(iron,0,y,0,.167,.04,.166,.005)
        plank('a83121',0,1.06,0,.51,.49,.43,.018)
        for y in [.84,1.29]: plank('832625',0,y,0,.548,.069,.466,.009)
        relief('c34028',[(-.307,1.31),(0,1.5),(.307,1.31)],0,.525)
        for s in [-1,1]:
            beam('d54125',(0,1.51,.0),(s*.325,1.31,0),.04)
            for y in [.86,1.263]:
                oval(gold,s*.214,y,.238,.017,n=5)
        plank('54271e',0,1.164,.214,.359,.099,.025,.009)
        plank('271a1d',0,1.161,.23,.313,.056,.019)
        plank('f07b35',0,1.22,.243,.36,.017,.041)
        diamond('eca72e',0,.981,.225,.042)
        wings(0,1,0,.35)

def mill():
    group("01 · Watermill")
    mailbox()
    with model("Wheel",3,0):
        for s in (-1,1):
            for i in range(32):
                a=tau*i/32
                with at(z=.49*s,roll=a):
                    plank(pick(wood),0,1.89,0,.381,.28,.19,.018)
                    if i%2==0:
                        plank('554138',0,1.89,.111*s,.055,.285,.025)
                        rod('bc905c',(0,1.89,.11*s),(0,1.89,.137*s),.026)
                    if i%4==0:
                        plank(pick(wood),0,.97,0,.186,1.72,.16,.017)
                        plank(iron,0,.42,0,.199,.095,.189)
                    if s==1:
                        plank(pick(wood),0,1.916,-.49,.112,.363,.956,.012)
                        plank('bc8148',0,2.1,-.49,.09,.024,.98)
            for r,z,t,c in [(.41,.37,.67,wood[2]),(.34,.65,.71,iron),(.27,.69,.79,wood[3]),(.14,.77,.84,'be8341')]:
                rod(c,(0,0,z*s),(0,0,t*s),r,n=12)
        rod(oak,(0,0,-2.682),(0,0,.7),.24)
    with model("Span",-6,0,ao=.63):
        # The deck profile also drives the game's terrain solver.
        def top(x): return 1.51*(1-(x/6)**2)
        for i in range(-12,12):
            x=i*.5
            edge=lambda z:[(u,top(u)+h,z) for u,h in [(x,0),(x+.5,0),(x+.5,-.29),(x,-.29)]]
            join(pick(stone),edge(-1.59),edge(1.59),cap=True)
            lookup.clear()
        for i in range(21):
            a,b=.001+i*pi/21,(i+1)*pi/21-.001
            x,X=2.99*cos(a),2.99*cos(b)
            curve=[(r*cos(t),-2.14+r*sin(t)) for r,t in [(2.99,a),(3.48,a),(3.48,b),(2.99,b)]]
            relief(pick(['ddc69f','c8ac89','ceb594','bda58b']),curve,0,3.32)
            relief(pick(stone),[(X,-2.14+3.32*sin(b)),(x,-2.14+3.32*sin(a)),(x,top(x)),(X,top(X))],0,3.19)
        for s in (-1,1):
            for i in range(5):
                plank(pick(stone),s*3.97,-1.89+i*.61,0,2.10,.64,3.24,.043)
            for i in range(-6,6):
                x=i+.5
                with at(x,top(x),s*1.52,roll=math.atan(-3.02*x/36)):
                    for j in range(2):
                        plank(pick(stone),0,.13+j*.3,0,1,.308,.32,.022)
                    plank('dcc8a3',0,.657,0,1.018,.149,.408,.022)
                if i%3==0 or i==5:
                    for j in range(3):
                        plank(pick(stone),x,top(x)+.175+j*.37,s*1.52,.514,.371,.515,.018)
                    plank('dac5a0',x,top(x)+1.16,s*1.52,.638,.197,.62,.034)
    with model("Monument",0,-9,ao=.64):
        for s in [-1,1]:
            for i in range(5):
                x=.97+i*.23
                y=1+i*1.01
                length=2.42+.45*i
                outline=[(x,y),(x+length*.75,y+.41+i*.28),(x+length,y+1.53+i*.41),
                         (x+length-.17,y+2.01+i*.45),(x,y+1.22)]
                relief(['a8a398','c5bdb1','d4cbb8','d6cebc','ebdfcb'][i],[(s*u,v) for u,v in outline],0,.9)
                beam('f3e8d2',(s*x,y+1.19,.47),(s*(x+length-.17),y+1.97+i*.45,.47),.12)
            loft('c8c0af',[(s*2.65,-1,0,1.6,1.7),(s*2.18,1.8,0,1.17,1.27),
                  (s*1.73,5.84,0,.62,.82),(s*1.9,6.27,0,.32,.41)],6,.095)
            for i in range(5):
                x=s*(2.5+i*.63)
                loft(pick(stone),[(x,-1.7,.7,.87,1.15),(x,rand(.24,1.62),.65,.53,.9)],6,.17)

def window(x,y,z,night,shutters=True):
    with at(x,y,z):
        plank(dark,0,0,0,.91,1.26,.17)
        plank('ffba4a' if night else '44332b',0,0,.093,.65,1.05,.05)
        for i in [-1,0,1]:
            plank(wood[2],i*.355,0,.127,.046,1.13,.061)
        plank(oak,0,.074,.129,.73,.067,.053)
        plank('b47b49',0,-.638,.097,1.13,.113,.34)
        for s in (-1,1):
            if shutters:
                for i in range(2):
                    plank(wood[1+i*3],s*(.532+i*.176),0,.072,.171,1.14,.074)
                for yy in [-.42,.42]:
                    plank(wood[0],s*.627,yy,.13,.373,.083,.05)

def tiles(width,depth,h,rise,slate=False,detail=True):
    # Gable runs along local Z. Stagger the short courses on the slope.
    slope=math.atan2(rise,width*.5)
    L=math.hypot(width*.5,rise)
    for s in (-1,1):
        with at(y=h+rise,roll=-s*slope):
            plank(dark,s*L*.51,-.08,0,L*1.08,.22,depth)
            for k in (-1,1):
                plank(pick(wood),s*L*.52,-.13,k*depth*.5,L*1.116,.27,.198,.021)
            count=max(3,round(L/.5))
            for i in range(count):
                y=(i+.48)*L/count
                N=max(2,round(depth/.51)+i%2) if detail else 1
                w=depth/N
                for j in range(N):
                    c=pick(['393449','48435a','4c465a','35344a'] if slate else roof)
                    with at(s*(L-y),.083, w*(j+.5-N/2),roll=rand(-.02,.02)-s*.112):
                        plank(c,0,rand(-.022,.022),0,L/count+.083,.111,w-.009)
            plank(wood[1],s*L,-.19,0,.17,.24,depth+.2)
    for i in range(0,round(depth*2)):
        rod('4a3847' if slate else 'b54e2b',(0,h+rise+.12,-depth/2+.5*i),
            (0,h+rise+.12,-depth/2+.5*i+.51),.174,.135,7)

def house(slate=False,detail=True):
    # Half-timbered bays, lime plaster, projecting dormer and step.
    w,d,h=6,5.1,3.54
    plaster='ad8981' if slate else 'eed19e'
    plank(plaster,0,1.81,0,w-.017,3.48,d-.02)
    plank("847168",0,.21,0,w+.045,.83,d+.034)
    relief(plaster,[(-3,h),(3,h),(0,h+2.55)],0,d)
    for k in range(4):
        front=k%2==0
        length=w if front else d
        with at(yaw=k*pi/2):
            with at(z=(d if front else w)/2):
                for i in range(5):
                    plank(pick(wood),length*(i*.25-.5),1.85,0,.186,3.54,.18)
                for y in [.626,3.37]:
                    plank(wood[0],0,y,0,length+.26,.192,.22)
                for s in [-1,1]:
                    beam(pick(wood),(s*(length/2-.05),2.37,.06),(s*(length/2-1.11),3.37,.06),.159)
                    for i in range(5):
                        plank(pick(stone),(i+.5)*length/5-length/2,.262 if s>0 else -.256,.059,length/5-.019,.512,.145)
                if front:
                    for i in range(-2,3):
                        height=2.36-abs(i)*.67
                        plank(wood[1],i*.83,h+height*.5,.014,.134,height,.172)
                    window(0,4.24,.099,slate,False)
                window(-1.04,1.99,.062,slate,detail)
                if k==0 or k==1:
                    plank('452b21',.866,1.23,.053,1.38,2.52,.24)
                    for i in range(5):
                        plank(pick(wood),.866+(i-2)*.214,1.17,.186,.206,2.29,.061)
                    for i in [.51,1.84]: plank(dark,.866,i,.233,1.034,.112,.048)
                    oval(gold,1.17,1.14,.29,.066,n=5)
                    plank(pick(stone),.866,.104,.351,1.66,.25,.71,.043)
                else: window(1.11,1.99,.064,slate,detail)
                if detail:
                    plank(wood[2],-1.08,1.27,.322,1.04,.271,.414)
                    for i in range(14):
                        x,z=-1.52+rand(0,.92),rand(.29,.54)
                        rod(pick(fern),(x,1.43,z),(x+.045,1.09,z+.12),.118,.013,5)
                        rod(pick(['ffda4b','fff4cb','df5028']),(x,1.4,z),(x,rand(1.48,1.61),z),.063,.078,5)
                    for i in range(58):
                        y=rand(.04,3.72)
                        x=-length*.5+sin(y*4)*.08+rand(-.16,.19)
                        leafblade(pick(fern),(x,y,.15),(x+rand(-.18,.18),y-.197,.203),.095,bend=(0,.01,.04))
    tiles(6.81,6.16,h,2.76,slate,detail)
    if detail:
        with at(1.91,0,.06,pi/2):
            plank(plaster,0,4.83,0,1.54,1.14,1.2)
            relief(plaster,[(-.78,5.35),(.78,5.35),(0,6.12)],0,1.24)
            window(0,4.96,.663,slate,False)
            tiles(1.95,1.92,5.34,.953,slate)
    for i in range(6):
        plank(pick(stone),-1.41,4.97+i*.33,-1.23,.713,.318,.743,.023)
    plank('b09c7f',-1.41,6.77,-1.23,.938,.268,.92,.026)

def trades():
    group("02 · Bellhaven and mill lane")
    with model("Miller",12,0,ao=.69): house()
    with model("Cottage",20,0,ao=.57): house(detail=False)
    with model("Tenement",28,0,ao=.49): house(slate=True,detail=False)
    with model("Barrel",4,4):
        loft('572d21',[(0,0,0,.36,.36),(0,.506,0,.425,.425),(0,1.011,0,.361,.361)],14)
        for i in range(14):
            with at(yaw=i*tau/14):
                c=pick(wood)
                for s in [-1,1]:
                    with at(y=.505+s*.246,z=.384,pitch=-s*.129):
                        plank(c,0,0,0,.171,.514,.064)
        for y,r in [(.133,.418),(.71,.443),(.921,.411)]:
            rod(iron,(0,y-.045,0),(0,y+.045,0),r,n=14)
    with model("Crate",6,4):
        for i in range(4):
            with at(yaw=i*pi/2):
                for j in range(5): plank(pick(wood),(j-2)*.17,.402,.411,.167,.773,.065)
                for y in [.084,.726]: plank(oak,0,y,.453,.93,.153,.063,.01)
                beam('a36138',(-.34,.142,.451),(.34,.667,.451),.076)
        for j in range(5): plank(pick(wood),(j-2)*.17,.792,0,.166,.054,.78)
    with model("Lantern",8,4,ao=.072):
        for s in [-1,1]:
            plank('553622',0,s*.276,0,.47,.057,.47,.012)
            plank(gold,0,s*.242,0,.429,.026,.434)
            for k in [-1,1]:
                plank('4e2e21',s*.184,0,k*.184,.034,.51,.034)
            plank(oak,s*.194,.032,0,.02,.025,.392)
            plank(oak,0,.032,s*.194,.398,.025,.022)
        rod(iron,(0,.301,0),(0,.427,0),.337,.086,4)
        ring(oak,0,.462,0,.051,.011,9)
    with model("Glass",8,4,ao=0):
        plank('ffac36',0,0,0,.366,.5,.366)
    with model("Swallow",10,4,ao=0):
        for s in [-1,1]:
            polygon('f3a927',(0,0,.25),(0,-.08,0),(s*.124,.01,-.178))
            polygon('ffd55e',(0,0,.23),(s*.058,.061,.16),(s*.299,.27,-.128),(s*.101,.023,-.113))
        relief('ffcc55',[(-.07,0),(.03,.16),(.212,.176),(.235,.092),(.106,.098),(.08,0)],.19,.07)
    for rich in [False,True]:
        with model("Goldsmith" if rich else "Fruit", 16 if rich else 21,6,ao=.37):
            stall(rich)
    with model("Coin",11,4,ao=.018):
        rod('ffa71b',(0,0,-.018),(0,0,.018),.071,n=15)
        ring('ffdd76',0,0,.018,.062,.007)
        diamond('fff58f',0,0,.021,.036)
    with model("Pennon",13,5):
        relief('8b2431',[(-.83,0),(.83,0),(.83,-3.39),(0,-4),(-.83,-3.39)],0,.064)
        for s in [-1,1]:
            beam(gold,(.821*s,-3.38,.053),(0,-4,.053),.099)
            plank(gold,.81*s,-1.66,.046,.039,3.36,.018)
        diamond(gold,0,-1.85,.069,.365)
        wings(0,-2.116,.073,.437)

def stall(rich):
    # Counter faces +Z. Leave a real aisle for the shopkeeper.
    for s in [-1,1]:
        for k in [-1,1]:
            beam(pick(wood),(1.72*s,0,k*.917),(1.847*s,3.107,k*.946),.168)
            beam(wood[1],(1.76*s,2.31,k*.93),(1.16*s,2.973,k*.93),.123)
            for y in [.26,2.35]:
                plank('a97644',s*(1.72+y*.04),y,k*.934,.226,.083,.225,.011)
        beam(oak,(-1.929,2.927,s*.94),(1.929,2.927,s*.94),.169)
        beam(oak,(s*1.82,3.57,0),(s*1.82,2.95,1.18),.132)
    for i in range(16):
        plank(pick(wood),(i-7.5)*.212,.53,.802,.209,1.01,.108)
    for y in [.143,1.033]:
        plank(wood[1],0,y,.898,3.488,.146,.121,.019)
    for j in range(4):
        plank(pick(wood),0,1.063,.416+.193*j,3.65,.116,.216,.013)
    for s in [-1,1]:
        plank(oak,s*1.562,.55,.935,.21,1.051,.18,.017)
    # Each stripe shares its edge with the next, from the ridge to the scalloped hem.
    for j in range(8):
        c=(['ad2630','f6cf90'] if rich else ['ffdfa3','edb468'])[j%2]
        def p(i,k):
            x=(j+i)*.515-2.06
            fold=sin(pi*i)
            y=[2.93,3.187,3.58,3.264,3.037,2.966,2.739][k]+.059*x*x
            z=[-1.23,-.68,0,.45,.914,1.277,1.321][k]
            return (x,y-fold*[.03,.024,.004,.046,.047,.036,.085][k],z+(.046*fold if k==6 else 0))
        for k in range(6):
            shade=rand(.91,1.02)
            for i in range(4):
                t,u=i/4,(i+1)/4
                a,b,d,e=p(t,k),p(u,k),p(u,k+1),p(t,k+1)
                f=shade*[1.063,.984,.96,.871][i]
                polygon(rgb(c,f),a,b,d,e)
                if k==5:
                    polygon(rgb(c,.79),V(e)+V((0,.012,.002)),V(d)+V((0,.012,.002)),
                            V(d)+V((0,.031,.003)),V(e)+V((0,.031,.003)))
    if rich:
        for i in range(12):
            c=['ecb353']+['962538']*7+['feb953']+['ffda93']*3
            def drape(t,h):
                return (-.863+.109*t,1.141-h*(.57+.119*sin(t*.372)),1.126+h*(.07+.043*sin(t*1.656)))
            x=-.863+.109*i
            polygon(c[i],(x,1.127,.46),(x+.109,1.127,.46),drape(i+1,0),drape(i,0))
            for h,H in [(0,.865),(.865,.94),(.94,1)]:
                polygon(rgb('e7a74f' if h==.865 else c[i],.94+.087*sin(i*1.656)),
                        drape(i,h),drape(i+1,h),drape(i+1,H),drape(i,H))
        for i in range(4):
            x=-1.264+.129*i
            with at(x,1.201+i%2*.146,.697,rand(-.21,.2),roll=rand(-.136,.16)):
                rod('ffdb9e',(-.244,0,0),(.244,0,0),.07,n=9)
                rod('af8056',(-.249,0,0),(.249,0,0),.044,n=9)
                rod('a33d29',(-.033,0,0),(.033,0,0),.077,n=9)
        for i,c in enumerate(['ed203c','2999e4','73c93e']):
            with at(.214+i*.194,1.121,.849):
                rod(gold,(0,0,0),(0,.048,0),.109)
                loft(c,[(0,.048,0,.059,.059),(0,.149,0,.106,.106),(0,.256-i*.022,0,.012,.014)],6,shade=.28)
                polygon('fff4c2',(-.065,.16,.069),(-.026,.146,.103),(0,.25-i*.022,.011))
        with at(1.179,1.13,.722):
            plank(oak,0,.055,0,.452,.106,.33,.027)
            rod(gold,(0,.104,0),(0,.919,0),.033,.02)
            rod(gold,(-.34,.769,0),(.34,.814,0),.019)
            for h in [.14,.746,.806,.912]: oval(lemon,0,h,0,.046,n=6)
            for s in [-1,1]:
                for j in range(3):
                    a=tau*j/3
                    rod('ffd067',(s*.32,.787+s*.021,0),(s*.32+.147*cos(a),.438,.147*sin(a)),.007,n=4)
                rod(gold,(s*.32,.358,0),(s*.32,.454,0),.062,.17,10)
    else:
        for i in range(4):
            with at((i-1.5)*.752,1.116,.692):
                for j in [-1,1]:
                    plank(oak,0,.111,.276*j,.738,.223,.048)
                    plank(wood[1],.342*j,.11,0,.04,.22,.55)
                for j in range(15):
                    c=['c52818','79a333','ee9122','c53a21'][i]
                    x,z=rand(-.25,.25),rand(-.157,.163)
                    y=.26+rand(-.07,.116)-abs(x)*.23
                    rod(rgb(c,rand(.91,1.1)),(x,y-.081,z),(x,y+.082,z),.084,.092,6)
                    polygon('779342',(x,y+.107,z),(x+.077,y+.168,z),(x+.033,y+.076,z+.041))

def nature():
    group("03 · Deepwood")
    with model("Moss",10,-7,ao=.19):
        for j in range(3):
            with at(rand(-.47,.37),-.14,rand(-.4,.4),rand(-3,3),scale=1-j*.21):
                c=pick(['686664','6c655c','63625d','706e67'])
                loft(c,[(0,-.54,0,.814,.766),(0,.223,0,.88,.69),(.18,.67,.071,.556,.416),
                      (.132,.76,.048,.314,.298)],7,.18,shade=.17)
                for k in range(12):
                    x,z=rand(-.26,.48),rand(-.2,.283)
                    loft(pick(fern),[(x,.523,z,.199,.176),(x,rand(.653,.771),z,.067,.098)],5,.14)
    with model("Boulder",13,-8,ao=0):
        loft('78716c',[(0,-.36,0,.784,.654),(0,.186,0,.94,.87),(.096,.578,.096,.673,.711),
              (.07,.745,.1,.326,.313)],7,.19,shade=.15)
    with model("Step",15,-7,ao=.15):
        loft('948372',[(0,-1.12,0,.89,.774),(0,-.223,0,1.016,1.0),(.022,-.018,.012,.887,.89),
              (.036,0,0,.69,.66)],8,.118,shade=.11)
    with model("RoyalFern",8,-6,ao=.2):
        for j in range(9):
            with at(yaw=j*2.39,scale=rand(.64,1.13)):
                def p(t): return V((t,.019+t*(1.9-1.6*t),0))
                chain('aec347',[p(t/7) for t in range(8)],[.018-i*.002 for i in range(8)],4)
                for k in range(1,10):
                    t=.1*k
                    for s in (-1,1):
                        a=p(t)
                        d=(1.03-t)**.52
                        leafblade(pick(fern),a,a+V((.15*d,.02,s*d*.209)),.069*d,(.7,1.2-2*t,-.32*s))
        for j in [-1,1]:
            with at(.06*j,0,0,roll=-.203*j,scale=1 if j==1 else .76):
                points=[(0,0,0),(0,.53,0),(0,1.09,0)]
                for i in range(23):
                    a=i*.42
                    r=.235*(1-i/25)
                    points.append((j*(.235-r*cos(a)),1.09+r*sin(a),0))
                points.pop(2)
                chain('adbb44',points,[.05-i*.00114 for i in range(len(points))],7)
    with model("Frond",6,-6,ao=0):
        for i in range(13):
            with at(yaw=2.4*i,pitch=rand(-.29,.48)):
                leafblade(pick(fern),(0,0,0),(0,rand(.34,.86),.654),.142,bend=(0,.137,-.065))
    with model("Lily",4,-6,ao=.045):
        for j in range(4):
            with at(rand(-.46,.46),.006*j,rand(-.38,.38),yaw=rand(-2,2)):
                c=pick(fern)
                def p(i): return (.259*cos(.525*i),0,.211*sin(.525*i))
                for i in range(11):
                    polygon(rgb(c,rand(.92,1.08)),(0,.01,0),p(i),p(i+1))
                if j==3:
                    for i in range(11):
                        with at(yaw=i*2.4):
                            leafblade('fff4e5',(0,.016,0),(0,rand(.057,.12),.113),.034)
                    oval(lemon,0,.038,0,.046,.024,.044,n=5)
    with model("Daisy",3,-6,ao=0):
        for k in range(5):
            with at(rand(-.179,.179),0,rand(-.16,.16),rand(-2,2),scale=rand(.72,1.18)):
                rod('8c9d2b',(0,-.039,0),(.066,.382,0),.007,.004,4)
                with at(.066,.382,0,pitch=rand(-.72,.45)):
                    for j in range(8):
                        with at(yaw=j*pi*.25):
                            polygon('fff5de',(0,0,0),(-.012,0,.039),(0,.013,.064),(.012,0,.039))
                    rod('ffbe18',(0,.006,0),(0,.021,0),.022,.014,6)
    with model("Poppy",2,-6,ao=0):
        for k in range(4):
            with at(rand(-.142,.142),0,rand(-.17,.17),rand(-2,2),scale=rand(.78,1.11)):
                rod('738323',(0,-.045,0),(.09,.484,0),.009,.005,4)
                with at(.09,.484,0,pitch=rand(-.76,.7)):
                    for j in range(5):
                        with at(yaw=j*1.257,roll=rand(-.26,.26)):
                            polygon(pick(['ed3c19','fe421b','d52014']),(0,0,0),(-.043,.032,.056),
                                    (-.018,.049,.079),(.047,.031,.072))
                    rod('341e23',(0,.007,0),(0,.026,0),.024,n=6)
    with model("Foxglove",1,-6,ao=0):
        for j in range(3):
            with at(.063*j,0,0,2*j,roll=rand(-.35,.35),scale=rand(.64,1.1)):
                rod('647934',(0,0,0),(0,1.14,0),.017,.006)
                for i in range(13):
                    with at(y=.464+.049*i,yaw=2.4*i):
                        rod(pick(['eaa9da','da8bbb','9d529f']),(0,0,0),(.064,-.012,0),.031,.049-.002*i,5)
    with model("Ancient",24,-8,ao=.59):
        trunk=[(0,-1,0,2.4),(0,.721,0,2.16),(.27,2.6,.139,1.49),
               (.088,6.53,0,1.31),(.913,11.31,0,1.14),(.61,16,0,.82)]
        loft('574131',[(x,y,z,r,r) for x,y,z,r in trunk],12,.13,shade=.14)
        for i in range(13):
            with at(yaw=i*tau/13):
                k=rand(.68,1.18)
                pts=[(0,-.32,5*k),(0,.45,3.349*k),(0,1.54,1.714),(0,2.66,1.19),
                     (.29,5.67,1.12),(0,11.33,.81),(.31,15.92,.616)]
                chain(pick(bark),pts,[.332,.68,.77,.528,.393,.331,.174],7)
                if i%3!=1:
                    chain(pick(['68792d','667637','718136']),[(0,-.02,4.981*k),(0,.961,3.36*k),
                        (0,1.998,2.06),(.17,3.12,1.553)],[.278,.332,.348,.056],6)
                if i%2==0:
                    y=rand(5.47,11.52)
                    chain(pick(bark),[(0,y,0),(.51,y+.68,2.13),(-.28,y+1.88,3.761),(.31,y+2.44,6.162)],
                          [.831,.514,.361,.095],6)
    with model("Shelves",18,-6,ao=.24):
        for x,y,s in [(-.376,.477,.66),(.146,.677,.68),(.34,.283,.54),(0,0,1)]:
            with at(x,y,0,rand(-.36,.41),scale=s):
                loft('de9b5b',[(0,-.102,.021,.22,.21),(0,.033,.116,.42,.412)],9,.079)
                loft('b54c2f',[(0,.018,.116,.447,.444),(0,.123,.091,.384,.318),(0,.217,0,.172,.158)],9,.08)
    with model("ArchingRoot",33,-9,ao=.49):
        knots=[(-5.4,1.29,-.63),(-4.2,2.33,-.559),(-3.1,2.72,-.38),(-1.27,3.24,.39),
               (.56,3.35,.56),(2.32,2.931,.32),(3.36,2.56,.156),(4.34,1.526,.13),(5.2,.19,.147)]
        for j in range(6):
            with at(y=rand(-.27,.42),z=rand(-.7,.45)):
                ps=[(x,y+rand(-.24,.24),z+rand(-.25,.25)) for x,y,z in knots]
                chain(pick(bark),ps,[rand(.35,.76) for _ in ps],7)
                if j%2==0:
                    chain('64742b',[(x,y+.56,z+.15) for x,y,z in ps],[rand(.258,.416) for _ in ps],7)
        for i in range(23):
            x=rand(-3.76,3.82)
            y=3.12-.104*x*x
            rod('444029',(x,y,.645),(x+.18,y-rand(.3,1.48),.538),.064,.009,5)
    group("04 · Trees and hedges")
    with model("SilverBirch",33,0,ao=.13):
        pts=[(0,-.39,0),(.087,1.722,.017),(-.211,3.571,0),(.038,6.109,.25),(-.385,8.118,-.15)]
        radii=[.389,.283,.232,.157,.081]
        chain('f8e6bf',pts,radii,9)
        for i in range(41):
            j=pick([0,1,2,3])
            t=rand(.05,.94)
            pos=V(pts[j]).lerp(V(pts[j+1]),t)
            with at(*pos,yaw=rand(-pi,pi)):
                r=radii[j]*(1-t)+radii[j+1]*t
                polygon(pick(bark),(-.74*r,.018,r*.682),(0,rand(-.13,-.032),r*1.08),(.81*r,0,r*.67),(0,rand(.024,.146),r*1.098))
        for j in range(8):
            with at(y=3.43+j*.481,yaw=2.4*j):
                chain('decaa2',[(-.123,0,0),(.39,.66,1.62),(-.12,1.194,2.268),(.279,1.792,3.33)],[.14,.11,.07,.011],6)
    with model("Crown",36,0,ao=0):
        for j in range(12):
            with at(rand(-1.24,1.24),rand(-.51,.51),rand(-1.22,1.22),rand(0,6)):
                c=pick(leaf)
                loft(rgb(c,.82),[(0,-.345,0,.544,.43),(0,0,0,.828,.778),(.171,.517,0,.548,.664),
                       (.14,.681,.19,.222,.227)],6,.23,shade=.136)
                for i in range(24):
                    with at(y=rand(-.3,.57),yaw=i*2.4):
                        polygon(rgb(c,rand(.81,1.19)),(-.188,.02,.57),(0,-.219,1.035),
                                (.17,.031,.8),(0,.173,.659))
    with model("Bough",39,0,ao=.091):
        chain('59412b',[(0,0,0),(.49,-.13,0),(1.034,-.493,.19),(1.449,-.491,.028)],[.048,.032,.02,.006],5)
        for i in range(9):
            x=i*.154
            y=-.38*x
            z=(i%2*2-1)*.471
            rod('634a25',(x,y,.066),(x+.58,y-.15,z),.018,.005,4)
            for k in range(7):
                a=(x+.088*k,y-.026*k,.061+z*k/7)
                leafblade(pick(leaf),a,V(a)+V((rand(.03,.25),rand(-.29,-.146),rand(-.183,.196))),.11,
                          (1,.248,k%2-.5),(.018,.012,.039))

def elk():
    # The source opens in its head-up NLA pose. Evaluate its original pigment at frame 5.
    group("05 · Fiddlehead Elk")
    path=PROJECT/'Deepwood/Fiddlehead-Elk/Fiddlehead-Elk.blend'
    with bpy.data.libraries.load(str(path)) as (_,to):
        to.objects=['Fiddlehead Elk','POSE  •  Fiddlehead Elk']
    animal,rig=to.objects
    for o in to.objects: collection.objects.link(o)
    bpy.context.scene.frame_set(5)
    graph=bpy.context.evaluated_depsgraph_get()
    mesh=bpy.data.meshes.new_from_object(animal.evaluated_get(graph),depsgraph=graph)
    pigment=mesh.color_attributes['Pigment']
    pigment.name='Paint'
    mesh.color_attributes.active_color=pigment
    mesh.materials.clear()
    mesh.materials.append(material)
    zmin=min(v.co.z for v in mesh.vertices)
    for v in mesh.vertices: v.co.z-=zmin
    for o in to.objects: bpy.data.objects.remove(o,do_unlink=True)
    obj=bpy.data.objects.new('Elk',mesh)
    collection.objects.link(obj)
    obj.location=(28,4,0)
    bpy.data.orphans_purge(do_recursive=True)

def face(gob,skin,hair,merchant=False):
    a=1.21 if gob else 1
    with at(scale=a):
        loft(skin,[(0,-.071,.035,.068,.084),(0,-.022,.028,.113,.108),(0,.074,0,.135,.134),
                   (0,.149,-.009,.131,.126),(0,.19,-.017,.087,.104)],10,phase=.314)
        for s in [-1,1]:
            if gob:
                with at(s*.105,.036,-.018,roll=s*.236):
                    outline=[(0,-.041),(.079,-.048),(.213,.043),(.092,.061),(0,.04)]
                    relief(skin,[(s*x,y) for x,y in outline],0,.052)
                    for h in [-1,1]:
                        polygon('c67936',(.023*s,-.026,h*.031),(.168*s,.04,h*.03),(.056*s,.023,h*.035))
                    ring(gold,s*.104,-.038,0,.026,.006,9)
                    if s==-1: ring(lemon,s*.142,-.01,0,.021,.005,8)
            else: oval(skin,.129*s,.023,-.01,.026,.047,.022)
            with at(.051*s,.042,.118,.313*s,roll=.058*s):
                oval('fff0bd',0,0,0,.031,.013,.012,n=6)
                oval('351812',-.004*s,.001,.012,.011,.014,.006,n=6)
                oval('fff0b0',-.007*s,.007,.018,.004,n=5)
                beam('442219',(-.036,.022-.008*s,.011),(.033,.023+.008*s,.008),.013)
        loft(rgb(skin,1.04),[(0,-.009,.146,.028,.026),(0,.013,.143,.019,.042),(0,.065,.114,.008,.013)],6)
        polygon('662b1c',(-.057,-.019,.133),(-.012,-.048,.146),(.041,-.027,.149),(.059,-.015,.14))
        polygon('fff1d2',(-.046,-.024,.139),(-.006,-.036,.154),(.047,-.021,.151))
        oval(hair,0,.117,-.038,.157,.143,.146,n=9)
        for i in range(14):
            # Sweep separate locks across the crown, breaking its outline.
            with at(yaw=2.4*i):
                k=.062 if gob and not merchant else .016
                c=rgb(hair,rand(1.03,1.41))
                chain(c,[(-.048,.164,-.036),(.026,.216,.013),(.084,.236,.069),
                         (.148,.211+rand(.004,.061)+k,.131)],[.066,.077,.049,.004],6)
        for i in range(13):
            r=i*tau/13
            with at(yaw=r):
                c=rgb(hair,rand(.85,1.26))
                tip=.087 if cos(r)>.62 else rand(-.093,-.012)
                if gob and not merchant: tip+=.043
                chain(c,[(-.043,.219,.035),(.021,.161,.122),(.018,.087,.141),
                         (.118,tip,.174 if gob else .109)],[.044,.077,.054,.007],5)
                if i%2==0:
                    chain(rgb(c,1.13),[(-.013,.191,.011),(.077,.197,.086),
                         (.149,.192+(i%3)*.034,.169)],[.068,.064,.005],5)
        if merchant:
            oval('a64522',.172,.331,-.124,.142,.156,.152,n=8)
            for i in range(8):
                with at(.18,.326,-.116,2.4*i):
                    chain(pick(['8f381d','8b301a','af4621']),[(0,-.043,.061),(.04,.04,.132),
                          (-.01,.116,.147),(-.031,.137,.199)],[.07,.062,.047,.005],5)
            with at(.075,.227,-.101,roll=-.44):
                rod(gold,(0,0,0),(0,.033,0),.143,.127,n=10)
                rod(gold,(-.296,.087,.074),(.202,.063,.071),.009,n=6)
            for i in range(5):
                with at(yaw=1.256*i):
                    chain('b44b20',[(0,.184,-.127),(.092,.249,-.147),(.037,.309,-.237),
                         (-.033,.234,-.312)],[.039,.076,.059,.009],6)

def bag(x,y,z,k,lock=False):
    with at(x,y,z,roll=-.08,scale=k):
        plank('523325',0,0,0,.298,.243,.133,.026)
        plank('835234',0,.038,-.038,.313,.151,.104,.019)
        plank('b57944',0,-.022,-.091,.284,.014,.012)
        for s in [-1,1]:
            plank('492a21',.121*s,0,-.079,.024,.218,.033,.004)
            for j in [-1,1]:
                rod(gold,(s*.117,j*.083,-.097),(s*.117,j*.083,-.11),.009,n=6)
        plank('643823',0,-.021,-.11,.053,.138,.016,.005)
        if lock:
            ring(gold,0,.028,-.134,.034,.009)
            plank('f3a630',0,-.022,-.137,.099,.085,.032,.006)
            diamond(dark,0,-.019,-.154,.017)
            plank(dark,0,-.031,-.155,.008,.023,.005)
        else:
            plank(gold,0,-.039,-.118,.052,.045,.009,.005)
            plank(oak,0,-.037,-.126,.031,.026,.008)

def cloak(ranger):
    # A tucked shoulder, three folds and an asymmetric, wind-lifted hem.
    cols=['475b24','768132','566a22','8d8a32'] if ranger else ['922c1e','c13a24','b43623','dc4426']
    rows=[]
    for j in range(5):
        row=[]
        for i in range(8):
            f=i/7-.5
            u=j/4
            x=f*(.426+u*.197)+u*u*(.208 if ranger else .314)
            y=.209-u*(.519 if ranger else .456)+.13*u*f+.031*cos(i*2.3)*u
            z=-.098-.173*u-(.156 if ranger else .335)*u*u+.163*f*f-(.014+u*.041)*sin(2.89*i)
            row.append(V((x,y,z)))
        rows.append(row)
        if j==0: continue
        for i in range(7):
            a,b,c,d=rows[-2][i],rows[-2][i+1],row[i+1],row[i]
            k=cols[i%4]
            polygon(k,a,b,c)
            polygon(rgb(k,.924),a,c,d)
            if j==4:
                beam('cb973b' if ranger else 'ee8f42',c,d,.009)
                if ranger:
                    polygon(cols[(i+2)%4],c,d,c.lerp(d,.46)+V((.057,-.112,-.069)))
    if ranger:
        for i in range(7):
            a,b=rows[0][i],rows[0][i+1]
            p=rows[3][i]+V((-.043,.021,-.037))
            q=a.lerp(b,.55)+V((.056,-.181,-.113))
            polygon(cols[(i+2)%4],a,p,q)
            polygon(cols[i%4],b,q,p)
            beam('c9a84d',p,q,.006)
    else:
        with at(.521,-.142,-.619,roll=.57,pitch=.88): diamond('ffbc5a',0,0,0,.046)

def hero(name,x):
    ranger=name=="Scout"
    gob=name=="Rook"
    cloth='86303b' if gob else '5e692f' if ranger else '345958'
    skin='c09932' if gob else 'c47a48' if ranger else 'ad673f'
    hair='35212a' if gob else '944822' if ranger else '512c1b'
    pants='563328' if not gob else '643b2c'
    def piece(key,px,py,pz=0): return model(name+'_'+key,x+px,11+pz,py,ao=.094)
    with piece('head',0,1.64): face(gob,skin,hair)
    with piece('chest',0,1.29):
        loft(cloth,[(0,-.199,0,.159,.119),(0,-.072,0,.182,.123),(0,.141,.005,.242,.147),
                    (0,.209,0,.212,.133),(0,.259,0,.117,.096)],10,.027)
        rod(skin,(0,.211,0),(0,.366,0),.083,.078)
        for i in range(3):
            c=['c59665','f8d49d','edd0a3'][i] if not ranger else ['425224','6e772d','8b913e'][i]
            with at(y=.192+i*.037,roll=(-1)**i*.124):
                loft(c,[(0,-.028,-.038,.189-i*.024,.147),(0,.03,-.044,.206-i*.031,.164-i*.012)],9,.124)
        if gob:
            for s in [-1,1]:
                beam('6a3d25',(.151*s,.233,-.082),(.109*s,-.159,-.13),.049)
            bag(0,.01,-.169,1.19,True)
        else:
            beam('593527',(-.183,.232,-.121),(.138,-.241,-.158),.071)
            with at(.068,-.129,-.197,roll=.561):
                plank(gold,0,0,0,.09,.078,.018,.007)
                plank(wood[0],0,0,-.013,.061,.053,.014)
            if ranger:
                for i in range(9):
                    u=i/8
                    with at(.024+u*.188,.332-.551*u,-.194-.223*u,roll=-.53 if i%2 else .531,scale=1-.5*u):
                        oval(rgb(hair,1.19 if i%2 else .938),0,0,0,.051,.081,.049)
                rod(gold,(.212,-.221,-.423),(.223,-.249,-.431),.047)
                rod(hair,(.213,-.241,-.427),(.287,-.386,-.481),.041,.007,7)
    if not gob:
        with piece("cape",0,1.29): cloak(ranger)
    with piece('pelvis',0,.95):
        loft(cloth,[(0,-.178,0,.256,.183),(0,.011,0,.204,.144),(0,.134,0,.164,.113),
                    (0,.238,0,.158,.115)],10,.038)
        for i in [0,1]:
            with at(y=.059+.069*i,roll=.052 if i else -.081):
                loft('593526' if i else '714126',[(0,-.032,0,.196,.154),(0,.034,0,.194,.151)],12)
        plank(gold,0,.062,.157,.107,.079,.026,.006)
        if not gob: bag(.153,-.016,-.172,.921)
        if ranger:
            for i in [0,1]:
                with at(-.194-i*.051,-.041,-.138,roll=-.322):
                    rod('e4b675',(0,-.145,0),(0,.156,0),.039,n=8)
                    rod(oak,(0,.062,0),(0,.102,0),.043,n=8)
                    rod('7a5339',(0,-.148,0),(0,-.151,0),.02,n=8)
        if gob:
            for i in range(9):
                with at(yaw=i*tau/9):
                    relief(pick(['9e422d','762634','ad4427']),[(-.08,.04),(.082,.036),(.074,-.134),
                        (0,-.24+.055*cos(i)),(-.066,-.166)],.162,.041)
    for s,k in [(1,'L'),(-1,'R')]:
        with piece('thigh'+k,.1*s,.91):
            loft(pants,[(0,-.476,0,.073,.082),(0,-.391,.012,.091,.092),(0,-.216,0,.099,.118),
                      (0,-.106,0,.117,.122),(0,.044,0,.094,.093)],9,.036)
            with at(y=-.324,roll=.142*s):
                rod('714531',(0,0,0),(0,.043,0),.101,.102,9)
        with piece('shin'+k,.1*s,.47):
            loft('663922',[(0,-.449,0,.071,.089),(0,-.362,0,.066,.081),(0,-.154,0,.089,.111),
                           (0,-.037,0,.09,.086),(0,.042,0,.077,.073)],9,.039)
            for y,r,t,c in [(-.146,.117,.113,'ae693b'),(-.089,.117,.126,'d68e4c'),
                          (-.238,.093,.092,'754429'),(-.387,.087,.091,'915631')]:
                rod(c,(0,y,0),(0,y+.045,0),r,t,10)
            plank(gold,.087*s,-.213,-.042,.021,.054,.061,.004)
        with piece('foot'+k,.1*s,.04):
            loft('6b4028',[(0,-.043,.052,.087,.163),(0,.034,.047,.086,.16),(0,.084,.013,.071,.101)],10)
            loft('36221e',[(0,-.068,.048,.079,.157),(0,-.046,.048,.089,.169),(0,-.033,.048,.089,.169)],10)
            for i in range(6): plank('513121',0,-.068,-.074+i*.049,.124,.012,.022)
        with piece('upperArm'+k,.2*s,1.49):
            c='dec99d' if ranger or gob else cloth
            loft(c,[(0,-.304,0,.063,.059),(0,-.227,0,.086,.097),(0,-.148,0,.083,.093),
                    (0,-.052,0,.109,.115),(0,.049,0,.06,.062)],8,.031)
            rod('f1d0a1' if ranger or gob else 'bc824e',(0,-.267,0),(0,-.193,0),.097,.107,8)
            if not ranger and (s<0 or gob):
                loft('93503a' if gob else 'b17328',[(.024*s,-.071,0,.124,.138),(.017*s,.027,0,.126,.131),
                         (0,.074,0,.081,.089)],7,.04)
                rod('db9944',(.027*s,-.076,0),(.027*s,-.055,0),.143,.138,8)
                for j in [-1,1]: oval(lemon,.075*s,.003,j*.116,.013,n=5)
        with piece('foreArm'+k,.2*s,1.2):
            rod(skin,(0,.004,0),(0,-.252,0),.063,.043,9)
            if not gob or s==1:
                rod('613725',(0,-.105,0),(0,-.247,0),.07,.052,9)
                for y in [-.127,-.22]: rod(oak,(0,y,0),(0,y-.029,0),.074,.071,8)
        with piece('hand'+k,.2*s,.95):
            c=skin if gob else '6b3b24'
            oval(c,0,-.04,.006,.048,.068,.06)
            for i in range(4):
                rod(skin,(0,-.067,.049-i*.027),(-.013*s,-.121+.007*abs(i-1),.05-i*.026),.019,.014,5)
            rod(c,(-.021*s,-.026,.041),(-.048*s,-.074,.058),.024,.019,6)

def actors():
    group("06 · The travellers")
    for i,name in enumerate(["Courier","Rook","Scout"]): hero(name,i*1.78)
    group("07 · People on the road")
    with model("Jeweller",6,11,ao=.126):
        # Front of the counter is +Z, coin hand is on the audience's right.
        with at(y=1.725,yaw=.278,roll=.146,scale=1.11):
            face(True,'c18a32','822916',True)
        rod('c88636',(0,1.386,0),(0,1.705,0),.089)
        loft('67253c',[(0,0,0,.291,.18),(0,.824,0,.282,.206),(0,1.045,0,.198,.145),
                    (0,1.294,0,.234,.198),(0,1.405,0,.287,.178),(0,1.481,0,.127,.097)],10,.027)
        for y in [1.035,1.094]:
            rod('613427',(0,y-.029,0),(0,y+.021,0),.245,.236,9)
            diamond(gold,0,y,.229,.046)
        for y,r in [(1.478,.226),(1.54,.209)]:
            rod('255152',(0,y-.041,0),(0,y+.027,0),r,r+.036,9)
        for s in [-1,1]:
            x=.24*s
            elbow=(x*1.48,1.186,.066)
            wrist=(.479,1.469,.181) if s==1 else (-.069,1.271,.279)
            chain('782540',[(x*.788,1.419,0),elbow,wrist],[.143,.106,.082],8)
            rod(gold,V(elbow).lerp(V(wrist),.661),V(elbow).lerp(V(wrist),.739),.107,.11,8)
            rod('f1c47b',V(elbow).lerp(V(wrist),.751),wrist,.094,.114,8)
            oval('daa441',*wrist,.081,.051,.056)
        for i in range(4):
            a=(.503,1.487,.143+.022*i)
            rod('dfac51',a,(.578,1.55-.002*i,a[2]),.019,.011,5)
        with at(-.123,1.319,.182,roll=.187):
            plank('873f30',0,0,0,.279,.291,.119,.019)
            for s in [-1,1]: plank(gold,0,.126*s,0,.266,.017,.127)
            diamond(gold,.071,0,.076,.056)
    for i,name in enumerate(['Picker','Pilgrim','Porter']):
        with model(name,8+i,11,ao=.186):
            cloakColor=['52617b','647043','964b35'][i]
            for s in [-1,1]:
                rod('49322a',(s*.111,.061,.127*s),(s*.121,.92,0),.054,.107,7)
                plank('432e25',s*.111,.081,.127*s+.061,.123,.163,.241,.022)
                rod('845433',(s*.111,.142,.118*s),(s*.109,.44,.066*s),.067,.083,7)
            loft(cloakColor,[(0,.36+i*.138,0,.312,.206),(0,1.07,0,.164,.132),(0,1.41,0,.239,.167),
                  (0,1.479,0,.117,.103)],8,.053)
            if i:
                oval('442b20',0,1.602,-.042,.149,.158,.15,n=8)
                for j in range(7):
                    with at(yaw=j*tau/7):
                        rod('69412a',(0,1.684,.066),(0,1.54,.145),.079,.024,6)
            if i==0: relief('e3c697',[(-.185,.477),(.193,.477),(.124,1.1),(-.109,1.1)],.186,.016)
            rod(dark,(0,1,0),(0,1.081,0),.181,.175,9)
            oval('d69263',0,1.553,.01,.124,.181,.137)
            oval('f1d8ae' if i==0 else '532e1c',0,1.651,-.029,.146,.114,.146)
            for s in [-1,1]:
                oval(dark,.051*s,1.561,.143,.013,.008,.007,n=5)
                chain('e7be8a' if i==0 else cloakColor,[(s*.181,1.4,0),(s*.286,1.139,.06),(s*.319,.862,.146*s)],
                    [.101,.069,.043],6)
                oval('b2693a',.319*s,.861,.146*s,.05,.058,.05,n=5)
            if i==0:
                rod('81512a',(-.32,.529,-.12),(-.32,.747,-.12),.113,.169,9)
                ring('a46932',-.32,.764,-.121,.117,.013,8)
            else:
                loft(rgb(cloakColor,1.131),[(0,.653,-.174,.348,.228),(0,1.304,-.066,.331,.213),
                      (0,1.487,-.041,.124,.127)],7,.139)
                rod(rgb(cloakColor,1.179),(0,1.348,0),(0,1.485,0),.266,.201,8)
                relief(rgb(cloakColor,1.126),[(-.232,1.415),(.232,1.415),(.145,1.25),(0,1.201),(-.19,1.29)],-.228,.159)
                beam('5e3926',(-.18,1.438,-.185),(.251,.91,-.31),.058)

def street_details():
    group("08 · Bellhaven rooftops")
    with model("HillOak",26,12,ao=0):
        rod("765039",(0,-.413,0),(0,3.586,0),.312,.188,6)
        for i in range(6):
            with at(yaw=i*2.39,y=2.15+.433*i):
                if i<4: rod("74503b",(0,-.743,0),(1.084,.64,0),.132,.076,4)
                x=1.006 if i<5 else 0
                loft("7d973b" if i<3 else "b2b93f",[(x,-.12,0,.758,.721),(x,.496,0,1.53,1.273),
                    (x+.26,1.493,.126,1.124,.83),(x+.152,1.782,.14,.461,.534)],6,.183,shade=.18)
    with model("Belfry",14,12,ao=.46):
        plank('746270',0,3.8,0,3.28,8.78,3.28,.136)
        for i in range(4):
            with at(yaw=i*pi/2,z=0):
                for s in [-1,1]:
                    for j in range(9): plank('947e74',s*1.447,.421+j*.76,1.622,.416,.729,.283,.027)
                    plank('453b53',s*.632,4.52,1.626,.619,1.354,.17)
                    plank('fda844',s*.632,4.56,1.728,.384,.892,.101)
                for j in range(3):
                    x=(j-1)*1.063
                    plank('3e3245',x,7.23,1.638,.81,1.45,.16)
                    plank('ffc868',x,7.23,1.724,.517,1.131,.091)
                    plank('50372c',x,7.199,1.784,.055,1.15,.048)
                for y in [6.369,8.152]:
                    plank('98857e',0,y,1.707,3.751,.223,.412,.035)
        rod('41314a',(0,8.282,0),(0,9.814,0),2.983,.72,4)
        rod('382940',(0,9.794,0),(0,11.353,0),.795,.071,4)
        oval(gold,0,11.339,0,.138)
    with model("Basket",17,12,ao=.118):
        rod('a96837',(0,.016,0),(0,.31,0),.172,.237,11)
        for j in range(6):
            y=j*.052+.031
            rod('d68f48',(0,y-.012,0),(0,y+.016,0),.186+y*.23,n=11)
        ring('b9793b',0,.334,0,.211,.024,12)
        for i in range(15):
            x,z=rand(-.154,.154),rand(-.154,.154)
            oval(pick(['df7b24','eda433','f2ce55']),x,.327+rand(-.02,.054),z,.068,.084,.063,5)
    with model("Jug",18,12,ao=.116):
        loft('cc662b',[(0,0,0,.194,.194),(0,.29,0,.341,.341),(0,.482,0,.256,.256),
            (0,.538,0,.116,.116),(0,.627,0,.129,.129)],11)
        rod('ed9f4f',(0,.589,0),(0,.649,0),.143,n=11)
        rod('4a2821',(0,.647,0),(0,.659,0),.111,n=11)
        ring('c9722e',.217,.436,0,.122,.026)
    with model("Buttress",21,12,ao=.42):
        # The old buttress facing the lower crossing, with a tier of bracket fungi.
        loft('644433',[(0,-1.37,0,2.411,2.286),(.028,1.065,0,1.566,1.731),
             (-.094,3.591,.106,1.225,1.248),(.667,7.775,.08,1.088,1.199),
             (.288,11.81,-.133,.886,.814)],13,.114,shade=.159)
        for j in range(13):
            with at(yaw=j*tau/13):
                k=rand(.921,1.19)
                pts=[(.065,-.617,3.081*k),(-.156,.737,2.121*k),(.081,1.493,1.505),
                     (.321,3.577,1.12),(-.172,6.42,1.069),(.163,11.571,.834)]
                chain(pick(bark),pts,[.513,.57,.327,.289,.294,.214],7)
                if j%2==1:
                    chain('675d32',[(0,-.153,3.081*k),(-.113,.961,2.343*k),(.081,1.631,1.825),
                         (.298,3.531,1.363)],[.199,.204,.113,.013],6)


# Secondary work uses an independent seed per asset. Adding a shingle or a
# fern here must not change the existing travellers, elk, or distant scenery.
@contextmanager
def variation(key):
    previous = rng.getstate()
    rng.seed("Aldmere/" + key)
    try:
        yield
    finally:
        rng.setstate(previous)

def vine(x,y,z,length,scale=1):
    p=V((x,y,z))
    for j in range(round(length/.145)):
        q=p+V((rand(-.053,.053),-.145,rand(-.013,.014)))
        rod('695022',p,q,.012,n=4)
        for s in (-1,1):
            with at(*q,yaw=rand(-.38,.38),roll=s*rand(.32,1.08),scale=scale*rand(.67,1.17)):
                c=pick(['7b8b21','9ea430','618128','a6ad37','617128'])
                for k in (-1,1):
                    polygon(rgb(c,1+.12*k),(0,0,0),(.09*k,.012,.033),(.117*k,-.106,.054),(0,-.074,.095))
                    polygon(rgb(c,.93+.11*k),(0,-.074,.095),(.117*k,-.106,.054),
                            (.056*k,-.117,.067),(0,-.227,.107))
        p=q

def pin(x,y,z,r=.027):
    rod('493325',(x,y,z-.017),(x,y,z+.012),r*1.35,n=7)
    rod('cb9654',(x,y,z+.011),(x,y,z+.026),r,r*.76,6)

def roofwork():
    for k in range(4):
        front=k%2==0
        length=6 if front else 5.1
        with at(yaw=k*pi/2):
            with at(z=2.55 if front else 3):
                # Pegged projecting beams and exposed joist ends.
                for j in range(9):
                    u=length*(j-4)/8
                    plank(pick(wood),u,3.319,.193,.149,.202,.448,.018)
                    if j%2==0:
                        pin(u,3.327,.413,.041)
                        beam('744125',(u,2.973,.063),(u,3.311,.313),.106)
                for x in [-1.04]+([1.11] if k>1 else []):
                    with at(x,1.99,.062):
                        for s in [-1,1]:
                            for h in [-.42,.42]:
                                plank('49362b',s*.539,h,.161,.284,.051,.041)
                                pin(s*.63,h,.187,.016)
                            for j in [0,1]:
                                plank(['594432','7c654b','423631','5d5041'][int(s+1)+j],
                                      s*.17,-.246+j*.53,.123,.285,.449,.022)
                                # Sunlit glass corner and recessed divider.
                                polygon('978164',(s*.17-.134,j*.53-.06,.135),
                                        (s*.17+.111,j*.53-.06,.135),(s*.17-.134,j*.53-.157,.135))
                        plank('aa7349',0,.622,.073,1.095,.128,.26,.019)
                        plank('c38748',0,-.603,.164,1.231,.088,.364,.014)
                with at(-1.08,1.27,.322):
                    for j in range(6):
                        plank(pick(wood),j*.168-.42,0,.209,.162,.26,.053)
                    for h in [-.114,.114]: plank('c28347',0,h,.238,1.093,.049,.044)
                    for x in [-.383,.383]:
                        plank('493329',x,0,.264,.05,.276,.039)
                        pin(x,.085,.287,.014)
                    for j in range(11):
                        with at(rand(-.48,.49),rand(.18,.36),rand(.037,.246),roll=rand(-.42,.42)):
                            for n in range(5):
                                with at(roll=n*tau/5):
                                    polygon('ffe5a7' if j%3 else 'fd7341',(0,0,0),(-.029,.044,.014),
                                            (.001,.071,.027),(.028,.041,.018))
                            rod('ec982c',(0,0,0),(0,0,.03),.023,n=5)
                for s in [-1,1]:
                    vine(s*(length*.5-.043),3.29,.168,rand(1.37,2.62))
                    vine(s*(length*.5-.236),3.34,.176,rand(.39,1.13),.79)
                    if front:
                        beam('6a3820',(s*2.99,3.55,.09),(0,6.108,.09),.146)
                        beam('9f6237',(s*.817,3.4,.108),(s*1.941,4.421,.108),.124)
    # Moss and pale chips on the laps of the clay tiles.
    tilt=math.atan2(2.76,3.405)
    for s in (-1,1):
        with at(y=6.3,roll=-s*tilt):
            for j in range(9):
                u=(j+.996)*math.hypot(3.405,2.76)/9
                for m in range(7):
                    z=rand(-2.976,2.976)
                    c=pick(['efa257','da8d51','ad9e3b','87882e','b8a240'])
                    for i in range(3):
                        zz=z+rand(-.107,.11)
                        polygon(c,(s*u,.158,zz),(s*(u-.05),.173,zz-.034),
                                (s*(u-.039),.176,zz+rand(.062,.178)),(s*u,.159,zz+.066))
    for j in range(3):
        plank('906352',-1.41,6.94+j*.084,-1.23,.74,.075,.746,.018)
    for x in [-1.581,-1.239]:
        rod('a75b37',(x,7.082,-1.23),(x,7.59,-1.23),.154,.124,8)
        rod('d1895d',(x,7.517,-1.23),(x,7.621,-1.23),.168,n=8)
        rod('44332a',(x,7.618,-1.23),(x,7.625,-1.23),.113,n=8)

def wheelwork():
    # Keyed scarf joints, edge straps, pegs and wet paddle lips.
    for s in (-1,1):
        ring('936035',0,0,.713*s,.314,.029,24)
        ring('db9a52',0,0,.789*s,.232,.021,18)
        for j in range(8):
            with at(roll=j*pi/4):
                plank('654025',0,1.813,.594*s,.202,.317,.062,.015)
                for y in [.512,1.714,1.907]:
                    rod('442f24',(0,y,.562*s),(0,y,.645*s),.051,n=6)
                    rod('d49b5c',(0,y,.643*s),(0,y,.659*s),.036,n=6)
                rod('ffcb72',(0,.231,.779*s),(0,.231,.823*s),.031,n=6)
                for x in [-.065,.058]:
                    polygon('bc804d',(x,.525,s*.571),(x+.012,1.35,s*.571),(x,1.61,s*.571))
    for j in range(32):
        with at(roll=j*tau/32):
            for s in (-1,1):
                plank('4e3a32',0,2.029,s*.49,.351,.033,.204)
                beam('ab7140',(.071,1.852,s*.404),(.061,2.061,s*.217),.059)

def stonework():
    for i in range(-12,12):
        n = 4+i%2
        for j in range(n):
            x=i*.5+.25
            with at(x,1.51*(1-(x/6)**2),((j+.5)/n-.5)*2.718,roll=math.atan(-3.02*x/36)):
                plank(pick(stone),0,-.037,0,.498,.117,2.716/n-.009,.021)
    # Keystone with a repeating wing motif and ivy growing out of mortar.
    for k in [0,pi]:
        with at(yaw=k):
            relief('e6cca2',[(-.201,.742),(.201,.742),(.304,1.517),(-.304,1.517)],1.683,.169)
            diamond('947051',0,1.161,1.782,.169)
            diamond('f4d5a2',0,1.161,1.808,.101)
            for x in [-4.26,-3.9,-3.67,3.172,4.52]:
                vine(x,1.51*(1-(x/6)**2),1.724,rand(.432,1.741),.82)
            for x in [-5.5,-2.5,.5,3.5,5.5]:
                with at(x,1.51*(1-(x/6)**2),1.52):
                    plank('b69c78',0,.946,0,.551,.088,.545,.016)
                    plank('ddc399',0,1.271,0,.456,.082,.448,.026)
                    diamond('917053',0,.735,.267,.121)

def postwork():
    for s in [-1,1]:
        pin(s*.192,1.167,.241,.012)
        for y in [.915,1.057]:
            plank('553327',s*.197,y,.237,.106,.031,.023)
        plank('ec963d',s*.248,1.065,.222,.015,.442,.017)
        beam('f88a3d',(0,1.501,.264),(s*.306,1.31,.264),.029)
    plank('5f2718',0,.827,0,.606,.051,.51,.012)
    relief('ffe6a4',[(-.107,.95),(.107,.95),(.107,1.071),(-.107,1.071)],.248,.021)
    for s in [-1,1]:beam('9e4625',(s*.102,1.062,.261),(0,.993,.261),.011)
    diamond('b63820',0,.993,.269,.027)
    for i in range(3):
        rod(['776457','a58c64','584632'][i],(0,.134*i-.065,0),(0,.134*i+.075,0),.193-i*.032,n=8)

def mill_bank():
    with model("RaceWall",4,18,ao=.39):
        for j in range(4):
            for i in range(10):
                with at((i-4.5+.45*(j%2))*.846,j*.41-.89,rand(-.041,.019),roll=rand(-.019,.019)):
                    plank(pick(['7b7370','8f826e','9a9585','8b7f70']),0,0,0,.838,.404,.794,.043)
        for i in range(23):
            vine(rand(-3.87,3.87),.504,.423,rand(.22,.874),.641)
    with model("MillRail",11,18,ao=.14):
        for x in [-1,1]:
            plank(pick(wood),x,.056,0,.204,2.26,.223,.022)
            plank('b98b59',x,1.18,0,.161,.03,.178,.009)
            for y in [.379,.891]:
                plank('49362b',x,y,0,.227,.162,.235,.009)
                pin(x,y,.23,.041)
        for y in [.379,.891]:
            plank(pick(wood),0,y,.148,2.33,.151,.142,.019)
            for i in range(13):
                x=rand(-1,.916)
                k=y+rand(-.047,.048)
                polygon(pick(['c28653','603721']),(x,k,.22),(x+rand(.076,.29),k+.014,.22),
                        (x+.024,k+.013,.22))
    with model("Spray",14,18,ao=0):
        # Every droplet gets an individual flight phase. Keep the four corners
        # of its cross section in one column of the phase grid.
        for i in range(144):
            with at((i%12-5.5)*.11,rand(0,.795),(i//12-5.5)*.11,roll=rand(-.456,.456)):
                r=rand(.005,.019)
                c=pick(['efffff','b0d7dc','fffff7'])
                rod(c,(0,0,0),(0,r*rand(1.27,2.44),0),r,r*.31,4)


def lampwork():
    for k in range(4):
        with at(yaw=k*pi/2):
            for s in [-1,1]:
                beam('6f402a',(s*.174,.219,.196),(s*.084,.125,.196),.017)
                beam('6f402a',(s*.174,-.218,.196),(s*.084,-.127,.196),.017)
                plank('aa6833',s*.189,0,.199,.014,.488,.018)
            diamond('9c5621',0,.031,.211,.041)
    for y,r in [(.313,.337),(.414,.135),(-.323,.21)]:
        rod('ad7040',(0,y-.018,0),(0,y+.016,0),r,n=4)
    rod('764025',(0,-.389,0),(0,-.336,0),.046,.102,7)
    oval('ecae54',0,-.392,0,.043,n=6)

def cooper():
    for i in range(14):
        with at(yaw=tau*i/14):
            for y,r in [(.133,.418),(.71,.443),(.921,.411)]:
                pin(0,y,r-.004,.013)
            for x in [-.049,.012,.069]:
                y=rand(.18,.31)
                polygon(pick(['774122','bc8051']),(x,y,.387+(y-.26)*.129+.03),
                        (x+.011,.443,.443),(x,.496,.446))
    for j in range(6):
        x=(j-2.5)*.11
        plank(pick(wood),x,1.017,0,.106,.039,2*sqrt(.339**2-x*x))
    rod('b58b5c',(.18,1.036,.084),(.18,1.071,.084),.043,n=7)

def counter():
    for s in [-1,1]:
        beam('97552e',(s*1.791,.06,1.288),(s*1.741,1.092,.894),.154)
        for i in range(3):
            beam('a96230',(s*(1.736+i*.042),.21,1.318),(s*(1.706+i*.042),.935,1.043),.011)
        for x in [.536,.999,1.404]:
            for y in [.081,.284,.772]:
                pin(s*x,y,.857,.012)
        for h in [.079,1.02]:
            plank('bc814b',s*1.781,h,1.289-h*.38,.242,.117,.226,.016)
            pin(s*1.781,h,1.402-h*.38)
        for y in [2.41,2.447,2.484]:
            plank('c28648',s*1.82,y,.93,.228,.029,.234,.008)
        for y in [.146,1.014]:
            pin(s*1.561,y,1.031,.034)
    for x in [-1.21,.83,1.33]:
        for y in [.18,.938]:
            pin(x,y,.962,.021)

def goldsmith():
    counter()
    # Shelves for the stock behind the open counter, clear of the merchant.
    for y in [.97,1.451,1.934]:
        plank('825034',0,y,-.932,3.481,.101,.409,.018)
        plank('c38147',0,y,-.714,3.499,.041,.016)
    for s in [-1,1]:
        for y in [1.029,1.509,1.989]:
            for i in range(4):
                with at((.496+i*.329)*s,y,-.881,yaw=rand(-.144,.156)):
                    if i%2==0:
                        c=pick(['613447','426463','465579','893740'])
                        loft(c,[(0,0,0,.091,.087),(0,.079,0,.139,.137),
                                (0,.192,0,.126,.128),(0,.234,0,.048,.048),(0,.293,0,.052,.052)],8)
                        rod('d69944',(0,.286,0),(0,.34,0),.064,n=8)
                        diamond('ecac56',0,.138,.133,.043)
                    else:
                        for k in range(3):
                            plank(pick(['b58452','694630','924732']),0,.046+k*.094,0,.282,.088,.232,.014)
                            for x in [-.093,.093]:plank('cc9750',x,.046+k*.094,.118,.016,.081,.013)
    # Hinged coffer with a vaulted lid behind the wrapped contracts.
    with at(-1.259,1.119,.229,yaw=.17):
        for j in range(4):
            plank(wood[j],0,.053+j*.096,0,.758,.095,.508,.01)
        for i in range(9):
            with at(y=.374,roll=0,pitch=(i-4)*pi/9):
                plank(pick(wood),0,.237,0,.763,.046,.09,.005)
        for s in [-1,1]:
            rod('60341f',(s*.357,.366,0),(s*.382,.366,0),.241,n=13)
            for i in range(9):
                with at(y=.374,pitch=(i-4)*pi/9):
                    plank('b27a3c',s*.273,.266,0,.053,.022,.098)
            plank('ab713c',s*.273,.199,.262,.064,.378,.038)
            for y in [.089,.318]:pin(s*.273,y,.287,.013)
        plank('e59e47',0,.366,.284,.119,.149,.032,.009)
        diamond('512e26',0,.373,.316,.031)
    # Brass lip around each cut stone, and a stepped scale plinth.
    for i in range(3):
        x=.214+i*.194
        rod('ca7934',(x,1.147,.849),(x,1.19,.849),.079,.103,9)
        for k in range(5):
            with at(x,1.19,.849,yaw=tau*k/5):
                rod('ffdb7c',(0,0,.083),(0,.049,.097),.011,.006,5)
    plank('b97534',1.179,1.259,.722,.413,.032,.31,.007)
    for s in [-1,1]:
        x=1.179+s*.32
        rod('ffce63',(x,1.578,.722),(x,1.595,.722),.172,n=12)
        rod('96512c',(x,1.595,.722),(x,1.598,.722),.141,n=12)
        pin(x,1.926+s*.022,.735,.019)
    for i in range(4):
        x=-.607+.161*i
        with at(x,1.144,.861+rand(-.076,.084)):
            for j in range(1+i):
                rod(pick(['edab48','ffda74']),(0,.017*j,0),(0,.017*j+.016,0),.069,n=10)
            rod('f7c861',(0,.017*i+.014,0),(0,.017*i+.019,0),.052,n=10)
            with at(y=.017*i+.02,pitch=-pi/2):
                diamond('cb7630',0,0,0,.029)
    # Small enamel badge on the runner.
    with at(-.381,.831,1.226,scale=.24):
        wings(0,-.193,0,.8)
        diamond('ffda74',0,.22,.031,.337)
        diamond('992738',0,.22,.083,.194)

def groceries():
    counter()
    for i in range(4):
        with at((i-1.5)*.752,1.116,.692):
            for y in [.055,.172]:
                plank('b78042',0,y,.307,.754,.092,.03)
                for x in [-.307,.307]:pin(x,y,.334,.012)
            for k in range(5):
                x=(k-2)*.116
                c=['ee4425','adc944','ffab21','df3923'][i]
                oval(c,x,.378-abs(x*.283),.121,.081,n=5)
                leafblade('75962f',(x,.449,.126),(x+.062,.483,.202),.024)
    for j in [-1,1]:
        for i in range(3):
            with at(j*(1.341-i*.192),2.927,.796):
                a=(0,-rand(.16,.396),0)
                rod('716034',(0,.112,0),a,.012,n=4)
                for k in range(4):
                    with at(*a,yaw=k*2.39):
                        leafblade('82993c',(0,0,0),(.04,-.245,.122),.069,bend=(0,.015,.05))
                        rod('d69532',(.013,0,.025),(0,-.193,.094),.031,.015,6)

def market_props():
    with model("Indigo",17,18,ao=.14):
        polygon('593051',(-.41,.844,-.33),(.44,.844,-.33),(.44,.847,.492),(-.41,.847,.492))
        for i in range(8):
            def hem(j,t):
                return (-.41+j*.106,.847-t*(.392-.045*abs(j-4)),.495+t*(.044+.024*cos(j*2.1)))
            for l,h in [(0,.845),(.845,.914),(.914,1)]:
                polygon('faae4b' if l==.845 else pick(['70406a','713c60','6a335b']),
                        hem(i,l),hem(i+1,l),hem(i+1,h),hem(i,h))
        rod('714321',(0,.851,0),(0,1.172,0),.141,.177,10)
        for y in [.901,1.129]:
            rod('c88951',(0,y-.016,0),(0,y+.016,0),.175 if y<1 else .185,n=10)
        for j in range(6):
            with at(0,.95,0,yaw=j*2.4,pitch=.133+.073*j):
                h=rand(.591,.798)
                rod('ffdc9a',(0,0,0),(0,h,0),.056,n=9)
                rod('a9794d',(0,h,0),(0,h+.003,0),.031,n=9)
                rod('9e3f36',(0,.357,0),(0,.39,0),.059,n=8)
    with model("GatePier",20,18,ao=.32):
        for i in range(7):
            plank(pick(['776566','857272','94807a','917e7b']),0,.336+i*.644,0,1.236-i*.046,.638,.958-i*.044,.045)
            if i in (0,1,6):plank('a58d79',0,.636+i*.644,0,1.348-i*.042,.126,1.033-i*.026,.022)
        for i in range(3):
            vine(-.312+i*.263,4.699,.39,rand(.73,2.086),.83)
        with at(0,2.213,.487,scale=.32):
            relief('813046',[(-1.1,1.29),(1.1,1.29),(.841,-.853),(0,-1.546),(-.841,-.853)],0,.148)
            diamond(gold,0,.319,.113,.335)
            wings(0,-.27,.118,.818)
    with model("Lancet",23,18,ao=.23):
        for s in [-1,1]:
            plank('a68772',s*.462,0,0,.177,1.174,.231,.016)
        for i in range(11):
            a=i*pi/11+.012
            b=(i+1)*pi/11-.012
            relief(pick(stone),[(r*cos(t),.586+r*sin(t)) for r,t in [(.358,a),(.56,a),(.56,b),(.358,b)]],0,.236)
        plank('8b6a61',0,-.613,0,1.217,.166,.386,.023)
        plank(dark,0,.129,-.066,.773,1.516,.109)
        for x in [-.17,.17]:
            plank('ffa636',x,.068,.015,.283,1.204,.046)
            for z in [-.23,.322]:plank(dark,x,z,.051,.315,.044,.032)
        diamond('ffad55',0,.766,.028,.118)
    with model("CrownKeep",25,26,ao=.4):
        # A tiered skyline with watchtowers and a climbing outer wall.
        for i in range(-4,5):
            h=7.8-abs(i)*.97
            x=i*2.04
            plank('544766',x,h*.5,0,2.11,h,3.713)
            plank('877478',x,h,0,2.126,.21,3.992)
            for j in range(3):
                plank('ffc250',x+(j-1)*.52,h-.861,1.871,.187,.546,.05)
                plank('887585',x+(j-1)*.671,h+.253,1.883,.389,.567,.341)
        for x,z,h,r in [(-8,0,5.6,1),(-5,0,7.4,1.16),(5,0,7.4,1.16),(8,0,5.6,1),
                        (0,-1,12.76,1.77),(-2.87,-1,9.43,1.22),(2.87,-1,9.43,1.22)]:
            with at(x,0,z):
                rod('76627b',(0,.1,0),(0,h,0),r,r*.874,8)
                for y in [h-.187,h-1.64]:
                    rod('a18b86',(0,y,0),(0,y+.143,0),r*.994,n=8)
                for k in range(8):
                    with at(yaw=k*pi/4):
                        plank('ffba45',0,h-.871,r*.834,r*.242,.864,.124)
                rod('493957',(0,h,0),(0,h+r*1.977,0),r*1.128,.042,8)
                rod('e19247',(0,h+r*1.91,0),(0,h+r*2.37,0),.038,n=5)
                y=h+r*2.25
                polygon('d53f48',(0,y,0),(r,y+.07,0),(r*.582,y-.396,0),(0,y-.417,0))


def moss_patch(x,y,z,r):
    with at(x,y,z,scale=r):
        c=pick(['7e932a','849636','697d2f','9ea13b','778432'])
        loft(c,[(0,-.331,0,.891,.827),(.047,.031,0,1,.883),(.072,.197,.183,.613,.561)],7,.198,shade=.14)
        for k in range(12):
            with at(yaw=k*2.4):
                d=rand(.413,.903)
                a=(0,.056,d-.22)
                leafblade(rgb(c,rand(1.05,1.34)),a,(.08,rand(.134,.468),d),.081)
                polygon(rgb(c,rand(.83,1.2)),(-.17,.117,.628),(.09,.137,.557),
                        (.06,rand(-.389,-.162),.983),(-.132,-.064,.952))

def archwork():
    # Interlaced roots turn into flaring buttresses on both sides of the arch.
    for s in [-1,1]:
        for j in range(6):
            t=j/5
            z=1.19-2.013*t
            ps=[(s*5.25,-.092,1.63+z),(s*4.186,.727,z+.831),
                (s*3.31,1.527,.857+z),(s*2.97,2.284,.436+z),
                (s*2.162,2.418+.721*t,.908+z),(s*.823,3.031+.578*t,.813+z),
                (-s*.536,3.164,.833+z),(-s*2.14,3.144,z+.483)]
            chain(pick(bark),ps,[.563,.721,.551,.426,.524,.415,.337,.179],7)
            if j in (0,1):
                chain('84603e',[(x,y+.093,a+.367) for x,y,a in ps[:6]],[.16,.22,.145,.16,.136,.013],5)
    # Attach the flared trunk to the root bridge.
    for j in range(13):
        with at(-1.407,3.333,-.51,yaw=j*tau/13):
            ps=[(.627,-.067,2.376),(.476,.183,2.078),(.193,.641,1.776),(.021,1.811,1.119),
                (-.24,3.513,1.004),(-.39,7.23,.712),(-.046,11.44,.703)]
            chain(pick(bark),ps,[.052,.267,.626,.491,.424,.381,.269],7)
            if j%2:
                for a,b,c in ps[1:4]:
                    moss_patch(a,b+.32,c+.138,rand(.373,.521))
    for i in range(53):
        x=rand(-4.334,4.334)
        h=4.314-.128*x*x
        moss_patch(x,h+rand(-.169,.144),rand(.413,1.727),rand(.268,.694))
    for j in range(29):
        x=rand(-3.614,3.524)
        y=3.63-.116*x*x
        z=rand(.98,1.593)
        d=rand(.397,1.92)
        ps=[(x,y,z),(x+.153,y-.37*d,z+.13),(x+.062,y-.73*d,z+.108),(x+.13,y-d,z)]
        chain('514531',ps,[.069,.043,.018,.008],5)
        for k in range(7):
            t=k/7
            a=V((x+.1,y-t*d,z+.12))
            leafblade(pick(['6e8231','839337','526c32']),a,a+V((.167*(-1)**k,-.212,.061)),.062,(.41,.4,1))

def old_bark():
    for j in range(21):
        with at(yaw=j*tau/21):
            z=rand(1.97,2.369)
            y=rand(1.44,2.29)
            pts=[(0,-.21,2.826),(-.114,.462,z+.234),(.094,1.12,z-.171),
                 (.161,y,1.496),(-.091,2.951,1.363),(.137,4.336,1.171),(-.067,6.094,.973)]
            chain(pick(['815633','48312a','976644','4b352a']),pts,[.141,.186,.193,.153,.102,.127,.046],5)
            if j%3!=0:
                for x,h,d in pts[1:4]:
                    moss_patch(x,h,d+.022,rand(.153,.373))
            if j%2:
                for x,h,d in pts[2:5]:
                    polygon('ad8153',(x-.08,h-.102,d+.197),(x+.003,h+.526,d+.051),
                            (x+.03,h-.134,d+.184),(x+.024,h-.313,d+.219))

def gills():
    # Collars and radial, russet cap ridges on a clump of bracket fungi.
    for x,y,s in [(-.376,.477,.66),(.146,.677,.68),(.34,.283,.54),(0,0,1)]:
        with at(x,y,0,scale=s):
            for i in range(13):
                a=(i-6)*.215
                with at(yaw=a):
                    r=.542-.052*abs(a)
                    rod('ce8a52',(0,-.126,.068),(0,.021,r),.016,.008,4)
                    polygon('fd9e50',(-.045,.063,r),(.028,.073,r+.016),
                            (.008,.176,r*.47),(-.009,.17,r*.453))
            loft('ab4223',[(0,.018,.096,.477,.469),(0,.068,.107,.452,.423)],13,.037)
            loft('f69243',[(0,.037,.107,.491,.478),(0,.061,.099,.462,.464)],13,.044)
            loft('ce6232',[(0,.097,.097,.414,.419),(0,.174,.071,.32,.294),(0,.237,.038,.129,.15)],11,.071)
            for i in range(11):
                a=rand(-1.183,1.183)
                with at(yaw=a):
                    polygon('f8ad65',(-.03,.162,.382),(.024,.146,.414),(.033,.183,.332),(-.009,.19,.319))

def fiddleheads():
    for s in [-1,1]:
        with at(.06*s,0,0,roll=-.203*s,scale=1 if s==1 else .76):
            for j in range(13):
                a=j*.392
                d=.235*(1-j/26)
                with at(s*(.235-d*cos(a)),1.09+d*sin(a),0,roll=-s*a):
                    for k in [-1,1]:
                        leafblade(pick(['a6b730','bad044','d1d856']),(0,0,0),(-s*.064,.077,k*.051),.031)
    # Broad, drooping compound leaves on the camera side of the crown.
    for j in range(6):
        with at(yaw=j*2.39,scale=rand(.77,1.052)):
            def pos(t):
                return V((.127*sin(4*t),.048+t*(2.144-1.727*t),1.122*t))
            chain('c5c849',[pos(i/9) for i in range(10)],[.016-i*.0014 for i in range(10)],4)
            for i in range(9):
                t=.124+.094*i
                for s in [-1,1]:
                    k=(1.03-t)**.662
                    a=pos(t+.026*s)
                    d=V((s*.315*k,.038*t,.211*k))
                    leafblade(rgb('a5b932',.81+t*.31),a,a+d,.101*k,(s*.097,1.71-2.86*t,1),(.01,.033,.016))

def forest_props():
    with model("Lichen",37,17,ao=.21):
        for i in range(14):
            angle=tau*i/14
            with at(yaw=angle):
                x=rand(-.146,.146)
                moss_patch(x,rand(-.036,.022),rand(.412,.807),rand(.137,.319))
    with model("BankStone",40,17,ao=.31):
        # Splintered granite with a sloping bed and inset strata.
        for j in range(3):
            with at([0,.447,-.617][j],-.032*j,[.018,.184,.146][j],yaw=j*1.173,
                    roll=.216-j*.144,scale=[1,.72,.477][j]):
                c=pick(['665e57','726862','6e6c6d'])
                rings=[]
                rim=[rand(.838,1.17) for _ in range(9)]
                for h,r in [(-.632,.817),(-.117,1),(.261,.905),(.62,.656),(.746,.423)]:
                    row=[]
                    for i,k in enumerate(rim):
                        a=-tau*i/9
                        row.append((k*r*cos(a)+h*.19,h+rand(-.047,.048),k*r*.853*sin(a)))
                    if rings: join(rgb(c,.93+.269*h),rings[-1],row,.221,False)
                    rings.append(row)
                polygon(c,*reversed(rings[0]))
                polygon('998977',*rings[-1])
                for i in [0,2,3,7]:
                    a,b,d,e=[V(rings[k][u]) for k,u in [(2,i),(2,i+1),(3,i+1),(3,i)]]
                    m=(a+b+d+e)/4
                    o=V((m.x,.22,m.z))*.048
                    polygon('b4a377',a.lerp(e,.31)+o, m+o+V((0,-.045,0)),
                            b.lerp(d,.751)+o,m+o+V((0,.034,0)))
                for a in range(7):
                    with at(yaw=a*2.4):
                        moss_patch(0,.692,.381,rand(.159,.321))
    with model("WoodSorrel",43,17,ao=.048):
        for j in range(15):
            with at(rand(-.347,.391),0,rand(-.343,.292),yaw=2.4*j,scale=rand(.52,1.33)):
                rod('8d9c32',(0,-.034,0),(.04,.137,0),.007,.004,4)
                for k in range(3):
                    with at(.04,.137,0,yaw=tau*k/3):
                        c=pick(['748f36','99b639','bcca3c'])
                        for s in [-1,1]:
                            polygon(rgb(c,1+.094*s),(0,0,0),(.048*s,.037,.066),(.033*s,.024,.094),(0,.017,.083))
        for k in range(4):
            with at(rand(-.23,.23),0,rand(-.292,.254),scale=rand(.72,1.26)):
                rod('819539',(0,0,0),(0,.183,0),.004,n=4)
                for i in range(5):
                    with at(y=.183,yaw=i*tau/5):
                        leafblade('fff4d6',(0,0,0),(0,.036,.067),.026)
                rod('ffbf39',(0,.185,0),(0,.202,0),.017,n=5)


def saplings():
    with model("Sprig",46,15,ao=0):
        stem=[(-.108,.152,0),(.184,.063,.071),(.412,-.027,.179),(.663,-.048,.078),(.834,-.132,.144)]
        chain('64452e',stem,[.019,.014,.011,.008,.003],5)
        for j,q in enumerate(stem[1:]):
            for s in [-1,1]:
                with at(*q,yaw=rand(-.417,.443),roll=rand(-.441,.143)):
                    tip=(.233,rand(-.214,-.054),s*.314)
                    rod('775027',(0,0,0),tip,.008,.003,4)
                    for n in range(3):
                        with at(*(V(tip)*(1-.307*n)),yaw=rand(-.64,.48),roll=rand(-.763,.393),scale=rand(.77,1.094)):
                            c=pick(['93a624','c6bd29','a0b933','dfb836','bbc432'])
                            for k in [-1,1]:
                                polygon(rgb(c,1+.126*k),(0,0,0),(.086*k,-.05,.03),(.083*k,-.128,.074),
                                       (.019,-.223,.048),(.014,-.102,.089))
                            polygon('eecc50',(-.006,0,.014),(.006,0,.022),(.018,-.102,.092))
    with model("Foxbells",44,11,ao=.1):
        for j in range(4):
            with at((j-1.42)*.12,0,rand(-.233,.23),yaw=1.317*j,roll=rand(-.24,.24),scale=rand(.746,1.246)):
                chain('647828',[(0,0,0),(.01,.649,0),(.063,1.097,.011),(.131,1.239,0)],[.016,.01,.007,.004],5)
                for i in range(5):
                    with at(yaw=i*2.39):
                        leafblade('69832a',(0,.123,0),(.064,rand(.298,.557),.324),.092,bend=(0,.156,0))
                for i in range(13):
                    with at(.006+.006*i,.566+i*.052,0,yaw=i*2.39,pitch=.357,scale=1-.044*i):
                        rod('7e3c7f',(0,0,0),(0,0,.068),.012,.045,7)
                        rod(pick(['ca61af','ed86bc','bb57b0']),(0,0,.062),(0,0,.131),.046,.058,7)
                        rod('ffb8d7',(0,0,.125),(0,0,.143),.062,.056,7)
                        rod('863679',(0,0,.143),(0,0,.144),.044,n=7)

def valley():
    with model("Ridge",59,8,ao=.36):
        for j in range(9):
            x=(j-4)*2.71
            h=5.1-abs(x)*.326
            loft('4c4357',[(x,-18,0,3.8,5.27),(x,h-1.15,0,2.795,4.07),
                (x+.27,h,.11,1.948,3.73)],7,.173,shade=.27)
            for k in range(3):
                x1=x+(k-1)*1.321
                with at(x1,h-rand(2.12,4.04),3.612,yaw=rand(-.231,.232),scale=rand(.779,1.142)):
                    plank('715665',0,-2.899,0,1.237,6.019,1.219)
                    rod('3b3655',(0,.083,0),(0,.74,0),1.079,.091,4)
                    for w in [-.283,.283]:plank('fea83a',w,-.42,.621,.177,.417,.044)
                    if j%2==1:plank('ffa93a',0,-1.082,.625,.166,.314,.048)
    with model("KingRoad",59,-3,ao=.26):
        for j in range(6):
            with at((j-2.5)*3.613,0,0):
                plank('60516b',-1.807,-9.06,0,.656,19.351,.919)
                plank('705969',0,.213,0,3.63,.547,1.246)
                for i in range(13):
                    a=i*pi/13
                    b=(i+1)*pi/13
                    relief('7c6979',[(1.526*cos(a),-1.277+1.28*sin(a)),(1.526*cos(a),.041),
                        (1.526*cos(b),.041), (1.526*cos(b),-1.277+1.28*sin(b))],0,.798)
                plank('ffc95d',-1.82,.721,0,.149,.369,.16)
        plank('60516b',10.838,-9.06,0,.656,19.351,.919)



embellishments = {
    'Wingpost': postwork, 'Wheel': wheelwork, 'Span': stonework, 'Miller': roofwork,
    'Goldsmith': goldsmith, 'Lantern': lampwork, 'Barrel': cooper, 'Fruit': groceries,
    'ArchingRoot': archwork, 'Shelves': gills, 'Buttress': old_bark, 'RoyalFern': fiddleheads,
}

def orchard():
    with model("WaysideOak",38,24,ao=.59):
        # The crown breaks into fans of short shoots around each branch.
        trunk=[(0,-.496,0),(.138,.239,-.064),(.107,1.71,.042),(-.22,2.833,.012),
               (.113,3.737,.084),(.372,4.967,.091)]
        chain('68472f',trunk,[.573,.378,.285,.253,.227,.098],9)
        for k in range(7):
            with at(yaw=k*2.39):
                chain('7e5633',[(.163,.58,0),(.438,.192,.09),(.887,-.072,-.054)],[.146,.146,.069],6)
        for j in range(11):
            with at(yaw=j*2.4):
                x=(1-j/12)**.57*2.079
                y=3.993+.172*j+rand(-.28,.197)
                chain('805633',[(.014,2.19+.167*j,0),(.451,2.808+.177*j,.257),
                      (x*.773,y-.931,.127),(x,y,.04)],[.172,.138,.101,.039],6)
                for k in range(4):
                    with at(x+rand(-.66,.362),y+rand(-.336,.387),rand(-.834,.905),yaw=2.4*k):
                        c=pick(['92a330','b6b132','92a42b','a2ab31','71832a'])
                        loft(c,[(0,-.569,0,.544,.582),(.076,-.086,0,1.113,1.054),
                                (.026,.467,.126,.816,.723),(.123,.758,.051,.486,.403)],7,.162,shade=.137)
                        for i in range(23):
                            with at(yaw=i*2.4,y=rand(-.368,.473)):
                                a=rand(.757,1.101)
                                b=rgb(c,rand(.69,1.272))
                                polygon(b,(a,.086,-.162),(a+.301,-.18,.076),
                                        (a+.051,.143,.215),(a-.098,.322,-.021))

def start():
    global material
    bpy.ops.wm.read_factory_settings(use_empty=True)
    material=bpy.data.materials.new("Hand tinted · Paint")
    material.use_nodes=True
    nodes=material.node_tree.nodes
    paint=nodes.new("ShaderNodeVertexColor")
    paint.layer_name='Paint'
    paint.location=(-440,144)
    bsdf=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
    bsdf.inputs["Roughness"].default_value=.84
    material.node_tree.links.new(paint.outputs["Color"],bsdf.inputs["Base Color"])
    mill()
    trades()
    nature()
    elk()
    actors()
    street_details()
    group('09 · Field details')
    mill_bank()
    market_props()
    forest_props()
    saplings()
    valley()
    orchard()
    from studies import refine
    refine()
    import horizons
    horizons.build()
    import waymarks
    waymarks.build()
    import silhouettes
    silhouettes.build()
    import bakehouse
    bakehouse.build()
    import waterside
    waterside.build()
    import harvest
    harvest.build()
    import west
    west.build()
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.color_type='VERTEX'
            view.overlay.show_overlays=False
            view.region_3d.view_location=(24,-5,2.2)
            view.region_3d.view_distance=60
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Field-Walks.blend'),compress=True)
    publish()

if __name__=="__main__":
    # Share the modelling primitives and current material with studies.py.
    import build
    build.start()
