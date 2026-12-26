"""Close studies of the village clues, the lodge and the route below Oakheart."""
from stage import BIRCH_GRASS, LIGHT_GRASS, PINE_NEEDLES, ROAD
from craft import pi, tau


def kitchen(s):
    with s.inside(s.put('Translator',0,0,0)):
        kitchen_fittings(s)


def kitchen_fittings(s):
    s.put('Flour drawing',.106,.812,.239,-.143,.94)
    s.put('Trestle table',-.391,-.583,.239)
    s.put('Bench',-1.024,-1.446,.239,-.123)
    s.put('Bench',1.198,-.452,.239,-1.118)
    s.put('Candles',-.906,-.531,1.147,.126)
    s.put('Supper place',.118,-.529,1.147,-.131)
    s.put('Supply barrel',-2.084,1.004,.239)
    s.put('Lost basket',-1.7,-.409,.239,.088,.792)
    for x in [-1.4,1.401]:
        s.lamp((x,2.526,-1.636),70)
    s.lamp((-.897,1.554,-.46),14)
    s.lamp((.351,2.336,2.18),157,(1,.846,.542),1.396,'Doorway',(0,.154,-.187))
    s.lamp((-2.125,2.181,-.469),85,(.374,.571,1),1.756,'Window',(.621,.981,-.168))


def table(s):
    house=s.put('Lodge',0,0,0)
    with s.inside(house):
        supper(s)
    for x,z in [(-2,-6.947),(1,-10),(-5.232,-11.453),(-7.786,-8.768),(4.218,-7.428)]:
        s.put('Woodland oak',x,z,-.11,s.u(0,tau),1.221,tag='Canopy')
    if s.slug=='table':
        # The forest floor beyond both windows is lower than the building pad.
        s.ground(grass=PINE_NEEDLES,level=-.34,hills=.091)
        for i in range(10):
            s.put('Cedar',-10.749+i*2.013,-8.432-.775*(i%3),-.714,.441*i,.811,tag='Canopy')
            s.put('Cedar',-8.114-.588*(i%3),-10.741+i*2.011,-.348,.912*i,.738,tag='Canopy')
    return house


def supper(s):
    s.put('Loose board',.396,.75,.161)
    s.put('Trestle table',-.421,-.259,.161)
    for i in [-1,1]:
        s.put('Bench',-.421+i*1.382,-.329,.161,i*pi/2+i*.178)
        s.put('Supper place',-.421+i*.724,-.223,1.069,i*pi/2)
    s.put('Twin cedars',-.432,-.084,1.075,.083,.941)
    s.put('Candles',-.453,-.581,1.069,0,.91)
    s.put('Supply barrel',1.971,-1.958,.161,.181,.835)
    s.put('Lost basket',2.043,-1.133,.161,-.322,.781)
    s.put('Rope coil',1.984,-1.884,1.022,0,.631)
    s.lamp((-.441,1.479,-.569),19,(1,.484,.133),.162)
    s.lamp((.232,2.173,-.146),86,(1,.58,.228),.558)
    s.lamp((-2.124,.551,-1.224),28,(1,.247,.076),.418)
    s.lamp((-.417,1.656,-2.613),125,(.298,.589,.81),1.376,'Rear window',(-.534,.738,.146))
    s.lamp((2.836,2.183,1.156),73,(.476,.809,.963),1.455,'East window',(.441,.862,.398))
    s.lamp((1.561,.294,.772),5,(.247,.898,.887),.246,'Thread')


def lodge(s):
    s.ground([[(1.772,11.632,1.275),(.553,7.777,1.343),(-.096,4.619,1.312)]],
             PINE_NEEDLES,['5a432f','6a5334','815934','84683f','877456'])
    s.pave(step=.618,skip=.11)
    house=table(s)
    with s.inside(house):
        for x in [-1.15,1.15]:
            s.lamp((x,2.363,3.151),53,(1,.603,.262),.215)
        s.put('Supply barrel',-2.579,3.384,.151,0,.774)
        s.put('Bench',2.185,3.441,.151,.126)
    for z in [1.32,-1.412]:
        s.put('Mossy boulder',-4.589,z,0,.233)
    for i in [-1,1]:
        s.put('Cedar',5.219*i,4.377,0,.439*i,1.16-i*.074)
    s.put('Split rail',-4.413,6.937,0,-.116)
    s.put('Split rail',5.133,6.735,0,.455)
    s.trees(['Cedar','Woodland oak','Woodland oak'],82,9.3,31.411,(.916,1.837))
    s.garden((-14,-7.885,15,12.86),608,.196,.033,.098,[(0,1.2,5.28)])
    for x,z in [(-3.578,5.083),(3.862,6.526),(-2.968,8.54),(3.033,9.614)]:
        s.scatter('Mossy boulder',x,z,.962)
        s.scatter('Fern',x-.436,z+.446,1.126)
    s.mist(.017,(.631,.778,.703))


def scouts(s):
    s.ground([[(-.553,8.52,1.395),(.491,3.54,1.432),(.116,1.416,1.936),
               (.057,-1.309,1.887),(-1.154,-1.778,1.404),(-2.141,-5.941,1.023)]],
             LIGHT_GRASS,['744a2d','805335','8a5d40','805735','956848'])
    s.put('Scout tent',-1.6,-2.682,0,.225,1.149)
    s.put('Stolen colours',1.374,-.85,0,-.139,1.091)
    s.put('Campfire',-.764,1.376,.025,-.761,.734)
    s.put('Supply barrel',-3.688,.136,0,.121)
    s.put('Trestle table',2.977,1.147,0,-1.108)
    s.put('Rope coil',3.09,1.007,.911,-.86)
    s.put('Open chest',2.62,-.854,0,-.44)
    s.put('Packing crate',2.654,2.486,0,-.31,.849)
    s.put('Packing crate',3.419,2.758,0,-.11,.7)
    s.put('Packing crate',2.764,2.593,.748,-.52,.577)
    s.put('Bench',-2.414,1.326,0,1.154)
    s.put('Split rail',-4.025,2.071,0,.977)
    s.put('Split rail',4.639,-1.058,0,-1.142)
    s.trees(['Oak','Woodland oak'],49,8.652,24.61,(.854,1.465))
    s.garden((-14.21,-12.876,12.611,8.428),605,.086,.073,.054,
             [(-1.611,-2.676,2.814),(2.81,.935,1.969),(-2.644,1.116,1.816)])
    s.put('Oak',5.43,-2.844,-.061,.841,.937)
    s.put('Oak',-5.931,.328,-.084,1.163,1.09)
    s.lamp((-.713,.471,1.431),188,(1,.298,.05),.264,'Fire')
    s.lamp((-1.265,.622,-1.281),121,(1,.514,.116),.338,'Canvas')
    s.lamp((2.151,4.369,2.428),503,(1,.559,.239),2.521,'Sunset',(1.259,1.936,-.832))
    s.mist(.017,(.648,.737,.854))


def glade(s):
    s.ground([[(-.854,6.817,.903),(.17,.373,1.651),(-.376,-1.811,1.816),
               (1.692,-4.76,.953),(2.317,-11.88,.951)]],BIRCH_GRASS,ROAD,hills=.843)
    s.put('Last shroud',0,0,0)
    s.put('Twin cedars',.04,1.666,.018,-.226,1.307)
    s.put('Lost basket',-1.77,.911,0,.214,.919)
    s.put('Cut window',-4.475,-2.712,0,.841,.941)
    s.put('Cut window',3.851,-4.842,0,-.363,.962)
    s.put('Indigo rack',-2.497,-8.866,0,.319)
    s.trees(['Silver birch','Silver birch','Woodland oak'],68,8.655,28.818,(.863,1.527))
    for x,z in [(3.351,-.622),(3.672,-1.991),(-2.371,-.138),(-2.077,-4.344),(4.33,2.12)]:
        s.put('Silver birch',x,z,yaw=s.u(0,tau),s=s.u(1.11,1.54),tag='Canopy')
    s.garden((-10.368,-9.327,11.632,5.144),432,.116,.281,.087,[(-.303,.165,1.98)])
    for i in [-1,1]:
        s.scatter('Fern',i*2.091,1.861,.791)
        s.scatter('Rose campion',i*1.751,1.986,.914)
    s.lamp((.351,2.371,-1.783),222,(.935,.833,.435),1.284,'Beyond the silk',(0,.249,.019))
    s.lamp((-1.155,3.691,2.523),203,(1,.865,.631),2.493,'Last light',(-.327,1.242,.062))
    s.lamp((.063,.61,1.555),4,(.387,.798,.661),.271,'Hem')
    s.mist(.018,(.628,.828,.703))
