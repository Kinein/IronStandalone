"""Aldmere · Greenhollow. Run in Blender 5.3 with the western workshop.

Author in metres, +Z towards the visitor, +Y up. The mill and its rotor
are separate assets. Compare the grain door to a 1.8 metre visitor.
"""
import sys
from pathlib import Path
here = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(here), str(here.parents[1] / 'fieldwalks')]
from craft import (b, bpy, bmesh, V, PROJECT, HOLLOW, assets, asset, prepare,
                   at, strip, beam, loft, lathe, hoop, pin, ridge, plank, oval, rod,
                   relief, finish, cable, lamp, rgb, pick, rand, TIMBER, BOARDS, CLAY,
                   SLATES, GOLD, CREAM, DARK, IRON, WOOD, STONE, LIME, BRONZE)
from compose import studio, camera, save
from math import sin, cos, pi, tau, sqrt, atan2
import catalogue, frames, studies, rest

mode, version = sys.argv[sys.argv.index('--') + 1:]
out = PROJECT / 'local-specs' / 'greenhollow-field' / version
out.mkdir(exist_ok=True, parents=True)
catalogue.REVIEWS = out
study = mode == 'study'
blue = ('316179', '345568', '287388', '397789')
straw = ('ecc575', 'e2ae56', 'c38843', 'd79746')
mortar = ('8d8180', 'bcb29c', 'a29484', 'ae9b8a', '94867c')
hub = (0, 10.36, 4.68)


def mill():
    with asset('Grist mill', HOLLOW, 'Anchor on the threshold. The windshaft turns at (0, 10.36, 4.68).'):
        with finish(STONE):
            lathe('79716e', 0, 0, [(-1.9, 3.78), (.31, 3.67), (3.27, 3.15)], 12, pi/12)
        with finish(LIME):
            lathe('ffe6b7', 0, 0, [(3.12, 3.18), (8.53, 2.48)], 12, pi/12)
        lathe('5e3630', 0, 0, [(8.28, 2.52), (8.67, 3.02), (10.61, 2.91)], 12, pi/12)
        lathe('9c4127', 0, 0, [(10.45, 3.68), (10.75, 3.47), (12.52, 1.07), (13.94, .16)], 12, pi/12)
        plank('523125', 0, 1.15, 3.49, 1.77, 2.64, .29)
        rod('784630', (0, 10.36, 2.31), hub, .43, .335, 12)
        for i in range(12):
            with at(yaw=i*tau/12):
                if i not in (0,1,11):
                    plank('75432c', 0, 3.36, 3.33, 2.435, .22, 2.34)
                if i%2:
                    with finish(STONE):
                        loft('a49b88',[(0,-1.83,3.725,.59,.79),(0,1.31,3.487,.48,.693),
                             (0,2.52,3.12,.376,.38)],4,phase=pi/4)
        if not study:
            fittings()


def rotor():
    with asset('Windshaft', HOLLOW, 'The spindle is the origin. Turn around local Z in game, local −Y in Blender.'):
        with finish(surface='iron'):
            rod('603b2a', (0,0,-.52), (0,0,.49), .66, .513, 12)
            rod('d79345', (0,0,.48), (0,0,.57), .47, .441, 12)
            rod(IRON,(0,0,.46),(0,0,.64),.134,.109,8)
        for i in range(4):
            with at(roll=i*pi*.5):
                rod('8d4528', (0,.18,0), (0,8.52,0), .244, .094, 6)
                with finish(LIME,'linen'):
                    grid=[]
                    for k in range(13):
                        s=k/12
                        x=1.09+.685*s
                        grid.append([(.06+x*j/5,1.96+s*6.395,.084+.41*sin(j*pi/5)*sin(.15+s*2.83)-j*.043)
                                     for j in range(6)])
                    strip(lambda k,j:'346882' if k in (2,11) else 'fff0ca',grid,(0,0,-.052))
                if not study:
                    spars(grid)


def ruin():
    with asset('Breached watch', HOLLOW, 'An abandoned watch. Preserve the three-metre opening between the piers.',STONE):
        for s,h in [(-1,5.3),(1,8.2)]:
            x=s*2.59
            plank('847770',x,(h-1.42)/2,0,2.06,h+1.42,2.83,.08)
            if s==1:
                plank('9e9385',x,8.29,0,2.56,.54,3.41,.07)
            if not study:
                pier(s,x,h)
        for i in range(11):
            a=pi*(i+.504)/11
            with at(1.921*cos(a),2.18+1.921*sin(a),0,roll=a):
                plank('b4a694',0,0,0,.806,.562,2.76,.032)
        if not study:
            arch()


def loft_barn():
    with asset('Apple loft',HOLLOW,'The open bay faces the lane. Twin doors and loading beam on the loft.'):
        for x in (-3.19,3.19):
            for z in (-2.28,0,2.28):
                plank('794123',x,1.06,z,.27,4.24,.27,.03)
        plank(DARK,0,3.07,0,7,.28,5.36)
        with finish(LIME):
            plank('f5d490',0,3.987,0,6.69,1.794,4.94)
        if not study:
            barn_wall()
        else:
            for s in (-1,1):
                ridge((0,7.36,0),(4.33*s,4.57,0),.34,6.41,'883926')


def fittings():
    # Mortared tapered plinth with a battered stone collar and arched entry.
    with finish(STONE):
        lathe('a99a84',0,0,[(-1.6,3.98),(.15,3.97),(.39,3.71)],12,pi/12)
        for i in range(12):
            with at(yaw=i*tau/12):
                if i:
                    for n in range(7):
                        y=.414+.418*n
                        z=3.649-y*.153
                        pitch=.14
                        centre=rand(-.48,.49)
                        cut=z*.267
                        for q,r in ((-cut,centre),(centre,cut)):
                            with at(.5*(q+r),y,z-.11,pitch=-pitch):
                                plank(pick(mortar),0,0,0,r-q-.01,.416,.279,.043)
                if i%2:
                    for y in (.65,1.31,1.96):
                        plank(pick(mortar),0,y,3.86-.334*y,.817-y*.087,.192,.561,.039)
                    plank('dfbd8b',0,2.51,3.17,.71,.221,.719,.041)
        for k in (-1,1):
            for i in range(5):
                plank(pick(mortar),k*1.011,.32+i*.349,3.603,.315,.35,.472,.027)
        for i in range(11):
            a=pi*(i+.5)/11
            with at(1.034*cos(a),1.847+1.034*sin(a),3.459,roll=a):
                plank('e5cda9' if i==5 else pick(mortar),0,0,0,.51 if i==5 else .41,.287,.582,.023)
        for j in range(3):
            plank(pick(mortar),0,.211-.18*j,3.906+.411*j,2.287+.17*j,.294+.11*j,.735,.061)
    for i in range(10):
        x=(i-4.5)*.165
        y=1.86+sqrt(.842**2-x*x)
        plank(pick(BOARDS),x,(y+.357)*.5,3.735,.164,y-.357,.108,.009)
    for s in (-1,1):
        for y in (.702,1.852):
            plank(IRON,.48*s,y,3.819,.769,.086,.064,.012)
            for x in (.184,.692):
                pin(x*s,y,3.857,.022,'dbad69')
        plank('602e22',s*1.353,1.841,3.648,.081,2.51,.118,.016)
    with at(-1.36,2.694,3.849):
        plank(IRON,0,.035,0,.079,.095,.646)
        lamp(0,0,.269,1.33)
    # The grain winding deck stops short of the sails. The rails are continuous.
    for i in range(12):
        with at(yaw=i*tau/12):
            plank('864120',0,3.294,3.087,1.737,.17,.236,.028)
            beam('71341d',(-.819,3.31,3.051),(-.658,8.448,2.409),.153)
            if i%3==0:
                with at(y=6.255,z=2.749,pitch=-.128):
                    studies.window(0,0,0,.844,False)
            if i in (0,1,11):
                continue
            for y in (3.47,4.323):
                plank('985733',0,y,4.381,2.44,.128,.147,.019)
            for s in (-1,1):
                beam('643823',(s*.675,1.97,3.35),(s*.82,3.256,4.347),.18)
            for j in range(4):
                x=(j-1)*.579
                plank(pick(BOARDS),x,3.85,4.362,.093,1.164,.13,.014)
                plank(DARK,x,4.419,4.362,.138,.093,.162)
                plank(pick(BOARDS),x-.277,3.467,3.752,.569,.081,1.247)
            if i==6:
                plank('713722',0,4.61,2.962,1.432,2.17,.269,.028)
                for k in range(6):
                    plank(pick(BOARDS),(k-2.5)*.207,4.601,3.12,.199,1.941,.147)
                beam('824324',(0,6.382,2.47),(0,6.382,5.811),.273)
                beam('a55a28',(0,5.82,2.82),(0,6.401,4.42),.173)
                with at(0,6.031,5.438,yaw=pi/2):
                    rod(DARK,(0,0,-.168),(0,0,.168),.284,n=12)
                    pin(0,0,.169,.087)
                    cable('ad894c',[(-.245,.03,0),(-.246,-5.7,.06)],.032)
                    cable('ad894c',[(.177,.194,0),(2.032,-.36,0)],.029)
    # Flared cap, lapped clay tiles and wheat-coloured weather vane.
    for y,r,h,c in [(8.356,2.809,.19,'512a27'),(8.67,3.12,.27,'93502a'),
                    (10.45,3.739,.224,'693322'),(10.592,3.74,.087,'eea85b')]:
        lathe(c,0,0,[(y-h*.5,r),(y+h*.5,r)],12,pi/12)
    for i in range(12):
        with at(yaw=i*tau/12):
            with finish(LIME):
                plank('fbd6a3',0,9.638,2.856,1.542,1.626,.163)
            plank('7f3724',-.76,9.64,2.921,.167,1.792,.186,.018)
            if i%3:
                beam('944424',(-.735,8.865,2.957),(.71,10.36,2.957),.16)
            else:
                studies.window(0,9.618,2.925,.701,False)
            beam('744023',(-.743,9.77,2.868),(-.874,10.424,3.649),.156)
    # Follow the broken slope of the cap in overlapping courses, ending under the finial.
    profile=[(10.53,3.79),(10.86,3.409),(11.147,3.026),(11.462,2.599),
             (11.804,2.145),(12.147,1.688),(12.52,1.183),(12.907,.942),
             (13.288,.702),(13.68,.447),(14.03,.22)]
    for i,((y,r),(h,q)) in enumerate(zip(profile,profile[1:])):
        n=(4 if i<2 else 3 if i<5 else 2 if i<7 else 1)*12
        for j in range(n):
            angle=tau*(j+.5*(i%2))/n
            with at(yaw=angle):
                wobble=rand(-.028,.028)
                grid=[]
                for l,f in enumerate((0,.18,1)):
                    z=r*(1-f)+q*f
                    dy=(wobble-.045,.022,.021)[l]
                    grid.append([(z*sin(a*pi/n),y+f*(h-y)+dy,z*cos(a*pi/n))
                                 for a in (-1,.02,1)])
                strip(pick(CLAY),grid,(0,-.115,-.068),.035)
    with finish(surface='copper'):
        lathe('9f5221',0,0,[(13.74,.421),(14.17,.197),(14.396,.117)],10)
        rod('d58729',(0,14.18,0),(0,15.185,0),.046,.03)
        oval(GOLD,0,14.373,0,.157,.211,.157,8)
        relief(GOLD,[(-.86,14.805),(-.496,15.019),(-.51,14.865),(.47,14.865),
                     (1.084,15.083),(.943,14.816),(1.066,14.521),(.485,14.778),
                     (-.479,14.778),(-.475,14.628)],0,.065)


def spars(grid):
    # A ladder of oak teeth carries the taut edge of each belly of canvas.
    for i,line in enumerate(grid):
        x,y,z=line[-1]
        beam(pick(BOARDS),(-.427,y,-.021),(x+.065,y,z-.084),.081)
        if i%3==0:
            with finish(surface='iron'):
                rod('53433b',(0,y-.045,0),(0,y+.045,0),.256-.015*y,n=8)
        if i:
            a=V(grid[i-1][-1])
            beam(DARK,a+V((.018,0,-.06)),V(line[-1])+V((.018,0,-.06)),.071)
    beam('d5904b',(-.392,1.945,-.04),(-.392,8.396,-.04),.088)
    for x in (-.166,.166):
        pin(x,.286,.601,.062,'f5c055')
    cable('b99350',[(.097,.256,.17),(1.646,1.899,-.06)],.023)
    cable('c98842',[(.207,1.928,.097),(.389,1.049,.14),(.049,.491,.21)],.025)


def pier(s,x,h):
    # Piers are separate from the arch, with an old passage at ground level.
    plank('5b5252',x,0,0,2.52,1.24,3.269,.09)
    plank(pick(mortar),x,.654,0,2.48,.295,3.25,.042)
    for j in range(int(h/.498)):
        for facing in (0,pi):
            with at(x,j*.498+.389,0,yaw=facing):
                mid=rand(-.687,.673)
                for a,d in [(-1.091,mid),(mid,1.091)]:
                    if rand(0,1)<.215:continue
                    plank(pick(mortar),(a+d)*.5,0,1.421,d-a-.012,rand(.43,.489),.275,.038)
        if j%2:
            plank(pick(mortar),x+s*.997,.385+j*.498,0,.223,.48,2.988,.041)
    for j in range(3 if s==1 else 2):
        for i in range(2 if s==-1 else 3):
            if s==-1 and i+j==2:continue
            with at(x+(i-1)*.92,h+.175+(s==1)*.358,.981-j*.99,
                    roll=rand(-.102,.102),yaw=rand(-.073,.093)):
                plank(pick(mortar),0,0,0,.905,rand(.634,1.39),1.021,.067)
    if s==1:
        for i in range(4):
            plank('ac9071',x-1.159,.981+i*.284,0,.276,.239,3.008,.029)
        slit(x,6.339,1.57)
        with at(x,6.339,-1.57,yaw=pi):
            slit(0,0,0)
        # Remains of the lookouts' ledge, sloping down to the lost floor.
        with finish(WOOD):
            for i in range(5):
                with at(x+(i-2)*.461,4.16,1.974,roll=rand(-.043,.061),pitch=rand(.026,.11)):
                    plank(pick(TIMBER),0,0,0,.461,.141,rand(1.33,2.12))
            for u in (-.796,.796):
                beam('513325',(x+u,3.19,1.263),(x+u,4.19,2.425),.201)
    else:
        with finish(WOOD):
            beam('633022',(x+.681,4.535,1.327),(x-.171,7.595,1.203),.133)
            beam('553023',(x+.625,6.936,1.201),(x-1.5,6.71,1.201),.091)


def slit(x,y,z):
    plank('403639',x,y,z,.382,1.21,.066)
    for i in (-1,1):
        plank('b09c88',x,y+i*.672,z+.043,.972,.211,.228,.043)
        plank('9d8a78',x+i*.31,y,z+.04,.241,1.191,.191,.035)


def arch():
    for s in (-1,1):
        with at(yaw=(s<0)*pi):
            for i in range(11):
                a=pi*(i+.5)/11
                with at(1.89*cos(a),2.18+1.89*sin(a),1.431,roll=a):
                    plank('d3bda1' if i==5 else pick(mortar),0,0,0,1.192 if i==5 else .924,.533,.269,.022)
    for i in range(-2,3):
        with at(i*.563,4.37-(i*i)*.121,0,roll=-.25*i):
            plank(pick(mortar),0,0,0,.637,rand(.55,.831),2.556,.07)
    # A few long strands of ivy hang out of cracks. Leave the slot visible.
    with finish(LIME):
        for x,y,z in [(3.46,8.88,1.679),(2.109,8.945,-1.633),(-2.324,5.42,1.694)]:
            for j in range(4):
                length=rand(1.41,3.25)
                for k in range(12):
                    t=k/12
                    with at(x+.139*j+.107*sin(10*t+j),y-t*length,z,
                            roll=rand(-.67,.67),yaw=rand(-.59,.589)):
                        r=(.241+.064*sin(j+2*k))*(1-.53*t)
                        relief(pick(('345344','58692e','789134','818337')),
                               [(0,r*.54),(r*.91,r*.39),(r*.63,-r*.51),(0,-r),(-r*.8,r*.16)],0,.07)


def barn_wall():
    # The long wall is boarded against the weather. Through the work bay
    # you can see the orchard beneath the raised apple store.
    for j in range(13):
        plank(pick(BOARDS),-3.12+.242*j,1.428,-2.281,.236,3.223,.116)
    for k in (-1,1):
        for z in (-2.28,0,2.28):
            with finish(STONE):
                plank(pick(mortar),3.19*k,-.243,z,.68,1.496,.68,.069)
                plank('cab290',3.19*k,.491,z,.692,.149,.691,.027)
            ridge((k*3.072,2.024,z),(k*2.169,3.01,z),.19,.233,pick(TIMBER))
            plank(IRON,k*3.19,2.893,z,.345,.147,.331,.017)
        with at(yaw=(k==-1)*pi):
            frames.gable(2.491,4.858,3.31,4.235)
            plank(pick(TIMBER),0,3.103,2.546,7.208,.227,.221,.013)
            for x in (-3.263,-1.099,1.099,3.263):
                plank(pick(TIMBER),x,3.986,2.477,.237,1.917,.289,.019)
            for x in (-2.124,2.124):
                plank(pick(TIMBER),x,3.986,2.477,.115,1.917,.203)
                ridge((x-.886,3.172,2.523),(x+.91,4.783,2.523),.117,.171,TIMBER[1])
            for i in range(-4,4):
                plank(pick(BOARDS),(i+.5)*.24,4.034,2.509,.237,1.81,.193,.015)
            for s in (-1,1):
                for h in (3.321,4.736):
                    plank(IRON,s*.568,h,2.679,.891,.097,.083)
                    pin(s*.379,h,2.731,.037,'d8bb7e')
            for j in range(4):
                plank('613a23',3.29,3.96,(j-1.5)*1.432,.291,1.962,.213,.015)
            plank('864225',3.32,3.146,0,.249,.221,5.243)
            with at(3.369,3.93,0,yaw=pi/2):
                studies.window(0,0,0,.791,False)
    frames.roof(4.858,4.235,6.446,CLAY,7,10)
    plank('5f3723',0,5.922,3.476,.214,.287,2.391,.018)
    ridge((0,5.241,2.551),(0,5.874,3.713),.187,.147,'643522')
    rod(IRON,(-.106,5.477,4.218),(.106,5.477,4.218),.29,n=12)
    cable('af7d4a',[(0,5.381,4.486),(0,2.627,4.486)],.032)
    with at(0,2.513,4.483,yaw=pi/2):
        studies.arc(IRON,0,0,0,.111,.032,.064,.023,4.741,8)
    lamp(2.791,2.535,2.55,1.294)


def small_goods():
    # Bleached sailcloth under tension. Patched laundry on the shorter line.
    with asset('Wash line',HOLLOW,'Five and a half metres between the two mast feet. Hang beside the family house.'):
        for s in (-1,1):
            rod(pick(TIMBER),(s*2.61,-.55,0),(s*2.78,2.641,0),.087,.053)
        def hang(x):
            return 2.118+.047*x*x
        cable('9b764c',[(i*.276,hang(i*.276),0) for i in range(-10,11)],.019)
        with finish(LIME,'linen'):
            for j,(x,w,h,col) in enumerate([(-1.715,1.346,1.47,'fff2cf'),(-.402,.717,.793,'457185'),
                                             (.61,.997,1.19,'fff0cd'),(1.81,1.061,1.281,'eed49d')]):
                grid=[]
                for k in range(6):
                    row=[]
                    t=k/5
                    for i in range(10):
                        u=x+w*(i/9-.5)
                        depth=.062*sin(i*1.912+j+t)+t*t*(.24+.13*cos(i*.506+j))
                        row.append((u+.138*t*t,hang(u)-h*t+.062+.05*t*sin(i*.972),depth))
                    grid.append(row)
                strip(lambda k,i: 'b17d52' if j!=1 and k==4 else col,grid,(0,0,-.021))
                for u in (-w*.41,w*.41):
                    plank('b78246',x+u,hang(x+u)+.007,.03,.046,.183,.137)
    with asset('Trail colour',HOLLOW,'An expedition streamer, attached at the head of the stake.'):
        rod('80462a',(0,-.452,0),(.07,3.311,0),.063,.043)
        oval(GOLD,.07,3.335,0,.082,.141,.082,6)
        rod('b77232',(-.13,3.084,0),(.941,3.084,0),.034,.029)
        with finish(LIME,'linen'):
            def p(i,j):
                u=i/12
                v=j/14
                return (.155+.721*u+.187*v*v,3.052-v*(1.231-.302*abs(u-.5)*2),.118*cos(u*4.77+v*5)*v+.032*sin(9*u))
            strip(lambda j,i:GOLD if i in (1,12) or j in (1,14) or abs(i-6.5)+abs(j-6.5)==4 else '224563',
                  [[p(i,j) for i in range(13)] for j in range(15)],(0,0,-.02))
    with asset('Hurdle',HOLLOW,'One rail has been knocked through, leaving space on the right.'):
        for x,h in [(-1.65,1.186),(1.602,.528)]:
            with at(x,0,0,roll=-.31 if x>0 else .024):
                plank(pick(BOARDS),0,h*.5-.211,0,.176,h+.575,.166,.024)
        for h in (.523,1.021):
            ridge((-1.71,h,.115),(.436,h*.37,.135),.126,.133,pick(TIMBER))
            ridge((.783,.084,.631),(1.742,h*.46,.163),.163,.138,pick(BOARDS))
            pin(-1.636,h,.193,.025)


# A small cutting alphabet for the fork boards. Each segment has two
# chisel ends. The space inside the B and R stays open at play distance.
LETTERS = {
    'A': ('00 16 26 40','13 33'),
    'B': ('00 06 36 45 44 33 03','33 42 41 30 00'),
    'C': ('45 36 16 05 01 10 30 41',),
    'D': ('00 06 26 45 41 20 00',),
    'E': ('46 06 00 40','03 33'),
    'F': ('46 06 00','03 33'),
    'H': ('06 00','46 40','03 43'),
    'K': ('06 00','46 02','13 40'),
    'N': ('00 06 40 46',),
    'O': ('36 16 05 01 10 30 41 45 36',),
    'R': ('00 06 36 45 44 33 03','23 40')
}


def lettering(word,centre,h):
    step=min(.225,2.38/len(word))
    for j,ch in enumerate(word):
        x=centre+(j-.5*(len(word)-1))*step
        with at(x,h,.277,roll=rand(-.021,.021)):
            for run in LETTERS[ch]:
                points=[((int(code[0])-2)*.036,(int(code[1])-3)*.047) for code in run.split()]
                for i,((x1,y1),(x2,y2)) in enumerate(zip(points,points[1:])):
                    dx=x2-x1
                    dy=y2-y1
                    with at((x1+x2)/2,(y1+y2)/2,.00062*i,roll=atan2(dy,dx)):
                        plank('fff1bb',0,0,0,sqrt(dx*dx+dy*dy)+.024,.039,.012)


def wayboard():
    with asset('Orchard fork',HOLLOW,'Guide to Brackenford on the left and the orchard on the right.'):
        with finish(STONE):
            loft('857970',[(0,-.478,0,.61,.504),(0,.14,0,.526,.427),
                           (0,.254,0,.42,.384)],6,.063,.17)
            loft('cab596',[(0,.218,0,.453,.443),(0,.411,0,.428,.421),
                           (0,.492,0,.354,.342)],6,.037,.18)
        plank('894d2f',0,1.576,0,.317,3.319,.339,.038)
        for h in (.551,1.347,2.717,2.947):
            with finish(surface='iron'):
                plank(IRON,0,h,0,.363,.104,.377,.013)
            pin(0,h,.195,.026,GOLD)
        for s in (-1,1):
            ridge((s*.115,1.222,.014),(s*.768,1.834,.014),.115,.143,'744027')
        plank('b36c39',0,3.021,0,.415,.125,.441,.017)
        loft('7f3821',[(0,3.018,0,.43,.428),(0,3.098,0,.474,.475),
              (0,3.285,0,.214,.216),(0,3.579,0,.056,.059)],4,phase=pi/4)
        with finish(surface='copper'):
            oval(GOLD,0,3.563,0,.103,.124,.103,8)
            rod(BRONZE,(0,3.517,0),(0,3.825,0),.052,.014,7)
        for s,h,word,turn in [(-1,2.422,'BRACKENFORD',.009),(1,1.768,'ORCHARD',-.035)]:
            # One iron through-bolt and a second pin at the tail.
            with at(0,h,0,roll=turn):
                w=1.386 if s<0 else 1.058
                t=.23*s
                def shape(a):
                    v=w-a
                    d=.287-a
                    return [(t-s*v,-d),(t+s*v,-d),(t+s*(v+.407),.015),
                            (t+s*v,d),(t-s*v,d)]
                relief('784126',shape(0),.177,.179)
                relief('d0984e',shape(.022),.254,.038)
                relief('284757' if s<0 else '673324',shape(.054),.265,.022)
                lettering(word,t,0)
                for k in (-1,1):
                    for y in (-.187,.187):
                        pin(t+k*(w-.103),y,.281,.021,'dbab5b')
                with finish(surface='copper'):
                    arrow=t+s*(w+.083)
                    relief('ffe194',[(arrow-s*.063,.132),(arrow+s*.106,.013),
                           (arrow-s*.063,-.133),(arrow-s*.024,0)],.281,.018)
        # A short length of the expedition braid has caught on the nail.
        for h in (1.128,1.09,1.052):
            hoop('b17e4b',0,h,0,.261,.033,.031,10)
        with finish(LIME,'linen'):
            grid=[]
            for j in range(10):
                t=j/9
                grid.append([(.10+.269*t+.15*sin(t*4.227)+.126*i/4,
                  1.158-.536*t+.024*t*i,.252+.108*t+.028*sin(2*t+i)) for i in range(5)])
            strip(lambda j,i:'dbad4c' if i==1 else '205679',grid,(.007,0,-.02))


def shelter_patch():
    # Match the sag of the existing tent. The broken panel is the third
    # bay on its sunward side, between Z = 0 and 0.69.
    with asset('Hide repair',HOLLOW,'Attach at the pivot of Torn shelter on return from the orchard.'):
        def spot(u,t,k=.064):
            return (1.586*t-.077*sin(t*pi)+.026*sin(4*pi*u)+k,2.196-2.12*t+k*.47,
                    -.135+.968*u)
        grid=[[spot(i/10,.442+j*.057+.016*sin(i*1.142+j*.25)) for i in range(11)] for j in range(11)]
        with finish(LIME,'linen'):
            strip(lambda j,i:'83432b' if i in (1,10) or j in (1,10) else 'ab6436',
                  grid,(-.042,-.011,0))
        for u in (.074,.926):
            for j in range(11):
                t=.49+.046*j
                rod('ffcb7c',spot(u-.041,t,.086),spot(u+.041,t+.017,.086),.009,n=5)
        for j in range(11):
            u=.093+.08*j
            rod('f8d29b',spot(u,.461,.089),spot(u+.026,.499,.094),.009,n=5)


def sack():
    with asset('Blue satchel',HOLLOW,'Packed medicine. Place the base against a horizontal surface.'):
        with finish(LIME,'linen'):
            loft('23437e',[(0,.012,0,.331,.17),(0,.087,0,.373,.196),
                 (0,.375,0,.348,.151),(0,.447,0,.281,.11)],8,phase=pi/8)
            plank('345d92',0,.318,.142,.628,.207,.082,.03)
        for s in (-1,1):
            plank('7f482b',.186*s,.215,.185,.058,.404,.048,.011)
            plank(GOLD,.186*s,.208,.218,.088,.085,.032,.009)
        cable('5b2c24',[(-.283,.404,0),(-.176,.58,.011),(.097,.622,.022),(.293,.413,0)],.025)
        with finish(surface='copper'):
            b.diamond('f3c35c',0,.275,.198,.087)
            b.diamond('784127',0,.275,.218,.043)


def southgate():
    # Keep the open, laddered silhouette of the old timber watch on the
    # valley lip. The flared roof sheds water clear of the gallery stairs.
    timber = ('613223','774429','8a4c26','834021','713820')
    roof = ('ab4426','ba4b21','993422','ab351c','c65527','983821')
    with asset('Southgate watch', HOLLOW, 'On the shoulder of the road. Ladder and watch light facing the lane.'):
        with finish(STONE):
            for i in range(4):
                with at(yaw=i*pi/2):
                    for j in range(3):
                        plank(pick(mortar),1.83,-.57+j*.447,1.83,.931-j*.074,.452,.942-j*.07,.048)
                    plank('c9b392',1.83,.491,1.83,.892,.177,.887,.031)
                    plank('837466',1.83,-1.121,1.83,1.106,1.53,1.073,.04)
        for i in range(4):
            with at(yaw=i*pi/2):
                beam(pick(timber),(1.83,.548,1.83),(1.563,7.617,1.563),.398)
                for h in (.771,1.103,4.282,6.891):
                    x=1.83-(h-.548)*.038
                    plank(IRON,x,h,x,.446,.113,.442,.014)
                for h in (1.167,4.063,6.941):
                    z=1.84-(h-.55)*.038
                    plank('6f3820',0,h,z,4.214,.261,.304,.014)
                # Cross braces alternate front and back of the frame.
                if i:
                    for side in (-1,1):
                        for h in (1.292,4.189):
                            ridge((-1.586*side,h,1.761+.092*side),(1.55*side,h+2.719,1.761+.092*side),
                                  .216,.158,pick(timber))
                            pin(0,h+1.36,1.973,.063,'d39746')
                else:
                    for side in (-1,1):
                        ridge((1.66*side,2.489,1.741),(.587*side,3.966,1.741),.172,.202,pick(timber))
                        ridge((1.69*side,5.547,1.673),(.53*side,6.828,1.673),.189,.23,pick(timber))
                for x in (-1.829,1.829):
                    beam(pick(timber),(x*.879,5.486,1.598),(x,7.425,2.66),.243)
                plank(DARK,0,7.451,2.429,5.42,.373,.395,.031)
                plank('c59443',0,7.619,2.653,5.474,.096,.073)
                for j in range(-4,5):
                    plank(BOARDS[2],.573*j,7.791,2.256,.553,.181,.757,.021)
                # A guard rail on three sides and a gap where the ladder lands.
                for k in (-1,1):
                    for j in range(4):
                        x=k*(.797+j*.463)
                        plank(pick(timber),x,8.29,2.449,.102,.946,.12)
                    plank('a26030',1.572*k,8.787,2.461,1.737,.142,.156,.014)
                    if i:
                        plank('8b4b2d',.355*k,8.789,2.461,.731,.131,.15)
                plank('66351e',2.338,9.151,2.338,.263,3.437,.277,.034)
                plank('60311f',0,10.597,2.366,5.23,.29,.269,.032)
                for x in (-1,1):
                    ridge((2.29*x,9.512,2.377),(1.271*x,10.545,2.377),.183,.214,pick(timber))
                    pin(2.321*x,10.608,2.519,.063,GOLD)
                # A weather screen on the side looking out into the valley.
                if i==2:
                    for j in range(-4,5):
                        plank(pick(BOARDS),j*.479,9.135,2.338,.471,2.706,.107)
                if i in (1,3):
                    with finish(LIME,'linen'):
                        def p(j,k):
                            u=j/12-.5
                            v=k/16
                            return (u*2.159,8.778-v*(3.74-1.153*abs(u)),2.593+.092*sin(8*u-1.5*v)+.265*v*v)
                        def pigment(k,j):
                            if j in (1,12) or k in (3,15): return 'c3974a'
                            if abs(j-6.5)+abs(k-9.5) in (1,4): return 'f5d992'
                            return '1c5163'
                        strip(pigment,[[p(j,k) for j in range(13)] for k in range(17)],(0,0,-.037))
                    plank('cf994b',0,8.845,2.643,2.451,.128,.137,.014)
        for i in range(-5,6):
            plank(pick(BOARDS),i*.396,7.764,0,.389,.206,4.151,.019)
        with at(0,0,3.891,pitch=-.149):
            for x in (-.462,.462):
                plank('874b25',x,3.781,0,.154,8.617,.146,.019)
            for i in range(18):
                plank('b47138' if i%2 else 'b96d30',0,.392+i*.432,.094,1.167,.098,.172,.014)
                for x in (-.455,.455):
                    pin(x,.389+i*.432,.181,.024,IRON)
        lamp(1.561,6.884,1.793,1.696)
        lamp(1.719,3.964,1.978,1.219)
        # Each pitched course narrows as it climbs. Stagger the channels
        # and lift each of the four hip ridges at the projecting eaves.
        def rim(t):
            return 3.347*(1-.932*t)
        def ht(t):
            return 10.688+2.981*t**1.49
        for i in range(4):
            with at(yaw=i*pi/2):
                plank('6b331e',0,10.531,3.187,6.746,.191,.187,.021)
                for j in range(9):
                    u,v=j/9,(j+1)/9
                    beam('b66527',(rim(u),ht(u)+.137,rim(u)),(rim(v),ht(v)+.149,rim(v)),.184)
                    width=max(2,round(13-11*u))
                    for k in range(width):
                        grid=[]
                        for t in (v+.012,u+.028,u-.012 if j else u):
                            row=[]
                            for l in range(3):
                                s=2*(k+.5*l)/width-1
                                h=ht(t)+(.149 if t<=u else .071 if t<v else .046)+.031*(l!=1)
                                row.append((rim(t)*s,h,rim(t)))
                            grid.append(row)
                        strip(pick(roof),grid,(0,-.227,0))
        rod(IRON,(0,13.269,0),(0,15.78,0),.071,.041,8)
        loft('7e4221',[(0,13.449,0,.671,.671),(0,13.74,0,.396,.396),(0,14.112,0,.105,.105)],4,phase=pi/4)
        oval(GOLD,0,15.771,0,.087,.133,.087,8)
        with finish(LIME,'linen'):
            def streamer(j,k):
                u=j/22
                v=k/5
                return (.031+u*(3.88-.56*sin(pi*v)),15.517-v*(.916-.39*u)+.243*sin(6.326*u)*u,
                        .322*sin(9.125*u-.43*v)*u)
            strip(lambda k,j:'ecbb5e' if j in (3,21) or k in (1,5) else '255774',
                  [[streamer(j,k) for j in range(23)] for k in range(6)],(0,0,-.023))


def fold():
    # The long axis is the threshing floor. Two opposing cart doors remain
    # open all the way through. Against the back light the curved braces,
    # roof vent and the short loading gallery identify the farm from above.
    reds = ('993d30','9d4031','a14a36','873527','ae4a32','993b30')
    slate = ('51454a','625658','57494b','52474c','54414a','705857')
    cream = 'e4c990'
    with asset('Red fold', HOLLOW, 'Anchor on a flat yard. The middle bay is a 3.4 metre walk-through.'):
        with finish(STONE):
            for s in (-1,1):
                plank('847970',s*3.345,-.26,0,.414,1.42,9.37)
                for j in range(9):
                    plank(pick(mortar),s*3.343,.283,(j-4)*1.023,.512,.41,1.012,.052)
        for s in (-1,1):
            with at(yaw=(s<0)*pi):
                for i in range(-5,6):
                    x=i*.594
                    if abs(i)<3:
                        plank(pick(reds),x,3.664,4.497,.588,.813,.178)
                        continue
                    plank(pick(reds),x,2.088,4.497,.588,4.015,.189)
                # Front and rear lintels, with sliding doors pulled aside.
                for side in (-1,1):
                    for x in (1.822,3.28):
                        plank(cream,x*side,2.051,4.613,.219,4.16,.266,.016)
                    with at(side*2.744,0,4.803):
                        for i in range(7):
                            plank(pick(reds),(i-3)*.249,1.623,0,.245,3.13,.124,.006)
                        for k in (-1,1):
                            plank('dcb982',k*.806,1.633,.102,.107,3.115,.091)
                        for y in (.16,1.47,3.109):
                            plank(cream,0,y,.102,1.798,.126,.112,.01)
                            for k in (-1,1):
                                pin(.671*k,y,.161,.029,IRON)
                        for y,bottom in ((1.461,.181),(3.081,1.489)):
                            ridge((.738*side,bottom,.084),(-.738*side,y,.084),.12,.068,cream)
                        plank(IRON,-side*.537,1.17,.146,.069,.364,.07,.009)
                plank(DARK,0,3.314,4.65,7.248,.242,.463,.028)
                plank(IRON,0,3.306,4.904,7.06,.061,.079)
                frames.gable(4.491,4.031,3.352,4.078,False)
                for i in range(-8,9):
                    x=i*.393
                    roof=frames.eave(4.031,4.078,(abs(x)+.188)/4.078)
                    plank(pick(reds),x,(roof+3.89)/2,4.51,.391,roof-3.818,.174)
                # Round hayloft vent with a louvred timber screen.
                with at(0,5.047,4.729,pitch=pi/2):
                    lathe('392629',0,0,[(-.07,.663),(.061,.666)],14)
                    hoop(cream,0,.087,0,.681,.083,.118,14)
                for i in range(-2,3):
                    with at(0,5.047+.201*i,4.826,pitch=.219):
                        plank('b88154',0,0,0,1.195-i*i*.061,.083,.127,.013)
                lamp(1.75,2.936,4.852,1.038)
                for j in range(-13,14):
                    z=.328*j
                    slot=abs(j) in (5,6,7,8)
                    for u,v in ((.468,1.729),(2.763,4.094)) if slot else ((.468,4.094),):
                        plank(pick(reds),3.34,(u+v)/2,z,.165,v-u,.323)
                for y in (.522,3.918):
                    plank(cream,3.427,y,0,.182,.171,9.12,.015)
                for j in range(-2,3):
                    z=2.21*j
                    plank('603622',3.168,2.029,z,.241,4.103,.242,.021)
                    if abs(j)!=2:
                        ridge((3.127,2.483,z),(2.006,3.998,z),.183,.214,'835133')
                        plank(BOARDS[3],0,4.085,z,6.388,.178,.189)
                    if j%2==0:
                        plank('e1c183',3.433,2.209,z,.143,3.468,.18)
                for side in (-1,1):
                    with at(3.432,2.244,side*2.13,yaw=pi/2):
                        for y in (-.533,.538):
                            plank(cream,0,y,0,1.545,.115,.197)
                        for j in range(-3,4):
                            plank('d3b075' if abs(j)==3 else '9e6d49',.228*j,0,0,.106,1.074,.146)
                plank('713e25',2.219,3.369,-.885,1.813,.217,6.74)
                for z in (-3.464,-2.262,-1.288,.018,1.77):
                    plank('603a2a',2.158,3.646,z,.149,.61,.151)
                plank('9c6438',2.148,3.919,-.873,.164,.101,6.717)
        frames.roof(4.031,4.078,10.664,slate,8,13)
        for j in range(4):
            plank('683923',0,7.421-j*.136,0,1.111+j*.148,.141,1.169+j*.122,.017)
        for i in range(4):
            with at(yaw=i*pi/2):
                plank(cream,-.457,7.907,.455,.12,1.132,.131,.012)
                for j in range(5):
                    with at(0,7.531+j*.175,.455,pitch=.48):
                        plank(pick(BOARDS),0,0,0,.81,.083,.139)
        loft('453a45',[(0,8.231,0,1.091,1.091),(0,8.33,0,1.116,1.116),
                         (0,8.922,0,.221,.221)],4,phase=pi/4)
        rod(IRON,(0,8.841,0),(0,9.872,0),.044,.026,7)
        with finish(surface='copper'):
            oval(GOLD,0,8.994,0,.133)
            relief('e6a644',[(-.74,9.522),(-.336,9.283),(-.336,9.438),(.369,9.438),
                     (.669,9.214),(.583,9.502),(.672,9.737),(.369,9.581),
                     (-.336,9.581),(-.336,9.742)],0,.049)


def rack():
    # Half-full racks alternate with a water trough in the second pen.
    with asset('Hay crib',HOLLOW,'Feeding rack. The A-frame straddles the stock rail.'):
        for s in (-1,1):
            for k in (-1,1):
                beam(pick(TIMBER),(k*1.173,-.29,s*.43),(k*1.173,1.421,-s*.55),.112)
            for y,z in ((.397,.182),(1.386,.59)):
                plank('a16032',0,y,s*z,2.849,.132,.107,.017)
            for i in range(-5,6):
                beam(pick(BOARDS),(i*.203,.393,s*.154),(i*.203,1.38,s*.518),.06)
        loft('bc813a',[(0,.437,0,1.236,.118),(0,1.227,0,1.284,.47),
                        (0,1.564,0,1.147,.379)],8,.074)
        for i in range(64):
            x,z=rand(-1.164,1.16),rand(-.41,.41)
            beam(pick(straw),(x,1.307,z),(x+rand(-.32,.37),rand(1.481,1.793),z*1.18),.053)
    with asset('Stock trough',HOLLOW,'Long axis runs along the fence. Raised stone skids.'):
        for s in (-1,1):
            with finish(STONE):
                plank('887e6b',.912*s,-.073,0,.356,.598,.817,.063)
            plank(TIMBER[1],1.321*s,.438,0,.116,.581,.811,.032)
            for j in range(3):
                plank(pick(BOARDS),0,.237+j*.183,.365*s,2.659,.179,.088,.015)
            for x in (-1.081,1.081):
                plank(IRON,x,.424,.415*s,.088,.541,.04,.011)
                plank(IRON,x,.709,.373*s,.088,.033,.136)
        plank('523328',0,.191,0,2.742,.142,.753)
        with finish(surface='water'):
            plank('4e8484',0,.44,0,2.546,.228,.656)
            for x,z,d in [(-.871,.07,.36),(-.584,-.09,.21),(.611,-.041,.53),(.47,.118,.15)]:
                oval('a3d8d2',x,.556,z,d*.51,.005,.021,7)


def courtyard():
    # A mason's fan built from separate rough travertine and river slates.
    # Blend broken edges back into the soil. All upper faces are lower
    # than a boot sole, so they can be placed on an existing walkable pad.
    pale = ('9b8973','987d65','ad9779','ac9273','97846e','9a8474','a7927c')
    wet = ('736969','766c65','686464','80756f','877b6b')
    def key(c,inner,outer,start,end,h):
        b.lookup.clear()
        angle=(start+end)*.5
        a,bend=end-start,outer-inner
        # Round off four different corners. Calculate each ring around
        # the same taper to keep the seams between adjacent stones.
        corners=[rand(.06,.246) for i in range(4)]
        outline=[(corners[0],0),(1-corners[1],0),(1,corners[1]),
                 (1,1-corners[2]),(1-corners[2],1),(corners[3],1),(0,1-corners[3]),(0,corners[0])]
        def ring(y,k):
            pts=[]
            for u,v in outline:
                r=inner+(.5+(u-.5)*k)*bend
                t=angle+(.5-v)*a*k
                pts.append((r*sin(t),y,r*cos(t)))
            return pts
        lo,mid,hi=ring(-.114,.95),ring(h-.022,1),ring(h,.884)
        b.join(rgb(c,.793),lo,mid,.078,False)
        b.join(rgb(c,1.08),mid,hi,.109,False)
        b.polygon(c,*hi)
        b.polygon(rgb(c,.69),*reversed(lo))
    def ring(n,r,d,h,gaps,bearing=0,arc=tau,flush=False):
        span=arc/n
        cuts=[bearing+i*span+(rand(-.16,.16)*span if i and i<n else 0) for i in range(n+1)]
        for i,(l,rgt) in enumerate(zip(cuts,cuts[1:])):
            if i in gaps:
                continue
            c=pick(wet if flush and i in (0,1,2,3,n-1) else pale)
            key(c,r+rand(-.012,.025),r+d*rand(.915,1.032),
                l+.006/r,rgt-.006/r,h*rand(.647,1.131))
    with asset('Well stones',HOLLOW,'Fit the centre of a well or a bell base. Let soil show through.',STONE,.049):
        ring(16,.99,.536,.054,[],.22,flush=True)
        ring(23,1.536,.392,.042,[5,6,14,17,18],.07,flush=True)
        ring(28,1.936,.317,.032,[0,3,6,7,8,9,10,14,16,19,21,22,23,24,27])
    with asset('Worn sill',HOLLOW,'At the outside step with the worn stones leading towards the lane.',STONE,.04):
        with at(z=-1.52):
            ring(6,1.373,.513,.05,[],-.737,1.474)
            ring(7,1.891,.432,.042,[1],-.742,1.422)
            ring(8,2.351,.418,.04,[0,5,7],-.634,1.32)
            ring(9,2.785,.385,.026,[0,1,3,4,7,8],-.531,1.1)


def fleece():
    # Willow hurdles with just-combed fleece, kept off the mud on pegs.
    with asset('Wool hurdles',HOLLOW,'The paired poles stand behind the shearing table.'):
        for s in (-1,1):
            plank(pick(TIMBER),1.531*s,.917,0,.131,2.617,.142,.017)
            beam('744122',(1.531*s,-.133,-.593),(1.531*s,1.194,-.062),.124)
            rod('bf915b',(1.531*s,1.908,0),(1.531*s,2.03,0),.143,n=9)
        for j in range(5):
            rod(pick(BOARDS),(-1.616,.478+j*.338,0),(1.618,.478+j*.338,0),.05,n=6)
        for x,h in [(-.756,1.167),(.453,.941),(.91,1.057)]:
            w=.54 if x<0 else .229
            with finish(LIME,'linen'):
                grid=[]
                for j in range(9):
                    u=j/8
                    row=[]
                    for i in range(10):
                        t=i/9
                        edge=sin(i*1.738)*.05
                        length=1.885-h*abs(2*u-1)+edge*.76+.067*cos(t*tau)
                        z=(.146+.063*sin(t*4*pi)+.067*edge) if u>.5 else -.175
                        row.append((x+(2*t-1)*w*(.897+.074*cos(3*u)+edge),length,.03 if j==4 else z))
                    grid.append(row)
                strip('e4dabe' if x<0 else 'dfc99e',grid,(.007,-.048,-.008))
            for z in (-.127,.114):
                for i in range(8):
                    oval(pick(['ddcba2','e9d39f','f1dfb6']),x+rand(-.8,.8)*w,1.882+rand(-.21,.05),z,.072,.077,.089,6)
            for s in (-1,1):
                pin(x+s*w*.51,1.818,.181,.045,'89542e')
        for s in (-1,1):
            plank('81542f',.945*s,.278,.697,.156,1.056,.551,.021)
        for j in range(4):
            plank(pick(BOARDS),0,.782,.362+j*.231,2.364,.135,.22,.019)
        for i in range(14):
            x=rand(-.809,.33)
            oval(pick(['eadfc3','e9d39f','f1dfb6']),x,.942+rand(-.08,.089),rand(.461,.853),.247,.157,.181,7)
        plank('5f3521',.781,.898,.76,.296,.091,.368,.017)
        plank('824823',.783,.927,.968,.099,.085,.235,.014)
        for i in range(6):
            rod('a79a87',(.66+i*.048,.941,.618),(.66+i*.048,.997,.418),.013,.008,5)


def build():
    scene=prepare('Greenhollow · The mill road')
    mill()
    rotor()
    ruin()
    loft_barn()
    if not study:
        small_goods()
        wayboard()
        shelter_patch()
        sack()
    fold()
    southgate()
    rack()
    courtyard()
    fleece()
    rest.build()
    axes={'Grist mill':(0,0,0),'Windshaft':(0,-hub[2],hub[1]),
          'Breached watch':(-15,0,0),'Apple loft':(15,0,0),
          'Orchard fork':(12.4,-9,0),'Hide repair':(15.6,-9,.1),'Blue satchel':(18.9,-9,.1),
          'Red fold':(-13,15,0),'Southgate watch':(3,14,0),'Stock trough':(-9,-12,0),'Hay crib':(-5,-12,0),
          'Rest chapel':(15.27,14.06,0),'Lychgate':(8.17,6.52,0),
          'Wheat marker':(11.98,5.682,0),'Old tablet':(13.762,5.68,0),
          'Well stones':(1.51,-12.19,0),'Worn sill':(6.7,-11,0),'Wool hurdles':(11.9,-12,0)}
    for j,(name,o) in enumerate(assets.items()):
        o['kit']='Grist'
        o.location=axes.get(name,((j-5)*6.7,-9,0))
        if name=='Windshaft':
            o.rotation_euler.y=.65
    studio(scene,day=1.32,strength=1.1)
    view=camera(scene,(9,16,57),(0,7,0),46)
    view.data.type='ORTHO'
    view.data.ortho_scale=44
    catalogue.startup(scene)
    validate(scene)
    save(out/'Study.blend')


def validate(scene):
    for o in scene.objects:
        if o.type!='MESH': continue
        m=o.data
        m.calc_loop_triangles()
        print('Piece',o.name,len(m.loop_triangles),'tris',flush=True)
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
        save(out/'Greenhollow.blend')
    else:
        raise ValueError(mode)
