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
    for p,c in zip(mesh.polygons,colors):
        k=1
        if tree:
            pos=p.center+p.normal*.004
            hits=sum(1-d/ao for ray in rays if ray.dot(p.normal)>.04
                     for d in [tree.ray_cast(pos,ray,ao)[3]] if d is not None)
            k=max(.56,1-hits*.069)
        for i in p.loop_indices:
            color.data[i].color_srgb=(*rgb(c,k),1)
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
                        plank(pick(stone),(i+.5)*length/5-length/2,.27,.029,length/5-.019,.512,.125)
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
    with model("Miller",12,0,ao=.67): house()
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
            beam(pick(wood),(1.72*s,0,k*.917),(1.86*s,3.57,k*.946),.168)
            beam(wood[1],(1.76*s,2.31,k*.93),(1.16*s,2.973,k*.93),.123)
            for y in [.26,2.35]:
                plank('a97644',s*(1.72+y*.04),y,k*.934,.226,.083,.225,.011)
        beam(oak,(-1.96,2.98,s*.94),(1.96,2.98,s*.94),.169)
        beam(oak,(s*1.82,3.57,0),(s*1.82,2.95,1.18),.132)
    for i in range(16):
        plank(pick(wood),(i-7.5)*.212,.53,.802,.209,1.01,.108)
    for y in [.143,1.033]:
        plank(wood[1],0,y,.898,3.488,.146,.121,.019)
    for j in range(4):
        plank(pick(wood),0,1.063,.416+.193*j,3.65,.116,.216,.013)
    for s in [-1,1]:
        plank(oak,s*1.562,.55,.935,.21,1.051,.18,.017)
    for j in range(8):
        c=(['ac3530','f6cf90'] if rich else ['ffdfa3','f2bd78'])[j%2]
        def p(i,k):
            x=(j+i)*.515-2.06
            return (x,[2.93,3.26,3.58,3.31,3.08,2.953,2.73][k]+.071*x*x,
                    [-1.23,-.68,0,.45,.914,1.277,1.303][k])
        for k in range(6):
            a,b,d,e=p(0,k),p(1,k),p(1,k+1),p(0,k+1)
            mid=V(d).lerp(V(e),.5)-V((0,.03 if k<5 else .136,.005))
            polygon(rgb(c,rand(.91,1.02)),a,b,mid)
            polygon(rgb(c,.93),b,d,mid)
            polygon(rgb(c,1.025),a,mid,e)
    if rich:
        for i in range(7):
            x=i*.187-.858
            c=['ecb353','852538','982a33','9f303c','952436','efc271','ffdd92'][i]
            polygon(c,(x,1.13,.46),(x+.187,1.13,.46),(x+.187,1.133,1.13),(x,1.133,1.13))
            y=.514+.062*sin(i*1.83)
            polygon(c,(x,1.14,1.132),(x+.187,1.14,1.132),(x+.186,y,1.166),(x,y-.087,1.182))
            polygon('dfa34c',(x,y+.031,1.188),(x+.186,y+.118,1.181),(x+.186,y,1.18),(x,y-.087,1.194))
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
                    loft(pick(fern),[(x,.613,z,.19,.16),(x,rand(.71,.804),z,.123,.14)],5,.14)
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
                loft('b54c2f',[(0,.018,.116,.478,.456),(0,.123,.091,.384,.318),(0,.217,0,.172,.158)],9,.08)
    with model("ArchingRoot",33,-9,ao=.49):
        knots=[(-5.4,1.29,-.63),(-4.2,2.33,-.559),(-3.1,2.72,-.38),(-1.27,3.24,.39),
               (.56,3.35,.56),(2.32,2.931,.32),(3.36,2.56,.156),(4.34,1.526,.13),(5.2,.19,.147)]
        for j in range(6):
            with at(y=rand(-.27,.42),z=rand(-.7,.45)):
                ps=[(x,y+rand(-.24,.24),z+rand(-.25,.25)) for x,y,z in knots]
                chain(pick(bark),ps,[rand(.35,.76) for _ in ps],7)
                if j%2==0:
                    chain('64742b',[(x,y+.56,z+.15) for x,y,z in ps],[rand(.247,.526) for _ in ps],7)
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
                    chain('738037',[(0,-.153,3.081*k),(-.113,.961,2.343*k),(.081,1.631,1.825),
                         (.298,3.531,1.363)],[.248,.327,.211,.041],6)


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
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.shading.color_type='VERTEX'
            view.overlay.show_overlays=False
            view.region_3d.view_location=(10,0,1.8)
            view.region_3d.view_distance=40
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Field-Walks.blend'),compress=True)
    publish()

if __name__=="__main__":
    start()
