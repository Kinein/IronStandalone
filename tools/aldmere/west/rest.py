"""Hollow Rest. The lane goes through an open lychgate to a small mortuary chapel.
These four pieces share the Greenhollow kit, palette and world-space pivots.
"""
from math import cos, sin, sqrt, pi, tau
import frames
from craft import (asset, HOLLOW, at, plank, ridge, lathe, lamp, rod, relief,
                   hoop, oval, pin, pick, finish, STONE, WOOD, DARK, IRON, GOLD)

slate = ('375061', '475868', '4e6476', '435065', '334356', '455963')
ashlar = ('a4998b', 'ae9f8c', 'c1b399', 'a69685', '998d86', 'ab9886')
chalk = ('e4d7b6', 'eadfbe', 'c9b89d', 'd4c7af')
shadow = '4c4241'
bronze = '987044'


def reveal(radius, rise, depth, width, count, key=False):
    """Separate wedge stones fit between the two square jambs."""
    for i in range(count):
        spring = key and i == count//2
        a, b = pi*(i+.022)/count, pi*(i+.978)/count
        u = radius-(.044 if spring else 0)
        v = radius+width+(.131 if spring else 0)
        outline = [(r*cos(t),rise+r*sin(t)) for r,t in ((u,a),(v,a),(v,b),(u,b))]
        relief('e6ca94' if spring else pick(chalk),outline,depth/2,depth+(.069 if spring else 0))


def lantern_roof():
    # The roof lantern is glazed. Its bronze cap repeats the grain on the grave stones.
    with at(0,6.03,-1.62):
        lathe('473f3f',0,0,[(-1.06,1.14),(.62,1.16),(.74,1.31),(.95,1.21)],8,pi/8)
        for i in range(8):
            with at(yaw=i*pi/4):
                plank('70584b',0,.337,1.066,.099,.552,.152,.014)
                plank('be995d',0,.585,1.142,.981,.089,.101,.01)
        lathe('38656c',0,0,[(.86,1.27),(.96,1.3),(1.24,.829)],8,pi/8)
        lathe('352e2e',0,0,[(1.1,.756),(2.18,.754)],8,pi/8)
        for i in range(8):
            with at(yaw=i*pi/4):
                plank('a38f74',.297,1.697,.72,.112,1.025,.167,.011)
                plank('cf9b52',0,1.656,.736,.408,.745,.065,.016)
                plank('593727',0,1.72,.781,.051,.886,.042)
                plank('67422a',0,1.736,.78,.45,.058,.04)
        with finish(surface='copper'):
            lathe('2f565d',0,0,[(2.064,1.054),(2.193,1.211),(2.316,.99),(2.72,.621),
                                 (3.488,.284),(4.261,.069)],8,pi/8)
            for i in range(8):
                with at(yaw=i*pi/4+pi/8):
                    for y,r,t,d in [(2.19,1.21,2.32,1),(2.32,1,2.72,.617),
                                    (2.72,.617,3.49,.284),(3.49,.284,4.27,.065)]:
                        rod('619183',(0,y,r),(0,t,d),.03,.026,5)
            lathe('c58639',0,0,[(4.069,.124),(4.182,.13),(4.296,.057),(4.79,.036)],8)
            oval(GOLD,0,4.457,0,.142,.171,.143,8,.01)
            lathe(GOLD,0,0,[(4.646,.023),(4.883,.127),(5.112,.013)],6)


def chip(x,y,z,wide,tall,reach,colour=None):
    plank(colour or pick(ashlar),x,y,z,wide,tall,reach,min(.047,tall*.105))


def pier(size):
    for i in range(6):
        w = size*(1-.067*i)
        chip(0,-.045+i*.54,0,w,.548,w*.9)
    plank(pick(chalk),0,2.92,0,.81*size,.149,.83*size,.022)
    # Slope the cap down away from the wall. The wedge meets the ashlar
    # collar continuously so even the side pier has a visible load path.
    with at(yaw=pi/2):
        relief('8a7b71',[(-.354*size,2.967),(.352*size,2.967),
                          (.352*size,3.396),(-.354*size,3.057)],0,.687*size)
    with at(y=3.307,pitch=.504):
        plank('776964',0,-.099,0,.789*size,.26,.962*size,.026)


def door():
    with at(z=3.079):
        # Split chestnut door, set two steps above the road.
        plank('786c66',0,.002,.831,3.12,.286,1.539,.081)
        plank('a19786',0,.213,.603,2.987,.206,1.186,.042)
        plank(shadow,0,1.21,0,2.469,2.571,.145)
        rod(shadow,(0,2.23,-.04),(0,2.23,.085),1.121,n=18)
        with finish(WOOD):
            for i in range(12):
                x=(i-5.5)*.167
                h=2.24+sqrt(1.043**2-(abs(x)+.08)**2)
                plank(pick(('593328','6b3925','733920','743e2b')),x,(.267+h)/2,.101,.165,h-.268,.079,.008)
        for side in (-1,1):
            for j in range(5):
                chip(side*1.253,.492+j*.395,.141,.466,.391,.544,pick(chalk))
            chip(side*1.255,.304,.157,.673,.33,.693,'81756b')
            chip(side*1.255,2.217,.16,.674,.207,.68)
            with finish(surface='iron'):
                for y in (.63,1.787):
                    plank(IRON,.711*side,y,.17,.722,.096,.083,.012)
                    for x in (.456,.921):
                        pin(x*side,y,.225,.038,bronze)
                plank(IRON,side*.277,1.271,.183,.156,.259,.07,.019)
                with at(side*.277,1.219,.263,pitch=pi/2):
                    hoop('d59743',0,0,0,.106,.032,.039,10)
        plank(DARK,0,1.792,.158,.056,2.92,.081)
        with at(z=-.018):
            reveal(1.05,2.201,.44,.414,13,True)


def rose():
    # Six amber lozenges between dark glazing bars.
    with at(0,4.77,3.111):
        rod(shadow,(0,0,-.078),(0,0,.096),.827,n=16)
        with at(pitch=pi/2):
            hoop('dcc89d',0,.101,0,.771,.121,.211,16)
            hoop('ac8d61',0,.142,0,.615,.05,.077,16)
        for i in range(6):
            with at(roll=i*tau/6):
                relief('efb451',[(0,.131),(.147,.37),(0,.578),(-.147,.37)],.121,.031)
                rod('cdaf79',(0,.115,.159),(0,.62,.152),.026,.018,6)
        rod('9d733f',(0,0,.106),(0,0,.237),.163,.126,10)


def lancet():
    plank('463934',0,1.916,.008,.978,1.664,.123)
    rod(shadow,(0,2.697,-.041),(0,2.697,.07),.472,n=12)
    plank('37717a',0,1.948,.076,.766,1.553,.057)
    rod('41737a',(0,2.666,.063),(0,2.666,.096),.387,n=12)
    plank('3e3534',0,2.129,.134,.069,1.859,.051)
    for i in range(3):
        y=1.473+i*.439
        relief('d39b4a',[(0,y-.187),(.146,y),(0,y+.184),(-.146,y)],.154,.039)
    reveal(.451,2.692,.237,.205,7)
    for side in (-1,1):
        for k in range(3):
            chip(side*.545,1.39+.529*k,.081,.217,.526,.277,pick(chalk))
    chip(0,1.108,.109,1.531,.19,.503,pick(chalk))


def chapel():
    with asset('Rest chapel',HOLLOW,'Closed mortuary chapel. Centre on level ground with the steps facing the gate.',STONE):
        plank('8a7c73',0,1.539,0,5.201,4.856,6.167,.046)
        plank('857769',0,-.013,0,5.729,.784,6.343,.052)
        plank('d1bc9e',0,.418,0,5.68,.176,6.448,.028)
        plank('aa9881',0,3.826,0,5.48,.239,6.383,.022)
        for side in (-1,1):
            with at(yaw=pi if side<0 else 0):
                # Full gable behind the window. Slightly recessed courses leave
                # brighter cornerstones and a quiet middle tone on the front.
                for j in range(-5,6):
                    x=.471*j
                    h=frames.eave(3.887,3.424,(abs(x)+.053)/3.424)
                    plank(pick(ashlar),x,(h+3.711)/2,3.034,.48,h-3.668,.147)
                for x in (-2.184,2.184):
                    with at(x,0,3.293):
                        pier(1.071)
                    with finish(surface='iron'):
                        plank(IRON,x,3.731,3.691,.086,.084,1.154,.017)
                        rod(IRON,(x,3.499,3.067),(x,3.717,3.904),.038,n=6)
                        oval(bronze,x,3.723,4.267,.067)
                    lamp(x,3.71,4.138,1.068)
                for s in (-1,1):
                    for j in range(6):
                        chip(2.346*s,.776+.532*j,2.896,.642,.538,.6)
            with at(x=side*2.589,yaw=side*pi/2):
                for i in range(-1,2):
                    with at(x=i*1.847):
                        lancet()
                for x in (-2.76,-.923,.923,2.76):
                    with at(x=x,z=.272):
                        pier(.94)
                for i in range(6):
                    chip((i-2.5)*.985,.715,.036,.981,.424,.255)
        door()
        rose()
        with finish(WOOD):
            frames.roof(3.887,3.424,7.41,slate,8,11)
        lantern_roof()

def lychgate():
    with asset('Lychgate',HOLLOW,'Two piers with a 3.2 metre clear path and a canopy. Centre in the low wall.',STONE):
        for s in (-1,1):
            x=s*2.087
            for i in range(5):
                chip(x,-.099+i*.419,0,1.08-.076*i,.421,1.17-.086*i)
            chip(x,1.87,0,1.024,.213,1.054,pick(chalk))
            with finish(WOOD):
                for u in (-1,1):
                    plank('6f4026',x,2.573,.33*u,.279,1.241,.239,.023)
                    ridge((x,2.249,.33*u),(x-s*.723,3.073,.33*u),.128,.168,'74432a')
                    pin(x,2.397,.481*u,.056)
        with finish(WOOD):
            for z in (-.68,.68):
                plank('633524',0,3.047,z,5.55,.238,.289,.027)
                plank('af6940',0,3.243,z,5.784,.171,.307,.022)
                for x in (-2.09,2.09):
                    pin(x,3.047,z*1.257,.067,bronze)
                if z>0:
                    relief(DARK,[(-.415,3.084),(0,2.56),(.415,3.084),(0,3.273)],.924,.129)
                    relief(GOLD,[(-.168,2.939),(0,2.706),(.168,2.939),(0,3.178)],1.009,.061)
            for x in (-1.382,1.382):
                rod(IRON,(x,3.056,.687),(x,2.892,.687),.026,n=6)
                lamp(x,2.927,.687,.958)
            with at(yaw=pi/2):
                frames.roof(3.21,1.269,5.957,slate,4,10)
            for s in (-1,1):
                with at(x=s*2.327,yaw=pi*s/2):
                    for j in range(-2,3):
                        h=frames.eave(3.21,1.269,abs(.387*j)/1.269)
                        plank('6e3c28',j*.387,(h+3.031)/2,0,.382,h-2.989,.162)
                    plank('ba8449',0,3.454,.087,.113,.812,.166)


def memorials():
    # A bent ear of wheat on the recent stones. The older stones have
    # their inscriptions almost worn away and their bases sunk into the turf.
    with asset('Wheat marker',HOLLOW,'Family marker. Face the grain carving towards the aisle.',STONE,.14):
        chip(0,.034,0,1.129,.348,.581,'807873')
        chip(0,.247,0,.986,.142,.528,'b5a790')
        chip(0,.718,0,.823,.968,.31,'948c81')
        rod('9f9481',(0,1.139,-.132),(0,1.139,.158),.426,n=12)
        with at(y=1.11,pitch=pi/2):
            hoop('d8c6a9',0,.169,0,.37,.056,.073,14)
        rod('826f56',(0,.828,.185),(0,1.317,.188),.017,n=5)
        for i in range(3):
            for s in (-1,1):
                with at(.068*s,.991+i*.111,.177,roll=-.76*s):
                    oval('c8aa77',0,0,0,.041,.092,.032,5,.008)
        for i,w in enumerate((.439,.344,.484)):
            plank('645a55',0,.456+.083*i,.162,w,.034,.027)
    with asset('Old tablet',HOLLOW,'A worn grave marker. Vary the rake and depth with the ground.',STONE,.15):
        plank('797875',0,.325,0,.621,1.056,.233,.067)
        plank('9e9383',0,.731,0,.679,.152,.27,.029)
        plank('a49683',0,.852,0,.456,.2,.238,.044)
        plank('867868',0,.312,.138,.395,.426,.076,.023)
        for i,w in enumerate((.182,.243,.262)):
            plank('665c58',0,.219+.089*i,.177,w,.027,.014)


def build():
    chapel()
    lychgate()
    memorials()
