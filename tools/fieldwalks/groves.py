"""Valley trees. Model from the ground up in game metres, Y up, Z forward.

The old open-grown oak sends out low, winding arms. Its narrower neighbour
has lost an old leader. The small ridge oak and the evergreen forms share
the same masses at a lower density. See concepts/valley-oaks.jpg.
"""
from math import cos, sin, tau, pi
import build as b
from build import (V, at, rand, pick, rgb, polygon, chain, loft, leafblade, rod)
import silhouettes
from studies import BARK, LIME, study, trunk as carve_trunk


def trunk(points, sides, grooves):
    silhouettes.oak_line([p[:3] for p in points],[p[3] for p in points])
    carve_trunk(points,sides,grooves)


def twig(c,points,widths,n):
    silhouettes.oak_line(points,widths)
    chain(c,points,widths,n)


DARK=('214738','334a2b','314b37','405532')
COPPER=('a68e2e','bda12c','9c9427','b99028')
YOUNG=('eebd31','ead645','f8ce46','e4bc35','e9d55a')
MIDDLE=('849125','718329','89a033','96a02d','a2a334','9ca33d')
COOL=('4e712f','65713b','3f6835','537638')


def scallop(origin, radius, lit, detail=8):
    # The tips have curved, folded edges. Each has a dark central underside
    # and a pale, broken rim that reads as a group of yellow leaves.
    c=pick(COOL if lit<.32 else MIDDLE if lit<.78 else COPPER)
    n=7 if detail else 6
    with at(*origin, yaw=rand(0,tau), scale=radius):
        b.lookup.clear()
        points=[rand(.71,1.173) for _ in range(n)]
        tip=[rand(-.173,.177) for _ in points]
        low=V((-.14,-.394,.127))
        high=V((.15,rand(.37,.546),-.073))
        for j,(r,h) in enumerate(((.853,-.14),(1,.09),(.674,.32))):
            a=.21*(j-1)
            row=[V((sin(tau*i/n+a)*r*q+.08*j,h+tip[i],cos(tau*i/n+a)*q*r*.818))
                 for i,q in enumerate(points)]
            if j==0:
                for i,u in enumerate(row):
                    polygon(pick(DARK),u,row[i-1],low)
            else:
                for i,u in enumerate(row):
                    color=rgb(c,rand(.77,1.26)*(.51+.259*j))
                    polygon(color,last[i-1],last[i],u)
                    polygon(rgb(color,rand(.93,1.197)),last[i-1],u,row[i-1])
            if j==0:lower=row
            if j==1:rim=row
            last=row
        for i,u in enumerate(row):
            polygon(pick(YOUNG if lit>.748 else MIDDLE),row[i-1],u,high)
        for i in range(detail):
            p=rim[i%n] if i<n else row[(i+2)%n]
            yaw=tau*(i+.1)/n
            across=V((cos(yaw),rand(-.29,.29),-sin(yaw)))
            out=V((sin(yaw),rand(-.82,.38),cos(yaw)))
            color=pick(YOUNG if lit+rand(-.23,.29)>.784 else MIDDLE if lit>.31 else COOL)
            # A compact tuft with a soft bevel and tips on both sides.
            for k in (-1,1):
                a=p-out*.237
                e=p+out*rand(.217,.426)+across*k*.198
                m=a.lerp(e,.68)+V((0,.091,.012))
                l=m+across*.13
                d=m-across*.137
                polygon(rgb(color,.91),a,l,m)
                polygon(rgb(color,1.09),a,m,d)
                polygon(rgb(color,1.21),m,l,e,out*.041+e-across*.079)
                polygon(color,m,e,d)
        if detail>3:
            # Small folded sprays break up the lower surface seen from
            # directly under the arm. Give the outer ribs a sunlit edge.
            with b.variation('Lobes '+str(len(b.faces))):
                for i in range(1,n,2):
                    a=tau*i/n
                    p=lower[i]
                    right=V((cos(a),.08,-sin(a)))
                    out=V((sin(a),-.516,cos(a)))
                    c=pick(COOL if lit<.53 else MIDDLE)
                    q=p+out*rand(.136,.31)-V((0,rand(.05,.17),0))
                    rim=[q+right*.206,q+out*.214,q-right*.229,q-out*.206]
                    for j,v in enumerate(rim):
                        polygon(rgb(c,.794+.079*j),p+V((0,.166,0)),rim[j-1],v)
                        polygon(rgb(c,.486+.053*j),q-V((0,.203,0)),v,rim[j-1])
                    for j in range(3):
                        v=rim[j]
                        m=v+out*.122+right*(j-1)*.178
                        m.y-=.151
                        polygon(rgb(c,1.261),q,m+right*.082,v)
                        polygon(c,v,m-right*.062,q)


def tuft(surface,p,r,aspect,sparse=False):
    # Separate leaf masses hang on the end of one visible fork.
    silhouettes.oak_tip(p,r,aspect)
    with surface(LIME):
        if sparse:
            scallop(p,r,aspect,3)
            return
        scallop(p,r*.91,aspect*.87,8)
        phase=rand(0,tau)
        for j in range(4):
            yaw=phase+j*2.39
            w=r*(.74-.103*j)
            m=p+V((sin(yaw)*w,(.226*j-.27)*r,cos(yaw)*w))
            scallop(m,(.611-.036*j)*r,aspect+.1*j-.198,7)


def rootstock(large):
    # The ribs continue off the shaft, along the ground and finally below grade.
    for j in range(7 if large else 5):
        with at(yaw=j*2.39+.061,scale=rand(.767,1.13) if large else rand(.634,.951)):
            end=rand(1.391,2.073)
            branch=[(.031,rand(.826,1.231),.119,.243),(-.012,.536,.45,.273),
                    (.23,.247,.849,.182),(.199,.091,1.277,.121),(.43,-.361,end,.066)]
            trunk(branch,8,2)
            chain('604131',[(.184,.29,.744),(.433,.097,1.069),(.952,-.082,1.363)],
                  [.138,.11,.016],6)
            if j%2==1:
                for i in range(3):
                    a=i*.194
                    loft(pick(COOL),[(a,.057,.665,.211,.321),
                          (a,.199-.042*i,.613,.306,.287),(a+.064,.362-.059*i,.614,.112,.167)],6,.18)


def bough(surface,line,endpoints,radius,maturity):
    # Each subsidiary twig grows from a real crotch on the parent limb.
    trunk(line,8 if line[0][3]<.25 else 10,2)
    for k,(index,x,y,z,width) in enumerate(endpoints):
        p=V(line[index][:3])
        q=V((x,y,z))
        d=(q-p).normalized()
        v=V((-d.z,.125,d.x)).normalized()
        m=p.lerp(q,.43)+v*(.277*(-1)**k)
        m.y+=.16
        hinge=m.lerp(q,.47)
        hinge.y-=.107
        twig(pick(('70452a','613829','634331')),[p,m,hinge,q],
              [width,width*.757,width*.521,.024],6)
        tip=q+v*rand(.421,.797)+d*.192
        tip.y+=.139
        chain('64402d',[hinge,tip.lerp(hinge,.47)+V((0,.137,0)),tip],[.047,.031,.013],5)
        tuft(surface,q,radius*(.73 if k else .88),maturity+rand(-.17,.089))
    tuft(surface,V(line[-1][:3]),radius,maturity+.109)


def valley_oak():
    with study("WindOak",.383,BARK) as surface:
        trunk([(0,-.896,0,.91),(.089,.207,.04,.706),(-.16,.693,.012,.629),
               (-.459,1.281,-.171,.566),(-.362,1.852,.011,.526),
               (.192,2.454,.088,.407),(.578,3.019,-.099,.356),
               (1.126,3.421,.036,.237),(1.748,4.432,.263,.098)],16,4)
        rootstock(True)
        # Long outstretched primary on the right, with an underslung curled tip.
        bough(surface,[(-.454,1.498,-.171,.41),(.228,1.921,.33,.352),(1.121,2.213,.435,.301),
               (1.91,2.783,.221,.214),(2.587,2.757,.273,.181),
               (3.061,3.238,.446,.113),(3.812,3.671,.244,.034)],
              [(3,2.316,3.612,.844,.163),(4,4.338,2.799,.852,.114)],1.048,.685)
        bough(surface,[(-.244,1.141,-.125,.32),(-.896,1.927,-.22,.291),(-1.525,2.126,-.116,.259),
               (-2.302,2.837,.217,.177),(-2.87,2.857,.532,.132),(-3.463,3.266,.733,.049)],
              [(2,-2.561,2.443,.926,.15),(3,-2.633,3.831,-.045,.158)],1.21,.641)
        bough(surface,[(.239,2.609,.029,.297),(-.446,3.324,-.389,.247),(-1.14,3.613,-.481,.166),
               (-1.077,4.326,-.513,.121),(-1.529,4.833,-.871,.063)],
              [(2,-2.313,4.202,-1.621,.122),(3,-.08,4.877,-.889,.108)],1.173,.884)
        bough(surface,[(.564,2.994,-.096,.226),(1.346,3.672,-.214,.172),
               (1.446,4.358,-.084,.108),(1.921,4.963,.107,.041)],
              [(2,2.686,4.204,-1.083,.113),(1,1.677,4.086,1.31,.102)],1.132,1.025)
        # Separate depth planes keep a legible silhouette from the side.
        for j in range(4):
            k=1 if j<2 else -1
            s=(-1)**j
            y=1.723+.32*j
            with at(-.367+.174*j,y,.07,yaw=k*pi*.5-.486*s):
                d=rand(2.489,3.337)
                bough(surface,[(0,0,0,.217),(.753,.412,.101,.19),
                     (1.269,.52,-.274,.136),(1.993,.946,-.235,.106),
                     (d,1.273,.186,.032)],[(2,d-.78,1.539,-1.125,.109)],1.217,.439+.139*j)
        # Fork broken off at the trunk and a little fresh growth.
        chain('57392a',[(-.03,.878,.176),(-.761,1.529,1.018),(-1.48,1.751,1.081)],
              [.27,.172,.074],8)
        chain('62412b',[(-1.348,1.681,1.06),(-1.586,1.926,1.263),(-1.825,2.11,1.231)],
              [.061,.037,.011],5)
        with surface(LIME):scallop(V((-1.818,2.095,1.291)),.391,.412,6)


def orchard_oak():
    with study("WaysideOak",.271,BARK) as surface:
        trunk([(0,-.711,0,.62),(.12,.21,0,.463),(.269,1.276,.097,.378),
               (.629,1.855,.051,.372),(1.373,2.122,.016,.329),
               (1.653,2.682,-.092,.288),(1.081,3.296,-.048,.238),
               (.382,3.872,0,.172),(.307,4.446,.293,.123),(.741,5.352,.166,.054)],13,3)
        rootstock(False)
        bough(surface,[(1.501,2.326,0,.219),(1.626,3.185,.198,.189),(2.182,3.52,.118,.123),
               (2.869,3.446,.34,.094),(3.324,3.681,.32,.034)],
              [(2,2.722,4.411,-.337,.077),(3,3.463,3.056,1.033,.061)],.897,.754)
        bough(surface,[(.629,3.687,.016,.156),(-.013,3.711,.169,.138),(-.343,4.071,.462,.119),
               (-1.011,4.218,.584,.073),(-1.498,4.686,.723,.025)],
              [(2,-.837,4.956,-.124,.077)],.863,.964)
        for j in range(4):
            p=(1.433,2.401,0) if j==0 else (.651,3.632,.027) if j==1 else (.276,4.483,.289)
            with at(*p,yaw=(-.93,1.816,.456,-2.27)[j]):
                bough(surface,[(0,0,0,.133),(.633,.216,.04,.112),(.876,.678,-.036,.079),
                      (1.387,.683,.09,.05),(1.987,.947,0,.021)],
                      [(2,1.559,1.126,-.774,.061)],.912,.437+j*.173)
        tuft(surface,V((.617,5.323,.193)),1.069,.932)
        chain('503026',[(.574,1.816,.09),(1.561,1.954,.591),(1.766,2.074,.796)],
              [.11,.048,.014],6)
        with surface(LIME):scallop(V((1.746,2.091,.768)),.327,.831,5)


def hill_oak():
    with study("HillOak",.193,BARK) as surface:
        twig('70442d',[(.1,-.97,.016),(-.14,.36,0),(.157,1.124,.027),
               (.568,1.58,.108),(.132,2.257,-.143),(-.416,3.181,.044),(-.864,3.871,.153)],
              [.682,.489,.348,.331,.277,.163,.043],8)
        for i in range(9):
            y=1.433+i*.236
            d=rand(1.673,2.531)*(1 if i<6 else .574)
            with at(.57-.169*i,y,0,yaw=2.39*i+.156):
                twig('68422f',[(0,0,0),(.461,.502,0),(d*.71,.606,.194),(d,1.139,-.047)],
                      [.211,.162,.083,.037],5)
                twig('704130',[(d*.71,.606,.194),(d*.917,.848,.614),(d*.874,1.11,1.06)],
                      [.084,.061,.026],5)
                tuft(surface,V((d,1.273,.06)),rand(.922,1.391),.34+i*.09,True)
                tuft(surface,V((d*.87,1.107,1.05)),.741,.313+i*.083,True)
        tuft(surface,V((-.72,4.591,.13)),1.392,.912,True)


def spire(surface, p, w, h, color, n):
    # A broken spiral of tips, each with a lit upper seam and a dark pocket.
    with surface(LIME),at(*p):
        b.lookup.clear()
        for j,(rise,r) in enumerate(((0,.3),(.22,.923),(.46,.912),(.71,.492),(1,.091))):
            row=[]
            for i in range(n):
                t=i*tau/n+.219*j
                a=w*r*rand(.726,1.176)
                q=V((a*sin(t)+rise*w*.289, h*(rise+rand(-.064,.057)), a*cos(t)))
                row.append(q)
            if j:
                for i,u in enumerate(row):
                    tint=rgb(color,rand(.786,1.114)*(.586+.173*j))
                    polygon(tint,last[i-1],last[i],u)
                    polygon(rgb(tint,1.14),u,row[i-1],last[i-1])
                    if j in (2,3) and i%2==0:
                        v=last[i].lerp(u,.31)
                        r=V((v.x*.476,.214*h,v.z*.472))
                        leafblade(rgb(tint,1.167),v-r*.131,v+r,w*.173,
                                  side=(v.z,.061,-v.x))
            else:polygon(rgb(color,.591),*reversed(row))
            last=row
        polygon(rgb(color,1.407),*row)


def evergreens():
    with study("Cypress",.131,BARK) as surface:
        trunk([(0,-.644,0,.273),(-.071,.348,.03,.212),(.014,1.08,-.04,.148),
               (.053,3.257,-.088,.094),(-.049,5.721,.012,.043)],8,2)
        spire(surface,(0,.672,-.06),.813,5.146,'2f5342',9)
        for i in range(19):
            with at(yaw=i*2.39):
                c=pick(('285847','345d43','387054','3a634d','346045'))
                r=.476-.018*i
                h=1.974-.046*i
                spire(surface,(0,.837+.221*i,r*1.039),r*1.267,h,c,6)
    with study("GroveFir",.153,BARK) as surface:
        chain('614436',[(0,-1.561,0),(.235,.681,.138),(-.207,5.656,.134),(.314,9.573,0),(.264,13,0)],
              [.994,.633,.449,.25,.043],9)
        for i in range(22):
            y=3.271+.401*i
            with at(.283*cos(y*.582),y,.087,yaw=i*2.39,scale=1.147-i*.037):
                chain('59412b',[(0,.016,0),(.117,.324,1.174),(.197,.369,1.937),(.019,.748,3.166)],
                      [.217,.144,.082,.026],5)
                for k in (-1,1):
                    color=pick(('215340','285040','346a44','426643','3a673b'))
                    with surface(LIME):
                        loft(color,[(.79*k,-.243,2.273,.276,.411),(.499*k,.24,2.26,.846,1.292),
                             (.206*k,.814,2.241,.793,1.011),(.129*k,1.091,1.868,.181,.364)],6,.217,shade=.177)
                        for j in range(6):
                            z=1.176+j*.392
                            leafblade(rgb(color,rand(.71,1.29)),(.17*k,.641,z),
                                  (k*(1.34-j*.121),-.374+rand(-.196,.361),z+.613),.397,side=(0,0,1))
        spire(surface,(.157,11.31,0),.663,2.146,'40724b',6)


def build():
    valley_oak()
    orchard_oak()
    hill_oak()
    evergreens()
