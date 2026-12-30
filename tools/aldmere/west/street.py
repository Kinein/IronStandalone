"""Brackenford. Shop furniture and signs for an existing set of four houses.

Work in metres, Y up. Face +Z. The dwelling pivots stay in Western Route.
Hang the shield 1.116 m along the cantilever at its lower edge. The counter
and writing table take their contents at 1.046 and .787 m respectively.
"""
from math import sin,cos,tau,pi,sqrt
from craft import (b, V, at, asset, finish, pick, rand, plank, cable,
                   beam, pin, relief, chain, loft, rod, hoop, quilt, rgb,
                   lathe, oval, lamp, HOLLOW, LIME, WOOD, STONE, IRON,
                   BOARDS, GOLD, DARK, BRONZE, MOSS)
from wild import blade
from aqueduct import leaf
from orchard import flower
from bramble import holly,red,larch
from linden import limeleaf

# Gallery coordinates in Blender axes. Both dressed stalls can be inspected
# from the front without hiding the parts in another row.
axes={'Quill bracket':(-7.176,8.429,3.713),'Blue quill':(-6.06,8.429,3.713),
      'Box geranium':(-8.447,8.429,1.204),'Dyer shutter':(-9.147,8.623,1.847),
      'Writing bench':(-8.498,7.672,0),'Open ledger':(-8.578,7.672,.787),
      'Quill pot':(-7.821,7.663,.787),'Kiln jars':(-6.585,7.886,0),
      'Windblown page':(-7.417,6.807,.051),
      'Cider stall':(.926,8.271,0),'Fair canopy':(.926,8.271,0),
      'Fruit trays':(.217,8.348,1.046),'Press cask':(1.913,8.43,1.046),
      'Tasting cups':(1.084,7.97,1.046),'Market spill':(1.785,6.831,0),
      'Madder strip':(2.137,7.727,1.046)}
blue=('244573','35597d','41679a','406494','28517f','325781')
oak=('76442c','855136','994f28','713522','915131')
hide=('922b1e','ab5028','843321','4a2726','843122')
cooper=('994c20','ac602b','914724','ac6835','945529','914326','bb683a')
blossom=('f34224','f03c18','ed6337','df2a12','e74e26','ea3023')
apple=('ae2416','d6280c','ca3215','e04a14','c2230d','b11a0e')
pear=('be8a1b','e9ad21','c7830b','f9c82d','e4a023','dba91a')
hem=('ffbd44','ef9f16','f6b02f','e7941d','ffc143')
cream=('fff0ca','fff4d8','ffefc8','ffe4a8','f8eabd')


def herald(study):
    with asset('Quill bracket',HOLLOW,'Beam for an iron-hung sign. Attach to a corner post with +X out.',WOOD,.159):
        plank('82512c',.821,.113,0,2.081,.19,.191,.026)
        plank('63391e',.016,-.671,-.003,.231,1.749,.248,.021)
        chain('874827',[(-.01,-1.259,0),(.092,-.741,.006),(.284,-.338,0),
              (.594,-.098,0),(.971,.083,-.003)],[.102,.122,.115,.098,.091],8)
        if not study:carving()

    with asset('Blue quill',HOLLOW,'Two painted faces. Pivot midway between the chain loops, at the beam.',WOOD,.114):
        shield=[(0,-.214),(.242,-.262),(.448,-.388),(.617,-.326),(.576,-.603),
                (.565,-.971),(.48,-1.204),(.364,-1.322),(.171,-1.427),(0,-1.576),
                (-.171,-1.427),(-.364,-1.322),(-.48,-1.204),(-.565,-.971),
                (-.576,-.603),(-.617,-.326),(-.448,-.388),(-.242,-.262)]
        relief('89562e',shield,0,.165)
        for s in (-1,1):
            with at(y=-.871,yaw=0 if s==1 else pi,scale=.908):
                relief('315b8e',[(x,y+.871) for x,y in shield],.084,.053)
                if study:
                    with at(roll=-.709):
                        oval('ffedbd',0,.191,.116,.101,.347,.044,8)
                    plank('ffd79b',0,-.284,.134,.619,.197,.057)
                else:signface(shield)
        for s in (-1,1):
            with at(x=s*.388):
                if study:rod(IRON,(0,-.421,0),(0,.018,0),.032)
                else:links()


def sill(study):
    with asset('Box geranium',HOLLOW,'Window box at sill level. Scarlet heads tumble towards the road.',WOOD,.139):
        plank('76472a',0,-.131,.176,1.443,.249,.453,.023)
        with finish(LIME):
            for i,k in enumerate([.183,.223,.171,.179,.257,.231,.188]):
                with at((i-3)*.192,.042+.048*sin(i*2),rand(.149,.255),yaw=rand(-.475,.475)):
                    oval(pick(holly),0,.017,.024,.214,.153,k,6,.189)
                    if study:oval(pick(blossom),0,k,.126,.147,.079,.13,6)
                    else:geranium(k,i)
        if not study:planter()
    with asset('Dyer shutter',HOLLOW,'Hinge at the right edge. Swing about Y to suit a half-open casement.'):
        for i in range(3):
            plank(pick(blue),-.085-i*.13,0,0,.127,1.283,.072,.012)
        for j in (-1,1):
            plank('26415f',-.211,.423*j,.043,.402,.127,.066,.011)
        if not study:hardware()


def studyhall(study):
    with asset('Writing bench',HOLLOW,'Sawn writing table. The height of the top surface is .787.',WOOD,.143):
        for s in (-1,1):
            with at(.743*s,.372,0,roll=.087*s):
                for j in (-1,1):
                    plank(pick(larch),0,-.076,j*.202,.124,.827,.139,.017)
                plank('75482b',0,.221,0,.147,.113,.62,.016)
            beam('84502a',(s*.719,.229,.013),(s*.342,.683,.014),.113)
        plank('754526',0,.266,0,1.677,.106,.133,.011)
        for i in (-1,0,1):
            plank(pick(BOARDS),0,.725,.216*i,2.027,.124,.211,.024)
        if not study:linen()

    with asset('Open ledger',HOLLOW,'Folio and calfskin bindings. Seat on a bench or desk.',WOOD,.143):
        for i in range(2):
            with at(-.521,.072+i*.129,.038,yaw=-.164+i*.373):
                if study:plank('81462c',0,0,0,.319,.121,.46,.014)
                else:book(i)
        with at(.24,.018,0,yaw=-.246):
            for j in (-1,1):
                with at(.144*j,.029,0,roll=-j*.139):
                    if study:plank('e1c088',0,0,0,.293,.074,.422,.009)
                    else:folio(j)
    with asset('Quill pot',HOLLOW,'Inkwell and pen with the same silhouette as the shield.',LIME,.114):
        plank('18265b',0,.071,0,.159,.148,.156,.024)
        with at(0,.134,0,roll=-.521,pitch=-.224):
            if study:oval('eee3b1',0,.359,0,.053,.224,.036)
            else:feather(1.022)
        if not study:flask()

    with asset('Kiln jars',HOLLOW,'Two glazed water jars. One handle was reset in a different clay.',STONE,.155):
        for i,(x,z,k) in enumerate([(0,.011,1.167),(.447,.137,.786)]):
            with at(x,0,z,scale=k,yaw=.039+i*.614):
                lathe('c07927' if not i else 'a45a2c',0,0,[(-.037,.123),(.03,.153),
                      (.178,.209),(.363,.22),(.508,.152),(.574,.073),(.644,.093),(.654,.119)],12)
                if not study:handles(i)
    with asset('Windblown page',HOLLOW,'A loose leaf of the ledger. Pivot on the fold.',LIME,.021):
        if study:plank('f7e2bb',0,.006,0,.226,.007,.323)
        else:loose()


def market(study):
    with asset('Cider stall',HOLLOW,'Open on the back. Counter top at 1.046. High end of the canopy to -Z.',WOOD,.164):
        for s in (-1,1):
            plank('774224',s*1.564,1.524,-.512,.166,3.253,.172,.022)
            plank('855331',s*1.564,1.118,.411,.152,2.437,.159,.022)
            beam('744429',(s*1.564,1.698,.425),(s*1.564,2.442,-.47),.112)
            beam('81432a',(s*1.563,1.912,.404),(s*1.562,2.352,.912),.102)
            beam('714022',(s*1.553,3.126,-.598),(s*1.553,2.339,.895),.102)
            beam('81412c',(s*1.564,2.211,.417),(s*1.552,2.553,.436),.114)
            for x in (-1,1):plank(pick(oak),s*1.557,.486,x*.413,.191,1.075,.184,.023)
            beam('865534',(s*1.527,.108,.504),(s*.983,.888,.491),.11)
        for y,z in [(3.126,-.598),(2.343,.892)]:
            rod('8d5931',(-1.914,y,z),(1.893,y,z),.075,.081,9)
        for z in [.417,-.432]:
            for y in [.123,.874]:plank('995427',.017,y,z,3.114,.119,.168,.026)
        for i in range(-6,7):
            plank(pick(oak),i*.226,.48,.344,.222,.951,.095,.013)
        for i in range(-2,3):
            plank(pick(BOARDS),0,.982,i*.22,3.462,.128,.218,.019)
        if not study:joinery()

    with asset('Fair canopy',HOLLOW,'Hangs loose in front. Same origin as Cider stall.',LIME,.067):
        with finish(surface='linen'):
            if study:
                for i in range(9):
                    with at((i-4)*.391,2.804,.154,pitch=.484):
                        plank('d99025' if i%2==0 else 'fff0cc',0,0,0,.39,.066,1.824)
                    plank('e4a22c' if i%2==0 else 'efd7b3',(i-4)*.391,2.229,.993,.387,.362,.063)
            else:awning()


def provisions(study):
    with asset('Fruit trays',HOLLOW,'Pears on the low shelf, red apples above. Front at +Z.',WOOD,.168):
        for j in [0,1]:
            with at(0,.081+j*.442,.061-j*.059,pitch=.438+j*.129):
                plank('764025',0,.105,0,1.139,.058,.686,.016)
                plank('a1642d',0,.163,.327,1.198,.167,.051,.013)
                for s in (-1,1):
                    plank('8b572e',.583*s,.201,0,.061,.225,.707,.015)
                with finish(LIME):
                    for i in range(5):
                        for l in range(2):
                            with at((i-2)*.214+rand(-.024,.027),.221+rand(-.036,.025),
                                    -.149+.253*l,yaw=rand(-.839,.721),roll=rand(-.211,.233)):
                                if study:oval('c83212' if j else 'e6b720',0,0,0,.111,.126,.108,8)
                                else:fruit(j)
        for s in (-1,1):
            plank('623a28',.499*s,.324,-.268,.079,.639,.097,.011)
        if not study:slats()
    with asset('Press cask',HOLLOW,'Spigot facing +Z. Place at rear of counter.',WOOD,.177):
        for i in (-1,1):plank(pick(oak),.204*i,.069,0,.156,.144,.73,.027)
        with at(y=.464,pitch=pi/2):
            lathe('91552a',0,0,[(-.418,.346),(-.283,.382),(-.091,.405),
                  (.162,.394),(.32,.373),(.411,.357)],14)
            if not study:barrel()
        if study:rod('d19623',(0,.331,.39),(0,.331,.603),.057)
        else:spigot()
    with asset('Tasting cups',HOLLOW,'A pair of fired clay mugs for cider.',STONE,.071):
        for j in range(2):
            with at(.207*j,0,.012+j*.036,yaw=.42-1.6*j):
                lathe('e3b881' if j else 'f3e5b5',0,0,[(0,.06),(.037,.087),(.149,.077),(.197,.082)],10)
                if not study:mug()
    with asset('Market spill',HOLLOW,'Upset creel with a trail of apples pointing out into the lane.',WOOD,.114):
        with at(.049,.278,0,pitch=1.733,yaw=-.796):
            if study:lathe('9f6727',0,0,[(-.162,.19),(.012,.248),(.211,.289)],12)
            else:
                lathe('8d5223',0,0,[(-.171,.194),(-.143,.209),(.057,.267),(.204,.289),
                      (.201,.258),(.057,.224),(-.117,.18)],16)
                weave()
        with finish(LIME):
            for x,z in [(-.426,.202),(-.217,.35),(-.686,.288),(-.781,.487),(-1.024,.323),(-.413,.604)]:
                with at(x,.087,z,roll=rand(-.822,.452),scale=rand(.807,.949)):
                    if study:oval('de301b',0,0,0,.105)
                    else:fruit(1)
    with asset('Madder strip',HOLLOW,'Red rag over a counter edge. Move separately after the raid.',LIME,.062):
        with finish(surface='linen'):
            if study:plank('ab2c14',0,-.344,.018,.361,.701,.054)
            else:strip()


def build(study):
    herald(study)
    sill(study)
    studyhall(study)
    market(study)
    provisions(study)


def carving():
    with finish(surface='iron'):
        for y in (-1.396,-1.272,-.612,.032):
            plank('4e3b2b',.006,y,0,.257,.069,.273,.011)
            for s in (-1,1):
                pin(.019,y,s*.143,.024,'b38754')
        # A lamp at the tip catches the eye even from the far orchard.
        hook=[(1.785,.088,0),(1.984,.036,.004),(2.033,-.073,.012),
              (2.019,-.166,.021),(1.949,-.217,.025),(1.888,-.189,.021),(1.887,-.123,.013)]
        cable(IRON,hook,.027,7)
    lamp(1.954,-.178,.002,.896)
    # Acanthus along both faces of the crook. Turn the growth back on
    # itself at the junction, and cap the leaf trails with a pair of nuts.
    for sign in (-1,1):
        with at(z=.112*sign):
            for i,stem in enumerate([
                [(-.013,-.979,.019),(.092,-.616,.013),(.206,-.418,.043),
                 (.42,-.19,.027),(.752,.053,.019),(1.34,.116,.022),(1.692,.097,.012)],
                [(.221,-.378,.014),(.074,-.218,.023),(.087,-.099,.028),(.166,.032,.009),
                 (.361,.092,.008)]]):
                chain('b37b39',stem,[.044-.023*j/len(stem) for j in range(len(stem))],6)
            for x,y,a,s in [(.103,-.58,-.814,.96),(.158,-.502,.375,.667),(.108,-.667,-1.866,.493),
                    (.199,-.373,-.66,.787),(.421,-.193,-1.243,.736),(.536,-.096,-1.276,.643),
                    (.244,-.346,-.108,.733),(.284,-.288,-.332,.912),(.654,.044,1.031,.662),
                    (.723,.059,-1.113,.624),(1.522,.116,-1.731,.841),(1.619,.091,.922,.699)]:
                with at(x,y,.031*sign,roll=a,scale=s):
                    relief('ce9042',[(0,0),(-.052,.124),(-.028,.208),(.031,.271),
                           (.065,.267),(.079,.193),(.041,.121),(.078,.142),(.029,.044)],0,.049)
                    rod('edb658',(.001,.019,.022*sign),(.012,.205,.026*sign),.017,.006,5)
            for x,y in [(.117,-.78),(.196,-.316),(.81,.125),(1.66,.129)]:
                with at(x,y,.023*sign,roll=-.393):
                    oval('b77322',0,-.071,.009,.052,.082,.049,7)
                    lathe('f4bb51',0,0,[(-.045,.066),(-.016,.057),(.011,.026)],8)
    plank('5f341b',1.805,.13,0,.164,.243,.229,.036)
    plank('926039',1.805,.245,0,.206,.051,.264,.015)
    plank('66371d',.014,-1.574,0,.268,.086,.291,.018)
    lathe('885127',.014,0,[(-1.756,.047),(-1.668,.106),(-1.567,.114)],8)


def links():
    with finish(surface='iron'):
        for i in range(3):
            with at(y=-.045-.131*i,yaw=(i%2)*pi/2,pitch=pi/2):
                hoop('372a29',0,0,0,.087,.033,.036,10)
        plank(IRON,0,-.352,0,.117,.091,.161,.021)


def signface(shield):
    # A lip of bronze catches light around an inset of stained wood.
    outline=[(x*1.054,(y+.871)*1.054,.097) for x,y in shield]
    cable('da9845',outline+[(-.003,outline[0][1],.097)],.04,7)
    cable('ffd578',[(x*.978,y*.978,.119) for x,y,z in outline+[(-.003,outline[0][1],.097)]],.013,5)
    for i,(x,y) in enumerate([(-.488,-.211),(-.339,-.388),(-.176,-.514),(0,-.597),(.17,-.523),(.331,-.409),(.484,-.231)]):
        top=(.467,.524,.612,.652,.618,.517,.461)[i]
        rod('1e3b5f',(x,y,.11),(x,top,.11),.008,.007,4)
        rod('46709d',(x+.012,y,.11),(x+.012,top,.11),.006,.007,4)
    for h in (-1,1):
        pin(h*.442,.368,.114,.026,'a9652f')
    with finish(LIME):
        for j in (-1,1):
            # Spines meet at the centre, pages bow out over a red binding.
            def tip(u,v,z):
                return (j*(.33*u+.075*v),-.371+.193*v+.051*sin(u*pi)+.031*u,z)
            def facing(u,v):return tip(u,v,.191+.039*sin(u*pi))
            with at(z=.137):
                relief('ab6a29',[(-.008,-.406),(.376*j,-.366),(.463*j,-.131),
                       (.12*j,-.12),(.018*j,-.179)],0,.048)
            for i in range(3):
                with at(0,.01*i,.015*i):
                    a=[[facing(u/8,v) for u in range(9)] for v in (0,1)]
                    quilt(('b47b47','d99b58','fff0c8')[i],a,
                         [[(x,y,z-.024) for x,y,z in row] for row in a])
            for i in range(4):
                mark=[]
                for l in range(1,8-(i==0)):
                    x,y,z=facing(l/9,.219+.168*i)
                    mark.append((x,y+.02,z+.032))
                cable('c98c4e',mark,.006,4)
        with at(-.346,-.231,.152,roll=-.681):
            feather(1.884)
    oval('edad47',.013,-.367,.224,.042,.034,.041,7)


def feather(k):
    with at(scale=k):
        # The rachis bends toward the split tip. Unequal barbs branch
        # from a thick vane into three gaps along its pale edge.
        outline=[(0,.101),(-.041,.182),(-.057,.212),(-.058,.253),(-.026,.218),
                 (-.059,.275),(-.052,.349),(-.025,.338),(-.051,.367),
                 (-.034,.413),(-.007,.464),(.042,.501),(.054,.446),(.049,.39),
                 (.021,.343),(.051,.368),(.049,.329),(.032,.277),(.009,.249),
                 (.042,.269),(.036,.235),(.012,.163)]
        relief('f4dfae',outline,0,.021)
        chain('da9746',[(0,-.032,0),(-.002,.097,.012),(-.011,.218,.019),
              (-.009,.33,.021),(.006,.412,.013),(.042,.494,.005)],
              [.008,.009,.009,.007,.005,.002],6)
        for s in (-1,1):
            for i in range(7):
                h=.193+.031*i
                v=.029 if i in (0,6) else .039
                a=-.009+.009*(i/6)**2
                rod('cd9857' if s==1 else 'ffefd3',(a,h,.012),(a+v*s,h+.042,.011),.004,.002,4)


def geranium(k,i):
    for j in range(5):
        a=tau*j/5
        with at(.15*cos(a),.067+.071*sin(a),.141*abs(sin(a)),
                yaw=cos(a),pitch=rand(-1.327,-.121),roll=rand(-1.9,1.495),scale=rand(.508,.784)):
            limeleaf(pick(holly if i%2 else MOSS))
    stem=[(0,-.071,.052),(.043,.144,.086),(.012,k,.119)]
    cable('58852b',stem,.011)
    oval(pick(blossom),.012,k,.119,.122,.102,.107,6,.201)
    for j in range(6):
        a=2.39*j
        with at(.013+.092*cos(a),k+.071*sin(a),.182+.032*sin(4.79*j),
                pitch=-.549-.577*sin(a),yaw=.713*cos(a),roll=a,scale=rand(.04,.087)):
            flower(pick(blossom))


def planter():
    for y in (-.177,-.067):
        plank(pick(larch),0,y,.404,1.518,.109,.081,.013)
    for x in (-.525,.525):
        plank(DARK,x,-.289,.138,.101,.134,.512,.013)
        beam(DARK,(x,-.514,.044),(x,-.291,.312),.094)
        pin(x,-.098,.447,.019,BRONZE)
    with finish(LIME):
        for i in range(9):
            with at(rand(-.727,.737),.016,.364,roll=rand(-.492,.616),scale=rand(.423,.693)):
                leaf(pick(holly))


def hardware():
    for j in (-1,1):
        with finish(surface='iron'):
            rod(IRON,(0,.434*j-.094,.028),(0,.434*j+.094,.028),.039,n=7)
            plank(IRON,-.157,.423*j,.083,.392,.054,.021,.011)
            with at(-.346,.423*j,.095,roll=pi/4):
                plank('4e3f36',0,0,0,.073,.073,.026,.008)
            for x in [-.342,-.072]:
                pin(x,.423*j,.108,.019,'c9975a')
        for x in (-.288,-.138):
            with at(x,j*.562,.032):
                rod('1e3e5a',(-.009,.077*j,.005),(.008,-.029*j,.003),.011,.002,4)
        with finish(surface='linen'):
            for s in (-1,1):
                relief('ba995c',[(-.203,.024*j),(-.203+.043*s,.127*j),
                       (-.203,.248*j),(-.213,.087*j)],.039,.014)


def linen():
    # The table runner can be folded over either edge. A pair of
    # madder stripes changes direction across the corner.
    with finish(LIME,'linen'):
        front=[]
        inner=[]
        folds=[(-.292,.806),(-.057,.81),(.144,.806),(.277,.808),(.32,.793),
               (.362,.751),(.37,.612),(.413,.436),(.384,.274),(.453,.22)]
        for i,(z,y) in enumerate(folds):
            row=[]
            thickness=V((0,folds[min(i+1,9)][0]-folds[max(i-1,0)][0],
                          folds[max(i-1,0)][1]-folds[min(i+1,9)][1])).normalized()
            for j in range(15):
                s=j/14
                t=sin(14*s+.334*i)
                h=(.022*t+.017*cos(29*s)+rand(-.018,.027)) if i==9 else 0
                row.append((-.874+.502*s+.019*sin(i*.619),y+h+.004*t,z+.028*t*max(0,(i-4)/5)))
            front.append(row)
            inner.append([V(p)-thickness*.012 for p in row])
        quilt(lambda i,j:'bd4623' if i in (6,8) or j in (1,12) else cream[(i+j)%5],inner,front)
        for j,q in enumerate(front[-1]):
            rod(pick(cream),q,V(q)+V((.009,-rand(.028,.077),.004)),.011,.004,5)
    for x in [-.804,.771]:
        for z in [-.217,.198]:
            lathe('433329',x,z,[(.782,.021),(.793,.017)],7)


def book(i):
    c=hide[1+i*2]
    plank('d1a569',0,0,0,.309,.081,.425,.014)
    for u in (-1,1):
        plank(c,0,.049*u,0,.341,.021,.459,.011)
        plank('ca9447',.136,.055*u,.175,.057,.014,.072,.005)
    with at(-.147,0,0,pitch=pi/2):
        lathe(c,0,0,[(-.23,.05),(-.21,.06),(.212,.06),(.23,.05)],9)
        for j in [-.179,-.138,.12,.171]:
            hoop('b18142',0,j,0,.061,.009,.017,9)
    for j in [-.031,0,.027]:
        rod('ba8c56',(-.134,j,.208),(.141,j,.215),.005,n=4)
    with at(y=.058,roll=.007):
        for sign in (-1,1):
            rod('ddab52',(.121*sign,.004,.161),(.121*sign,.004,-.163),.004,n=4)
            rod('d29739',(-.126,.004,.159*sign),(.12,.004,.159*sign),.004,n=4)


def folio(s):
    plank('693523',0,-.009,0,.298,.022,.447,.011)
    with finish(LIME,'linen'):
        plank('cf9b5b',0,.015,0,.287,.041,.421,.009)
        def page(u,v,t=0):
            return ((u-.5)*.291,.046+.027*sin(u*pi)+t*u,.407*(v-.5)+.013*u)
        for j in range(3):
            layer=[[page(i/8,v,(j-2)*.012) for i in range(9)] for v in (0,1)]
            quilt(('dea96e','efd59c','ffefc2')[j],layer,
                  [[(x,y-.011,z) for x,y,z in row] for row in layer])
        for j in range(9):
            n=6 if j not in (2,7) else 4
            marks=[V(page(.121+.125*t,.166+j*.083))+V((0,.001,0)) for t in range(n+1)]
            cable('995636' if j==0 else '815c40',marks,.0033,4)
        if s>0:
            with at(-.096,.091,.068,pitch=-.071):
                lathe('bc361d',0,0,[(-.018,.034),(.004,.03),(.009,.025)],9)
                lathe('da5724',0,0,[(.006,.019),(.011,.013)],7)
        else:
            plank('ad3515',.093,.046,.202,.028,.004,.086)


def flask():
    with finish(LIME):
        lathe('182244',0,0,[(.129,.065),(.173,.061),(.189,.043),(.225,.051),(.237,.057)],9)
        lathe('050e1b',0,0,[(.225,.039),(.239,.039)],9)
        with finish(surface='copper'):
            for y in (.212,.231):
                hoop(GOLD,0,y,0,.056,.012,.013,10)
            plank('d4985b',0,.071,.083,.048,.051,.011,.007)


def handles(i):
    for s in ([1] if i else [-1,1]):
        h=[(s*.09,.556,0),(s*.146,.608,0),(s*.214,.581,0),(s*.252,.504,0),
           (s*.243,.429,0),(s*.191,.353,0)]
        chain('974121' if i else 'd38629',h,[.026,.03,.024,.021,.024,.034],7)
    hoop('e7a444',0,.632,0,.106,.037,.036,12)
    lathe('462419',0,0,[(.654,.093),(.661,.092)],12)
    for h,r,c in [(.127,.196,'90502a'),(.351,.22,'eed07a'),(.374,.216,'edd597'),
                  (.408,.204,'7f4e32'),(.455,.181,'ffd78d')]:
        hoop(c,0,h,0,r,.014,.015,12)


def loose():
    def point(u,v):
        lift=max(0,u-v-.33)
        return (.273*(u-.5),.008+.017*sin(u*pi)+.052*lift+.079*lift*lift,.341*(v-.5))
    a=[[point(j/6,i/5) for j in range(7)] for i in range(6)]
    quilt('fcebbb',a,[[(x,y-.007,z) for x,y,z in row] for row in a])
    for i in range(6):
        cable('8c5c3a',[V(point(.133+.126*j,.183+.121*i))+V((0,.001,0)) for j in range(6-(i==4))],.0037,4)

    with at(*point(.736,.835)):
        lathe('a92c17',0,0,[(-.006,.028),(.011,.026),(.014,.019)],9)
        hoop('e04322',0,.015,0,.017,.007,.004,9)


def joinery():
    for s in (-1,1):
        for j in [-1,1]:
            x=1.558*s
            z=j*.414
            with at(x,.181,z):
                plank('51423c',0,0,0,.223,.126,.234,.019)
                pin(0,.01,.124,.027,'87634a')
        for y,z in [(3.124,-.586),(2.342,.881)]:
            with at(1.562*s,y,z):
                for i in [-1,0,1]:
                    # Crossed lashings around each of the two rails.
                    with at(x=.037*i,roll=pi/2):
                        hoop('bb9158',0,0,0,.118,.03,.032,11)
                    with at(z=i*.024,pitch=pi/2+.427):
                        hoop('c0934f',0,-.071,0,.131,.034,.023,11)
                    rod('a5602d',(s*.339,0,0),(s*(.355+i*.002),0,0),.067-.018*i,n=9)
                cable('e0ae62',[(-.041,-.121,.089),(.029,-.158,.059),
                                (.084,-.217,.043),(.022,-.319,.118)],.021,5)
        for i in range(-2,3):
            with finish(surface='iron'):
                lathe('4a3e33',s*1.478,i*.22,[(1.044,.023),(1.057,.027),(1.061,.014)],7)
        with at(1.33*s,.094,.502):
            plank('ad7843',0,.087,0,.288,.072,.062,.012)
            for x in (-.097,.097):pin(x,.086,.032,.019,'635147')
    for j in range(13):
        x=j*.226-1.355
        pin(x,.875,.504,.023,IRON)
        rod('693a26',(x,.237,.391),(x+.053,.499,.391),.015,.002,5)
        if j in (3,7,9):
            oval('603820',x,.611,.386,.034,.068,.018,7)
            oval('ad6d39',x,.611,.393,.019,.042,.016,7)


def awning():
    # Woven stripes bend together at the front spar. Snags in two of
    # the stripes interrupt the silhouette, leaving a clear line of sight.
    path=[(-.723,3.126),(-.705,3.183),(-.648,3.223),(-.544,3.233),
          (-.359,3.094),(-.079,2.904),(.216,2.718),(.541,2.563),
          (.833,2.451),(.934,2.438),(.979,2.398),(.995,2.265),(1.023,2.127),(1.064,2.076)]
    rows=[]
    backing=[]
    n=72
    for j,(z,y) in enumerate(path):
        row=[]
        dv=V((0,path[min(j+1,13)][0]-path[max(j-1,0)][0],
               path[max(j-1,0)][1]-path[min(j+1,13)][1])).normalized()
        for i in range(n+1):
            t=i/n
            a=abs(.5-t)*2
            wave=.018*cos(t*43.28+j*.339)+.014*sin(76*t)+.019*sin(t*24+j*.485)
            tear=max(0,1-abs(i-26)/3)*.131+max(0,1-abs(i-56))*.226+max(0,1-abs(i-23))*.068
            hemline=.026*sin(26*t)+wave+.016*cos(t*28)+tear
            f=max(j-10,0)/3
            # The ridge and outer corners are taut. The low point settles
            # between the uprights, giving a little twist to the free edge.
            dy=-.073*(1-a*a)*sin(j*.32)**2-.036*f
            row.append(((t-.5)*3.519+wave*f,y+dy+wave*(.539+.35*f)+hemline*f*f,
                        z+wave*(1.391*f+.197)-.036*sin(t*pi)*f))
        rows.append(row)
        backing.append([V(p)-dv*.024 for p in row])
    def stripe(i,j):
        gold=(j//8)%2==0
        tone=(hem if gold else cream)[(j%8+i//4)%5]
        return rgb(tone,.952 if i in (0,10,12) else 1.037)
    quilt(stripe,backing,rows)
    for i in [3,20,23,26,28,33,34,41,46,49,53,56,57,63,67]:
        a=V(rows[-1][i])
        chain(stripe(12,i),[a,a+V((.009,-.038,.017)),a+V((-.023,-rand(.061,.154),.022))],
              [.008,.006,.003],4)
    for s in (-1,1):
        cable('e7a54a',[row[0 if s==1 else -1] for row in rows],.023,6)
    # A patch stitched at one end. The lower edge remains sun bleached.
    with at(1.16,2.603,.543,pitch=.423,roll=.007):
        plank('ca9447',0,0,0,.331,.033,.183,.017)
        for j in range(6):
            rod('fff0be',(-.122+.045*j,.019,-.097),(-.114+.045*j,.02,-.058),.006,n=4)


def strip():
    path=[(-.438,.023),(-.162,.014),(-.019,.021),(.038,-.007),(.066,-.066),(.077,-.231),
          (.091,-.394),(.08,-.451),(.083,-.509),(.103,-.683),(.117,-.808)]
    rag=[]
    inside=[]
    tears=[.182,.147,.019,.046,.262,.241,.131,.233,.07,.111,.003,.149,.174]
    for j,(z,y) in enumerate(path):
        dz=path[min(10,j+1)][0]-path[max(0,j-1)][0]
        dy=path[min(10,j+1)][1]-path[max(0,j-1)][1]
        normal=V((0,dz,-dy)).normalized()
        edge=[]
        for i,cut in enumerate(tears):
            a=i/12
            x=(a-.5)*.381+.134*y+.021*sin(j+a)
            fold=.029*cos(19*a+.331*j)
            edge.append((x,y+.26*fold+(cut if j==10 else 0),z+fold))
        rag.append(edge)
        inside.append([V(p)-normal*.012 for p in edge])
    quilt(lambda i,j:red[int(2.42+1.714*sin(j*.92-.293*i))],inside,rag)


def fruit(isapple):
    if isapple:
        c=pick(apple)
        loft(c,[(0,-.089,0,.047,.049),(.004,-.051,0,.098,.094),
            (0,.021,.002,.111,.109),(-.011,.076,0,.093,.083),
            (-.009,.095,.009,.061,.055),(-.008,.073,.011,.036,.03)],8,.08)
        rod('653f27',(-.008,.063,.01),(.017,.153,-.006),.008,.006,5)
        if rand(0,1)<.379:
            blade('729537',(.008,.113,0),(.104,.097,-.026),(.019,.007,.033),(0,.039,.004))
    else:
        loft(pick(pear),[(0,-.087,0,.07,.068),(.004,-.032,0,.112,.111),
            (0,.028,0,.103,.098),(.002,.076,.002,.071,.068),(.016,.117,.002,.042,.041),
            (.024,.138,.006,.026,.027)],8,.067)
        rod('764329',(.02,.128,.004),(.049,.191,.013),.008,.006,5)


def slats():
    for i in range(2):
        with at(0,.081+i*.442,.061-i*.059,pitch=.438+i*.129):
            plank('63391f',0,.212,-.337,1.142,.232,.052,.014)
            for j in (-1,1):
                pin(j*.527,.178,.352,.018,'68412c')
                pin(j*.486,.142,.352,.018,BRONZE)
                with at(.617*j,.196,.012,roll=0):
                    rod('4c2b21',(0,.043,0),(0,-.009,.267),.008,.002,4)
        beam('6e3d25',(-.55+i*1.1,.114,.271),(-.55+i*1.1,.448,-.289),.071)
    plank('5f351b',0,.48,-.308,1.046,.152,.094,.012)


def barrel():
    # Dark gaps identify the staves. The fore hoop sits proud of the face.
    for j in range(14):
        with at(yaw=tau*(j+.5)/14):
            row=[]
            for y,r in [(-.42,.352),(-.28,.384),(-.103,.412),(.123,.405),(.326,.38),(.414,.364)]:
                row.append([(.209*r*t,y,.978*r) for t in [-1,1]])
            quilt(pick(cooper),row,[[(x,y,z-.063) for x,y,z in edge] for edge in row])
    with finish(surface='iron'):
        for y,r,h in [(-.381,.364,.058),(-.152,.41,.068),(.197,.403,.06),(.376,.379,.077)]:
            hoop('464148',0,y,0,r,.032,h,14)
            hoop('676051',0,y+h*.398,0,r+.01,.021,.011,14)
            for j in range(7):
                with at(yaw=tau*j/7):
                    pin(0,y,r+.022,.014,'b79668')
    for j in range(-4,5):
        h=.073*j
        w=2*sqrt(.332**2-h**2)
        plank(pick(cooper),h,.417,0,.071,.024,w,.009)
        for t in (-1,1):
            lathe('553326',h,w*.419*t,[(.427,.009),(.437,.006)],5)
    lathe('765039',0,0,[(.428,.041),(.444,.03)],7)


def spigot():
    with finish(surface='copper'):
        with at(y=.329):
            with at(z=.441,pitch=pi/2):
                lathe('e89a28',0,0,[(-.037,.067),(.012,.076),(.034,.059),(.054,.045),(.073,.037)],11)
            chain('df861f',[(0,0,.492),(0,.006,.553),(0,.011,.605),(0,-.017,.638),
                  (0,-.062,.653),(0,-.109,.647)],[.032,.04,.034,.038,.03,.036],9)
            lathe('ffc34f',0,.553,[(.001,.046),(.044,.045),(.058,.034),(.136,.019)],9)
            rod('f1b141',(-.073,.124,.554),(.073,.124,.554),.027,n=7)
            for s in (-1,1):oval('ffcb55',.077*s,.124,.553,.027,.039,.025,7)
            lathe('6c371d',0,.65,[(-.112,.024),(-.107,.023)],7)
        plank('ca8035',0,.657,.437,.149,.143,.024,.016)
        with at(y=.653,z=.454,scale=.323):
            relief('723517',[(0,-.142),(-.161,-.011),(-.148,.109),(-.057,.154),(.033,.118),
                  (.087,.15),(.157,.09),(.129,-.047)],0,.037)
            blade('8f481b',(0,.123,0),(.137,.202,0),(-.034,.046,.006),(0,.018,.024))


def mug():
    chain('c78d4f',[(.053,.168,.011),(.097,.182,0),(.129,.151,.002),(.128,.096,.011),
          (.099,.062,.007),(.072,.062,.002)],[.014,.016,.014,.013,.016,.013],7)
    hoop('aa612a',0,.177,0,.078,.011,.023,10)
    hoop('ffe7b0',0,.198,0,.084,.013,.011,10)
    lathe('ae5a1c',0,0,[(.193,.064),(.2,.074)],10)
    lathe('e9a323',0,0,[(.199,.055),(.201,.061)],10)


def weave():
    # The turned-back mouth is open to admit the last two pieces of fruit.
    for j in range(13):
        y=j*.029-.147
        r=.196+.264*(y+.156)
        hoop(pick(('a66a33','935420','b57d3e','a0642a','c28745')),0,y,0,r,.024,.024,16)
    for j in range(16):
        with at(yaw=tau*j/16):
            p=[(0,-.176,.192),(.008,-.064,.232),(0,.048,.254),(.011,.117,.287),(0,.209,.292)]
            cable('d5974b',p,.012,5)
    for j in [0,1]:
        hoop('ca8134',0,.202-.026*j,0,.291,.034,.026,16)
    with finish(LIME):
        for i in [-1,1]:
            with at(.124*i,.176,-.081,roll=.493*i):fruit(1)
    for s in (-1,1):
        cable('a15d2c',[(s*.132,.177,-.231),(s*.117,.286,-.274),
              (s*.079,.329,-.285),(0,.363,-.302)],.019,6)
