"""Greenward Lodge's paired-cedar threshold and supper for two."""
from craft import (BARK, BOARDS, BRONZE, DARK, DEEP, GOLD, IRON, LIME, SILVER, SLATES, STEEL,
    STONE, TIMBER, asset, at, beam, cable, cedar, chain, cos, diamond, finish, hoop, lamp, lathe,
    loft, oval, pi, pick, pin, plank, rand, relief, ridge, rod, sin, tau)
from frames import roof, gable, window, chimney
from wild import root, bracket

PINE=('70432d','804931','925331','824929','7e4f32')
GREEN=('344745','476264','456060','44645c','4c665c','436147')


def wall(half,z,door=False):
    for j in range(15):
        y=.246+j*.211
        # The daylight in the window openings comes through the actual lattice.
        if door:
            for s in [-1,1]:
                plank(pick(PINE),s*2.045,y,z,2.38,.208,.204,.012)
        elif 3<j<11:
            w=half-.627
            for s in [-1,1]:
                plank(pick(PINE),s*(half-w*.5),y,z,w,.207,.188,.014)
        else:
            plank(pick(PINE),0,y,z,half*2,.207,.195,.014)
    for s in [-1,1]:
        plank(DARK,s*half,1.714,z,.268,3.376,.292,.035)
        plank('6f3a29',s*half,.346,z,.303,.076,.322,.016)
    if door:
        for x in [-2.034,2.034]:
            window(x,1.748,z+.098,False)
        return
    with at(0,1.708,z):
        for s in (-1,1):
            plank(TIMBER[0],s*.693,0,0,.138,1.598,.274,.021)
            plank(pick(BOARDS),0,s*.735,0,1.607,.13,.429,.02)
            for i in [-1,0,1]:
                u=i*.351
                a=.645-abs(u)
                beam('bb8141',(u-a,(-u-a)*s,0),(u+a,(-u+a)*s,0),.046)
                beam('a26939',(u-a,(-u-a)*s,.032),(u+a,(-u+a)*s,.032),.029)
        plank('a16435',0,0,0,.077,1.422,.089,.009)
        for j in [-1,1]:
            with at(x=j*.74,z=.191,yaw=-j*.125):
                for i in range(4):
                    plank(pick(GREEN),j*(.084+i*.154),0,0,.151,1.326,.083,.012)
                for y in [-.46,.46]:
                    plank(IRON,.31*j,y,.044,.694,.091,.033,.007)
                    pin(.536*j,y,.076,.027,'bf874a')
    with finish(STONE):
        for j in range(9):
            plank(pick(SLATES),(j-4)*half/4.5,.129,z,half/4.5-.017,.403,.476,.043)


def entrance():
    for s in [-1,1]:
        plank('4e3023',s*.858,1.416,2.585,.22,2.778,.331,.025)
        with finish(STONE):
            plank('918271',s*.852,.322,2.581,.301,.413,.421,.028)
        pin(s*.862,2.411,2.776,.042,BRONZE)
    plank('5e3926',0,2.952,2.583,1.869,.906,.361,.032)
    plank('513124',0,2.591,2.751,2.17,.169,.242,.029)
    # Keep the emblem above the step in sight from the approach and under the eave.
    for s in (-1,1):
        rod(IRON,(.723*s,2.608,4.087),(.723*s,2.608,4.851),.057,n=7)
    with at(0,2.654,4.788,scale=1.35):
        rim=[(-.735,-.217),(-.421,-.335),(.387,-.335),(.716,-.201),
             (.716,.169),(.377,.314),(-.35,.314),(-.735,.179)]
        relief('604127',rim,0,.142)
        relief('d0a159',[(x*.93,y*.887) for x,y in rim],.075,.076)
        for s in [-1,1]:
            cedar(s*.218,-.223,.118,1.065,'24523a')
            pin(s*.548,-.02,.136,.027,BRONZE)
    # Door left ajar, swinging in towards the side wall.
    with at(-.733,.166,2.388,yaw=2.06):
        for j in range(7):
            plank(pick(GREEN),.106+j*.208,1.168,0,.205,2.308,.094,.014)
        for h in [.352,1.927]:
            plank(DARK,.709,h,-.064,1.436,.164,.061,.014)
            plank(IRON,.425,h,.065,.947,.102,.049,.008)
            diamond(IRON,.907,h,.071,.114)
        diamond(IRON,1.203,1.106,.054,.107)
        pin(1.203,1.11,.104,.047,GOLD)
    for x in (-3.106,3.106):
        plank(TIMBER[3],x,1.352,4.089,.247,2.721,.257,.027)
        ridge((x,1.771,4.091),(x*.774,2.63,4.091),.142,.151,TIMBER[1])
        beam('714022',(x,1.94,4.089),(x,3.051,2.93),.165)
        with finish(STONE):
            plank(pick(SLATES),x,.225,4.089,.475,.601,.45,.046)
            plank(pick(SLATES),x,.499,4.089,.506,.128,.496,.024)
        plank(IRON,x,.621,4.087,.271,.161,.283,.012)
        pin(x,.621,4.239,.031,STEEL)
    plank('573123',0,2.603,4.059,7.223,.202,.193,.023)
    with at(y=2.976,z=3.411,pitch=.287):
        for j in range(11):
            plank(TIMBER[j%5],(j-5)*.695,-.085,0,.167,.187,2.588,.032)
        plank(DARK,0,0,0,7.45,.117,2.458,.023)
        for i in range(5):
            for j in range(14):
                with at((j-6.5)*.537,.088,(i-2)*.475,pitch=-.094):
                    plank(pick(GREEN),0,0,0,.536,.098,rand(.551,.627),.018)
    for x in (-1.149,1.149):
        rod(IRON,(x,2.703,2.559),(x,2.703,3.033),.044)
        lamp(x,2.704,2.986,1.002)
    with finish(STONE):
        for j in range(10):
            plank(pick(SLATES),(j-4.5)*.638,.031,4.413,.637,.185,.446,.034)
    for j in range(7):
        plank(pick(PINE),0,.072,2.684+.223*j,6.434,.157,.22,.019)


def lodge():
    wall(3.208,2.551,True)
    with at(yaw=pi):
        wall(3.208,2.682)
    for s in (-1,1):
        with at(yaw=s*pi/2):
            wall(2.643,3.207)
    gable(2.551,3.22,3.205,4.01)
    with at(yaw=pi):
        gable(2.682,3.22,3.205,4.01)
    # Deck surface .161 m. One removable 2.2 m board over a real opening.
    for j in range(18):
        z=(j-8.5)*.3
        lo,hi=(-3.296,.396) if j==11 else (-3.296,3.296)
        plank(pick(BOARDS),(lo+hi)*.5,.091,z,hi-lo,.14,.296,.014)
        if j==11:
            plank(pick(BOARDS),2.946,.091,z,.7,.14,.296,.014)
    for x in [-2.9,-1.85,-.54,.397,2.579,3.03]:
        plank(DARK,x,.018,0,.121,.137,5.428,.012)
    for z in [-2.4,-1.201,.063,1.266,2.391]:
        plank(TIMBER[3],0,3.184,z,6.441,.246,.214,.032)
        for s in [-1,1]:
            ridge((3.157*s,2.069,z),(2.28*s,3.212,z),.154,.159,pick(TIMBER))
    for j in range(10):
        plank(pick(TIMBER),(j-4.5)*.656,3.364,0,.653,.139,5.482,.018)
    entrance()
    roof(3.21,4.01,6.84,GREEN)
    chimney(-2.208,4.73,-1.548)
    with finish(STONE):
        for j in range(9):
            plank(pick(SLATES),-2.215,.338+j*.371,-2.16,1.062,.364,.783,.037)
        plank('453735',-2.208,.843,-1.782,.758,1.194,.153,.033)
        for x in [-2.676,-1.744]:
            plank(pick(SLATES),x,.79,-1.738,.214,1.25,.331,.041)
        plank('695852',-2.208,.219,-1.567,1.399,.13,.728,.023)
        plank('a89074',-2.208,1.502,-1.734,1.35,.172,.56,.037)
    for z in [-1.56,-1.38]:
        rod(DARK,(-2.499,.339,z),(-1.937,.34,z),.079,n=7)
    for j in range(4):
        rod('caa56c',(-2.562+.205*j,1.591,-1.665),(-2.562+.205*j,1.742,-1.665),.051,n=8)
    for j in range(6):
        x=.259+cos(j*tau/6)*.489
        z=-.178+sin(j*tau/6)*.487
        cable(IRON,[(0,3.214,0),(x,2.433,z)],.015)
        lamp(x,2.414,z,.71)
    hoop(DARK,.259,2.426,-.178,.489,.073,.107,12)


def loose():
    # The pivot sits at the floor surface on the left end of the board.
    plank('2f252c',1.109,-.128,0,2.218,.044,.337)
    with finish(surface='thread'):
        for j in range(19):
            u=(j-9)*.01
            path=[(.017+i*.184,-.055+.017*sin(i*1.042+j*2.186),u+.034*sin(i*.713+j*.45))
                  for i in range(13)]
            if j%4==0:
                path[-3:]=[(1.679,.011,u+.066),(1.781,.017,.217),(1.971,.012,.39)]
            cable(pick((SILVER,'f5ecde','bcd5d3')),path,rand(.0035,.0071),5)
    with at(y=.012,z=-.068,yaw=.166,roll=.124):
        plank('b07243',1.092,-.041,0,2.181,.123,.285,.017)
        for x in [.093,2.103]:
            rod(IRON,(x,-.029,0),(x,.028,0),.021,n=6)
        for i in range(3):
            chain(pick(BOARDS),[(2.13,-.033,(i-1)*.067),(2.201,-.047,(i-1)*.067),
                  (rand(2.24,2.36),rand(-.096,-.039),(i-1)*.069)],[.038,.033,.004],5)


def setting():
    # Lathed ceramic plate with a green rim and a hollow glaze-lined cup.
    with finish(LIME):
        lathe('f4d395',0,0,[(.003,.097),(.01,.139),(.041,.185),(.052,.185),
             (.059,.171),(.026,.12),(.025,.079)],18)
        hoop('2b6964',0,.056,0,.175,.012,.011,18)
        hoop('ba743e',0,.037,0,.137,.005,.006,18)
        lathe('395e4e',.249,-.096,[(.002,.048),(.024,.068),(.165,.079),
              (.18,.084),(.186,.064),(.053,.056)],12)
        hoop('deb277',.249,.177,-.096,.078,.012,.013,12)
        with at(.325,.104,-.096,pitch=pi/2):
            hoop('3b6952',0,0,0,.05,.024,.026,10)
    oval('cca272',-.225,.025,.048,.042,.016,.063,n=7)
    rod('aa733d',(-.225,.02,.081),(-.232,.013,.232),.014,.016,7)


def bench():
    for s in [-1,1]:
        ridge((s*.379,0,0),(s*.302,.448,0),.118,.413,pick(TIMBER))
        plank(pick(BOARDS),0,.458,s*.111,.996,.092,.218,.019)
    plank(pick(TIMBER),0,.25,0,.732,.127,.069,.009)


def candles():
    lathe('835020',0,0,[(0,.152),(.021,.164),(.046,.114),(.05,.096)],12)
    for x,z,h,r in [(-.041,-.04,.28,.05),(.067,-.003,.186,.039),(-.024,.064,.13,.033)]:
        lathe('edcb86',x,z,[(.046,r),(.81*h,r),(h,r*.91),(h*.951,r*.427)],9)
        rod(DARK,(x,h-.017,z),(x,h+.044,z),.005,n=5)
        for j in range(4):
            a=rand(0,tau)
            oval('f2d89d',x+cos(a)*r*.78,h-.024,z+sin(a)*r*.78,.011,rand(.022,.052),.012,5)
        with finish(surface='glow'):
            loft('ffb945',[(x,h+.017,z,.009,.009),(x,h+.045,z,.023,.021),
                 (x-.003,h+.076,z,.013,.012),(x+.012,h+.112,z,.003,.003)],6)


def threshold():
    # Pairs of intertwined roots draw the eye down a seven-step approach.
    for s in [-1,1]:
        root([(s*2.899,-1.933,1.98,.701),(s*2.473,-.556,1.174,.62),
              (s*1.648,1.021,-.245,.428),(s*.917,2.565,-.996,.464),
              (-s*.487,2.833,-1.721,.348),(-s*1.836,2.867,-2.221,.105)])
        root([(s*1.23,-1.896,-1.891,.616),(s*1.769,-.083,-1.922,.432),
              (s*2.016,1.168,-1.872,.466),(s*.963,2.767,-1.657,.359),
              (-s*1.053,3.456,-1.502,.237),(-s*1.681,3.926,-.447,.101)],11)
        root([(s*2.27,-1.111,2.356,.497),(s*1.684,-.639,.856,.302),
              (s*1.111,-.661,-1.864,.231),(s*1.283,-1.165,-2.463,.056)],9)
        for i in range(4):
            with at(s*(2.37-i*.187),-.339+i*.442,.911-.448*i,yaw=-s*.865):
                bracket(rand(.19,.331))
    with finish(STONE):
        for i in range(7):
            y=-i*.181
            z=1.79-i*.586
            plank(pick(SLATES),0,y-.216,z,2.428,.421,.637,.067)
            for s in (-1,1):
                plank(pick(SLATES),s*1.34,y-.051,z,.263,.583,.641,.046)
    with finish(surface='thread'):
        for s in (-1,1):
            for j in range(3):
                pts=[(s*(1.042+j*.053+.057*cos(.816*i+j)),
                      .186-.106*i+.074*sin(.628*i+j),1.962-i*.38) for i in range(13)]
                cable(pick((SILVER,'c4c6ae','77ddd4')),pts,.011,6)


def voice():
    # One strand is an independent prop. Its ties allow repeated placement on the roots.
    root([(-1.442,4.629,-.317,.371),(-.52,4.461,.097,.238),(.128,4.049,.139,.217),
          (.604,3.412,-.045,.119),(.982,3.232,-.228,.037)],11)
    for j in range(7):
        a=j*2.32
        with finish(surface='thread'):
            pts=[]
            for i in range(27):
                u=i/26
                r=.024+.186*(sin(u*pi)**3)*(.744+.388*cos(u*21+j))+.097*abs(2*u-1)**7
                pts.append((.137*cos(6*u)+r*cos(5.1*u+a),4.161*(1-u),.052+r*sin(8*u+a)))
            cable(pick((SILVER,'a5dad8','b7c8b9')),pts,.008,5)
    with finish(surface='glow'):
        loft('7cedd2',[(-.084,1.811,.051,.003,.003),(-.128,1.956,.051,.056,.055),
             (-.133,2.076,.086,.041,.046),(-.114,2.186,.097,.011,.014)],7)
    for i in range(5):
        with at(-.123,2.344+i*.046,.041,roll=.172):
            hoop(pick((GOLD,DARK)),0,0,0,.126,.024,.021,10)


def build():
    with asset('Greenward · Lodge',DEEP,'Foundation centre. Walk through the porch. Floor at 0.161 m.'):
        lodge()
    with asset('Greenward · Loose board',DEEP,'Set at local (0.396, −0.75, 0.161) in the lodge. Left end acts as pivot.'):
        loose()
    with asset('Greenward · Supper place',DEEP,'Rest on worktop at plate centre. Cup sits to the right.',LIME,.044):
        setting()
    with asset('Greenward · Bench',DEEP,'Midpoint on the floor under seat.'):
        bench()
    with asset('Greenward · Candles',DEEP,'Under the brass saucer. Orange wicks are emissive.',LIME,.04):
        candles()
    with asset('Root Room · Descent',DEEP,'Top tread, 1.79 m toward the front of pivot. Recess earth behind the stairs.',BARK):
        threshold()
    with asset('Root Room · Voice',DEEP,'Tie at floor. Mount high end in a root mass 4.1 m above.',BARK,.05):
        voice()
