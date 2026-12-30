"""Windpump on the saddle. The stock turns about local Z at the
offset below, well clear of a rider. The basin has its own ground socket.
Summit trees lean away from the prevailing wind. All coordinates in metres.
"""
from math import sin, cos, pi, tau
from craft import (b, V, BARK, LIME, STONE, HOLLOW, TIMBER, BOARDS, IRON, GOLD, DARK, BRONZE,
                   MOSS, asset, at, finish, chain, loft, lathe, hoop, pin, plank, cable, beam,
                   oval, strip, rod, relief, ridge, rgb, pick, rand, variation, quilt, flagstone)
from wild import root, blade
from field_trees import knot, pad, stool

axes={'Windpump':(19.2,0,.03),'Reefed sails':(19.2,-4.24,8.85),
      'Pump trough':(23.37,.112,.02),'Scarp yew':(16.824,10.741,.08)}
slate=('385079','34476d','415680','506398','46597f','526997','3c4871')
shale=('b1a08a','c5b097','a3998a','c4b197','ab9e8d','988d7e','c4b8ac')
red=('cf522e','ca4730','c7542c','c24a27','dc5c35')
hemp=('edd9a6','ffefc8','ffe6ba','fae0aa','ffeac0')
bark=('684329','593422','774326','483026','70432c','653e28','593327','674329')
green=('718735','648836','789132','638436','789238','8b9b31')
shade=('273e29','294b31','405e2b','345236','425821','4e6522')


def mill(study):
    with asset('Windpump',HOLLOW,'Red sail pump. Mount sails on +Z at 8.82 m, 4.24 m forward. Basin on the right.'):
        with finish(STONE):
            lathe('897d71',0,0,[(-1.63,3.407),(.18,3.257),(2.92,2.911),(3.48,2.799)],16,pi/16)
        with finish(LIME):
            lathe('ffe6c3',0,0,[(2.54,2.991),(5.327,2.641),(8.064,2.306)],16,pi/16)
        hoop('603826',0,3.293,0,2.878,.222,.29,16)
        hoop('673d29',0,7.625,0,2.423,.244,.348,16)
        lathe('2c3557',0,0,[(7.9,3.321),(8.058,3.386),(8.55,2.328),
              (9.286,1.535),(10.135,.907),(11.633,.131)],16,pi/16)
        for i in range(8):
            with at(yaw=i*tau/8+pi/8):
                beam(pick(TIMBER),(0,3.214,2.865),(0,7.911,2.349),.196)
                if i in (2,4,6,7):
                    with finish(STONE):
                        loft('8f8171',[(0,-1.207,3.39,.454,.617),(-.036,1.148,3.077,.423,.614),
                             (.082,2.125,2.895,.327,.352)],5,.054,phase=-.13)
        plank('412d2c',0,8.397,2.38,1.357,1.651,1.714,.086)
        rod('67422a',(0,8.82,.54),(0,8.82,4.24),.423,.293,12)
        with finish(surface='iron'):
            rod('493839',(0,8.82,3.126),(0,8.82,3.324),.503,.449,12)
            rod('a37148',(0,8.82,3.324),(0,8.82,3.395),.458,.449,12)
        with at(yaw=.584):
            plank('492a22',0,1.13,3.117,1.587,2.424,.271,.054)
            oval('492a22',0,2.142,3.02,.824,.739,.159,10,.041)
        lathe('975225',0,0,[(11.36,.213),(11.732,.191),(11.918,.062),(12.861,.042)],9)
        if not study:
            stonework()
            carpenter()
            roof()
            vane()


def rotor(study):
    with asset('Reefed sails',HOLLOW,'Pitched wooden ribs and russet linen. Turn about local Z, clockwise from the valley.'):
        rod('5e3926',(0,0,-.58),(0,0,.417),.608,.483,12)
        with finish(surface='copper'):
            rod('ae6836',(0,0,.409),(0,0,.523),.462,.398,12)
            rod('4d3023',(0,0,.496),(0,0,.612),.236,.189,10)
        for i in range(4):
            with at(roll=i*pi*.5+.317,scale=.862):
                def bow(t):
                    return -.086-.539*sin(t*pi*.88)+.231*t
                def chord(t):
                    return .518+2.123*t**.737
                def cord(t,s):
                    return (bow(t)+s*chord(t),.982+5.23*t-.191*sin((s-.27)*2.831)*t+.086*cos(s*3*pi)*t,
                            -.035+(.184+.084*t)*(1-2*s))
                rod('784025',(0,.017,0),(-.067,6.449,.186),.167,.064,7)
                for side in (0,1):
                    chain(pick(BOARDS),[cord(j/8,side) for j in range(9)],
                          [.069-.026*j/8 for j in range(9)],6)
                with finish(LIME,'linen'):
                    grid=[]
                    for j in range(13):
                        t=j/12
                        row=[]
                        for k in range(7):
                            s=k/6
                            x,y,z=cord(t,s)
                            sag=sin(s*pi)*sin(.2+t*2.811)
                            row.append((x+.094*sag,y+.035*sag,z+.047+.413*sag+.037*sin(k*3.794)*sag))
                        grid.append(row)
                    strip(lambda k,j: pick(red) if k>=11 else pick(hemp),grid,(0,0,-.021),.021)
                for j in range(9):
                    t=j/8
                    rod('a9683c',cord(t,-.173+.087*t),cord(t,1.177-.094*t),.04,.031,6)
                if not study:
                    lace(grid)


def trough(study):
    with asset('Pump trough',HOLLOW,'Farm well. The pump sends a thread of water to the near end. +Z is the draw side.',STONE):
        lathe('796957',0,0,[(-.74,1.347),(.16,1.259),(.903,1.132)],12,pi/12)
        hoop('bda990',0,.921,0,1.066,.332,.174,12)
        with finish(LIME,'water'):
            lathe('4a9e9c',0,0,[(.875,1.053),(.928,1.035)],12,pi/12)
        with finish(surface='copper'):
            chain('7e5632',[(.052,.681,-1.062),(0,1.719,-1.027),(-.011,1.862,-.943),
                (-.02,1.91,-.781),(-.02,1.913,.07),(-.017,1.868,.212),(-.034,1.73,.27)],
                [.167,.137,.134,.134,.108,.103,.106],10)
        if not study:
            lip()


def yew(study):
    with asset('Scarp yew',HOLLOW,'Owns the windward edge. The boughs and the ribbons blow along +X.',BARK,.162):
        root([(0,-.843,0,.695),(.019,.266,0,.583),(-.03,.921,.148,.513),
              (-.638,1.623,.054,.489),(-.744,2.384,-.24,.428),
              (-.322,3.204,-.145,.388),(.635,3.721,-.091,.318),
              (.986,4.392,.119,.242),(1.785,5.083,.076,.12),(2.68,5.696,.154,.038)],14,3,1,bark)
        stool(.524,2.054,bark,not study)
        for stem in [
            [(-.649,2.174,-.112,.276),(-1.057,2.986,-.065,.178),(-1.316,3.183,.195,.133),
             (-1.71,3.711,.204,.077),(-1.714,4.22,.25,.016)],
            [(-.479,2.672,-.201,.227),(-.204,3.092,-.923,.18),(1.01,3.263,-1.384,.119),(2.378,3.755,-1.767,.032)],
            [(-.326,3.088,-.147,.253),(-.141,3.746,.749,.169),(.712,3.684,1.286,.097),
             (1.076,4.067,1.368,.078),(2.193,4.401,1.269,.032)],
            [(-.697,2.561,.016,.276),(-.952,3.324,-.227,.222),(-.628,4.09,.164,.183),
             (-.831,4.633,.255,.081),(-.37,5.357,.398,.035)],
            [(.506,3.656,-.138,.256),(1.086,3.552,.06,.212),(2.24,3.97,.046,.16),
             (2.94,3.951,.037,.083),(3.836,4.213,.07,.042)]]:
            root(stem,8,2,.86,bark)
        for i,(x,y,z,w,h,d,r) in enumerate([
            (-1.397,4.369,.156,.913,1.127,.864,.283),(-.664,5.113,.092,.742,1.147,1.168,.446),
            (.285,5.732,-.007,1.431,.813,.923,.613),(1.52,5.521,-.611,1.563,.877,1.183,.371),
            (2.762,5.616,-.024,1.476,.653,.796,.553),(3.469,4.773,-.09,1.729,.706,.874,.389),
            (2.112,4.69,.363,1.521,.744,1.045,.326),(1.126,4.302,1.281,1.433,.643,.976,.361),
            (1.98,3.948,-1.344,1.597,.712,.968,.269),(-.274,4.193,-1.097,1.664,1.04,.917,.523)]):
            pad((x,y-.16,z),w*.96,h*.82,d,shade,False,r,True)
            pad((x+.067,y+.262,z-.016),w*.946,h*.67,d*.88,green,not study,r,True)
            if not study:
                tips(i,x,y,z,w,h,d,r)
        if not study:
            grain()


def build(study):
    mill(study)
    rotor(study)
    trough(study)
    yew(study)


def stonework():
    # Build the battered foot from staggered courses. The arch sits 52 cm
    # proud of the lime mortar. Leave a return on each side inside the jambs.
    with finish(STONE):
        heights=[-.91,.082,.611,1.176,1.621,2.035,2.43,2.907,3.126]
        for j,(lo,hi) in enumerate(zip(heights,heights[1:])):
            n=(19,25,22,23,26,25,23,28)[j]
            r=3.271-.137*lo
            for i in range(n):
                u=tau*(i+.411*(j%2))/n+.584
                if cos(u-.584)>.916:
                    continue
                with at(yaw=u):
                    w=tau*r/n
                    h=hi-lo
                    with at(0,.5*(lo+hi),r-.196,pitch=-.129,roll=rand(-.046,.046)):
                        plank(rgb(pick(shale),.83+.054*j),0,0,.014,
                              w*rand(.906,1.057),h*rand(.89,1.054),rand(.302,.479),.066)
            if j<4:
                for i in (2,4,6,7):
                    with at(yaw=i*tau/8+pi/8):
                        with at(rand(-.034,.034),.5*(lo+hi),3.83-.203*lo,pitch=-.127):
                            plank(pick(shale),0,0,0,.722-.067*j,hi-lo+.01,.503,.072)
        with at(yaw=.584):
            for side in (-1,1):
                for i in range(5):
                    with at(side*.974,.257+.429*i,3.203-i*.035,roll=rand(-.032,.046),pitch=-.103):
                        plank(pick(shale),0,0,0,.396+rand(-.042,.037),.427,.724,.045)
            for i in range(9):
                a=(i-4)*pi/9
                with at(roll=a):
                    with at(2.12*sin(a),.971+2.12*cos(a),3.106):
                        plank(rgb(pick(shale),1.062 if i==4 else .946),0,0,0,
                              .37 if i!=4 else .403,.431 if i!=4 else .53,.641 if i!=4 else .73,.038)
            for i in range(3):
                plank(pick(shale),0,.147-i*.114,3.61+.366*i,1.998+.261*i,.274,.642,.067)
    for i in range(10):
        a=tau*i/10+.083
        if cos(a-.584)>.82:
            continue
        with at(yaw=a):
            with finish(LIME):
                for j in range(4):
                    oval(pick(MOSS),.277*j-.632,.07+.044*sin(j),3.346-.05*j,
                         rand(.211,.377),.136,.328,6,.138)


def carpenter():
    with at(yaw=.584):
        for i in range(-3,4):
            h=1.99+(.721**2-(i*.209)**2)**.5
            with at(i*.214,.15+h*.5,3.253,roll=.007*sin(i)):
                plank(pick(BOARDS),0,0,0,.213,h,.107,.016)
                plank('ba8449',.054,.031,.053,.017,h*.84,.007)
        for side in (-1,1):
            for h in (.619,1.901):
                with finish(surface='iron'):
                    plank('473333',side*.528,h,3.324,.585,.143,.061,.019)
                    rod('56423a',(side*.752,h-.136,3.367),(side*.752,h+.136,3.367),.063,.059,8)
                    for i in range(3):
                        pin(side*(.631-.127*i),h,3.363,.022,'ca925a')
        with finish(surface='iron'):
            with at(.179,1.172,3.406,pitch=pi/2):
                hoop('493933',0,0,0,.113,.035,.041,12)
            rod(BRONZE,(.179,1.281,3.298),(.179,1.281,3.454),.071,.054,8)
    for i in range(8):
        with at(yaw=i*tau/8):
            if i%2==0:
                for x in (-1,1):
                    beam(pick(TIMBER),(x*.95,6.148,2.399),(x*.067,7.573,2.298),.153)
                continue
            with at(0,5.041,2.619,pitch=-.121):
                plank('462822',0,0,-.013,1.161,1.773,.221,.067)
                plank('223540',0,0,.101,.923,1.467,.079,.032)
                for side in (-1,1):
                    plank(pick(BOARDS),side*.53,0,.113,.142,1.873,.164,.027)
                    plank(pick(BOARDS),0,side*.862,.136,1.409,.163,.284,.037)
                    for j in range(-3,4):
                        lo=max(-.424,(-.704-j*.43)/1.4)
                        hi=min(.424,(.704-j*.43)/1.4)
                        if lo<hi:
                            rod('849198',(lo*side,j*.43+lo*1.4,.155),
                                (hi*side,j*.43+hi*1.4,.155),.022,n=5)
                if i in (1,7):
                    plank('754126',0,-.932,.332,1.273,.274,.443,.021)
                    plank('a35934',0,-.801,.381,1.39,.093,.494,.019)
                    for j in range(11):
                        with at((j-5)*.11,-.834,.504+.087*cos(j),roll=.14*sin(j*2.412)):
                            with finish(LIME):
                                oval(pick(MOSS),0,.102,.018,.141,.182,.172,5,.11)
                                oval(pick(hemp),0,rand(.197,.28),.119,.094,.082,.093,5,.099)
    for h,r,d in ((3.099,2.952,.097),(3.488,2.856,.075),(7.397,2.395,.065)):
        hoop(pick(BOARDS),0,h,0,r,.097,d,16)
    # A basket winch for the workers on the roof. A slack loop beside the
    # pulley shows where the missing bucket has gone.
    with at(yaw=1.405):
        beam('734026',(0,6.59,2.247),(0,6.791,4.889),.222)
        beam('633123',(0,5.432,2.417),(0,6.73,3.804),.153)
        for j in range(4):
            with at(0,6.768,4.314+.06*j,pitch=pi*.5):
                hoop('c78b4b',0,0,0,.163,.049,.05,9)
        cable('a56931',[(0,6.728,4.424),(.014,6.277,4.432),(.019,5.728,4.438),
                          (.009,5.427,4.354),(-.035,5.307,4.212),(-.041,5.426,4.092),
                          (-.037,6.236,4.38)],.022)
        with finish(surface='iron'):
            rod('513934',(-.18,6.52,4.431),(.18,6.52,4.431),.139,.137,10)


def roof():
    # Courses oversail each other. The grain of the painted tile follows
    # the pitch of each course. The eave turns under in a thin dark band.
    hoop('3a2942',0,7.929,0,3.351,.18,.173,26)
    rows=[(7.808,3.593,27),(8.123,2.98,24),(8.469,2.449,23),(8.802,2.104,20),
          (9.148,1.743,18),(9.494,1.45,17),(9.848,1.215,15),(10.238,.948,14),
          (10.605,.76,12),(10.973,.564,10),(11.401,.333,8),(11.621,.214,7)]
    with finish(STONE):
        for j,((y,r,n),(ny,nr,_)) in enumerate(zip(rows,rows[1:])):
            for i in range(n):
                a=tau*(i+.39*(j%2))/n
                edge=.058*sin(i*1.32-j)*min(r,1)
                def point(f,h,d):
                    ang=a+f*pi/n
                    length=r+(nr-r)*h+d+edge*(1-h)
                    return (sin(ang)*length,y+(ny-y)*h-.051*f*f+.037*edge,cos(ang)*length)
                grid=[[point(f,h,.018) for f in (-1.015,.034,1.015)] for h in (0,1.186)]
                back=[[point(f,h,-.086) for f in (-1.015,.034,1.015)] for h in (0,1.186)]
                quilt(rgb(pick(slate),1.073 if j%3==0 else .981),grid,back)


def vane():
    with finish(surface='copper'):
        oval('a66229',0,11.873,0,.278,.283,.277,10,.011)
        rod('c88337',(-1.139,12.407,0),(1.232,12.443,0),.048,.043,7)
        relief(GOLD,[(-1.408,12.394),(-.852,12.649),(-.922,12.406),(-.824,12.199)],0,.1)
        for j in range(3):
            with at(.833+.201*j,12.433,0,roll=-.419):
                plank('d4882f',0,0,0,.134,.436,.118,.023)
        oval('c47d2c',-.029,12.917,0,.419,.298,.165,9,.044)
        chain('dc9432',[(-.139,12.934,0),(-.311,13.139,0),(-.402,13.352,0)],
              [.201,.141,.167],8)
        relief('ffbd50',[(-.78,13.33),(-.521,13.429),(-.495,13.292)],0,.1)
        for i in range(3):
            oval('a25225',-.55+.124*i,13.52+.046*(i%2),0,.068,.107,.049,6,.01)
            chain(rgb('dd982f',.78+.12*i),[(.176,12.862,0),(.435,13.126-.078*i,.014),
                  (.692,13.258-.148*i,.046),(.895-.044*i,13.114-.239*i,.08)],[.081,.108,.086,.013],7)
        for i in (-1,1):
            rod('bb7938',(.08*i,12.432,0),(.123*i,12.789,0),.032,n=6)


def lace(grid):
    for j in (3,6,9,10,12):
        cable('bc8850' if j!=10 else '813722',[(x,y,z+.016) for x,y,z in grid[j]],.019)
    for k in (0,3,6):
        cable('bc905f',[(row[k][0],row[k][1],row[k][2]+.021) for row in grid],.015)
    for j in (2,4,6,8,10,12):
        for k in (0,-1):
            x,y,z=grid[j][k]
            rod('ac7f42',(x,y-.071,z+.121),(x,y+.067,z-.151),.035,.035,6)


def lip():
    for j in range(3):
        for i in range(12):
            with at(yaw=tau*(i+.48*(j%2))/12):
                with at(0,.147+.309*j,1.076-.049*j,pitch=-.16,roll=rand(-.042,.042)):
                    plank(rgb(pick(shale),.822+.116*j),0,0,.033,.606-.019*j,
                          rand(.292,.316),.365,.044)
                if j==2:
                    with at(0,1.03,1.038):
                        plank(pick(shale),0,0,0,.553,.179,.477,.03)
    with finish(surface='copper'):
        for h in (.99,1.194,1.627):
            hoop('b88a52',.034,h,-1.043,.171,.067,.067,11)
        rod('c88641',(-.036,1.692,.272),(-.035,1.797,.266),.131,.134,11)
        rod('403737',(-.036,1.673,.272),(-.035,1.707,.266),.103,.104,10)
        rod('c6873c',(-.237,1.443,-1.047),(.243,1.443,-1.047),.111,.087,10)
        with at(.246,1.443,-1.047,roll=pi/2):
            hoop('ab5f37',0,0,0,.237,.064,.053,14)
            for i in range(5):
                rod('784331',(0,0,0),(.235*cos(i*tau/5),0,.235*sin(i*tau/5)),.019,n=5)
    with finish(LIME,'water'):
        chain('8fddd0',[(-.035,1.709,.267),(-.035,1.568,.297),(-.03,1.259,.336),(-.021,.917,.352)],
              [.066,.048,.035,.041],7)
        for i in range(3):
            hoop('b1ded4',-.022,.933+i*.001,.358,.131+.117*i,.018-.003*i,.009,14)
        for j in range(9):
            oval('c5eedc',-.03+.132*sin(j*2.37),.927+.027*(j%3),.345+.137*cos(j*2.37),.027,.049,.036,5)
    with finish(LIME):
        for j in range(5):
            with at(yaw=1.84+.614*j):
                oval(pick(MOSS),0,.142,1.213,.374,.179,.188,n=6,noise=.104)


def tips(i,x,y,z,w,h,d,r):
    # A few long wind-packed sprays beyond the canopy, well above the
    # walkable silhouette. The small clusters follow the main leaning form.
    with variation('lee'+str(i)):
        with at(x,y+.201,z,roll=r), finish(LIME):
            for j in range(5):
                a=tau*j/5
                q=V((.616*w,.396*h*sin(a),.38*d*cos(a)))
                tip=V((w*rand(.96,1.52),h*rand(.08,.31)+h*.627*sin(a),d*.673*cos(a)))
                c=pick(green if j<3 else shade)
                chain(c,[q,q.lerp(tip,.578),tip],[h*.306,h*.212,.017],6)
                for k in range(3):
                    t=.51+k*.189
                    u=q.lerp(tip,t)
                    blade(rgb(c,1.08),u,u+V((.18,.19-.043*k,.071*(1-k))),V((0,.026,.067)),(0,.061,0))


def grain():
    knot(-.705,2.088,.237,.167,-.09)
    chain('ae7842',[(.214,.157,.598),(.127,.815,.638),(-.391,1.482,.483),
          (-.619,1.916,.329)],[.064,.082,.063,.018],6)
    chain('cb914c',[(.104,.811,.647),(-.389,1.483,.499),(-.634,1.953,.331)],[.021,.019,.011],5)
    for h in (.956,1.076):
        with at(-.106,h,.14,roll=.554):
            hoop('b85233',0,0,0,.507,.064,.105,13)
    for j in range(2):
        with finish(LIME,'linen'):
            strip('bd482a',[[(x,y+k*.083,z) for k in (0,1)] for x,y,z in
                 [(.271,1.207,.117),(.776,.953-.212*j,.03),(1.122,1.011-.183*j,-.145),
                  (1.57-.191*j,.838-.258*j,-.206)]],(0,0,-.033))
