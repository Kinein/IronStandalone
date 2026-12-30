"""Hollowfang. A new Brackenford wolf for the Greenhollow campaign.

Run in background Blender, never over a working scene. All measurements
are metres in the game's Y-up frame. Export to -X-facing Blender space
to match the shipped Brackenford skeletons. The paws rest on Z=0 there.
"""
import bpy
from mathutils import Vector as V
from math import cos, sin, tau, pi
from pathlib import Path
import sys
import random

mode,version=sys.argv[sys.argv.index('--')+1:]
out=Path(__file__).resolve().parents[3]/'local-specs'/'greenhollow-brook'/version
out.mkdir(parents=True,exist_ok=True)
study=mode=='study'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='Hollowfang'
scene.unit_settings.system='METRIC'
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Glen')
scene.world.color=(.148,.174,.209)


sys.path.insert(0,str(Path(__file__).resolve().parent))
import costume
from costume import mix, rgba, point


# Each segment rotates around its *head*. Tail links and toes are posed
# independently, just as on the other Brackenford animals.
joints={}
def bone(name,parent,p,q):
    joints[name]=(parent,p,q)


def skeleton():
    bone('Root',None,(0,-.021,0),(0,-.021,.18))
    bone('Body','Root',(0,.702,-.396),(0,.75,.033))
    bone('Chest','Body',(0,.75,.033),(0,.808,.343))
    bone('Neck','Chest',(0,.808,.343),(0,.969,.644))
    bone('Head','Neck',(0,.969,.644),(0,.931,.929))
    bone('Jaw','Head',(0,.927,.743),(0,.821,.967))
    for s,tag in [(1,'.L'),(-1,'.R')]:
        bone('Ear'+tag,'Head',(.105*s,1.083,.663),(.141*s,1.301,.617))
        bone('Upper Arm'+tag,'Chest',(.132*s,.739,.363),(.156*s,.465,.246))
        bone('Forearm'+tag,'Upper Arm'+tag,(.156*s,.465,.246),(.162*s,.209,.318))
        bone('Wrist'+tag,'Forearm'+tag,(.162*s,.209,.318),(.166*s,.096,.333))
        bone('Forefoot'+tag,'Wrist'+tag,(.166*s,.096,.333),(.166*s,.052,.49))
        bone('Thigh'+tag,'Body',(.119*s,.723,-.406),(.145*s,.507,-.259))
        bone('Shin'+tag,'Thigh'+tag,(.145*s,.507,-.259),(.157*s,.239,-.52))
        bone('Hock'+tag,'Shin'+tag,(.157*s,.239,-.52),(.161*s,.081,-.476))
        bone('Hindfoot'+tag,'Hock'+tag,(.161*s,.081,-.476),(.161*s,.047,-.352))
    bone('Tail','Body',(0,.794,-.54),(0,.596,-.813))
    bone('Tail.02','Tail',(0,.596,-.813),(0,.384,-1.041))
    bone('Tail.03','Tail.02',(0,.384,-1.041),(0,.187,-1.263))
    return costume.skeleton('Hollowfang',joints)


coal='393238'
mist='887968'
oak='745946'
cream='f2dcba'
umber='62483c'
chest='dbc29e'
ink='201c21'
suede='ab8c6e'


class Coat:
    def __init__(self,lod):
        self.pts=[]
        self.faces=[]
        self.colors=[]
        self.weights=[]
        self.lod=lod
        self.far=lod=='Distant'
        self.near=lod=='Nearby'
        self.rng=random.Random(65279)

    def face(self,ids,c,shade=.04):
        self.faces.append(ids)
        r=self.rng.uniform(1-shade,1+shade)
        self.colors.append(tuple(max(0,min(1,u*r)) for u in rgba(c))+(1,))

    def ring(self,p,right,up,w,d,weight,n,phase):
        line=[]
        for i in range(n):
            angle=phase+i*tau/n
            line.append(len(self.pts))
            self.pts.append(point(p+right*(sin(angle)*w)+up*(cos(angle)*d)))
            self.weights.append(weight if isinstance(weight,dict) else {weight:1})
        return line

    def tube(self,c,rows,n=10,normal=None,right=(1,0,0),phase=0):
        """Sparse section rings. Each row is x, y, z, width, depth, influences.
        X sections run from the spine towards the left side in rest space.
        """
        sides=6 if study else max(4,n-5) if self.far else max(4,n-2) if self.near else n+2
        if sides%2:sides+=1
        coords=[V(t[:3]) for t in rows]
        last=None
        for j,(x,y,z,w,d,weight) in enumerate(rows):
            p=coords[j]
            f=V(normal) if normal else coords[min(len(coords)-1,j+1)]-coords[max(0,j-1)]
            up=f.cross(V(right)).normalized()
            v=up.cross(f).normalized()
            assert up.length>.96
            line=self.ring(p,v,up,w,d,weight,sides,phase)
            if last:
                for i in range(sides):
                    angle=phase+tau*(i-.5)/sides
                    col=c(j-1,angle) if callable(c) else c
                    self.face([last[i-1],last[i],line[i],line[i-1]],col)
            else:
                self.face(line[::-1],c(0,0) if callable(c) else c)
            last=line
        self.face(line,c(len(rows)-2,pi/2) if callable(c) else c)

    def build(self):
        self.tube(oak if study else self.mantle,[
            (0,.756,-.64,.064,.089,'Body'),(0,.728,-.558,.153,.177,'Body'),
            (0,.725,-.411,.184,.211,'Body'),(0,.734,-.232,.17,.179,'Body'),
            (0,.736,-.086,.164,.195,mix('Body','Chest',.25)),
            (0,.723,.109,.201,.244,mix('Body','Chest',.733)),
            (0,.712,.269,.214,.278,'Chest'),(0,.717,.394,.174,.249,'Chest'),
            (0,.745,.487,.113,.171,'Chest'),(0,.787,.521,.057,.086,'Chest')
        ],12,(0,0,1))
        self.tube(mist if study else self.ruff,[
            (0,.78,.203,.169,.162,'Chest'),(0,.791,.327,.218,.232,mix('Chest','Neck',.31)),
            (0,.866,.438,.23,.241,mix('Chest','Neck',.69)),
            (0,.927,.535,.198,.238,'Neck'),(0,.951,.631,.153,.161,mix('Neck','Head',.19)),
            (0,.961,.721,.107,.116,'Head')],12,(0,.35,.9))
        self.tube(mist if study else self.mask,[
            (0,.974,.523,.088,.102,'Head'),(0,.985,.633,.169,.167,'Head'),
            (0,.997,.742,.177,.154,'Head'),(0,.986,.82,.127,.121,'Head'),
            (0,.948,.872,.091,.083,'Head'),(0,.899,.964,.079,.062,'Head'),
            (0,.892,1.001,.062,.047,'Head')],12,(0,-.291,.95))
        self.tube(ink,[(0,.91,.978,.063,.046,'Head'),(0,.897,1.028,.069,.043,'Head'),
                       (0,.889,1.051,.045,.029,'Head')],10,(0,-.21,1))
        self.tube(chest,[(0,.917,.717,.109,.051,'Jaw'),(0,.878,.809,.096,.043,'Jaw'),
                    (0,.829,.943,.063,.029,'Jaw'),(0,.831,.976,.048,.017,'Jaw')],8,(0,-.373,1))
        for s,tag in [(1,'.L'),(-1,'.R')]:
            self.legs(s,tag)
            self.tube(coal,[(s*.096,1.056,.657,.082,.077,mix('Head','Ear'+tag,.45)),
                (s*.109,1.144,.648,.071,.058,'Ear'+tag),
                (s*.128,1.227,.634,.041,.039,'Ear'+tag),
                (s*.14,1.301,.619,.004,.006,'Ear'+tag)],8,(0,1,-.114))
            if not study:
                self.features(s,tag)
                self.feathers(s,tag)
        self.tube(coal if study else self.brush,[
            (0,.804,-.518,.063,.073,'Tail'),(0,.731,-.683,.079,.089,'Tail'),
            (-.009,.643,-.771,.096,.116,mix('Tail','Tail.02',.31)),
            (-.021,.551,-.866,.104,.144,mix('Tail','Tail.02',.863)),
            (-.028,.424,-.991,.105,.147,'Tail.02'),
            (-.023,.319,-1.089,.079,.119,mix('Tail.02','Tail.03',.728)),
            (.005,.244,-1.171,.051,.07,'Tail.03'),(.023,.178,-1.268,.006,.014,'Tail.03')],10)
        if not study:
            self.detail()

    def legs(self,s,tag):
        arm='Upper Arm'+tag
        fore='Forearm'+tag
        hand='Forefoot'+tag
        thigh='Thigh'+tag
        shin='Shin'+tag
        heel='Hindfoot'+tag
        self.tube(suede if study else self.arm,[
            (.096*s,.922,.264,.05,.106,mix('Chest',arm,.26)),
            (.121*s,.822,.294,.101,.148,mix('Chest',arm,.692)),
            (.133*s,.699,.337,.114,.157,arm),
            (.146*s,.564,.298,.092,.116,arm),
            (.154*s,.476,.248,.072,.089,mix(arm,fore,.45)),
            (.157*s,.418,.257,.063,.073,mix(arm,fore,.847)),
            (.16*s,.297,.303,.043,.054,fore),
            (.162*s,.195,.318,.041,.05,mix(fore,'Wrist'+tag,.45)),
            (.165*s,.123,.325,.043,.046,'Wrist'+tag),
            (.166*s,.072,.352,.04,.042,hand)],10,(0,-1,0))
        self.tube(suede if study else self.leg,[
            (.086*s,.887,-.421,.051,.098,mix('Body',thigh,.122)),
            (.115*s,.826,-.417,.094,.164,mix('Body',thigh,.492)),
            (.123*s,.735,-.392,.117,.204,mix('Body',thigh,.847)),
            (.139*s,.632,-.37,.11,.176,thigh),
            (.145*s,.529,-.303,.086,.146,mix(thigh,shin,.272)),
            (.144*s,.456,-.329,.077,.131,mix(thigh,shin,.838)),
            (.151*s,.369,-.435,.056,.09,shin),(.158*s,.278,-.513,.039,.058,mix(shin,'Hock'+tag,.283)),
            (.159*s,.231,-.521,.037,.046,mix(shin,'Hock'+tag,.791)),
            (.16*s,.154,-.503,.032,.039,'Hock'+tag),
            (.161*s,.076,-.481,.034,.044,mix('Hock'+tag,heel,.73))],10,(0,-1,0))
        for x,z,k,foot in ((.166,.379,1.08,hand),(.161,-.436,.961,heel)):
            self.tube(chest,[(s*x,k*y,z+k*u,k*w,k*d,foot)
                 for y,u,w,d in ((.123,-.028,.039,.057),(.084,-.006,.071,.081),
                    (.048,.017,.081,.106),(.014,.02,.078,.099),(0,.01,.067,.079))],10,(0,-1,0))
            if not study:
                self.paw(s*x,z,k,foot)

    # Each ring carries one broad change in value. Keep the dark saddle
    # above the shoulder and run the warmer bib up beneath the eye.
    def mantle(self,j,a):
        h=cos(a)
        if h>.712 or h>.321 and j in (0,1,3,5):return coal
        if h>-.126:return ('524649','493e40','584a47')[j%3]
        if h<-.773:return chest
        if h<-.356:return '967656'
        return '685347'

    def ruff(self,j,a):
        h=cos(a)
        if h>.546:return ('635453','685b54','7d6a5a','574941','4e4143')[j]
        if h>-.163:return ('564941','6c584a','887561','786258','a68667')[j]
        return chest if h>-.704 else cream

    def mask(self,j,a):
        h=cos(a)
        if j<3:
            if h>.213:return ('544443','42393a','3b3336')[j]
            return 'c2a887' if h>-.53 else 'f3dcbb'
        if h>.757:return '674f42'
        if h>.147:return 'ad8462' if j==3 else '9b7351'
        return cream if h>-.897 else '523833'

    def arm(self,j,a):
        if j<=1:return '6a5343'
        if j<4:return ('a68263' if cos(a)>.117 else '855e46') if j==2 else 'b38e6c'
        return 'd2b18c' if j<6 and cos(a)<.46 else 'f3d9b2'

    def leg(self,j,a):
        h=cos(a)
        if j<3:return '675143' if h<.249 else '584740'
        if j<6:return ('af8864' if h>-.781 else 'd8b793') if j!=3 or h<-.395 else oak
        return 'd4b28e' if j==6 else 'e6c7a2'

    def brush(self,j,a):
        h=-cos(a)
        if j>4:return ('d9be98' if h<.125 else 'b69570') if j==5 else 'f6ddb3'
        if h>.32:return '463738'
        if h>-.66:return '7c6150'
        return 'c7a482'

    def tuft(self,c,root,mid,tip,w,d,weight,n=6,right=(1,0,0)):
        rows=[(*root,w*.733,d*.731,weight),(*mid,w,d,weight),(*tip,w*.043,d*.066,weight)]
        self.tube(c,rows,n,normal=V(tip)-V(root),right=right)

    def jewel(self,c,p,w,h,d,weight,axis=(0,0,1),n=8):
        out=V(axis).normalized()
        p=V(p)
        self.tube(c,[(*(p+out*(d*z)),k*w,k*h,weight)
            for z,k in ((-1,.461),(-.21,1),(.67,.821),(1,.331))],n,out)

    def features(self,s,tag):
        ear='Ear'+tag
        # A warm concave face framed by the dark back of each ear.
        self.tube('201b21',[(s*.103,1.076,.708,.066,.041,ear),
                   (s*.123,1.151,.696,.059,.028,ear),
                   (s*.134,1.219,.671,.037,.023,ear),
                   (s*.141,1.297,.629,.003,.008,ear)],7,(0,1,-.28))
        self.tube('c6a37b',[(s*.102,1.104,.742,.041,.013,ear),
                   (s*.12,1.151,.724,.045,.011,ear),(s*.14,1.252,.67,.006,.008,ear)],6,(0,1,-.43))
        if not self.far:
            self.tuft('f1d7af',(s*.121,1.107,.74),(s*.115,1.137,.74),
                      (s*.097,1.206,.716),.018,.012,ear)
            self.tuft('866a52',(s*.122,1.117,.742),(s*.136,1.148,.729),
                      (s*.147,1.188,.703),.016,.009,ear)
        # Upper lids rise towards the outer corners. Amber iris and dark
        # pupil sit against the tilted plane of the cheek, not the nose.
        axis=V((.493*s,.031,.87))
        p=V((s*.092,1.005,.84))
        self.jewel(ink,p,.049,.03,.021,'Head',axis,8)
        self.jewel('ffb837',p+axis*.017,.029,.0204,.011,'Head',axis,8)
        if not self.far:
            self.jewel('100e13',p+axis*.025,.011,.0164,.006,'Head',axis)
            self.jewel('fff7d9',p+axis*.032+V((s*.006,.006,0)),.005,.005,.003,'Head',axis,5)
        self.tuft(ink,(s*.057,.986,.88),(s*.091,1.029,.856),(s*.153,1.053,.797),
                  .017,.014,'Head',right=(0,1,0))
        self.tuft('493a37',(s*.031,1.011,.862),(s*.087,1.055,.832),
                  (s*.181,1.089,.738),.043,.038,'Head',right=(0,1,0))
        self.tuft('c8aa81',(s*.065,1.037,.853),(s*.072,1.06,.846),
                  (s*.13,1.099,.789),.015,.013,'Head',right=(0,1,0))
        # Malar sweep and the whisker pad.
        self.tuft('f6e0b7',(s*.064,.976,.862),(s*.119,.96,.822),
                  (s*.238,.946,.686),.045,.04,'Head',right=(0,1,0))
        self.tuft('dcb687',(s*.103,.956,.792),(s*.164,.939,.768),
                  (s*.223,.87,.666),.043,.029,'Head',right=(0,1,0))
        self.tuft('5f4b41',(s*.094,.971,.762),(s*.16,.988,.728),
                  (s*.232,.996,.637),.063,.041,'Head',right=(0,1,0))
        self.tuft('f2d5a8',(s*.063,.94,.838),(s*.059,.893,.938),
                  (s*.048,.859,1.007),.037,.038,'Head',8)
        if not self.far:
            self.jewel('080710',(s*.041,.904,1.038),.019,.011,.01,'Head',axis)
            self.tuft('493027',(s*.071,.88,.864),(s*.081,.863,.907),
                      (s*.047,.84,.997),.011,.014,'Head')
            self.tuft('fff3ce',(s*.061,.872,.921),(s*.067,.848,.924),
                      (s*.064,.814,.922),.012,.013,'Head')
            for i in range(3):
                self.jewel('705040',(s*(.093-i*.002),.893+.006*(i%2),.923+.016*i),
                           .0036,.0036,.003,'Head',axis,5)

    def feathers(self,s,tag):
        chestnut=mix('Neck','Chest',.15)
        # Locks overlap from the side part towards the neck, in three
        # broad planes. The light edge lives below the ear and jaw.
        for c,p,q,r,w,d,t in [
            ('6c5848',(.113,1.077,.631),(.144,1.128,.542),(.196,1.137,.373),.055,.042,'Neck'),
            ('a3886e',(.128,1.027,.641),(.19,1.071,.562),(.243,1.073,.393),.043,.053,chestnut),
            ('967a5c',(.131,1.028,.544),(.161,1.036,.413),(.234,1.012,.251),.059,.064,chestnut),
            ('634c40',(.161,.934,.471),(.192,.965,.356),(.261,.853,.103),.089,.067,mix('Neck','Chest',.6)),
            ('d2b693',(.156,.94,.621),(.223,.94,.556),(.27,.811,.36),.061,.058,'Neck'),
            ('e6cc9e',(.131,.933,.662),(.179,.857,.613),(.249,.769,.481),.065,.053,'Neck'),
            ('98724d',(.146,.839,.436),(.235,.791,.391),(.272,.637,.185),.05,.062,'Chest'),
            ('be996e',(.147,.826,.511),(.212,.794,.457),(.282,.681,.294),.05,.054,'Chest'),
            ('e9c79d',(.134,.811,.624),(.158,.737,.573),(.182,.609,.454),.071,.049,chestnut),
            ('debc90',(.119,.734,.52),(.143,.664,.477),(.187,.541,.334),.054,.067,'Chest'),
            ('c59b75',(.089,.66,.454),(.117,.577,.387),(.121,.466,.316),.066,.077,'Chest'),
        ]:
            if self.far and c in ('debc90','98724d','967a5c','6c5848'):continue
            self.tuft(c,*[(x*s,y,z) for x,y,z in (p,q,r)],w,d,t)
        # The flank darkens into a few descending locks, then warm
        # feathers run down the breeches and finish at the heel.
        for c,p,q,r,w,d,weight in [
            ('54433c',(.111,.852,-.397),(.177,.794,-.382),(.218,.671,-.453),.058,.064,'Body'),
            ('57443d',(.14,.819,-.299),(.194,.779,-.27),(.217,.641,-.31),.05,.073,'Body'),
            ('866546',(.143,.746,-.446),(.211,.698,-.449),(.242,.557,-.531),.047,.063,'Thigh'+tag),
            ('d4b28e',(.143,.642,-.453),(.181,.579,-.492),(.204,.458,-.518),.047,.063,'Thigh'+tag),
            ('bb926c',(.138,.508,-.394),(.178,.46,-.451),(.186,.379,-.541),.046,.043,'Shin'+tag),
            ('e3c9a1',(.171,.473,.256),(.188,.43,.221),(.191,.341,.185),.044,.053,'Forearm'+tag),
            ('d2ac83',(.083,.631,.116),(.132,.557,.081),(.157,.466,.037),.049,.057,'Chest'),
            ('98724c',(.135,.743,.157),(.186,.667,.128),(.225,.576,.051),.041,.079,'Chest')
        ]:
            if self.far and c[0] in '8b5':continue
            self.tuft(c,*[(x*s,y,z) for x,y,z in (p,q,r)],w,d,weight)
        if not self.far:
            for j,(z,x,h,end) in enumerate(((.184,.157,.634,-.029),
                        (.041,.141,.71,-.154),(-.151,.123,.662,-.31))):
                self.tuft(('46373a','574a49','69554b')[j],
                   ((x-.01)*s,.858,z),((x+.024)*s,.798,z-.061),
                   ((x+.041)*s,h,end),.046,.055,
                   mix('Chest','Body',.133+j*.378))
            self.tuft('695242',(s*.067,.672,-.711),(s*.085,.598,-.774),
                      (s*.133,.457,-.783),.037,.087,'Tail')
            self.tuft('aa8054',(s*.039,.429,-1.005),(s*.064,.362,-1.049),
                      (s*.081,.22,-1.057),.048,.079,'Tail.02')

    def paw(self,x,z,k,foot):
        if self.far:return
        for i in (-1,0,1):
            u=x+.048*k*i
            v=z+(.096-.013*abs(i))*k
            self.tube('e7cca3',[(u,k*h,v+d*k,w*k,r*k,foot)
                for h,d,w,r in ((.079,-.027,.021,.029),(.05,0,.033,.049),
                                (.009,.004,.031,.041),(0,0,.026,.034))],6,(0,-1,0))
            self.tuft('392c28',(u,.04,v+.026),(u,.026,v+.044),(u,.009,v+.066),.012,.012,foot,5)

    def detail(self):
        # Lip line, tongue and median ridge. The tongue follows the
        # mandible, so the mouth is still filled at full extension.
        self.tube('3c2326',[(0,.893,.757,.093,.036,'Jaw'),(0,.866,.856,.086,.029,'Jaw'),
                 (0,.844,.969,.063,.017,'Jaw')],8,(0,-.339,.972))
        self.jewel('b96061',(0,.863,.882),.059,.014,.074,'Jaw',(0,-.207,.979),7)
        self.tuft('473330',(0,1.087,.809),(0,1.006,.867),(0,.935,.997),
                  .036,.031,'Head')
        # Make the mane asymmetric enough to recognise Hollowfang in
        # profile, keeping it broad when viewed from above.
        for i,(p,q,r,w,d,col) in enumerate([
            ((.009,1.037,.636),(.01,1.112,.551),(-.012,1.213,.399),.094,.067,'867462'),
            ((-.021,1.048,.493),(-.016,1.142,.376),(-.036,1.16,.22),.095,.071,'806850'),
            ((.022,1.001,.406),(.024,1.108,.258),(.009,1.068,.064),.109,.078,'705c51'),
            ((-.026,.94,.234),(-.03,1.019,.118),(-.036,.942,-.036),.098,.089,'514446'),
            ((.008,.918,.119),(.009,.98,-.024),(.004,.915,-.241),.087,.053,'413639')]):
            self.tuft(col,p,q,r,w,d,mix('Neck','Chest',.14+.213*i),8)
        for i,(x,y,z,tip,w) in enumerate(((.047,.782,.601,.623,.091),
                    (-.065,.762,.564,.557,.081),(.017,.655,.513,.469,.074),
                    (-.029,.56,.446,.423,.059))):
            self.tuft(('fae4bf','e6c6a9','dfc398','c29d72')[i],(x*.56,y+.108,z-.08),
                 (x,y,z),(.68*x,tip,z-.041),w,.052,
                 mix('Neck','Chest',.173+.268*i),8)
        self.tuft('70503e',(0,.626,-.758),(-.008,.619,-.897),(-.013,.557,-1.017),.07,.067,'Tail.02')
        self.tuft('493834',(0,.486,-.967),(-.016,.449,-1.073),(-.027,.364,-1.216),.061,.079,'Tail.03')


def skin(rig,mat,lod):
    return costume.surface('Hollowfang • '+lod,rig,joints,mat,Coat(lod))


def write(scene):
    guide=bpy.data.texts.new('Posing • Hollowfang')
    guide.write("""HOLLOWFANG    /    BRACKENFORD
Front is -X, left is -Y. One unit = one metre. Ground is Z=0.
Use the Armature in Pose Mode. Select Body to crouch. Chest and Neck
carry the mane. Tilt Head, Jaw and the two ears separately. The lower
legs include Wrist and Hock, the contact pivots are Forefoot/Hindfoot.
The rig is FK in rest position. The game supplies stance, breath,
gait, alert, scent, strike and death poses using the same joint pivots.
The single Paint layer is the colour source at every detail level.
Alt G, Alt R, Alt S on all bones restore the neutral pose.
""")
    for scr in bpy.data.screens:
        for window in scr.areas:
            if window.type=='VIEW_3D':
                view=window.spaces.active
                view.shading.type='SOLID'
                view.shading.color_type='VERTEX'
                view.shading.light='STUDIO'
                view.overlay.show_overlays=False
                view.region_3d.view_location=(.06,0,.62)
                view.region_3d.view_distance=3.153
                view.region_3d.view_rotation=V((1,.81,-.274)).to_track_quat('-Z','Y')
    scene.frame_start=1
    scene.frame_end=121
    scene.frame_set(1)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Hollowfang.blend'),compress=True)


def publish():
    # Keep one full-resolution source. The two gameplay skins are
    # generated independently around that same armature and pivot order.
    # No decimation at seams, weight interpolation or texture baking.
    for lod in ('Nearby','Distant'):
        model=skin(rig,mat,lod)
        costume.publish(model,rig,out/('Hollowfang-'+lod+'.glb'))


rig=skeleton()
mat=costume.palette('Hollowfang • Sable')
hero=skin(rig,mat,'Coat')
write(scene)
if mode=='game':
    publish()
