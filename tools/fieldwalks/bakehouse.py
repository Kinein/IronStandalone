"""The Bellhaven bakers. The arcade passes right through the building.
The existing ground, floorboards, steps, oven and work tables stay in game
coordinates. +Z is the market front, grade is zero and the sill is recessed.
"""
from math import cos, sin, tau, pi, atan2, hypot, sqrt
import build as b
from build import (V, at, plank, loft, oval, beam, rod, relief, chain, diamond,
                   join, polygon, leafblade, rand, pick, rgb)
from horizons import hewn, asset
from studies import WOOD, STONE, LIME, arc
from waymarks import OAK, DARK, BRASS, GOLD, LIGHT, IRON, ASH, SLATE, roof_course
from horology import GLASS, CAP

TRIM='54322a'
WALNUT='6e402a'
TILE=('4a507a','544d6c','534c77','696182','404866','586083','5f5674')
CRUST=('b96022','c67229','dd8327','be5822','d87929')
BRICK=('a85540','a55943','985044','b66b4c','974b3d')


def batard(sign=False):
    # Three slant cuts on the near face. The dark scored crust has an
    # exposed, lighter rim on just one side of each cut.
    oval(GOLD if sign else pick(CRUST),0,0,0,.427,.291,.246,12 if sign else 9,.043)
    for i in (-1,0,1):
        cx=.157*i
        points=[]
        for j in range(6):
            q=j/5
            x=cx+.112*(q-.5)
            y=.039+.191*q-.044*abs(i)
            z=.246*sqrt(max(.025,1-(x/.427)**2-(y/.291)**2))+.012
            points.append(V((x,y,z)))
        for p,q in zip(points,points[1:]):
            polygon('813c18',p,p+V((.042,-.011,.002)),q+V((.034,-.012,0)),q)
            polygon('ffe2a0' if sign else 'f2ae54',p,p+V((-.017,.003,.012)),q+V((-.02,.003,.012)),q)


def loaf_badge():
    # Matched relief on the shop and on the swinging roadside sign.
    batard(True)
    for s in (-1,1):
        for i in range(3):
            y=(1-i)*.112
            p=V((.302*s,y-.055,.014))
            q=V((s*(.811-.083*i),.478-.192*i,.018))
            m=p.lerp(q,.69)-V((s*.036,.046,0))
            outline=[p,p.lerp(m,.61)+V((.013*s,.094,0)),q,m-V((0,.086,0)),p-V((0,.07,0))]
            relief(BRASS,[(a.x,a.y) for a in outline],-.021,.093)
            for k in (1,-1):
                u=m+V((.01*s,.014,.101*k))
                for j,v in enumerate(outline):
                    polygon((GOLD,LIGHT,GOLD,'bf6923','e09232')[j],v,u,outline[j-1])
        for i in range(3):
            leafblade(LIGHT,(.302*s,-.073,.17),((.431+.069*i)*s,.241-.144*i,.093),.057,
                      (.32*s,-.52,.41),(.017,-.053,.023))


def sign():
    with asset("LoafSign",244,-98,WOOD,.062):
        # The origin sits at the upper pivots. Alternate the iron links.
        for s in (-1,1):
            for i in range(6):
                with at(.332*s,-.042-i*.072,0,yaw=(i%2)*pi/2):
                    b.ring(GOLD if i==0 else BRASS,0,0,0,.052,.013,6)
            rod(BRASS,(s*.332,-.411,0),(s*.261,-.642,0),.021,n=5)
        with at(y=-.794):
            loaf_badge()
        with at(y=-.794,yaw=pi):
            for i in (-1,0,1):
                with at(.144*i,.111,.227,roll=-.34):
                    oval('ae4e18',0,0,0,.023,.106,.019,5)
    with asset("BreadBracket",247,-98,WOOD,.034):
        plank(WALNUT,0,-.489,0,.182,1.437,.19,.021)
        for h in (.009,-.831,-1.147):
            plank(BRASS,0,h,0,.203,.091,.234)
            diamond(GOLD,0,h,.138,.049)
        rod(BRASS,(-.119,0,0),(1.926,0,0),.04,.046,9)
        rod(GOLD,(1.912,0,0),(2.134,0,0),.094,.008,6)
        for x in (.189,.896,1.547,1.784):
            rod(GOLD,(x-.045,0,0),(x+.045,0,0),.078,n=7)
        arc(BRASS,.701,-.716,0,.641,.056,.076,.52*pi,pi,12)
        for k,x in enumerate((.439,1.347)):
            arc(GOLD,x,.183,0,.167,.031,.064,-.237*pi if k else .401*pi,pi*1.624,12)
        chain(GOLD,[(.087,-.121,.019),(.318,.19,.038),(.587,.267,.015),
                    (.885,.173,.013),(1.16,.14,.012),(1.348,.231,.011)],
              [.043,.033,.036,.034,.027,.014],6)


def reed_basket(width,h):
    loft('a8662d',[(0,0,0,width*.823,.19),(0,h,0,width,.254)],10)
    for i in range(6):
        w=width*(.86+.038*i)
        y=h*(.168*i+.059)
        loft('b5702b' if i%2 else 'dda356',[(0,y,0,w,.213+.011*i),(0,y+.024,0,w,.214+.011*i)],10)
    for i in range(9):
        a=pi*i/8
        rod('80401d',(.842*width*cos(a),0,.198*sin(a)),(1.05*width*cos(a),h,.276*sin(a)),.014,n=4)


def display():
    with asset("BreadWindow",242,-103,WOOD,.132) as surface:
        plank('513026',0,1.881,0,2.77,1.872,.184)
        plank(GLASS,0,1.862,.117,2.577,1.639,.073)
        for x in (-1.354,-.449,.449,1.354):
            plank(TRIM,x,1.848,.214,.105,1.826,.176,.009)
        # Cut each diagonal at the glazing bars.
        for s in (-1,1):
            for j in range(10):
                a=-1.342+j*.31
                z=.169+(s+1)*.008
                for i in range(2):
                    y=2.598-.725*i
                    x0=max(a,-1.285)
                    x1=min(a+.483,1.285)
                    if x0>=x1:continue
                    y0=y-(x0-a)*1.5 if s>0 else y-.725+(x0-a)*1.501
                    beam('623921',(x0,y0,z),(x1,y0-(x1-x0)*1.5*s,z),.026)
        for x in (-1.336,1.336):
            plank(TRIM,x,.685,.256,.173,.844,.311,.018)
            beam(WALNUT,(x,.537,.195),(x,.913,.674),.146)
        plank(TRIM,0,.843,.365,3.151,.18,.826,.018)
        plank('a96838',0,.933,.396,3.165,.046,.855,.011)
        plank('7e3e1e',0,.799,.802,3.131,.046,.038)
        with at(-.862,.969,.456):
            reed_basket(.421,.218)
            for j in range(5):
                x=(j%3-1)*.27+(j//3)*.131
                with at(x,.265+.183*(j//3),rand(.047,.079),yaw=.369*j-.587,scale=.419):
                    batard()
        with at(.066,.961,.416):
            reed_basket(.341,.332)
            for i in range(6):
                with at((i-2.5)*.084,.53+.111*sin(i*.713),rand(-.083,.116),roll=(2.5-i)*.137):
                    oval(pick(CRUST),0,0,0,.079,.463,.086,6)
                    for j in range(3):
                        with at(0,.01+j*.118,.082,roll=.631):
                            oval('f3bf68',0,0,0,.063,.017,.016,5)
        for j in range(4):
            with at(.697+(j%2)*.38,.127+1+.219*(j//2),.49-.122*(j//2),yaw=.313*j-.467,roll=.131*j,scale=.583):
                batard()
        # Dipped scallops at the lower edge of the awning. The dark return
        # underneath each stripe reads at the height of the player’s eyes.
        for x in (-1.427,1.427):
            beam('573431',(x,1.952,.153),(x,2.565,.916),.081)
            rod(BRASS,(x,2.37,1),(x,2.714,1),.024,n=6)
            diamond(GOLD,x,2.301,1,.088)
        plank(TRIM,0,2.981,.048,3.184,.224,.198,.02)
        with surface(LIME):
            for j in range(7):
                x=(j-3)*.438
                c='932337' if j%2==0 else 'ffe2a1'
                with at(x,2.794,.564,pitch=.396):
                    plank(c,0,0,0,.439,.052,1.171)
                relief(c,[(x-.22,2.593),(x+.22,2.593),(x+.22,2.467),
                          (x+.129,2.381),(x-.127,2.381),(x-.22,2.464)],1.091,.06)
                arc('d69a43',x,2.582,1.125,.214,.019,.027,pi,2*pi,6)



def slate_roof(half,run,y,rise,cols,rows,trim=True):
    """The main ridge runs along X. Each slope consists of pitched courses."""
    angle=atan2(rise,run)
    for s in (-1,1):
        with at(yaw=pi if s<0 else 0):
            with at(0,y+.5*rise,run*.5,pitch=angle):
                plank('443342',0,-.071,0,2*half,.231,hypot(run,rise))
            def vertex(u,v):
                return V((u,y+rise*(1-v)+.134*(u/half)**6,run*v))
            for j in range(rows):
                a=(j-.088)/rows
                e=(j+1.141)/rows
                for k in range(cols+(j%2)):
                    x=-half+2*half*(k-.5*(j%2))/cols
                    u=max(-half,x)
                    w=min(x+2*half/cols,half)
                    top=V((0,.109+.035*rand(-.8,1),0))
                    toe=V((0,.141+.041*rand(-.8,1),0))
                    roof_course(vertex(u,a)+top,vertex(w,a)+top,vertex(w,e)+toe,vertex(u,e)+toe,pick(TILE),.086)
            plank('533228',0,y-.075,run,half*2+.167,.237,.241,.021)
            for k in (-1,1):
                u=k*half
                beam(WALNUT,(u,y+.119,run+.117),(u,y+rise+.137,-.011),.244)
                beam('ae7336',(u,y+.236,run+.146),(u,y+rise+.253,-.011),.053)
                if trim:
                    p=[(u,y+.184,run-.721),(u,y+.175,run-.292),(u,y+.294,run+.116),
                       (u,y+.563,run+.328),(u,y+.826,run+.43)]
                    chain(BRASS,p,[.093,.097,.119,.067,.028],7)
                    diamond(GOLD,u,y+.817,run+.43,.127)
    for j in range(cols):
        x=half*2*((j+.5)/cols-.5)
        plank(pick(('a15639','90523e','ac6345')),x,y+rise+.238,0,half*2/cols-.018,.191,.343,.017)


def bakehouse():
    with asset("Bakehouse",244,-117,WOOD,.196) as surface:
        with surface(STONE):
            slate_roof(6.474,7.166,4.369,3.588,17,11)
            for x in (-3.377,3.722):
                with at(x,6.016,-.71):
                    for j in range(8):
                        for s in (-1,1):
                            with at(yaw=j*pi/2):
                                plank(pick(BRICK),s*.21,.172+.321*j,0,.409,.312,.794,.026)
                    plank('96645b',0,2.553,0,1.027,.239,1.024,.029)
                    for i in (-1,1):
                        rod('a44928',(.221*i,2.667,0),(.221*i,3.089,0),.193,.146,8)
                        rod('bb623a',(.221*i,3.069,0),(.221*i,3.19,0),.185,n=8)
                        rod('542e2f',(.221*i,3.181,0),(.221*i,3.196,0),.126,n=8)
        for k in (-1,1):
            # Each gable end is fully closed down to the old loft.
            with at(yaw=k*pi/2),at(z=6.01):
                with surface(LIME):
                    plank('ddb186',0,1.799,0,13.314,5.057,.132)
                    relief('d8aa86',[(-6.679,4.302),(0,7.853),(6.679,4.302)],0,.163)
                with surface(STONE):
                    plank('9e827a',0,-.202,.05,13.49,1.312,.226)
                for j in range(-2,3):
                    x=2.673*j
                    h=7.653-abs(x)*.536
                    plank(WALNUT,x,h*.498,.091,.189,h,.208)
                    for s in (-1,1):
                        beam(TRIM,(x,3.279,.199),(x+s*.761,4.018,.199),.151)
                for h in (.442,3.992,4.224):
                    plank(TRIM,0,h,.091,13.413,.134,.211)
                for j in (-1,1):
                    for x in (1.317,4.11):
                        with at(x*j,1.997,.222):
                            plank('3e2427',0,0,0,1.431,1.964,.163)
                            plank(GLASS,0,0,.124,1.189,1.743,.104)
                            for u in (-.57,0,.57):
                                plank(WALNUT,u,0,.177,.096,1.829,.105)
                            for y in (-.347,.253):
                                plank(TRIM,0,y,.181,1.203,.053,.101)
                            plank(WALNUT,0,-1.041,.117,1.656,.18,.469)
                    beam(TRIM,(.231*j,4.247,.097),(2.162*j,6.408,.097),.153)
        # Both ends of the passage have a complete shopfront. The shelves,
        # bracket and lamp hinges are separate instances in the game.
        for back in (False,True):
            with at(yaw=pi*back),at(z=6.719):
                with surface(LIME):
                    for s in (-1,1):
                        plank('e7b783',3.688*s,1.967,.014,4.627,4.891,.136)
                    plank('e3b07b',0,3.609,.014,3.197,1.394,.138)
                with surface(STONE):
                    for s in (-1,1):
                        for j in range(6):
                            plank(pick(ASH),s*(1.807+j*.766),-.211,.087,.758,1.128,.221,.024)
                        for j in range(6):
                            plank(pick(CAP),s*1.442,j*.428-.347,.144,.358,.421,.423,.021)
                        plank('d8aa89',s*1.451,1.836,.121,.442,.259,.553,.027)
                    # Elliptical stone arch over the existing round timber lining.
                    for j in range(13):
                        def p(idx,scale):
                            t=pi*idx/13
                            return cos(t)*1.272*scale,1.85+1.016*sin(t)*scale
                        high=1.417 if j==6 else 1.316
                        with at(z=.159):
                            hewn(pick(CAP),[p(j+.023,1),p(j+.021,high),
                                           p(j+.98,high),p(j+.978,1)],.496,.021)
                for h in (3.324,4.118,4.301):
                    plank(TRIM,0,h,.159,12.363,.171,.264,.017)
                for s in (-1,1):
                    for x in (1.869,5.898):
                        plank(WALNUT,s*x,1.924,.157,.29,4.438,.337,.021)
                        for h in (.418,3.279,3.874):
                            plank('864720',s*x,h,.139,.366,.138,.42,.017)
                    for x in (2.12,3.131,4.694,5.414):
                        beam(WALNUT,(x*s,3.415,.214),((x+.478)*s,4.017,.214),.144)
                    beam('784222',(1.831*s,2.667,.246),(1.376*s,3.309,.246),.177)
                    rod(GOLD,(s*1.858,.523,.371),(s*1.858,1.319,.371),.017,n=6)
                    for j in range(3):
                        h=.767+j*.183
                        for q in (-1,1):
                            leafblade(GOLD,(s*1.858,h,.375),(s*1.858+.108*q,h+.196,.387),
                                      .04,(-q,.331,.164))
                # Central dormer returns all the way into the roof plane.
                with surface(LIME):
                    relief('e6b486',[(-1.984,4.166),(1.984,4.166),(0,6.318)],-1.719,4.158)
                with at(0,0,-1.398,yaw=pi/2),surface(STONE):
                    slate_roof(2.382,2.239,4.093,2.339,8,6,False)
                for s in (-1,1):
                    beam(TRIM,(s*2.045,4.186,.817),(0,6.458,.817),.211)
                    plank(WALNUT,.816*s,4.893,.52,.163,1.507,.296)
                    plank(WALNUT,s*1.952,3.727,.408,.213,.873,.82)
                plank(TRIM,0,4.126,.493,4.191,.264,.723)
                plank(WALNUT,0,3.951,.491,4.051,.147,.791)
                plank(GLASS,0,4.751,.497,1.574,1.191,.173)
                arc(TRIM,0,5.087,.646,.717,.161,.161,0,pi)
                relief(GLASS,[(.701*cos(j*pi/10),5.097+.681*sin(j*pi/10)) for j in range(11)],.565,.084)
                for j in range(-2,3):
                    x=j*.268
                    for s in (-1,1):
                        beam(TRIM,(x,4.29,.643),(x+.391*s,4.928,.643),.046)
                        beam(TRIM,(x+.391*s,4.928,.643),(x,5.427,.643),.046)
                plank(TRIM,0,4.971,.646,.078,1.693,.103)
                with at(0,3.902,1.003,scale=1.187):
                    loaf_badge()
                diamond(GOLD,0,6.606,1.032,.137)


def build():
    b.group("20 · Bakers’ Row")
    bakehouse()
    display()
    sign()
