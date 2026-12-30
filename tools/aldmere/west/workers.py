"""The two hands at Hollowbrook. They keep their existing soldier and
ranger skeletons. The crook, pannier and shoulder straps follow the chest
so that the legs and hands remain free to walk or turn to a visitor.
"""
from math import cos, sin, tau
from mathutils import Vector as V
from tailor import Pattern, sides, oak, leather, gold
from costume import mix
from crew import Travellers, linen, brass

straw='dfaa52'
flax='f9daa4'
green='386056'
blue='3d637b'
umber='7c4228'
russet='b54324'
wool='debd84'


class Fieldhands(Travellers):
    sizes={'Herdsman':(.94,1.28,1.14),'Picker':(1.1,.81,.84)}

    def __init__(self,role,lod):
        Pattern.__init__(self,role,lod)
        self.herder=role=='Herdsman'
        self.sun=self.cook=self.mayor=self.reader=False
        self.skirt=not self.herder
        self.shirt=green if self.herder else blue
        self.trim=wool if self.herder else flax
        self.hair='827265' if self.herder else '46272a'
        self.skin='ce8452' if self.herder else 'e49a62'
        self.pants='58382a' if self.herder else '49373c'

    def body(self):
        Pattern.body(self)
        c='chest'
        if self.herder:
            self.seam(c,wool,[(0,1.325,0,.379,.249),(0,1.417,-.007,.422,.262),
                     (.016,1.541,-.021,.32,.205),(0,1.587,-.008,.129,.129)],16,
                lambda j,a,p:p+V((0,.066*sin(a)+(.037*cos(9*a) if j==0 else 0),0)))
            self.taper(c,oak,[(-.302,.486,-.245,.017,.022),(.122,1.469,-.241,.025,.028),
                (.343,2.013,-.244,.033,.031),(.418,2.088,-.236,.033,.033),
                (.51,2.086,-.23,.033,.034),(.563,2.012,-.226,.031,.033),
                (.54,1.935,-.222,.026,.03),(.48,1.912,-.22,.018,.021)],8,right=(0,0,1))
        else:
            self.seam('pelvis',blue,[(0,.641,-.029,.267,.262),
               (0,.757,-.018,.251,.243),(0,.961,.005,.178,.151),(0,1.054,0,.159,.124)],14,
               lambda j,a,p:p+V((0,.038*sin(4*a) if j==0 else 0,0)))
            self.seam(c,russet,[(0,1.47,0,.17,.166),(0,1.538,0,.192,.177),
                (0,1.59,0,.102,.123)],12,lambda j,a,p:p+V((0,.033*sin(a),0)))
            self.plate(c,russet,[(-.106,1.52,.129),(-.03,1.298,.172),(.103,1.516,.136)],.056)
            self.seam(c,lambda j,i,n:umber if (i+j)%2 else '97502b',[(0,.931,-.285,.156,.131),(0,1.042,-.283,.172,.14),
                 (0,1.312,-.281,.243,.188),(0,1.433,-.277,.242,.179)],12)
            self.seam(c,straw,[(0,1.36,-.281,.254,.185),(0,1.426,-.281,.249,.19)],12)
            self.apples()

    def arm(self,s,t):
        old=self.shirt
        if not self.herder:self.shirt=linen
        Pattern.arm(self,s,t)
        self.shirt=old
        x=s*(.2*self.w+.057)
        self.seam('upperArm'+t,self.trim,[(x,1.147,0,.08,.083),
            (x,1.198,0,.097,.102),(x,1.261,.006,.088,.093)],8)

    def cap(self):
        b='head'
        def brow(j,a,p):
            return p+V((0,.115*cos(a) if j<2 else 0,0))
        self.seam(b,self.hair,[(0,1.74,-.052,.186,.186),
            (0,1.814,-.037,.187,.196),(0,1.919,-.021,.155,.154),
            (.032,1.96,-.037,.099,.107)],14,brow)
        if self.herder:
            self.seam(b,'a44925',[(0,1.826,-.003,.21,.217),(.009,1.926,-.018,.21,.22),
                     (.071,2.014,-.045,.145,.176),(.14,2.004,-.086,.088,.11),
                     (.21,1.956,-.113,.04,.061)],12)
            self.seam(b,self.hair,[(0,1.499,.134,.049,.055),(0,1.586,.132,.123,.12),
                (0,1.667,.069,.158,.144),(0,1.726,.011,.157,.111)],12)
        else:
            def brim(j,a,p):
                return p+V((0,-.045*sin(a)+.03*cos(a*3)+.034*cos(a),0))
            self.seam(b,lambda j,i,n:flax if j==1 else straw,[(0,1.902,-.039,.184,.186),(.012,1.849,-.038,.363,.333),
                (.014,1.882,-.036,.386,.357),(.001,1.961,-.031,.21,.216)],22,brim)
            self.seam(b,'e8ba65',[(0,1.91,-.03,.216,.206),(.002,2.063,-.038,.181,.173),
               (.015,2.103,-.035,.139,.138)],14)
            self.seam(b,russet,[(.004,1.926,-.028,.217,.212),
                (.006,2.006,-.028,.21,.203)],14)
            for s,_ in sides:
                self.taper(b,self.hair,[(s*.148,1.826,-.033,.07,.079),
                    (s*.182,1.683,.008,.066,.085),(s*.174,1.56,.047,.05,.071),
                    (s*.17,1.437,.108,.02,.036,'chest')],8)

    def apples(self):
        for j,(x,z,r) in enumerate([(-.13,-.26,.072),(.108,-.24,.069),
                (.029,-.383,.073),(-.081,-.353,.07),(.035,-.3,.079)]):
            y=1.436+.031*j/4
            self.seam('chest',('b03223','aec13d','d55326')[j%3],
                  [(x,y-r,z,r*.55,r*.5),(x,y,z,r,r),
                   (x,y+.044,z,r*.86,r*.87),(x,y+.056,z,r*.51,r*.5)],8)

    def finish(self):
        self.features()
        if self.herder:
            self.shepherd()
        else:
            self.pannier()
        if self.far:return
        self.buckle('pelvis',-.024,1.051,.165,.052,.037,-.055)
        for s,t in sides:
            self.shoes(s,t)
            # Linen binding closes the roll of the sleeve above the elbow.
            x=s*(.2*self.w+.057)
            self.seam('upperArm'+t,'ae672e' if self.herder else blue,
                [(x,1.171,.001,.097,.102),(x,1.193,0,.1,.105)],9,
                lambda j,a,p:p+V((0,.023*s*sin(a),0)))
            self.seam('foreArm'+t,leather,[(x-.014*s,.943,.003,.059,.073),
                (x-.011*s,.988,.002,.059,.073)],9)
            # A small brass popper closes the cuff.
            self.stud('foreArm'+t,brass,x-.012*s,.964,.075,.01,.006)
            for j in range(3):
                u=s*(.2*self.w+.027+.013*j)
                z=.05-.029*j
                self.taper('hand'+t,self.skin,[(u,.847,z,.017,.016),
                    (u-.014*s,.793,z,.023,.021),(u-.029*s,.779,z,.014,.016)],6)

    def shepherd(self):
        b,c='head','chest'
        # A turned-up felt brim and sideburns keep the face clear in
        # motion. The curled ends of the whiskers frame the upper lip.
        self.seam(b,'682d22',[(0,1.823,0,.212,.219),(.004,1.871,-.006,.224,.228)],15,
            lambda j,a,p:p+V((0,.017*sin(a),0)))
        self.seam(b,'ae9580',[(0,1.54,.167,.069,.045),(0,1.613,.171,.104,.067),
            (0,1.659,.15,.095,.053)],9)
        self.taper(c,leather,[(-.248,1.51,.117,.042,.031),(-.148,1.423,.249,.038,.022),
            (.072,1.269,.194,.036,.026),(.204,1.098,.074,.033,.026)])
        self.stud(c,'975023',-.146,1.421,.271,.073,.023)
        if self.far:return
        for s,_ in sides:
            self.taper(b,self.hair,[(s*.135,1.877,.09,.031,.04),
                (s*.165,1.786,.089,.042,.055),(s*.151,1.707,.094,.034,.043),
                (s*.124,1.643,.112,.008,.026)],8)
            self.taper(b,'c6b39e',[(s*.009,1.682,.2,.013,.021),
                (s*.04,1.675,.211,.025,.024),(s*.097,1.646,.207,.02,.022),
                (s*.132,1.668,.167,.004,.005)],7,right=(0,1,0))
            self.taper(b,'b8a693',[(s*.025,1.785,.161,.009,.014),
                (s*.074,1.806,.148,.015,.018),(s*.132,1.8,.104,.005,.008)],6,right=(0,1,0))
            for j in range(3):
                self.taper(b,('827265','a29587','978474')[j],
                    [(s*(.019+.036*j),1.627,.215-.013*j,.032,.025),
                     (s*(.018+.029*j),1.582,.221-.018*j,.03,.024),
                     (s*(.027+.022*j),1.502+.023*j,.201-.012*j,.007,.006)],7)
        self.stud(b,brass,.146,1.862,.168,.029,.013)
        self.taper(b,'86a78d',[(.14,1.862,.161,.01,.009),(.215,1.938,.112,.033,.023),
            (.212,2.026,.068,.024,.012),(.248,2.085,.035,.003,.003)],6)
        # Loose fleece around the bottom of the sheepskin.
        for k in range(21):
            a=k*tau/21
            x,z=.383*sin(a),.252*cos(a)
            y=1.344+.069*sin(a)
            r=.056+.013*cos(a*7)
            self.seam(c,['f0d6ab','efc886','e7c395'][k%3],
                [(x*.991,y-.062,z*.973,r*.42,r*.42),
                 (x,y-.006,z,r,r*.796),(x*.984,y+.049,z*.971,.046,.033)],7)
        # A copper sheep bell hangs from the shoulder pin.
        self.stud(c,gold,-.146,1.422,.296,.051,.014,9)
        self.stud(c,green,-.146,1.422,.312,.029,.009)
        self.loop(c,brass,-.146,1.348,.298,.031,.009)
        self.seam(c,'d77b29',[(-.146,1.241,.294,.066,.055),
            (-.146,1.274,.292,.049,.046),(-.146,1.321,.297,.032,.031)],9)
        self.seam(c,brass,[(-.146,1.239,.294,.068,.058),(-.146,1.251,.294,.065,.056)],9)
        self.stud(c,oak,-.146,1.228,.294,.02,.014)
        # Two leather ties, and a wrapped grip where the staff is carried.
        for k in range(5):
            y=1.032+.033*k
            x=.122+(y-1.469)*.43
            self.taper(c,umber if k%2 else straw,[(x,y,-.244,.029,.031),
                (x+.012,y+.03,-.243,.029,.032)],7,right=(0,0,1))
        for x,y in [(.115,1.453),(-.068,1.032)]:
            self.taper(c,leather,[(x-.048,y+.023,-.15,.023,.023),(x-.023,y+.015,-.278,.027,.02),
                (x+.028,y-.012,-.281,.027,.023),(x+.047,y-.029,-.121,.023,.023)],7,right=(0,1,0))
        self.seam('pelvis',umber,[(-.215,.856,.056,.083,.074),
            (-.201,.939,.064,.097,.079),(-.202,1.05,.068,.074,.069)],9)
        self.seam('pelvis',leather,[(-.205,.965,.072,.099,.083),
            (-.201,1.062,.066,.088,.073)],9)
        self.stud('pelvis',gold,-.206,.997,.154,.019,.011)

    def pannier(self):
        b,c='head','chest'
        # Short apron, with enough ease over the knees for the walk pose.
        for i in range(-3,4):
            a=i*.322
            self.ribbon('pelvis','dcb686' if abs(i)==3 else linen,[
                (x+.99*r*sin(a),y+.025*cos(4*a)*f,z+d*cos(a),.177*r*cos(a),-.009*f*sin(a),-.169*d*sin(a))
                for x,y,z,r,d,f in [(-.008,.683,-.019,.284,.272,1),
                    (-.006,.774,-.013,.269,.261,.622),(0,.926,-.007,.217,.207,.33),
                    (0,1.029,0,.156,.175,0)]],.036)
        for s,_ in sides:
            self.ribbon(c,leather,[(s*.116,1.073,.083,.023,0,-s*.011,'spine'),
                (s*.106,1.237,.122,.023,0,-s*.014),(s*.123,1.435,.13,.026,0,-s*.018),
                (s*.158,1.53,.056,.023,0,0),(s*.155,1.55,-.054,.026,.01,0),
                (s*.138,1.387,-.235,.025,0,0)],.029)
        if self.far:return
        for s,_ in sides:
            self.taper(b,self.hair,[(s*.034,1.915,.154,.038,.046),
               (s*.105,1.86,.135,.052,.058),(s*.151,1.788,.121,.014,.026)],8)
            for j in range(5):
                y=1.711-j*.058
                q=s*(-1)**j
                x=s*(.175-.002*j)
                z=.027+.021*j
                r=.049-j*.004
                self.taper(b,'693533' if j%2 else '532a29',[
                    (x-q*.021,y+.024,z,r*.764,r*.77),
                    (x+q*.016,y-.01,z+.015,r,r),(x+q*.019,y-.051,z+.042,r*.564,r*.716)],
                    7)
            self.seam(b,russet,[(s*.171,1.422,.151,.033,.041),
                (s*.171,1.467,.139,.044,.049)],7)
            self.stud(b,brass,s*.171,1.444,.187,.011,.01)
            self.taper(b,'582625',[(s*.17,1.434,.145,.021,.031),(s*.163,1.394,.163,.042,.038),
                (s*.177,1.352,.164,.01,.017)],7)
            self.buckle(c,s*.11,1.236,.131,.023,.033,-s*.082)
            self.ribbon(c,flax,[(s*.096,1.504,.153,.006,0,0),(-.023+s*.01,1.322,.174,.007,0,0)])
        # A tied headband with small apple-blossoms tucked under it.
        self.seam(b,'751e17',[(.001,1.997,-.028,.21,.205),(.001,2.009,-.028,.209,.203)],14)
        for j in range(5):
            a=j*tau/5
            self.stud(b,'f9e2c8',-.128+.036*sin(a),1.992+.032*cos(a),.159,.026,.018)
        self.stud(b,brass,-.128,1.992,.181,.021,.012)
        self.taper(b,'748638',[(-.136,1.976,.168,.009,.007),
            (-.205,2.009,.108,.034,.021),(-.238,2.057,.067,.003,.004)],7)
        self.seam('pelvis','3d8499',[(0,.634,-.029,.27,.267),(0,.661,-.027,.272,.264)],14,
            lambda j,a,p:p+V((0,.038*sin(4*a),0)))
        self.plate('pelvis',blue,[(-.133,.913,.177),(-.117,.794,.218),
            (-.048,.818,.247),(-.043,.939,.197)],.032)
        # Split-willow hoops run around the back of the pannier.
        for y,w,r in [(.937,.163,.139),(.973,.171,.145),(1.045,.184,.149),
                      (1.151,.216,.168),(1.247,.24,.187),(1.349,.255,.199),(1.411,.259,.201)]:
            self.seam(c,'d4944d',[(0,y,-.282,w,r),(0,y+.02,-.282,w+.003,r+.002)],14)
        for j in range(11):
            a=tau*j/11+.234
            self.taper(c,'b2703a',[(sin(a)*w,y,-.282+cos(a)*r,.009,.011)
                for y,w,r in [(.932,.157,.128),(1.081,.186,.147),
                      (1.317,.246,.188),(1.428,.241,.184)]],5)
        for j,(x,z) in enumerate([(-.13,-.26),(.108,-.24),(.029,-.383),(-.081,-.353),(.035,-.3)]):
            y=1.436+.031*j/4+.048
            self.taper(c,oak,[(x,y,z,.008,.009),(x-.012,y+.037,z,.005,.005)],5)
            if j%2==0:
                self.taper(c,'798423',[(x-.007,y+.019,z,.005,.004),
                    (x+.031,y+.044,z-.024,.017,.023),(x+.077,y+.042,z-.021,.003,.002)],6,right=(0,1,0))
