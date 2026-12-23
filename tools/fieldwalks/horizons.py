"""Walkable landmarks from the three landscape studies. Y is up, +Z faces the road.

One Blender unit equals one metre. Mounting points for the gate, the viaduct
and the forest roots are shared with the placements and collision in index.html.
"""
from contextlib import contextmanager
from math import sin, cos, pi, tau

import bpy
import build as b
import studies as art
from build import (at, plank, loft, rod, beam, chain, polygon, join, relief,
                   leafblade, rand, pick, rgb, V)
from studies import STONE, BARK, study, arc

MARBLE=('e8dfbe','f3e7cc','d1c9b9','dad6c8','fff1ce','c8c1b6')
GRANITE=('6e6271','877878','776f77','9c8b80','767180','736879')
GILT='e9ae43'
TRIM='513438'


@contextmanager
def asset(name,x,z,kind=None,ao=.22):
    with b.variation(name),b.model(name,x,z,ao=ao):
        yield
    if kind is not None:
        obj=bpy.data.objects[name]
        obj.data.materials[0]=art.brush
        art.unwrap(obj,[kind]*len(obj.data.polygons))


def escarpment():
    # A short exposed rock stratum. A deep skirt buries the rear in a slope.
    with study("Ridge",.36,STONE):
        for j in range(6):
            x=(j-2.5)*1.13
            h=rand(-.34,.33)-.18*abs(x)
            with at(x,h,rand(-.44,.37),roll=rand(-.13,.14)):
                loft(pick(GRANITE),[(0,-5,0,1.42,1.83),(-.176,-2.16,.183,1.06,1.02),
                     (0,-.496,.01,.992,1.114),(.23,0,0,.794,.952)],7,.133,shade=.18)
                loft(pick(('858b34','929a42','a39e4e')),[(.217,-.241,.09,.928,1.051),
                     (.188,.039,.108,.84,.947),(.274,.17,.13,.615,.637)],7,.152,shade=.116)



def hewn(c, outline, depth, bevel=.052):
    """Asymmetric cut with an inset rim on both sides of the stone."""
    b.lookup.clear()
    m=sum((V((x,y,0)) for x,y in outline),V((0,0,0)))/len(outline)
    outer=[V((x,y,0)) for x,y in outline]
    def layer(side,cut):
        return [v+(m-v).normalized()*cut+V((0,0,side*(depth-bevel+cut))) for v in outer]
    rear,back,front,face=layer(-1,bevel),layer(-1,0),layer(1,0),layer(1,bevel)
    join(rgb(c,.82),rear,back,.074,False)
    join(rgb(c,.718),back,front,.13,False)
    join(rgb(c,1.123),front,face,.113,False)
    polygon(rgb(c,.894),*reversed(rear))
    polygon(c,*face)


def limestone_feather(s,i):
    # Slab joints follow the crown of the wing. Each feather has both a
    # chamfered front and a back, visible around the lookout.
    end=[4.157,5.538,6.918,7.77,8.231][i]
    h=[1.077,1.704,2.38,3.012,3.674][i]
    y=[2.139,3.308,4.817,6.621,8.49][i]
    foot=1.778
    def pos(t,u):
        rise=(y-h-.733)*(.774*t+.226*t*t)
        w=.618+.415*t+.117*i*t
        return s*(foot+(end-foot)*t+.209*t*u),h+rise+(u-.5)*w+.317
    def slab(t,u,jitter):
        x,k=pos(t,u)
        return (x+s*jitter,k)
    n=2+i//2
    for j in range(n):
        low=j/n+.002
        high=(j+1)/n-.002
        tip=j+1==n
        outline=[slab(low,0,-.045),slab((low+high)*.5,.008,-.018),slab(high,0,-.084),
                 slab(high,.193,.026),slab(high,.774,.057 if tip else 0),
                 slab(high,1,-.022 if tip else -.082),slab(low,1,-.139),slab(low,.761,-.015)]
        c=pick(MARBLE)
        depth=.764-.074*i-.123*low
        hewn(c,outline,depth,.063)
        if i and j%2==0:
            with at(z=depth+.002):
                u=low+.378*(high-low)
                polygon('998882',(*pos(u,1),0),(*pos(u+.014,.721),0),(*pos(u+.014,1),0))
                polygon('b4a393',(*pos(u+.014,.722),0),(*pos(u+.013,.817),0),(*pos(u+.041,.588),0))


def wing_hill():
    with study("Monument",.273,STONE):
        for s in (-1,1):
            for i in range(5):
                limestone_feather(s,i)
            # Piers lean inward. The inner edge stays clear above the road.
            sections=[(2.712,-1.47,.06,1.849,1.924),(2.444,.33,0,1.553,1.642),
                      (1.889,2.413,.078,1.019,1.204),(1.691,4.359,0,.794,.917)]
            loft('ded4bc',[(s*x,y,z,w,d) for x,y,z,w,d in sections],7,.028,shade=.119)
            for k in (-1,1):
                with at(yaw=pi if k<0 else 0):
                    sign=k*s
                    for j in range(3):
                        x=2.866+j*.541
                        with at(x*sign,0,.722-.311*j):
                            loft(pick(MARBLE),[(0,-1.577,0,.757,1.066),
                              (-sign*.233,.45,0,.69,.982),(-sign*(.914+.122*j),2.72-j*.674,0,.226,.194)],6,.12,shade=.16)
                    # Inset gilt lozenge in the center of the original gateway.
                    with at(sign*1.781,2.173,1.269,pitch=-.182):
                        hewn('978571',[(0,-.713),(.269,0),(0,.86),(-.269,0)],.136)
                        art.diamond(GILT,0,.041,.161,.188)
                        for j in [-1,1]:
                            art.diamond('f6cf73',0,.352*j,.151,.062)
                    for j in range(3):
                        with at(sign*(1.71+j*.682),-.28,1.275-.214*j,yaw=rand(-.166,.218)):
                            plank(pick(MARBLE),0,0,0,.662,.896,1.188,.064)
                            plank('ada287',0,.193,0,.691,.118,1.223,.022)
                with at(s*1.4,.092,k*1.708,scale=.48):
                    for j in range(3):
                        b.oval(pick(b.fern),s*.518*j,0,0,.614,.454,.489,6,.193)
    with asset("HillRuins",74,16,STONE):
        for x in [-1.731,1.731]:
            for j in range(5):
                with at(x,.591*j,0,yaw=rand(-.023,.022)):
                    plank(pick(MARBLE),0,0,0,.75,.588,.784,.033)
                    for k in (-1,1):
                        for u in (-1,1):
                            plank('bcb59f',u*.191,0,k*.396,.039,.532,.021)
            plank('b8aa8e',x,-.638,0,1.187,1.673,1.214,.062)
            for y,w,c in [(.164,1.164,'938571'),(.297,1.039,'ebd9b8'),(2.49,.89,'bea688'),
                          (2.633,1.039,'f1dfbf')]:
                plank(c,x,y,0,w,.145,w,.024)
        for j in range(4):
            plank(pick(MARBLE),(j-1.5)*1.179,2.92,0,1.172,.475,1.074,.042)
        plank('bea984',0,2.78,0,4.731,.101,1.147,.018)
        for k in [-1,1]:
            with at(yaw=pi if k<0 else 0):
                for i in [-1,1]:
                    b.vine(i*1.89,3.155,.57,rand(.451,2.246),.915)
                hewn('a38c64',[(0,2.577),(.301,2.831),(.347,3.158),(-.347,3.158),(-.301,2.831)],.609)
                art.diamond('f8d47a',0,2.92,.628,.163)


def lancet(x,y,z,scale=1,glow=True):
    with at(x,y,z,scale=scale):
        for i,col in enumerate(('48394a','211c34','ffb831' if glow else '434465')):
            w=.332-.049*i
            relief(col,[(-w,-.574+i*.04),(w,-.574+i*.04),(w,.326),(0,.732-i*.076),(-w,.326)],.033*i,.05)
        plank('48344a',0,.079,.102,.049,1.096,.04)
        plank('503845',0,.147,.102,.512,.061,.041)
        plank('bea091',0,-.578,.069,.839,.14,.196,.021)


def crenels(size,height,n):
    r=size/2
    plank('5f536a',0,height-.68,0,size+.223,.217,size+.223,.027)
    plank('95828b',0,height-.353,0,size+.482,.499,size+.482,.066)
    plank('b39c87',0,height-.069,0,size+.587,.118,size+.587,.012)
    for k in range(4):
        with at(yaw=k*pi/2):
            for j in range(n):
                x=(j/n-.5)*(size+.046)
                plank('887989',x,height+.316,r+.021,.507,.656,.468,.033)
                plank('af9482',x,height+.661,r+.021,.569,.081,.529,.012)
                plank('86727c',x,height-.837,r+.031,.252,.36,.225)


def tower(size,height):
    r=size/2
    plank('74687d',0,(height-2.477)/2,0,size,height+2.477,size,.093)
    crenels(size,height,4)
    for y,d in [(.494,.31),(1.192,.21),(height-3.13,.14)]:
        plank('947e82',0,y,0,size+d,d*.83,size+d,.026)
    for k in range(4):
        with at(yaw=k*pi/2):
            for j in [-1,1]:
                lancet(j*.715,height-1.973,r,.824,k<2 or j==1)
            for j in range(7):
                plank(pick(GRANITE),-r+.062,j*.656+.721,r-.062,.421,.638,.357,.027)
            plank('36263b',0,2.724,r+.019,.13,.71,.043)


def ward_house():
    with asset("WardHouse",76,26,ao=.218):
        plank('aa7c62',0,1.063,0,4.616,6.288,4.195)
        plank('716173',0,-.871,0,4.767,2.617,4.354)
        relief('a07661',[(-2.307,4.05),(2.307,4.05),(0,6.421)],0,4.189)
        for k in [-1,1]:
            with at(k*1.247,5.263,0,roll=-k*.773):
                plank('322a40',0,-.069,0,3.786,.228,4.996)
                for j in range(7):
                    plank(pick(('384164','434163','3d466c','49466a')),k*(j-3)*.527,.07,0,.578,.132,4.957)
                for u in (-1,1):
                    plank('603f36',0,-.046,u*2.479,3.926,.274,.142,.016)
        plank('615368',0,6.609,0,.311,.247,5.138,.029)
        plank('675369',-1.307,5.929,-1.229,.683,1.829,.669,.018)
        plank('907675',-1.307,6.876,-1.229,.832,.253,.738,.018)
        for k in range(4):
            with at(yaw=k*pi/2):
                z=2.309 if k%2 else 2.101
                w=4.348 if k%2 else 4.68
                for y in [.531,2.418,4.116]:
                    plank(TRIM,0,y,z,w,.135,.146)
                for x in [-1,1]:
                    plank('513337',x*(w/2-.133),2.134,z,.19,4.16,.183)
                    for y in [1.476,3.217]:
                        u=x*1.354
                        plank('3e2e38',u,y,z,.822,1.167,.191)
                        plank('ffc863' if (k!=3 or y<2) else '855656',u,y,z+.118,.656,.966,.051)
                        for sign in [-1,1]:
                            plank('653b2f',u+sign*.318,y,z+.162,.066,1.086,.081)
                        plank(TRIM,u,y,z+.161,.057,1,.083)
                        plank(TRIM,u,y+.086,z+.167,.689,.067,.081)
                        plank('99644a',u,y-.542,z+.121,.976,.113,.368)
                if k%2:continue
                for sign in [-1,1]:
                    beam('583530',(sign*1.87,4.157,z+.027),(0,6.235,z+.027),.123)
                lancet(0,4.91,z,.691,k==0)
                plank(TRIM,0,1.014,z+.038,1.283,2.189,.251)
                for i in range(5):
                    plank('815035',(i-2)*.188,.931,z+.181,.174,1.917,.067)
                for y in [.331,1.462]:
                    plank('493244',0,y,z+.236,1.032,.094,.061)
                rod(GILT,(.267,.843,z+.201),(.267,.843,z+.311),.069,n=6)
                with at(0,2.178,z+.441,pitch=.253):
                    plank('46384e',0,0,0,1.872,.135,.876,.033)
        for k in (-1,1):
            with at(yaw=pi if k<0 else 0):
                for i in range(4):
                    plank(pick(GRANITE),0,-.769-.164*i,2.493+.242*i,1.479,1.542,.344,.034)
                for i in range(5):
                    for j in [-1,1]:
                        plank(pick(GRANITE),j*1.77,-.126-.364*i,2.167,1.265,.359,.213,.028)


def city():
    with study("CrownKeep",.094,STONE):
        for s in [-1,1]:
            with at(x=s*3.54):
                tower(3.606,8.717 if s<0 else 8.114)
        plank('827583',0,8.123,0,5.512,8.792,5.303,.092)
        crenels(5.526,12.531,6)
        for i in range(4):
            with at(yaw=i*pi/2):
                for x in [-1.46,0,1.46]:
                    lancet(x,10.447,2.757,1.204)
                if i%2:continue
                for s in [-1,1]:
                    plank('958478',s*1.927,.752,1.932,.762,5.314,1.612,.062)
                    for j in range(5):
                        plank(pick(GRANITE),s*1.947,j*.471+.312,2.786,.711,.466,.406,.029)
                    plank('c1a684',s*1.974,2.461,2.69,.955,.278,.841,.039)
                for j in range(15):
                    a=j*pi/15+.006
                    t=(j+1)*pi/15-.006
                    outline=[(r*cos(u),2.249+r*sin(u)) for r,u in
                             [(1.587,a),(2.318,a),(2.318,t),(1.587,t)]]
                    relief(pick(('a29192','b39b8e','8b7980')),outline,2.238,1.459)
                for s in [-1,1]:
                    for j in range(5):
                        t=j*.293
                        plank('887383',s*(2.201-.861*t),2.708+t,2.116,1.19,.336,1.387)
                    for y in [4.521,8.997]:
                        plank('c1a993',s*1.37,y,2.701,2.743,.223,.188)
                    lancet(s*1.458,6.943,2.682,1.035)
                relief('982637',[(-.784,8.842),(.784,8.842),(.784,5.688),(0,4.906),(-.784,5.688)],2.766,.054)
                art.crest(0,6.739,2.831,.853)
                for k in (-1,1):
                    beam(GILT,(k*.782,5.719,2.799),(0,4.906,2.799),.057)
                rod('8b5a2e',(-1,8.793,2.811),(1,8.793,2.811),.07)
        rod('5e4336',(0,12.5,0),(0,14.206,0),.059,n=6)
        polygon('c53634',(0,14.149,0),(1.147,14.046,.243),(1.863,14.176,.126),
                (1.347,13.844,.317),(1.85,13.536,.142),(.711,13.43,.144),(0,13.53,0))
    with asset("WardTower",75,35,STONE,.078):
        tower(3.885,7.164)
    ward_house()
    with study("KingRoad",.229,STONE):
        for s in [-1,1]:
            plank('6b6073',2.311*s,-5.806,0,.37,11.021,3.668)
            plank('867686',0,.381,1.659*s,4.993,.844,.418)
            plank('c19b86',0,.861,1.661*s,4.997,.15,.494,.021)
            for j in range(4):
                plank('998583',(j-1.5)*1.248,.327,1.661*s,1.224,.789,.444,.022)
            for i in range(11):
                a=i*pi/11+.006
                t=(i+1)*pi/11-.006
                relief(pick(GRANITE),[(r*cos(u),-2.462+r*sin(u)) for r,u in
                     [(2.146,a),(2.418,a),(2.418,t),(2.146,t)]],s*1.861,.16)
            for k in [-1,1]:
                plank('af9480',k*2.233,-2.323,s*1.728,.512,.318,.601,.038)
        plank('766274',0,-.27,0,4.996,.454,3.694)
        arc('a29085',0,-2.449,0,2.276,.353,3.721,0,pi)
        for i in range(7):
            for k in (-1,1):
                plank(pick(GRANITE),k*2.293,-2.974-i*.757,0,.407,.739,3.785,.021)
        for j in range(7):
            for i in range(3):
                plank(pick(GRANITE),(j-3)*.714,-.036,i-1,.701,.083,.977,.012)


def leaves(c,origin,size):
    # A branch carries small sprays with folded leaves along the silhouette.
    with at(*origin,scale=size):
        b.oval(rgb(c,.81),0,0,0,1.176,.352,.92,6,.22)
        for j in range(7):
            with at(yaw=2.4*j,roll=rand(-.336,.327)):
                a=V((0,rand(-.147,.167),.537))
                m=V((0,rand(.13,.493),1.028))
                for k in [-1,0,1]:
                    tip=V((k*.467,rand(-.263,.336),rand(1.13,1.712)))
                    sp=V((.207,.035,-k*.163))
                    side=a.lerp(tip,.536)
                    hue=rgb(c,rand(.88,1.31))
                    polygon(hue,a,side+sp,tip,m)
                    polygon(rgb(hue,.839),a,side-sp,tip,m)


def deepwood():
    with study("Ancient",.42,BARK) as surface:
        art.trunk([(0,-1.777,0,2.57),(.283,1.83,0,1.836),(-.091,4.931,-.013,1.525),
              (.576,9.414,0,1.366),(1.693,15.345,-.327,1.184),(.726,21.214,.36,.78)],22,3)
        for j in range(9):
            with at(yaw=tau*j/9,scale=rand(.917,1.072)):
                dist=rand(4.012,5.171)
                art.trunk([(-.208,-.861,dist,.162),(.091,.161,dist*.789,.467),
                    (-.116,.943,2.714,.711),(.123,1.81,1.962,.643),(.398,3.719,1.497,.471),
                    (-.111,6.918,1.299,.301),(.462,10.392,1.016,.138)],9,2)
                if j%3!=2:
                    with surface(art.LIME):
                        art.moss([(.036,.16,dist*.896,.044),(-.096,1.037,3.334,.282),
                             (.276,1.876,2.424,.344),(.343,3.37,1.826,.201),(.043,5.47,1.732,.041)],steps=3)
                if j%3==1:
                    with surface(art.LIME):
                        for i in range(3):
                            with at(.336*sin(i*3.449),2.72+i*.332,2.007-i*.117,roll=rand(-.19,.177)):
                                art.shelf(.424-.074*i)
        for j in range(4):
            with at(.911,18.954,.28,yaw=j*1.571):
                chain('5c4532',[(0,0,0),(.332,1.324,.921),(.124,3.28,2.206),(.38,4.393,2.981)],
                      [.632,.446,.317,.062],6)
                with surface(art.LIME):
                    leaves(pick(('366048','699237','426744')),(.354,4.191,2.782),1.984)
    with asset('CrownBough',77,-9,ao=.107):
        chain('684336',[(0,0,0),(.334,.343,1.148),(-.087,1.551,3.531),(.27,2.043,5.743),
              (-.143,1.937,6.915)],[.497,.422,.277,.134,.033],8)
        chain('817632',[(.13,.442,.903),(.176,1.131,1.93),(-.119,1.76,3.631),(.159,2.179,5.522)],
              [.159,.158,.123,.039],5)
        for j in range(4):
            s=(-1)**j
            z=2.24+.781*j
            tip=(s*(2.111-.142*j),1.65+j*.17,z+1.93)
            chain('674534',[(0,.82+.344*j,z),(s*1.22,1.711+.092*j,z+.786),tip],[.218,.111,.018],6)
            leaves(pick(('316554','42783d','5d8635','4b823e')),tip,1.2-.084*j)
        leaves('63903a',(-.114,2.133,6.088),1.162)
        leaves('668c33',(.329,2.357,4.137),1.361)
        for j in range(2):
            with at(-1.32 if j==0 else .44,1.834,3.433 if j==0 else 5.842):
                chain('48602d',[(0,0,0),(.072,-.623,.061),(-.114,-1.471,.127),(.13,-2.047,-.17)],
                      [.038,.034,.022,.006],5)
                for k in range(8):
                    leafblade('739835',(.046,-k*.157,.063),(((-1)**k)*.26,-k*.157-.212,.14),
                              .123,(0,0,1))
    with asset('GroveFir',87,-9,ao=.163):
        loft('654737',[(0,-1,0,1.037,.931),(.1,.627,.17,.562,.616),(-.294,6,0,.393,.384),
                        (.616,13,.291,.128,.16)],8,.12)
        for j in range(11):
            with at(yaw=j*2.39,y=3.87+j*.798,scale=1.054-j*.068):
                chain('634832',[(0,0,0),(0,.251,1.52),(.29,.517,3.12)],[.219,.113,.029],5)
                c=pick(('2a5945','337252','4e733b','4a763c'))
                for k in range(3):
                    loft(rgb(c,.82+k*.14),[(k-.85,.16,2.331,1.189,.973),(.31*k,.9,2.393,1.21,.942),
                         (0,1.45,1.81,.274,.25)],6,.223,shade=.187)



def landscaping():
    # A broken companion to the standing colonnades. Ground the debris at
    # several depths so fragments can sit among wildflowers on a sloping bank.
    with asset('HillFragments',84,17,STONE):
        for j in range(3):
            with at((j-1)*1.043,0,.26*j,yaw=rand(-.43,.42),roll=rand(-.221,.321)):
                plank(pick(MARBLE),0,-.416,0,1.261,1.377,1.262,.074)
                plank('aa967a',0,.256,0,1.161,.144,1.144,.019)
                for k in range(3-j):
                    plank(pick(MARBLE),0,.558+.473*k,0,.818,.467,.794,.038)
                for k in range(5):
                    x=rand(-.8,.85)
                    b.oval(pick(b.fern),x,.114,rand(.462,1.026),.313,.298,.36,5,.218)
    with asset("Cypress",85,29,ao=.094):
        rod('65432c',(0,-.714,0),(0,5.62,0),.266,.091,7)
        for i in range(5):
            r=1-.142*i
            loft(pick(('1d4b37','32503e','3a5645','305342')),
                 [(.081,.587+i*.867,0,r*.31,r*.37),(-.097,1.392+i*.876,0,r*.952,r),
                  (.118,3.257+i*.698,.112,r*.18,r*.16)],8,.201,shade=.247)
    with asset("WardWall",85,34,STONE):
        plank('756576',0,-.822,0,4.004,5.771,.919)
        for k in (-1,1):
            with at(yaw=0 if k>0 else pi):
                for i in range(4):
                    for j in range(4):
                        plank(pick(GRANITE),(j-1.5)*.995,i*.522+.221,.426,.987,.511,.217,.022)
                for y in [.233,1.982]:
                    plank('af9684',0,y,.442,4.013,.105,.311)
        for i in range(4):
            plank('847181',(i-1.5)*.991,2.284,0,.514,.462,.998,.022)
            plank('b39c87',(i-1.5)*.991,2.537,0,.582,.088,1.103,.011)



def build():
    b.group("10 · High roads and wildwood")
    wing_hill()
    escarpment()
    city()
    deepwood()
    landscaping()
