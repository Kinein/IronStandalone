"""Visible layers of the western outfits. The signal colours (a stolen
white chevron, an antler-yellow eye, a sulphur lamp) survive at a distance.
"""
from math import sin, cos, pi
from mathutils import Vector as V

from costume import mix
from tailor import Pattern, sides, steel, red, leather, oak, dark, gold, cream


class Clothing(Pattern):
    def stud(self,b,c,x,y,z,r,d=None,n=7):
        d=d or .6*r
        self.taper(b,c,[(x,y,z-d*.67,r*.78,r*.78),(x,y,z,r,r),(x,y,z+d,r*.684,r*.684)],n)

    def ribbon(self,b,c,lines,depth=.009):
        # A strip with independent roll and height at each end. Width
        # vector can rotate around the chest, or lie on the brim of a hat.
        rings=[]
        for x,y,z,u,v,w,*joint in lines:
            pts=[(x-u,y-v,z-w),(x+u,y+v,z+w),(x+u,y+v,z+w-depth),(x-u,y-v,z-w-depth)]
            rings.append((pts,joint[0] if joint else b))
        self.loft(b,c,rings)

    def buckle(self,b,x,y,z,w,h,ang=0):
        c,s=cos(ang),sin(ang)
        def band(col,a,d,r,t,v):
            self.plate(b,col,[(x+(a+u)*c-(d+k)*s,y+(a+u)*s+(d+k)*c,z+v)
                for u,k in [(-r,-t),(r,-t),(r,t),(-r,t)]])
        band('573520',0,-.002,w+.004,h+.006,-.007)
        band(gold,0,0,w,h,0)
        if self.detail:
            band('563325',-.001,-.002,w*.692,h*.64,.003)
            band('e8b861',-.47*w,0,w*.574,.005,.006)

    def finish(self):
        self.belts()
        for s,t in sides:
            self.sleeves(s,t)
            self.shoes(s,t)
        if self.heavy:self.iron()
        elif self.chief:self.mantle()
        elif self.scout:self.hood()
        elif self.miner:self.lamp()
        else:self.moss()
        self.face_planes()

    def belts(self):
        w=self.w
        b='pelvis'
        # Sashes are weighted to the hips, diagonals to both spine and ribcage.
        if self.chief:
            self.seam(b,'68623a',[(0,.964,.003,.195,.179),(0,1.043,0,.203,.168),
                (0,1.137,0,.18,.148)],12,lambda j,a,p:p+V((0,.027*sin(a)+(.012 if j==0 else -.008)*cos(a),0)))
            self.seam(b,'8c8349',[(0,1.017,.006,.207,.174),(0,1.064,.006,.207,.166)],
                12,lambda j,a,p:p+V((0,-.047*sin(a),0)))
            for x,y,k in [(.084,.71,.043),(.136,.626,.033)]:
                self.ribbon(b,'74753c',[(.071,1.074,.167,.04,.018,-.003),
                    (x+.014,.94,.197,k,.009,-.007),(x+.061,.87,.202,k,.011,-.008),
                    (x+.071,y,.207,k,-.047,-.021)],.022)
            self.stud(b,'54562c',.098,1.013,.167,.056,.055)
        else:
            self.seam(b,'513226',[(0,1.014,.018,.197*w,.163),(0,1.094,.018,.19*w,.159)],
                12,lambda j,a,p:p+V((0,.027*sin(a),0)))
            self.buckle(b,.009,1.049,.192,.057,.044,-.047)
            if self.detail:
                self.plate(b,'895434',[(-.123*w,1.016,.165),(-.082*w,1.02,.185),
                    (-.088*w,1.096,.18),(-.122*w,1.089,.164)],.03)
                for j in range(3):self.stud(b,'af7136',.087+j*.023,1.062+j*.003,.171-j*.011,.006)
        if not self.chief:
            side=1 if self.heavy else -1
            x=side*.161*w
            self.seam(b,'62402c',[(x,.89,.103,.071,.061),(x,.93,.112,.082,.067),
                (x*.963,1.044,.088,.071,.051)],8,lambda j,a,p:p+V((0,-.02*sin(a),-.004*cos(a))))
            self.plate(b,'90512a',[(x-.068,.999,.166),(x,.938,.194),(x+.063,.964,.181),
                (x+.069,1.027,.149),(x-.061,1.051,.138)],.023)
            if self.detail:self.stud(b,gold,x,.976,.19,.014)
        if self.scout or self.green:
            # One closed diagonal over the shoulder and across the back.
            b='chest'
            c='dbad6c' if self.scout else '915834'
            self.ribbon(b,c,[(-.137*w,1.092,.078,-.023,.024,-.017,'spine'),
                (-.056*w,1.185,.127,-.031,.021,-.007,'spine'),
                (.029*w,1.317,.156,-.031,.019,.002,mix('chest','spine',.34)),
                (.132*w,1.481,.137,-.036,.022,.023),(.146*w,1.525,.08,-.036,.013,.012)],.019)
            self.ribbon(b,c,[(.142*w,1.51,-.103,-.041,.019,-.018),
                (.027*w,1.329,-.148,-.032,.021,-.004),(-.074*w,1.17,-.135,-.034,.029,.012,'spine'),
                (-.15*w,1.057,-.072,-.021,.021,.022,'spine')],-.014)
            self.buckle(b,.074,1.37,.166,.054,.041,-.532)
        if self.heavy or self.miner:
            for s,t in sides:
                x=s*.127*w
                self.ribbon('chest','583222',[(x*.674,1.356,.172,.028,0,0),
                    (x,1.471,.139,.031,0,-.023*s),(x*1.107,1.524,.092,.032,.011,-.017*s),
                    (x,1.563,.011,.029,.008,-.009*s)],.022)
                self.ribbon('chest','583222',[(x,1.562,-.014,.029,.01,.017*s),
                    (x*.918,1.499,-.112,.03,0,.022*s),
                    (x*.497,1.328,-.143,.031,0,.008*s),
                    (x*-.42,1.104,-.128,.027,0,-.008*s,'spine')],-.022)
                if self.miner:self.buckle('chest',x,1.429,.178,.038,.036,.17*s)
                else:self.stud('chest',gold,x*.871,1.405,.177,.034)
            if self.heavy:
                self.plate('pelvis','922923',[(.013,.68,.263),(.181,.724,.249),
                    (.171,1.026,.17),(.011,1.012,.179)],.013)
                self.plate('pelvis',cream,[(.01,.71,.262),(.18,.836,.224),(.175,.923,.201),(.008,.798,.236)])
            else:
                self.plate('pelvis','8b522b',[(-.064,.89,.221),(.119,.91,.204),(.106,.76,.251),(-.048,.731,.256)],.024)
                self.plate('pelvis','c08e53',[(-.069,.927,.212),(.12,.946,.207),(.121,.904,.219),(-.067,.882,.23)],.016)

    def sleeves(self,s,t):
        b,l,h='upperArm'+t,'foreArm'+t,'hand'+t
        x=.2*s*self.w
        u=x+.056*s
        k=self.bulk
        cuff=cream if self.chief or self.scout else 'aa3524' if self.heavy else '69748b' if self.miner else oak
        if not self.green:
            y=1.006 if self.chief else 1.221
            self.seam(l if self.chief else b,cuff,[(u,y-.017,.003,.09*k,.094*k),
                (u,y+.027,0,.083*k,.082*k),(u,y+.05,0,.079*k,.076*k)],
                8,lambda j,a,p:p+V((0,.021*s*sin(a),0)))
        if not self.heavy and not self.green and not self.chief:
            self.seam(l,'5e3728',[(x+.037*s,.934,0,.064*k,.071),(x+.048*s,1.029,.003,.069*k,.074),
                (u,1.102,.003,.077*k,.087)],8)
            self.seam(l,'8c512f',[(x+.045*s,.984,0,.076*k,.077),(x+.048*s,1.024,.004,.078*k,.081)],
                8,lambda j,a,p:p+V((0,.033*s*sin(a),0)))
            if self.miner and self.detail:self.buckle(l,x+.066*s,1.013,.087,.032,.034,.21*s)
        elif self.heavy or self.green:
            self.seam(l,oak,[(x+.037*s,.94,0,.064*k,.074),(x+.046*s,1.009,0,.069*k,.077)],
                8,lambda j,a,p:p+V((0,-.018*s*sin(a),0)))
        if self.detail:
            for j in range(4):
                z=.065-j*.035
                y=.813+max(0,j-1)*.008
                self.taper(h,self.skin if not self.miner else leather,[
                    (x+.06*s,y+.059,z,.02*k,.019),(x+.056*s,y,z-.011,.021*k,.02),
                    (x+.019*s,y-.021,z-.014,.014*k,.014)],5,right=(0,0,1))
            if self.scout or self.chief or self.miner:
                self.seam(b,self.shirt,[(u,1.274,-.006,.082,.092),(x+.042*s,1.398,0,.087,.102),
                    (x+.031*s,1.496,-.005,.091,.097)],8,lambda j,a,p:p+V((0,.032*cos(a)*s,0)))
            if self.chief:self.stud(l,gold,x+.066*s,1.109,.079,.024)
            if self.scout:
                self.plate(b,red,[(x+.104*s,1.267,.087),(x-.023*s,1.267,.092),
                    (x-.026*s,1.449,.102),(x+.089*s,1.446,.089)],.034)
                self.plate(b,cream,[(u,1.31,.102),(u+.033*s,1.359,.099),
                    (u,1.421,.108),(u-.031*s,1.363,.106)])

    def shoes(self,s,t):
        b,l,f='thigh'+t,'shin'+t,'foot'+t
        k=self.bulk
        x=s*.107*self.w
        if self.green:
            for j in range(3):
                u=x+(j-1)*s*.059
                self.taper(f,self.skin,[(u*.936,.067,.105,.041,.046),(u,.048,.193,.037,.047),
                    (u-s*.004,.032,.284-j*.022,.028,.027)],6)
                if self.detail:
                    self.plate(f,'c2925b',[(u-.02,.02,.297-j*.022),
                        (u-.018,.056,.289-j*.022),(u+.018,.056,.289-j*.022),
                        (u+.019,.02,.297-j*.022)],.039)
            return
        self.seam(f,'37221f',[(x,.001,.079,.093*k,.18),(x,.033,.079,.094*k,.181)],8)
        self.seam(f,'653b28',[(x,.032,.076,.093*k,.179),(x,.073,.082,.086*k,.172),
            (x,.112,.018,.074*k,.121)],8)
        if self.detail:
            self.seam(f,leather,[(x,.084,.013,.091*k,.122),(x,.123,-.008,.081*k,.103),
                (x,.174,-.013,.067*k,.084,mix(f,l,.64))],8,lambda j,a,p:p+V((0,-.021*cos(a),0)))
            for y,tilt in [( .17,.029),(.23,-.024),(.275,.023)]:
                self.seam(l,'b0702e' if self.scout else '704331',[(x,y,-.021,.068*k,.087),(x,y+.042,-.021,.072*k,.089)],
                    8,lambda j,a,p:p+V((0,tilt*sin(a)*s,0)))
            self.seam(l,'c18241' if self.scout else '80503c',[(x,.371,-.003,.097*k,.111),
                (x,.402,-.003,.099*k,.113)],8,lambda j,a,p:p+V((0,.042*sin(a)*s+.018*cos(a),0)))
            if not self.heavy and not self.chief:
                self.seam(b,self.pants,[(x,.433,.007,.063,.078,mix(b,l,.51)),
                     (x,.493,.027,.077,.088),(x,.564,.004,.083,.086)],8,
                    lambda j,a,p:p+V((0,-.037*s*sin(a),0)))

    def face_planes(self):
        b='head'
        skin=self.skin
        if self.short:
            c='dba452' if self.miner else 'df99f5' if self.mage else 'ffcd3f'
            x,y,z=.093,1.773 if self.miner else 1.777,.171
            size=.052
        else:
            c='fff0c1'
            x,y,z=.061,1.753,.144
            size=.032
        # The eyes and sockets are built on two oblique planes. The brow
        # reaches under a real hood overhang rather than onto the forehead.
        for s,t in sides:
            def patch(col,w,h,dx,dy,d,tilt):
                pts=[(-1,.002),(-.49,.829),(.88,.947),(1,.05),(.48,-.807),(-.636,-1)]
                self.plate(b,col,[((x+dx+u*w)*s,y+dy+v*h+tilt*u,z+d-.46*(dx+u*w)) for u,v in pts],.012)
            patch('493024',size*1.25,size*.86,0,0,.003,.008)
            patch(c,size,size*.574,0,0,.007,.008)
            patch('311e1e',size*(.35 if self.short else .564),size*.58,-.002,0,.012,.005)
            if self.detail:
                self.stud(b,'fff3b7',(x+.004)*s,y+.009,z+.014,.006,.003,5)
            self.plate(b,self.hair,[((x+u*size)*s,y+v*size,z+q-.46*u*size) for u,v,q in [
                (-1.146,.23,.012),(-1.296,.814,.017),(.94,1.351,.023),(1.562,1.107,.015),
                (.834,.877,.02),(-.48,.21,.014)]],.031)
            if not self.short and not self.scout:
                self.seam(b,skin,[(s*.129,1.673,.008,.017,.024),(s*.157,1.716,.002,.033,.039),
                    (s*.154,1.76,-.003,.028,.034)],7)
                if self.detail:self.stud(b,'a25137',s*.157,1.726,.031,.02,.004)
            if self.detail and not self.scout:
                self.plate(b,'ce7c49' if not self.short else '98803f',[
                    (s*(x+.007),y-.034,z-.013),(s*(x+.051),y-.012,z-.032),
                    (s*(x+.027),y-.063,z-.028)],.022)
        if not self.miner and not self.scout:
            k=1.327 if self.green else .941
            self.seam(b,'af7b3b' if self.green else 'd27d4a',[(0,1.683,.148*k,.021*k,.021),
                (0,1.709,.173*k,.037*k,.044),(0,1.771,.126*k,.017*k,.022)],6)
        if self.green:
            self.plate(b,'443226',[(-.119,1.692,.137),(-.024,1.67,.192),(.085,1.695,.176),
                (.102,1.715,.161),(.026,1.694,.194),(-.061,1.69,.176)],.018)
            self.taper(b,cream,[(.052,1.666,.17,.025,.02),(.066,1.697,.195,.017,.016),
                (.067,1.732,.212,.002,.002)],6)
            self.seam(b,skin,[(0,1.611,.159,.033,.046),(0,1.654,.138,.093,.069),
                (0,1.673,.123,.114,.064)],8)
        elif not self.miner and not self.scout:
            # One split beard and curled moustache on the captain,
            # broad rust-red whiskers and plaits on the collector.
            hair='412727' if self.chief else '984017'
            self.plate(b,'4b221b',[(-.066,1.671,.159),(.061,1.675,.169),
                (.033,1.647,.163),(-.036,1.65,.17)],.033)
            if self.chief:
                self.taper(b,hair,[(0,1.646,.104,.079,.047),(.017,1.607,.121,.043,.039),
                    (-.019,1.531,.141,.005,.009)],8)
            for s,t in sides:
                d=.217 if self.heavy else .173
                self.taper(b,hair,[(s*.005,1.689,d-.016,.014,.024),(s*.044,1.687,d,.021,.029),
                    (s*.092,1.672,d-.027,.02,.02),(s*.134,1.708,d-.041,.004,.004)],6,right=(0,1,0))
                if self.heavy:
                    self.taper(b,'b64d1a',[(s*.126,1.713,.042,.049,.043),(s*.119,1.664,.116,.047,.061),
                        (s*.162,1.59,.131,.014,.009)],7)
                    for j in range(3 if self.detail else 1):
                        self.taper(b,'ae4b22' if j==1 else '963f18',[
                            (s*(.035+j*.034),1.649,.193-j*.022,.043,.024),
                            (s*(.027+j*.048),1.602,.192-j*.012,.041,.046),
                            (s*(.063+j*.045),1.522+.02*j,.19-j*.011,.009,.012)],6)
                else:
                    self.taper(b,hair,[(s*.129,1.725,.038,.024,.021),(s*.097,1.643,.082,.026,.026),
                        (s*.011,1.604,.133,.038,.033)],7,right=(0,1,0))
                if self.chief:
                    self.taper(b,hair,[(s*.041,1.862,.069,.062,.057),
                        (s*.109,1.843,.071,.061,.052),(s*.139,1.792,.049,.043,.039),
                        (s*.119,1.703,.084,.013,.012)],7)
                if self.detail or self.chief:
                    for j in range(3 if self.chief else 2):
                        self.taper(b,'322326' if self.chief else '723020',[
                            (s*.104,1.852,-.035-j*.025,.041,.06),
                            (s*(.145-.05*j),1.759,-.046-j*.046,.054,.072),
                            (s*(.144-.039*j),1.688,-.069-j*.05,.056,.067),
                            (s*(.185-.047*j),1.642,-.148-j*.05,.008,.013)],7)

    def hood(self):
        b='head'
        trim='5d5739'
        # Narrow front opening with real fabric around each cheek.
        for s,t in sides:
            self.taper(b,'463e2c',[(s*.108,1.561,.002,.059,.074),
                (s*.142,1.713,.039,.037,.103),(s*.142,1.802,.048,.045,.089),
                (s*.077,1.899,.096,.06,.073)],8)
            self.ribbon(b,trim,[(s*.155,1.679,.141,s*.016,.007,0),
                (s*.109,1.821,.153,s*.022,.007,-.009),
                (s*.038,1.871,.189,s*.013,.014,0),
                (-s*.02,1.893,.189,s*.018,.016,-.016)],.036)
            self.taper(b,'39211e',[(.058*s,1.836,.094,.05,.05),
                (.088*s,1.798,.116,.027,.039),(.151*s,1.763,.109,.006,.008)],6,right=(0,0,1))
        self.plate(b,'634e30',[(-.178,1.679,.057),(-.042,1.905,.116),
            (.012,1.865,.202),(-.121,1.801,.157)],.029)
        self.seam(b,'b23325',[(0,1.684,.057,.134,.126),(0,1.74,.048,.148,.141)],
            10,lambda j,a,p:p+V((0,.018*sin(a)-.005*cos(a),0)))
        self.plate(b,'8c2922',[(-.136,1.696,.134),(.117,1.704,.148),(.026,1.564,.198)],.049)
        self.plate(b,'c84730',[(-.126,1.682,.157),(.047,1.621,.19),(.084,1.68,.176),(0,1.717,.198)],.023)
        self.seam('chest','534c30',[(0,1.492,-.02,.261,.191),(0,1.548,-.029,.208,.186),
            (0,1.601,-.044,.162,.158)],12,lambda j,a,p:p+V((0,.065*sin(a)-.058*cos(a),0)))
        self.seam('chest','393729',[(0,1.542,-.022,.214,.187),(0,1.596,-.032,.201,.166)],
            12,lambda j,a,p:p+V((0,-.041*sin(a)-.045*cos(a),0)))
        if self.detail:
            self.seam('chest','686038',[(0,1.491,-.024,.265,.196),(0,1.513,-.027,.255,.191)],12,
                lambda j,a,p:p+V((0,.066*sin(a)-.067*cos(a),0)))
            self.plate('pelvis','4b211c',[(-.093,.808,.181),(.019,1.018,.158),(.042,.85,.206)],.028)
            for y in [1.142,1.175,1.208]:
                for sign in (-1,1):
                    self.ribbon('spine',dark,[(.017,y-.012*sign,.127,.005,.004,0),(.054,y+.016*sign,.131,.004,.007,0)])

    def iron(self):
        b='head'
        self.seam(b,'504443',[(0,1.796,-.007,.17,.188),(0,1.831,-.007,.17,.189)],12,
            lambda j,a,p:p+V((0,-.041*(1-cos(a)),0)))
        self.ribbon(b,'a73322',[(0,1.804,.195,.035,0,0),(0,1.866,.163,.037,0,0),(0,1.927,.112,.037,0,0),
            (0,1.964,.009,.035,0,0),(0,1.956,-.057,.032,0,.003),(0,1.922,-.123,.032,0,-.003),
            (0,1.867,-.158,.032,0,0),(0,1.802,-.181,.027,-.004,0)],.018)
        self.plate(b,'a79584',[(-.022,1.815,.204),(-.021,1.735,.223),
            (.003,1.721,.228),(.03,1.734,.217),(.022,1.819,.201)],.021)
        a='upperArmR'
        x=-.232*self.w
        for j in range(3 if not self.far else 2):
            u=x+.019*j
            y=1.302+.074*j
            self.seam(a,['595052','786c66','867870'][j],[(u-.043,y,0,.12,.166),
                (u-.031,y+.055,-.002,.137,.163),(u+.037,y+.142,-.006,.094,.134)],10,
                lambda k,t,p:p+V((0,.051*sin(t),0)))
            if self.detail:
                self.seam(a,'b59a7d',[(u-.046,y-.002,0,.126,.174),
                    (u-.044,y+.016,0,.13,.175)],10,lambda k,t,p:p+V((0,.051*sin(t),0)))
                self.stud(a,'c5af89',u-.029,y+.029,.172,.013)
        if self.detail:
            self.stud(b,'cab194',0,1.832,.196,.012)
            self.plate('spine','d49046',[(-.071,1.13,.168),(-.152,1.128,.162),
                (-.148,1.35,.167),(-.105,1.349,.17)],.015)
            self.plate('pelvis','d48b3a',[(-.153,.654,.265),(-.116,1.022,.177),
                (-.04,1.022,.172),(-.081,.68,.26)])

    def mantle(self):
        b='head'
        self.seam(b,'431f21',[(0,1.861,0,.176,.164),(0,1.91,-.007,.173,.159)],12,
            lambda j,a,p:p+V((0,.041*sin(a),0)))
        self.seam(b,'b04128',[(0,1.856,0,.359,.295),(0,1.876,0,.36,.296)],14,
            lambda j,a,p:p+V((0,.093*sin(a)+.074*sin(a)**2+.035*cos(a),0)))
        if self.detail:
            # Return of the quill at the free end and a warm central shaft.
            self.taper(b,'e2ad67',[(-.405,2.018,-.044,.017,.02),(-.411,1.966,-.036,.016,.018),
                (-.359,1.966,-.024,.012,.012),(-.356,1.993,-.006,.002,.006)],5,right=(0,0,1))
            self.ribbon(b,'ddad68',[(-.101,1.966,.058,.006,.003,0),(-.192,2.071,.102,.008,-.004,0),
                (-.29,2.106,.084,.002,.008,0),(-.372,2.075,.008,.006,.006,0)])
        self.seam(b,'522326',[(0,1.913,-.015,.17,.157),(0,1.936,-.015,.17,.151)],12,
            lambda j,a,p:p+V((0,.027*sin(a)+.008*cos(a),0)))
        self.plate('chest','dfc08a',[(-.146,1.553,.148),(.023,1.206,.148),
            (.144,1.565,.139),(.092,1.565,.155),(0,1.421,.162),(-.085,1.565,.143)],.018)
        self.plate('chest','b96844',[(-.082,1.556,.138),(.004,1.381,.152),(.068,1.538,.132)],.026)
        self.ribbon('spine',cream,[(.008,1.092,.131,.101,-.008,-.011),(.009,1.188,.141,.088,.001,0),
            (.004,1.299,.145,.05,.018,.001,mix('spine','chest',.71))])
        for s,t in sides:
            self.plate('chest','673c30',[(.047*s,1.294,.158),(.181*s,1.457,.114),
                (.129*s,1.534,.144),(.017*s,1.266,.151)],.026)
            for j in range(3 if self.detail else 1):
                self.stud('chest',gold,s*(.124-.021*j),1.394-.069*j,.145,.018)
        x=-.201
        self.seam('upperArmR','922824',[(x-.085,1.197,0,.138,.16),
            (x-.046,1.439,0,.151,.152),(x,1.551,0,.098,.116)],10,
            lambda j,a,p:p+V((0,.125*sin(a)*(1-.26*j),0)))
        self.seam('upperArmR','dfbd86',[(x-.074,1.232,0,.146,.168),(x-.061,1.311,0,.148,.17)],10,
            lambda j,a,p:p+V((0,.125*sin(a),0)))
        self.seam('chest','a8322a',[(-.174,1.432,-.032,.17,.198),
            (-.163,1.508,-.041,.19,.201),(-.102,1.571,-.058,.132,.146)],10,
            lambda j,a,p:p+V((0,.061*sin(a),0)))
        self.stud('chest','744425',-.132,1.482,.168,.069,.021)
        self.stud('chest','edb547',-.132,1.482,.187,.055,.022)
        if self.detail:
            self.stud('chest','b76c2a',-.132,1.482,.204,.039,.009)
            self.stud('chest','fbd37e',-.132,1.482,.215,.024,.011)
            for j in range(8):
                a=j*pi/4
                self.plate('chest',gold,[(-.132+r*cos(a+f),1.482+r*sin(a+f),.185)
                    for r,f in [(.048,-.311),(.091,0),(.048,.311)]],.021)

    def ears(self):
        for s,t in sides:
            self.plate('head','a95f36' if self.miner else 'b96f43',[
                (.131*s,1.76,.061),(.219*s,1.68,.041),
                (.423*s,1.601 if self.miner else 1.823,-.129),(.217*s,1.795,.022)],.021)
            if self.detail:
                self.taper('head','e7a652' if self.miner else 'd8bf4e',
                    [(.118*s,1.791,.046,.026,.022),(.247*s,1.804,.013,.024,.021),
                     (.456*s,1.584 if self.miner else 1.831,-.162,.004,.004)],6,right=(0,0,1))
                if s<0:self.stud('head',gold,.208*s,1.677,.036,.023)

    def lamp(self):
        self.ears()
        b='head'
        self.seam('chest','313f58',[(0,1.383,.018,.121,.131),(0,1.506,-.011,.231,.161),
            (0,1.594,-.026,.166,.138)],12,lambda j,a,p:p+V((0,.027*sin(a)-.041*cos(a),0)))
        self.seam('chest','596789',[(0,1.46,0,.199,.168),(0,1.501,0,.239,.174)],12,
            lambda j,a,p:p+V((0,-.038*sin(a)-.063*cos(a),0)))
        self.seam(b,'543226',[(0,1.814,-.017,.226,.221),(0,1.84,-.016,.226,.217)],12,
            lambda j,a,p:p+V((0,-.052*(1-cos(a)),0)))
        self.seam(b,'d29242',[(0,1.836,-.016,.229,.226),(0,1.879,-.017,.228,.226)],12,
            lambda j,a,p:p+V((0,-.052*(1-cos(a)),0)))
        self.stud(b,'67391d',0,1.938,.234,.088,.015,10)
        self.stud(b,'ffb231',0,1.938,.253,.077,.02,10)
        self.stud(b,'ffef9a',0,1.938,.271,.061,.009,10)
        if self.detail:
            self.stud(b,'fffbd8',0,1.938,.28,.036,.009)
            for s,t in sides:
                self.ribbon(b,'a56027',[(.184*s,1.832,.092,.008,.003,.026),
                    (.171*s,1.719,.105,.015,.003,.029),(.161*s,1.619,.079,.014,.006,.023)],.021)
                self.stud(b,'edb764',.154*s,1.804,.146,.017)
                self.stud(b,leather,.16*s,1.632,.11,.015)
                self.plate(b,'f8d774',[(-.051,1.938-.046*s,.286),(.045,1.938+.06*s,.285),
                    (.054,1.938+.051*s,.283),(-.045,1.938-.055*s,.283)],.009)
        # Lower jaw, smile, bridge, squared nose pad and the top lip.
        self.taper(b,'f9ba6c',[(0,1.678,.073,.116,.061),(0,1.63,.179,.104,.044),
            (0,1.672,.311,.082,.041),(0,1.695,.373,.057,.024)])
        self.taper(b,'5b3023',[(0,1.693,.123,.114,.044),(0,1.669,.212,.122,.027),
            (0,1.693,.298,.092,.021),(0,1.716,.376,.064,.016)])
        self.taper(b,'dd9248',[(0,1.723,.127,.123,.059),(0,1.714,.235,.12,.046),
           (0,1.729,.326,.081,.039),(0,1.746,.383,.064,.035)],8)
        self.taper(b,'673320',[(0,1.767,.351,.061,.038),(0,1.754,.391,.052,.041),
            (0,1.741,.411,.043,.028)])
        if self.detail:
            for s,t in sides:self.stud(b,'3d201a',.038*s,1.751,.409,.013,.004)

    def moss(self):
        self.ears()
        b='head'
        if self.mage:
            self.seam('chest','492545',[(0,1.396,-.066,.311,.219),
                (0,1.507,-.047,.212,.176),(0,1.586,-.012,.151,.133)])
            self.seam(b,'a2588d',[(0,1.879,-.018,.203,.212),(0,1.931,-.014,.204,.214)],12,
                lambda j,a,p:p+V((0,-.054*cos(a)-.017*sin(a),0)))
            self.stud(b,'68335e',0,1.865,.204,.041)
            self.stud(b,'d78bea',0,1.871,.226,.03)
        else:
            self.seam(b,'b2762a',[(0,1.944,-.053,.066,.079),(0,1.992,-.059,.063,.078)])
            if self.detail:
                for s,t in sides:
                    self.taper(b,'42322b',[(0,2.035,-.071,.043,.053),
                        (.053*s,2.102,-.118,.041,.039),(.102*s,2.071,-.201,.003,.004)])
        colours=['593259','703762','80486c','99537e'] if self.mage else ['67642a','7c792e','908b33','a19239']
        for s,t in sides:
            b='upperArm'+t
            for i in range(3 if self.detail else 2):
                k=-.063+i*.058
                self.taper(b,colours[i],[(s*.152,1.534,.016+k,.047,.048),
                    (s*(.234+i*.026),1.478,k,.033,.09),
                    (s*(.332+i*.021),1.332+i*.04,k+.041,.009,.009)],6,right=(0,1,0))
        for j in range(12 if self.detail else 8):
            a=(2*pi*j/(12 if self.detail else 8))
            u,v=sin(a),cos(a)
            def leaf(b,c,size):
                y,r,h,w,d=size
                self.taper(b,c,[(u*r*.52,y,v*d*.74,w,.016),
                    (u*r*.89,y-.36*h,v*d,w*.96,.029),
                    (u*r,y-h,v*d*1.14,.005,.006)],6,right=(v,0,-u))
            leaf('chest',colours[j%4],(1.547,.277,.234+.07*u*v,.089,.147))
            leaf('pelvis',[leather,'88462a','ae6740'][j%3],(1.017,.224,.255+.048*u-.06*v,.072,.191))
        self.stud('chest','542f27',0,1.473,.177,.058)
        self.stud('chest','b45de4' if self.mage else gold,0,1.473,.199,.042)
