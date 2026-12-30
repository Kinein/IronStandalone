"""Modular, FK-driven costumes for the field actors in the western game.

Axes in each table match x0() in index.html. Heights are relative to the
actor's height multiplier. X is anatomical left. The bind pose faces +Z.
The Blender scene shows the same rigs facing -X and standing on Z=0.
"""
import math
from math import sin, cos, pi, tau
import random

from mathutils import Vector as V

from costume import mix, rgba, point

# Name, height, bulk, limb. These are the game's existing arm/spine ratios.
# Captains use a bandit's rig, the town chief uses the collector's.
roles={
    'Redmask':(1,1,1), 'Collector':(1.08,1.3,1.2), 'Captain':(1,1,1),
    'Mossfang':(.72,.95,1.05), 'Deepdelve':(.66,.9,1), 'Hexer':(.74,.9,1),
}
sides=[(1,'L'),(-1,'R')]
steel='746d6a'
red='a33526'
leather='693e2b'
oak='593625'
dark='352525'
gold='cf8e3d'
cream='f5d399'


def layout(h,w):
    # All origins are existing sockets, including the weapon grips.
    joints={}
    def joint(name,parent,p,q):
        joints[name]=(parent,[t*h for t in p],[t*h for t in q])
    joint('pelvis',None,(0,.95,0),(0,1.05,0))
    joint('spine','pelvis',(0,1.05,0),(0,1.29,0))
    joint('chest','spine',(0,1.29,0),(0,1.56,0))
    joint('neck','chest',(0,1.56,0),(0,1.64,0))
    joint('head','neck',(0,1.64,0),(0,1.921,0))
    for s,k in sides:
        x=.2*s*w
        joint('upperArm'+k,'chest',(x,1.49,0),(x,1.2,0))
        joint('foreArm'+k,'upperArm'+k,(x,1.2,0),(x,.95,0))
        joint('hand'+k,'foreArm'+k,(x,.95,0),(x,.847,.035))
    for s,k in sides:
        x=.1*s*w
        joint('thigh'+k,'pelvis',(x,.91,0),(x,.47,0))
        joint('shin'+k,'thigh'+k,(x,.47,0),(x,.04,0))
        joint('foot'+k,'shin'+k,(x,.04,0),(x,.04,.176))
    return joints


class Pattern:
    sizes=roles

    def __init__(self,role,lod):
        self.role=role
        self.h,self.w,self.bulk=self.sizes[role]
        self.chief=role=='Captain'
        self.heavy=role=='Collector'
        self.scout=role=='Redmask'
        self.miner=role=='Deepdelve'
        self.mage=role=='Hexer'
        self.green=role in ('Mossfang','Hexer')
        self.short=self.green or self.miner
        self.skin='a9a54c' if self.green else 'c48042' if self.miner else 'd98d58' if self.heavy else 'eaa572'
        self.hair='93431d' if self.heavy else '392526'
        self.shirt=('61406d' if self.mage else '5d5e28' if self.green else '465579' if self.miner
                    else '422e29' if self.chief else 'a43928' if self.heavy else '8b422c')
        self.pants='454267' if self.miner else '4a352f' if self.green else '413431'
        self.lod=lod
        self.form=lod=='Study'
        self.far=lod=='Distant'
        self.fine=lod=='Paint'
        self.detail=not self.far and not self.form
        self.rng=random.Random(65279)
        self.pts=[]
        self.faces=[]
        self.colors=[]
        self.weights=[]

    def colour(self,c):
        if isinstance(c,str):return rgba(c)
        return c

    def face(self,ids,c):
        self.faces.append(ids)
        r=self.rng.uniform(.945,1.047) if not self.form else 1
        self.colors.append(tuple(max(0,min(1,u*r)) for u in self.colour(c))+(1,))

    def vertex(self,p,bone):
        self.pts.append(point(V(p)*self.h))
        self.weights.append(bone if isinstance(bone,dict) else {bone:1})
        return len(self.pts)-1

    def loft(self,bone,c,sections):
        """Close a sequence of nested rings. A section can inherit some
        rotation from a neighbouring socket, e.g. across the knees."""
        prev=None
        for j,(points,b) in enumerate(sections):
            ring=[self.vertex(p,b or bone) for p in points]
            n=len(ring)
            col=lambda i:c(max(0,j-1),i,n) if callable(c) else c
            if prev:
                for i in range(n):
                    self.face([prev[i-1],prev[i],ring[i],ring[i-1]],col(i))
            else:
                self.face(ring[::-1],col(0))
            prev=ring
        self.face(prev,col(0))

    def count(self,n):
        if n<6:return n
        if self.form:return 6 if n<10 else 8
        if self.far:return 4 if n<9 else 6
        if self.fine:return n+2 if n>7 else n
        return n

    def seam(self,b,c,lines,n=10,change=None,phase=0):
        """A section is x, height, z, radius X, radius Z, [joint weights]."""
        size=self.count(n)
        rings=[]
        for j,(x,y,z,w,d,*wt) in enumerate(lines):
            ring=[]
            for i in range(size):
                a=tau*i/size+phase
                p=V((x+w*sin(a),y,z+d*cos(a)))
                ring.append(change(j,a,p) if change else p)
            rings.append((ring,wt[0] if wt else b))
        self.loft(b,c,rings)

    def taper(self,b,c,lines,n=6,right=(1,0,0),phase=0):
        # For sleeves, ridged armour, bent stems and long ears. Sections
        # stay perpendicular to their guide instead of shearing in Y.
        size=self.count(n)
        origins=[V(row[:3]) for row in lines]
        rings=[]
        for j,(x,y,z,w,d,*wt) in enumerate(lines):
            f=origins[min(len(lines)-1,j+1)]-origins[max(0,j-1)]
            up=V(right).cross(f).normalized()
            a=f.cross(up).normalized()
            assert a.length>.99
            row=[]
            for i in range(size):
                t=i*tau/size+phase
                row.append(origins[j]+a*(sin(t)*w)+up*(cos(t)*d))
            rings.append((row,wt[0] if wt else b))
        self.loft(b,c,rings)

    def plate(self,b,c,coords,dz=.009):
        # Coloured leather, buckles and face planes. Give even a thin
        # strap a closed back to keep it legible in a silhouette.
        self.loft(b,c,[(coords,b),([(x,y,z-dz) for x,y,z in coords],b)])

    def build(self):
        for s,tag in sides:
            self.leg(s,tag)
        self.body()
        for s,tag in sides:
            self.arm(s,tag)
        self.head()
        if self.short:self.den()
        else:self.cap()
        if not self.form:self.finish()

    def leg(self,s,t):
        x=s*.107*self.w
        b,l,f='thigh'+t,'shin'+t,'foot'+t
        k=self.bulk
        w=(.105 if self.heavy else .079 if self.green else .096)*k
        q=(.05 if self.green else .068)*k
        a=self.green
        self.seam(b,self.skin if a else self.pants,[
            (x,.43,.015,.057*k,.068*k,mix(l,b,.36)),(x,.506,.018,q,.081*k),
            (x,.663,-.013,w*.807,w*.928),(x*.975,.808,0,w*.925,.11*k),
            (x*.764,.969,.004,.088*k,.105*k,mix(b,'pelvis',.448))],8)
        boot=self.skin if a else '995629' if self.scout else '54352a'
        self.seam(l,boot,[(x,.061,-.014,.042*k,.047),
            (x-s*.008,.194,-.017,.043*k,.056),(x,.327,-.026,q,.073 if self.green else .09),
            (x,.405,.003,q*.948,.071),(x,.493,.012,q*.947,.073,mix(b,l,.511))],8)
        self.seam(f,self.skin if a else '4b2d23',[(x,.0,.071,.089*k,.169),
            (x,.058,.071,.088*k,.17),(x,.103,.057,.072*k,.136),(x,.16,-.011,.055*k,.062,mix(f,l,.47))],8)
        if self.miner or self.chief or self.heavy:
            self.seam(b,self.pants,[(x,.412,.016,.083*k,.082*k,mix(l,b,.38)),
                (x,.51,.02,.1*k,.122*k),(x,.689,-.005,.098*k,.114*k),
                (x,.828,0,.088*k,.096*k)],8)
        if not a:
            self.seam(l,boot,[(x,.319,-.009,.078*k,.097),(x,.396,-.004,.095*k,.109)],8,lambda j,a,p:p+V((0,.042*sin(a)*s+.018*cos(a),0)))

    def body(self):
        w=self.w
        self.seam('spine',self.shirt,[(0,.904,0,.181*w,.134,'pelvis'),(0,1.11,0,.152*w,.111),
            (0,1.272,.002,.171*w,.128,mix('spine','chest',.47)),(0,1.444,.003,.207*w,.146,'chest'),
            (0,1.503,-.017,.204*w,.121,'chest'),(0,1.567,0,.093*w,.087,'chest')],12)
        self.seam('neck',self.skin,[(0,1.479,0,.081*w,.078),(0,1.717,.024,.069*w,.073)])
        self.seam('pelvis',oak,[(0,1.009,0,.192*w,.153),(0,1.099,0,.191*w,.151)],12)
        self.seam('pelvis',self.shirt,[(0,.781 if self.heavy or self.chief else .843,-.012,(.249 if self.heavy else .237)*w,.206),
            (0,.917,0,.214*w,.179),(0,1.056,0,.152*w,.129)],12,
            lambda j,a,p:p+V((0,(-.045*sin(a)+.063*cos(a)-.024*cos(3*a)) if not j else 0,0)))
        if self.heavy or self.miner:
            self.plate('pelvis','b47535',[(x*w,y,z) for x,y,z in [
                (-.143,1.038,.16),(-.177,.647,.261),(.169,.732,.249),(.139,1.038,.16)]],.039)
            self.plate('chest','b47535',[(x*w,y,z) for x,y,z in [
                (-.102,1.427,.165),(-.128,1.09,.135),(.134,1.09,.135),(.102,1.427,.165)]],.036)

    def arm(self,s,t):
        a,b,h='upperArm'+t,'foreArm'+t,'hand'+t
        x=.2*s*self.w
        u=x+.058*s
        w=.078*self.bulk
        self.seam(a,self.shirt,[(u,1.183,0,w*.811,w*.831,mix(a,b,.49)),
            (u,1.304,-.009,w*.891,w*.96),(x+.037*s,1.442,0,w,1.183*w),
            (x+.023*s,1.51,0,.86*w,w),(x,1.538,0,.59*w,w*.676)],8)
        self.seam(b,self.skin if not self.chief else self.shirt,[
            (x+.037*s,.904,.008,w*.552,w*.623,mix(b,h,.337)),(x+.052*s,1.11,.009,w*.78,w*.883),
            (u,1.184,-.006,.824*w,.78*w),(u,1.225,-.007,.763*w,.74*w,mix(b,a,.52))],8)
        self.seam(h,leather if self.miner else self.skin,[(x+.041*s,.791,.048,.036,.048),
            (x+.038*s,.856,.021,.056,.079),(x+.036*s,.936,0,.056,.068),
            (x+.035*s,.969,0,.041,.046)],8)
        self.taper(h,self.skin if not self.miner else leather,[(x+.031*s,.923,.038,.034,.036),
            (x-.004*s,.885,.076,.028,.032),(x-.014*s,.846,.067,.019,.023)],6)

    def head(self):
        k=1.386 if self.short else 1.09
        self.seam('head',self.skin,[(0,1.626,.047,.079*k,.091*k),
            (0,1.693,.019,.113*k,.126*k),(0,1.777,.004,.135*k,.136*k),
            (0,1.856,-.021,.131*k,.128*k),(0,1.936,-.021,.072*k,.075*k)],12)

    def cap(self):
        b='head'
        if self.scout:
            # Back of the hood, raised brow and the turned-over point.
            self.seam(b,'484634',[(0,1.594,-.043,.182,.153),(0,1.778,-.055,.179,.176),
                (0,1.895,-.016,.163,.188),(0,1.999,-.067,.098,.113)],10)
            self.taper(b,'484634',[(0,1.921,-.069,.086,.084),(0,1.974,-.217,.076,.064),
                (-.093,1.831,-.338,.008,.013)])
            self.seam(b,'a43325',[(0,1.568,.061,.058,.113),(0,1.682,.023,.143,.152),(0,1.734,.037,.135,.137)])
            self.seam('chest','474334',[(0,1.396,-.084,.302,.163),(0,1.581,-.041,.218,.193),
                (0,1.625,-.019,.131,.13)])
        elif self.heavy:
            self.seam(b,steel,[(0,1.809,-.008,.166,.187),(0,1.865,-.014,.152,.168),
                (0,1.922,-.017,.109,.114),(0,1.961,-.021,.031,.034)])
            self.seam(b,self.hair,[(0,1.532,.105,.068,.086),(0,1.613,.069,.147,.147),
                (0,1.688,.047,.135,.127)])
            x=-.232*self.w
            self.seam('upperArmR',steel,[(x,1.333,0,.148,.154),(x-.012,1.492,0,.142,.146),
                (x+.056,1.593,0,.068,.112)])
        elif self.chief:
            self.seam(b,'872522',[(0,1.845,0,.348,.288),(0,1.872,0,.361,.293)],
                      12,lambda j,a,p:p+V((0,.093*sin(a)+.074*sin(a)**2+.035*cos(a),0)))
            self.seam(b,'7a2825',[(0,1.839,0,.167,.154),(0,1.973,0,.163,.145),(0,2.025,-.03,.124,.114)])
            self.taper(b,cream,[(-.095,1.94,.014,.026,.032),(-.235,2.126,.043,.068,.084),
                    (-.337,2.112,-.01,.041,.046),(-.418,1.989,-.066,.006,.007)],right=(0,0,1))
            # The diagonal is paint on the folded wool. Give it its own
            # two rows in the drape so it cannot lift in the wind.
            def folds(j,a,p):
                t=[.174,.151,-.122,-.119,0,0,0][j]
                return p+V((-.042 if j==0 else 0,t*sin(a),.017*cos(5*a)))
            def shade(j,i,n):
                if j==2:return 'eac78d'
                return ['942c25','ad3328','9b2824','842424'][i%4]
            self.seam('chest',shade,[(-.19,.706,-.273,.229,.051),
                (-.209,.827,-.254,.223,.063),(-.193,1.118,-.23,.222,.079),
                (-.178,1.21,-.213,.213,.09),(-.167,1.353,-.188,.216,.092),
                (-.166,1.469,-.06,.213,.16),(-.091,1.57,-.018,.154,.134)],12,folds)

    def den(self):
        b='head'
        for s,t in sides:
            self.taper(b,self.skin,[(.095*s,1.757,-.018,.072,.077),(.241*s,1.735,-.057,.072,.118),
                (.458*s,1.572 if self.miner else 1.828,-.17,.007,.01)],right=(0,0,1))
        if self.mage:
            self.seam(b,'593260',[(0,1.52,-.082,.199,.173),(0,1.817,-.053,.212,.223),
                (0,1.941,-.012,.194,.207),(0,2.025,-.054,.143,.163)])
            self.taper(b,'693461',[(0,1.98,-.056,.149,.139),(0,2.077,-.195,.087,.091),
                (.204,2.165,-.259,.008,.009)],right=(0,1,0))
        elif self.green:
            self.seam(b,'30212b',[(0,1.815,-.044,.189,.196),(0,1.963,-.038,.117,.148)])
            self.taper(b,self.hair,[(0,1.932,-.04,.044,.061),(0,2.047,-.059,.071,.061),
                (-.016,2.107,-.175,.017,.031)])
            self.seam('chest',self.shirt,[(0,1.301,-.077,.294,.172),(0,1.516,-.027,.247,.155),
                (0,1.552,-.038,.126,.112)])
        else:
            self.taper(b,self.skin,[(0,1.711,.016,.149,.091),(0,1.688,.192,.117,.078),(0,1.702,.314,.087,.053),(0,1.723,.384,.063,.041)])
            self.seam(b,'a7672e',[(0,1.818,-.016,.221,.209),(0,1.863,-.036,.201,.217),
                (0,1.957,-.04,.158,.158),(0,1.989,-.03,.07,.067)])
            self.taper(b,gold,[(0,1.931,.111,.077,.077),(0,1.931,.238,.079,.077)])

    def finish(self):
        pass
