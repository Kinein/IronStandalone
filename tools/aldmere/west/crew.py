"""Silhouettes of the expedition leaders and two of Brackenford's elders.

The same joints and grips as the player drive the outfits. The cut of
the sleeves and the centre of the mantle follow the upper arms and chest.
"""
from math import sin, cos, pi, tau
from mathutils import Vector as V

from attire import Clothing
from costume import mix
from tailor import sides, leather, dark, oak, gold, cream


linen='f6d5aa'
plum='79354a'
sage='618c82'
blue='31599a'
ink='3b426b'
swirl='392b2c'
brass='ffc359'
honey='e79a29'
chestnut='823b21'


class Travellers(Clothing):
    sizes={'Pathfinder':(.94,1.28,1.14),'Provisions':(1.1,.81,.84),
           'Anwen':(.85,.89,.9),'Translator':(.85,.89,.9)}

    def __init__(self,role,lod):
        super().__init__(role,lod)
        self.sun=role=='Pathfinder'
        self.cook=role=='Provisions'
        self.mayor=role=='Anwen'
        self.reader=role=='Translator'
        self.skirt=self.cook or self.mayor
        self.shirt,self.hair,self.skin,self.pants={
            'Pathfinder':('393b58','34292b','cc804d','66442e'),
            'Provisions':('62612b',chestnut,'e9a26e','754933'),
            'Anwen':(plum,'d7c3ad','df965f',plum),
            'Translator':(ink,swirl,'dc955e','5a3e30'),
        }[role]

    def body(self):
        w=self.w
        b,l,c='pelvis','spine','chest'
        self.seam('neck',self.skin,[(0,1.47,0,.092,.096),(0,1.683,.019,.079,.084)])
        self.seam(l,self.shirt,[(0,.916,0,.19*w,.143,b),(0,1.067,0,.166*w,.127),
            (0,1.173,.003,.158*w,.121),(0,1.256,.005,.178*w,.131,mix(l,c,.45)),
            (0,1.404,.003,.211*w,.149,c),(0,1.486,-.012,.209*w,.133,c),
            (0,1.547,-.007,.145*w,.086,c)],12)
        self.seam(b,plum if self.mayor else oak,[(0,1.032,0,.192*w,.153),
             (0,1.121,0,.187*w,.149,l)],12)
        if self.skirt:
            # Pleats run up under the belt, apron's lower edge angles
            # across them. Anwen's long hem just clears her toes.
            bottom=.124 if self.mayor else .371
            k=1 if self.mayor else .824
            def bell(j,a,p):
                t=(4-j)/4
                return p+V((sin(a),-.3*cos(a),cos(a)))*(.019*t*cos(9*a))
            self.seam(b,self.pants,[(0,bottom,-.022,.407*k,.336*k),
                (0,bottom+.112,-.018,.366*k,.307*k),(0,.64,-.018,.312*k,.261*k),
                (0,.831,-.007,.268*k,.234*k),(0,1.068,0,.15,.142)],16 if self.form else 27,bell)
            if self.cook:
                self.apron()
        elif self.sun:
            self.seam(b,self.shirt,[(0,.831,-.01,.336,.208),(0,.908,0,.282,.197),
               (0,1.072,0,.205,.146)],14,lambda j,a,p:p+V((0,cos(a)*.053 if j==0 else 0,0)))
        else:
            # Split the long coat to show the trousers and the opposing
            # sweep of the strap. It is open all the way up to the collar.
            layers=[]
            for y,r,d in [(.429,.338,.295),(.627,.269,.253),(.89,.221,.209),(1.083,.185,.193),(1.177,.179,.175)]:
                n=self.count(12)
                row=[.436+(tau-.872)*i/n for i in range(n+1)]
                layers.append(([(sin(a)*r,y+.048*cos(a)-.034*sin(a),d*cos(a)-.018) for a in row]+
                               [(sin(a)*(r-.025),y+.051*cos(a)-.034*sin(a)+.002,(d-.024)*cos(a)-.018) for a in row[::-1]],b))
            self.loft(b,ink,layers)
            self.ribbon(l,linen,[(0,1.065,.149,.082,0,0),(0,1.32,.154,.094,0,0,c),
                 (0,1.472,.142,.111,0,0,c),(0,1.51,.07,.094,0,0,c)],.049)
        if self.sun or self.mayor:self.wrap()
        else:self.collar()
        if self.sun or self.reader:self.satchel()

    def apron(self):
        # Fold the linen over the skirt. The outer two gores overlap when
        # the waist turns. Broader edges and one slant in the silhouette.
        for i in range(-2,3):
            a=i*.341
            self.ribbon('pelvis',honey if i!=1 else 'cc7922',[
                (x+.95*r*sin(a),y+k*i*.031,z+d*cos(a),.18*r*cos(a),.013*k,-.186*d*sin(a))
                for y,x,z,r,d,k in [(.493,-.011,-.019,.317,.291,1.2),
                    (.67,-.008,-.027,.294,.266,.69),(.868,-.006,-.013,.239,.23,.47),
                    (1.053,0,-.013,.166,.178,0)]],.03)

    def wrap(self):
        # The mantle hangs farther over one arm on the captain. Anwen
        # wears a full shawl with a clipped, rising front edge.
        b='chest'
        w=1.233 if self.sun else 1.073
        col=blue if self.sun else sage
        def folds(j,a,p):
            if j<2:
                p.y+=cos(a)*(.096 if self.sun else .111)-(.066 if self.sun else .014)*sin(a)
                p.y-=.022*cos(3*a)
                if self.sun and sin(a)>.5:p.x+=.048*sin(a)**6
                if self.sun and sin(a)<-.3:p.x-=.101*sin(a)**3
            return p
        self.seam(b,col,[(0,1.289,0,.411*w,.263),(0,1.387,0,.388*w,.232),
           (0,1.534,0,.329*w,.194),(0,1.562,-.014,.196*w,.136)],14,folds)
        if self.sun:
            self.seam(b,'263960',[(0,1.471,-.013,.176,.141),(0,1.626,-.04,.216,.193)],12,
                lambda j,a,p:p+V((0,-.068*cos(a),0)))
            self.seam('upperArmR','6c5447',[(-.387,1.341,.01,.16,.193),
                (-.366,1.469,.008,.158,.185),(-.336,1.556,0,.122,.153),
                (-.296,1.616,0,.07,.092)],10,lambda j,a,p:p+V((0,.062*sin(a),0)))
            self.drape()
            self.stud(b,gold,-.157,1.456,.227,.064,.022,8)

    def drape(self):
        # A series of folds in a single cloth, anchored to the shoulder.
        sections=[]
        for y,r,t,z,k in [(.532,.375,-.142,-.315,1),(.746,.339,-.094,-.254,.872),
            (1.019,.302,-.063,-.266,.678),(1.256,.295,-.039,-.264,.516),
            (1.419,.28,-.022,-.206,.223),(1.535,.211,0,-.133,0)]:
            n=6 if self.form or self.far else 16
            front=[]
            for j in range(n+1):
                u=2*j/n-1
                a=3.51*pi*u+.107
                front.append((.035+r*u,y+t*u+k*.027*sin(a),z+.112*u*u-.063*u+.026*k*cos(a)-.026))
            sections.append((front+[(x,y,z-.039) for x,y,z in front[::-1]],'chest'))
        self.loft('chest',blue,sections)

    def collar(self):
        for s,t in sides:
            self.ribbon('chest',linen,[(s*.014,1.32,.157,s*.013,.023,0),
               (s*.073,1.483,.142,s*.044,.006,-.016),
               (s*.133,1.567,.07,s*.048,-.026,-.024),
               (s*.094,1.56,-.086,s*.048,-.021,.013)],.024)

    def satchel(self):
        x=-.203 if self.sun else .116
        b='pelvis'
        self.seam(b,'914823',[(x,.744,.173,.124,.068),(x,.809,.173,.136,.081),
             (x,.98,.171,.118,.083),(x,1.005,.169,.101,.059)],8)
        if self.reader:
            self.ribbon('spine',leather,[(.103,.941,.245,.031,-.018,-.003,b),
                (.073,1.143,.195,.036,-.007,-.001),(-.021,1.325,.179,.036,.008,.003,'chest'),
                (-.062,1.395,.185,.036,.008,.004,'chest'),(-.132,1.493,.157,.038,.007,-.012,'chest'),
                (-.155,1.539,-.012,.031,0,-.006,'chest'),(-.151,1.464,-.099,.044,0,0,'chest'),
                (-.168,1.217,-.068,.033,.011,0)],.041)
            self.taper(b,linen,[(.148,.942,.221,.018,.016),(.216,1.088,.212,.049,.023),(.261,1.248,.193,.006,.01)])
        else:
            self.taper(b,cream,[(-.171,.786,.209,.041,.046),(-.086,1.021,.215,.05,.05)],8)

    def arm(self,s,t):
        col=self.shirt
        if self.cook:self.shirt=linen
        super().arm(s,t)
        self.shirt=col
        x=s*(.2*self.w+.052)
        if self.cook:
            self.seam('upperArm'+t,linen,[(x,1.151,0,.082,.083),
                (x,1.214,.003,.099,.107),(x*.99,1.253,.003,.092,.103),
                (x*.92,1.369,0,.076,.085)],8)
        if self.reader or self.mayor:
            self.seam('foreArm'+t,col,[(x,.999,0,.068,.081),(x,1.11,0,.082,.083),
                   (x,1.197,0,.078,.079),(x,1.28,-.002,.063,.071,'upperArm'+t)],8)

    def head(self):
        self.seam('head',self.skin,[(0,1.606,.069,.069,.089),
            (0,1.655,.028,.131,.147),(0,1.738,.007,.168,.162),
            (0,1.82,-.004,.172,.158),(0,1.929,-.017,.132,.122),
            (0,1.975,-.011,.092,.086)],14)

    def cap(self):
        b='head'
        # A low back hairline, broad temples and a clear forehead.
        def roots(j,a,p):
            if j<2:p.y+=.109*cos(a)
            return p
        self.seam(b,self.hair,[(0,1.738,-.044,.182,.194),
            (0,1.795,-.032,.201,.198),(0,1.942,-.023,.183,.164),
            (0,2.008,-.042,.118,.117)],12,roots)
        if self.cook:
            self.seam(b,linen,[(0,1.816,-.057,.222,.226),
               (0,1.966,-.041,.207,.19),(0,2.048,-.057,.119,.132)],12,roots)
            self.taper(b,chestnut,[(-.121,1.802,-.102,.088,.09),(-.166,1.594,.016,.078,.075),
                (-.156,1.466,.13,.066,.081,'chest'),(-.142,1.287,.172,.011,.021,'chest')],8)
            self.taper(b,linen,[(-.161,1.821,-.118,.053,.054),(-.245,1.757,-.142,.044,.036),
                (-.294,1.689,-.204,.008,.007)])
        if self.mayor:
            self.seam(b,self.hair,[(0,1.873,-.163,.098,.098),
                (0,1.978,-.187,.145,.132),(0,2.083,-.169,.09,.087)])
            for s,t in sides:
                self.taper(b,self.hair,[(s*.124,1.925,.003,.079,.094),(s*.177,1.796,.029,.076,.097),
                     (s*.19,1.706,-.014,.069,.073),(s*.139,1.673,-.088,.063,.064)],8)
        if self.reader or self.sun:
            self.seam(b,self.hair,[(0,1.532 if self.sun else 1.57,.108,.054,.068),
                (0,1.596,.084,.137,.116),(0,1.676,.042,.147,.122)],10)
            for s,t in sides:
                self.taper(b,self.hair,[(s*.063,1.899,.096,.073,.06),(s*.181,1.847,.061,.067,.06),
                     (s*.262,1.852,-.038,.017,.024)],8)
        self.taper(b,self.hair,[(.13,1.914,.032,.066,.068),(.042,1.963,.094,.084,.093),
                (-.107,1.922,.14,.059,.067),(-.169,1.857,.096,.026,.023)],8)

    def finish(self):
        self.features()
        if self.far:
            if self.sun:self.stud('chest',brass,-.157,1.456,.277,.076,.02)
            if self.mayor:self.taper('pelvis',gold,[(-.162,.648,.283,.039,.037),(-.116,.942,.221,.038,.033)])
            return
        self.locks()
        if self.sun or self.reader:self.whiskers()
        self.habits()
        for s,t in sides:self.shoes(s,t)
        if self.sun:self.maps()
        if self.mayor:self.keys()
        if self.cook:self.stores()
        if self.reader:self.letters()

    def loop(self,b,c,x,y,z,r,w,slope=0,n=12):
        # A tiny raised wire circle for glasses, key bows and clasps.
        n=self.count(n)
        sections=[]
        for i in range(n):
            a=tau*i/n
            pts=[]
            for j in range(4):
                t=j*pi/2
                u,v=(r+w*cos(t))*sin(a),(r+w*cos(t))*cos(a)
                pts.append(self.vertex((x+u,y+v,z+u*slope+w*sin(t)),b))
            sections.append(pts)
        for i in range(n):
            for j in range(4):
                a,d=sections[i-1],sections[i]
                self.face([a[j-1],a[j],d[j],d[j-1]],c)

    def features(self):
        # Keep the whites small and break the dark brow with a warm
        # plane. At five metres the mouth and pupils collapse together if
        # the chin, cheeks and lower lids are the same value.
        b='head'
        skin=self.skin
        x,y,z=.068,1.758,.164
        brow='6b493c' if self.mayor else '602f20' if self.cook else '362322'
        for s,t in sides:
            self.seam(b,skin,[(s*.154,1.663,.008,.013,.024),(s*.184,1.715,.01,.038,.045),
                (s*.178,1.75,.004,.03,.039)],7)
            if self.detail:
                self.stud(b,'b15a34',s*.184,1.713,.047,.021,.005)
                if self.cook or self.mayor:self.stud(b,brass,s*.187,1.677,.036,.014,.013)
            def lid(col,w,h,dx,dy,d,tilt):
                shape=[(-1,-.002),(-.58,.74),(.136,1),(.857,.644),(1.138,-.008),(.503,-.711),(-.504,-.69)]
                self.plate(b,col,[((x+dx+u*w)*s,y+dy+v*h+tilt*u,z+d-.464*(dx+u*w)) for u,v in shape],.018)
            tilt=.004 if self.skirt else .002
            lid('a45730',.044,.026,0,.001,0,tilt)
            lid('341f16',.041,.021,0,.001,.005,tilt)
            lid('ffedce',.035,.016,0,-.002,.007,tilt)
            lid('684128',.02,.022,-.001,-.002,.011,.002)
            if self.detail:
                lid('281d1e',.013,.018,-.003,-.002,.014,.001)
                self.stud(b,'fff3d4',s*.065,1.763,.182,.005,.003,6)
            # Corners of the brow lift, and one side arches further.
            a=.008 if s==-1 and (self.sun or self.reader) else 0
            lift=.012 if self.skirt or self.reader else .006
            self.plate(b,brow,[((x+u)*s,y+v+a+lift*(.017-u)*16,z+q-.451*u) for u,v,q in [
                (-.046,.026,.008),(-.052,.049,.008),(.008,.066,.015),(.041,.061,.009),
                (.069,.032,.002),(.016,.043,.017),(-.013,.038,.016)]],.026)
            if self.detail:
                self.plate(b,'c9774b' if self.sun else 'e49061',[(.054*s,1.726,.164),
                    (.116*s,1.73,.133),(.104*s,1.693,.133),(.071*s,1.697,.155)],.027)
                if self.mayor:
                    self.plate(b,'a05135',[(.095*s,1.731,.148),(.146*s,1.742,.098),
                         (.138*s,1.736,.115),(.109*s,1.726,.141)],.009)
        size=.038 if self.sun or self.reader else .032
        self.seam(b,'c97145' if self.sun else 'e08b55',[(0,1.685,.189,size*.697,.023),
            (0,1.707,.2,size,.033),(0,1.739,.17,size*.709,.025),(0,1.786,.153,size*.497,.016)],8)
        if self.detail:
            self.plate(b,'f1a974',[(-.012,1.712,.232),(.009,1.708,.233),(.01,1.74,.19),(-.007,1.74,.194)],.012)
        for s,t in sides:
            self.plate(b,'773321',[(s*u,v,d) for u,v,d in [
                (0,1.646,.181),(.048,1.651,.172),(.078,1.676,.154),(.041,1.662,.177),(0,1.659,.187)]],.019)
            if self.cook:self.plate(b,'f7c895',[(0,1.651,.183),(.042*s,1.655,.177),(.046*s,1.662,.174),(0,1.657,.189)],.012)
        if self.reader:
            for s,t in sides:
                self.loop(b,gold,.073*s,1.747,.205,.057,.007,-.455*s,15)
                self.taper(b,gold,[(.127*s,1.757,.184,.006,.008),(.193*s,1.746,.045,.009,.009)],5)
            self.taper(b,brass,[(-.023,1.752,.228,.007,.008),(0,1.757,.231,.007,.008),
                (.023,1.752,.228,.007,.008)],5,right=(0,1,0))
        if self.sun and self.detail:
            self.ribbon(b,'a3452c',[(-.06,1.828,.154,.004,0,.001),
                (-.072,1.796,.148,.005,0,.002),(-.102,1.716,.136,.004,0,.001)],.009)

    def locks(self):
        b='head'
        hair=self.hair
        streak='bbad99' if self.mayor else 'a45028' if self.cook else '493433'
        if self.mayor:
            for x in [-.081,.011,.092]:
                self.taper(b,streak if x<0 else 'dfcbb9',[(x*.76,1.896,-.18,.042,.062),
                   (x,1.957,-.25,.061,.097),(x*.819,2.053,-.214,.062,.071),
                   (x*.47,2.075,-.12,.032,.041)],8)
        for s,t in sides:
            if self.mayor or self.cook:
                self.taper(b,hair,[(s*.041,1.926,.112,.041,.051),
                   (s*.121,1.887,.14,.054,.056),(s*.166,1.821,.101,.042,.041),
                   (s*.146,1.715,.087,.009,.014)],8)
                if self.mayor:
                    for j in range(2 if self.detail else 1):
                        z=.085-.067*j
                        self.taper(b,'d8bfa9' if j else 'ead6c1',[(s*.131,1.86,z,.057,.064),
                            (s*.207,1.773,z+.011,.063,.071),(s*.183,1.706,z-.04,.052,.042),
                            (s*.149,1.73,z-.068,.024,.021)],8)
                else:
                    self.taper(b,streak,[(s*.051,1.935,.139,.034,.064),
                        (s*.129,1.924,.144,.06,.053),(s*.184,1.894,.04,.021,.018)],7)
            else:
                # The grizzled captain has wing-shaped silver temples,
                # the translator's locks curl back toward his spectacles.
                salt='b9ac9d' if self.sun else hair
                self.taper(b,salt,[(s*.129,1.843,.092,.032,.034),
                    (s*.174,1.793,.073,.043,.051),(s*.233,1.771,.013,.042,.042),
                    (s*.287,1.779,-.04,.004,.006)],7)
                for j in range(3 if self.detail else 1):
                    y=1.712+j*.085
                    self.taper(b,hair if j!=2 else streak,[(s*.097,y+.014,-.079,.066,.058),
                        (s*(.164+j*.015),y-.029,-.107,.058,.06),
                        (s*(.26-j*.018),y-.008,-.166,.007,.009)],6)
                if self.reader:
                    self.taper(b,streak,[(s*.054,1.913,.092,.068,.07),(s*.145,1.872,.128,.057,.051),
                        (s*.189,1.829,.086,.041,.041),(s*.16,1.777,.068,.014,.009)],7)
        if self.sun or self.reader:
            self.taper(b,hair,[(.107,1.937,.023,.052,.044),(.018,1.988,.079,.077,.071),
                  (-.048,1.961,.126,.071,.058),(-.137,1.889,.146,.039,.037),(-.199,1.887,.075,.007,.008)],8)
        if self.cook:
            self.taper(b,linen,[(-.117,1.821,-.14,.056,.065),(-.174,1.749,-.207,.046,.026),
                   (-.175,1.627,-.224,.013,.009)],6)
            self.taper(b,'ebc196',[(-.147,1.801,-.132,.063,.043),
                (-.191,1.811,-.164,.052,.049),(-.221,1.836,-.127,.038,.026)],8)
            # Pin the bottom of the plait to the jacket so it does not
            # slide through the collar when the provisioner looks aside.
            for j in range(7 if self.detail else 4):
                s=1 if j%2 else -1
                t=j/(6 if self.detail else 3)
                y=1.604-.29*t
                x=-.164+.045*t*t
                z=.097+.098*sin(t*1.63)
                r=.06-.033*t
                k=mix(b,'chest',.18+.8*t)
                self.taper(k,hair if s==1 else streak,[(x-.036*s,y+.031,z-.016,.71*r,.89*r),
                      (x,y,z,1.08*r,r),(x+.032*s,y-.03,z-.013,.64*r,.59*r)],7)
            self.seam('chest',gold,[(-.118,1.283,.174,.039,.044),(-.121,1.31,.173,.041,.046)],7)
            self.taper('chest',hair,[(-.117,1.303,.177,.024,.034),(-.114,1.259,.172,.037,.046),
                      (-.143,1.203,.169,.012,.008)])

    def whiskers(self):
        b='head'
        for s,t in sides:
            self.taper(b,self.hair,[(s*.152,1.763,.052,.024,.027),
               (s*.137,1.666,.1,.041,.044),(s*.086,1.615,.147,.05,.058),
               (s*.029,1.595,.154,.035,.041)],8)
            self.taper(b,'48302a',[(s*.004,1.683,.187,.013,.02),(s*.036,1.688,.188,.021,.024),
                  (s*.083,1.68,.161,.018,.021),(s*.113,1.693,.138,.005,.006)],7,right=(0,1,0))
            if self.detail:
                self.taper(b,'523a31',[(s*.117,1.648,.15,.016,.026),
                   (s*.079,1.608,.194,.028,.025),(s*.064,1.57,.168,.006,.009)],6)
        self.taper(b,'b4a192' if self.sun else self.hair,[(0,1.64,.177,.031,.038),
            (.008,1.595,.185,.049,.047),(.026,1.528 if self.sun else 1.552,.172,.012,.026)],7)

    def habits(self):
        b='pelvis'
        for s,t in sides:
            c=linen if self.cook or self.mayor else '565174'
            x=s*(.2*self.w+.052)
            z=.001
            w=.084 if self.cook or self.sun else .073
            y=1.147 if self.cook or self.sun else 1.014
            self.seam('foreArm'+t,c,[(x,y,z,1.08*w,1.22*w),
                (x,y+.067,z,1.15*w,1.24*w),(x,y+.102,z,1.03*w,1.07*w,'upperArm'+t if self.cook or self.sun else 'foreArm'+t)],8,
                lambda j,a,p:p+V((0,-.021*sin(a)*s+.018*cos(a),0)))
            if self.detail:
                self.seam('foreArm'+t,'d6a56a' if self.skirt else '746689',[(x,y,z,1.11*w,1.238*w),
                      (x,y+.021,z,1.14*w,1.255*w)],8,lambda j,a,p:p+V((0,-.021*sin(a)*s+.018*cos(a),0)))
                for j in range(3):
                    self.taper('hand'+t,self.skin,[(x+.016*(j-1)*s,.848,.078-j*.031,.022,.023),
                      (x+.011*(j-2)*s,.794,.064-j*.028,.019,.02),
                      (x+.007*(j-4)*s,.779,.055-j*.025,.011,.014)],5)
        if self.sun or self.reader:
            x=-.203 if self.sun else .116
            self.plate(b,'9c572d',[(x+dx,y,.268) for dx,y in [
                (-.124,.995),(-.116,.904),(-.074,.869),(.085,.886),(.117,.91),(.118,1)]],.051)
            self.plate(b,'6a3824',[(x-.042,.94,.278),(x-.039,.806,.27),
                      (x+.034,.828,.27),(x+.043,.941,.278)],.036)
            self.buckle(b,x,.889,.291,.045,.032,.066)
            if self.detail:
                self.ribbon(b,'653224',[(x-.113,.759,.204,.014,-.001,-.034),
                    (x-.129,.848,.244,.017,0,-.016),(x-.107,.99,.235,.011,.001,-.011)],.06)
                for s,t in sides:self.stud(b,gold,x+.088*s,.963,.275,.008,.003)
        if self.cook or self.sun:
            self.buckle(b,.026,1.077,.163,.052,.045,.023)
            for j in range(2 if self.cook else 3):
                y=1.177+j*.083
                z=.134+.017*j
                self.plate('spine' if j==0 else 'chest',gold,[
                    (-.037,y-.014,z),(-.041,y+.014,z),(.031,y+.011,z),(.042,y-.013,z)],.017)

    def maps(self):
        # The eight rays repeat the old seal above Water Stair. The
        # temple stone throughout Greenhollow lacks its western spoke.
        b='chest'
        x,y,z=-.157,1.456,.277
        self.stud(b,'854821',x,y,z-.026,.063,.023,9)
        self.stud(b,brass,x,y,z,.041,.018,8)
        for i in range(8):
            a=pi*.25*i
            self.plate(b,brass if i%2==0 else 'd38d36',[(x+r*sin(a)+u*cos(a),y+r*cos(a)-u*sin(a),z-.003)
                for r,u in [(.028,.012),(.087,.009),(.094,-.012),(.031,-.011)]],.028)
        def cut(j,a,p):
            return p+V((0,.062*sin(a),0))
        self.seam('upperArmR',gold,[(-.387,1.338,.013,.17,.201),(-.384,1.374,.011,.166,.201)],10,cut)
        self.seam('upperArmR','e6a14a',[(-.336,1.553,0,.129,.162),(-.323,1.574,0,.111,.15)],10,cut)
        self.stud('upperArmR',gold,-.358,1.459,.204,.017,.007)
        if self.detail:
            self.taper('pelvis','b2793a',[(-.101,.971,.225,.051,.056),(-.093,.995,.222,.052,.055)],8)
            self.taper('pelvis','ad682d',[(-.09,1.016,.218,.019,.018),(-.085,1.025,.218,.023,.021)],8)
            # Belt down the chest and flat braid on the navy coat.
            self.ribbon('spine','945438',[(.038,.84,.184,.023,.001,0,'pelvis'),
                (.023,.932,.177,.024,.002,0,'pelvis'),(.019,1.051,.141,.019,0,0,'pelvis'),
                (.017,1.157,.13,.023,0,0),(.018,1.307,.141,.023,0,0,'chest'),
                (.021,1.462,.151,.02,0,0,'chest')],.026)
            self.seam('pelvis','8b6c58',[(0,.823,-.01,.344,.212),(0,.857,-.01,.33,.213)],14,
                lambda j,a,p:p+V((0,cos(a)*(.056-.013*j),0)))

    def stores(self):
        b='pelvis'
        # Dished spoon, one patch in two colours, and a stoppered bottle.
        self.taper(b,'aa5b21',[(-.143,.794,.246,.024,.024),(-.093,1.056,.174,.017,.021),
            (-.086,1.103,.146,.021,.022)])
        self.seam(b,'d99036',[(-.163,.718,.262,.03,.021),(-.152,.762,.269,.055,.029),
            (-.144,.817,.251,.051,.031),(-.133,.843,.243,.028,.022)],8)
        self.stud(b,'94511d',-.15,.783,.289,.039,.006)
        self.seam(b,'336897',[(.119,.886,.152,.04,.043),(.122,.923,.155,.05,.058),
            (.12,.99,.153,.048,.052),(.118,1.007,.152,.028,.032)],8)
        self.seam(b,'8dbbc7',[(.118,.975,.155,.052,.059),(.118,.994,.156,.046,.054),(.118,1.017,.152,.029,.031)],8)
        self.seam(b,'925126',[(.118,1.01,.152,.024,.024),(.118,1.046,.152,.029,.028)],7)
        self.plate(b,'f7c381',[(-.075,.617,.265),(-.053,.473,.288),(.114,.545,.268),(.082,.682,.247)],.039)
        self.plate(b,'b96a31',[(.088,.676,.252),(.108,.546,.269),(.192,.611,.21),(.166,.728,.196)],.036)
        if self.detail:
            self.plate(b,'683e2a',[(.083,.912,.211),(.086,.95,.214),(.151,.948,.213),(.15,.911,.211)],.025)
            for i in range(4):
                x=.095+i*.005
                y=.662-.034*i
                z=.264+.006*i
                self.plate(b,leather,[(x-.018,y-.004,z),(x-.018,y+.004,z),
                    (x+.012,y+.002,z),(x+.013,y-.006,z)],.033)
            self.stud('chest','fbdfa6',.018,1.405,.177,.012,.006)

    def letters(self):
        self.buckle('chest',-.064,1.389,.202,.036,.028,.411)
        self.buckle('pelvis',.113,1,.26,.034,.02,.218)
        self.taper('pelvis','ba8c59',[(.127,.954,.253,.011,.011),
            (.208,1.109,.232,.009,.009),(.264,1.239,.195,.004,.004)])
        if self.detail:
            self.plate('pelvis','ffefbc',[(.172,1.031,.247),(.238,1.184,.224),
               (.264,1.243,.2),(.256,1.187,.207),(.232,1.164,.214),
               (.249,1.164,.216),(.242,1.107,.23)],.016)
            for x,y,z,r in [(-.195,.612,.167,.041),(-.156,.564,.199,.019),(-.184,.546,.191,.014)]:
                self.stud('pelvis','273352',x,y,z,r,.008)
            for j in range(3):
                self.stud('chest' if j else 'spine','975833',.012,1.203+j*.058,.163,.011,.006)

    def keys(self):
        b='pelvis'
        # Sash, cord and keys. The two metal teeth are large enough for
        # the mayor's silhouette to read beside the well.
        self.seam(b,'561e38',[(0,1.021,0,.19,.169),(0,1.088,0,.193,.165)],11)
        self.taper(b,gold,[(-.175,1.057,.042,.016,.018),(-.216,.956,.139,.018,.016),
            (-.167,.891,.246,.016,.017),(-.102,.875,.259,.019,.014),
            (-.03,1.025,.173,.016,.016)],7,right=(0,0,1))
        for x,y in [(-.163,.866),(-.093,.831)]:
            self.loop(b,brass,x,y,.254,.036,.011,.177,9)
            self.taper(b,gold,[(x-.01,y-.21,.3,.014,.014),(x,y-.027,.259,.013,.013)],6)
            self.plate(b,brass,[(x-.045,y-.196,.313),(x-.04,y-.149,.313),
                  (x-.005,y-.142,.313),(x-.009,y-.191,.313)],.033)
        b='chest'
        self.ribbon(b,'78a395',[(.019,1.213,.26,.066,.029,-.017),(.036,1.398,.25,.061,.021,-.021),
                       (.113,1.552,.126,.041,.014,-.04),(.114,1.571,-.061,.046,.011,0)],.034)
        self.seam(b,'d9ae61',[(0,1.299,0,.445,.27),(0,1.315,0,.439,.267)],14,
             lambda j,a,p:p+V((0,.11*cos(a)-.014*sin(a)-.022*cos(3*a),0)))
        if self.detail:
            for s,t in sides:
                for i in range(4):
                    a=.37+.207*i
                    x,z=.389*sin(a)*s,.245*cos(a)
                    y=1.368+.103*cos(a)-.014*sin(a)*s-.022*cos(3*a)
                    self.plate(b,'ebc776',[(x+u*s,y+v,z-.062*i*u) for u,v in [
                       (-.029,-.019),(-.016,.009),(.034,.033),(.021,.009)]],.017)
