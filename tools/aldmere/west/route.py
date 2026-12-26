"""Stages on the wagon-to-Oakheart route, with the two side excursions."""
from stage import BIRCH_GRASS, PINE_NEEDLES, Set
from craft import DEEP, HOLLOW, SILK, cos, sin, tau
from rooms import kitchen,kitchen_fittings,lodge,table,scouts,glade
from below import gorge,birchwalk,den,roots


def wagon(s):
    s.ground([[(3.7,12,1.66),(2.05,6.1,1.83),(.97,2.1,2.448),(1.6,-1.7,2.13),
               (4.39,-5.612,1.594),(6.137,-10.73,1.41),(4.5,-19,1.069)],
              [(-6.616,-1.584,1.44),(-3.744,.566,1.029),(.727,1.867,1.569)]])
    for i in range(5):
        x,z=1.674+.492*i,2.167+.848*i
        s.put('Footprints',x,z,s.height(x,z)+.011,.527+.152*sin(i),1.106)
    s.put('Broken wagon',-.443,-.147,0,.063)
    s.put('Thrown wheel',.493,3.126,.055,-.162,pitch=-1.426)
    s.put('Open chest',-2.966,1.361,0,-.309)
    s.put('Rope coil',-1.947,2.271,0,.237)
    s.put('Supply barrel',-3.117,-.067,0,.216)
    s.put('Torn shelter',-5.598,-.756,0,.38)
    s.put('Trestle table',-.687,-3.466,0,.25)
    s.put('Rope coil',-.447,-3.587,.908,.05)
    s.put('Supply barrel',.994,-3.422,0,-.021)
    s.put('Campfire',4.211,.289,.0,.564)
    s.lamp((4.225,.443,.329),118,(1,.254,.051))
    s.lamp((1.855,2.451,-.188),31)
    s.lamp((.138,6.237,4.817),912,(1,.831,.55),4.533,'Break in the canopy',(-.443,.917,.231))
    for x,z,k in [(-10.81,2.185,1.218),(-9.43,7.673,1.061),(8.654,-4.57,1.039),
                  (-4.571,-10.314,1.062),(1.113,-15.364,1.126),(10.94,1.02,1.224)]:
        s.put('Oak',x,z,yaw=s.u(0,tau),s=k,tag='Canopy')
    s.trees(['Oak','Oak','Woodland oak'],55,13.46,36.49,scale=(.74,1.665))
    s.mist(.006)
    s.garden((-14,-12,12,5.49),509,.124,.159,.074,
             [(-.463,0,2.298),(-5.598,-.756,2.36),(4.211,.289,1.226),(-2.968,1.36,.8)])
    for x,z in [(-3.74,3.88),(-2.41,3.908),(4.973,2.53),(4.166,3.235),(5.273,.961)]:
        s.scatter('Mossy boulder',x,z,.662)
        s.scatter('Daisies',x-.392,z+.136,.794)
    for j in range(32):
        x,z,k=s.u(-3.318,4.663),s.u(2.675,5.969),s.u(.088,.37)
        yaw=s.u(0,tau)
        if abs(x-.417-.581*z)>.316:
            s.put('Paving',x,z,yaw=yaw,s=k,tag='Understorey')


def brackenford(s):
    lane=[(.421,15,1.702),(1.123,8.07,1.506),(.063,5.113,1.71),(-1.879,1.681,1.428),
          (-1.878,-1.62,1.477),(-.567,-4.034,1.34),(2.22,-8.155,1.412),(2.703,-19,1.063)]
    arc=[(.063,5.113,1.409),(2.469,2.765,1.28),(2.679,-.945,1.196),
         (1.722,-2.682,1.045),(-.567,-4.034,1.242)]
    spurs=[[(-1.879,1.681,1.18),(-5.058,4.336,1.205)],
           [(2.469,2.765,1.145),(5.072,2.142,1.437)],
           [(-.567,-4.034,1.206),(-3.678,-6.835,1.34)],
           [(1.722,-2.682,1.045),(6.558,-6.825,1.32)]]
    s.ground([lane,arc,*spurs],flat=15)
    s.pave(step=.653,scale=.938,skip=.136)
    # These four door marks and yards follow the four quadrants of the town plan.
    # The far two houses face inward so both entrances read from the lane.
    houses=[('Quill',-5.503,-10.524,.886),('Axe',6.426,-10.616,-.775),
            ('Apple',8.636,2.281,-1.599),('Sheaf',-8.172,3.446,1.627)]
    for mark,x,z,yaw in houses:
        house=s.put('Translator' if mark=='Quill' else 'Open house',x,z,0,yaw)
        house['door_mark']=mark
        house.name='03 · '+dict(Quill='Translator',Axe='Workshop',Apple='Press house',Sheaf='Farmhouse')[mark]
        with s.inside(house):
            s.put(mark,0,2.821,3.669,0,1.271)
            s.lamp((1.084,2.441,3.27),26)
            if mark=='Quill':
                kitchen_fittings(s)
                continue
            s.lamp((.02,2.621,-.116),131,(1,.594,.277),.584)
            if mark=='Axe':
                s.put('Trestle table',.04,-.911,.239)
                s.put('Thrown wheel',.31,-.947,1.291,.261,.593,pitch=-1.569)
                s.put('Packing crate',-1.812,-1.384,.239)
                s.put('Packing crate',-1.684,-1.427,1.117,.18,.739)
                s.put('Chopping block',1.739,.367,.239,-.336,.916)
            elif mark=='Apple':
                for i in range(5):
                    s.put('Supply barrel',-1.944+.947*i,-1.724,.239,.116*i)
                for i in [-1,1]:
                    s.put('Packing crate',i*1.847,-.48,.239,.118*i,.809)
                s.put('Lost basket',-1.831,.373,.239)
            else:
                s.put('Trestle table',-.125,-.712,.239)
                s.put('Pail',-.842,-.781,1.147)
                s.put('Lost basket',.413,-.742,1.147,.326)
                s.put('Bench',-.411,-1.598,.239)
                s.put('Flour sack',1.871,-1.319,.239)
                s.put('Flour sack',1.943,-.542,.239,-.481,.817)

    s.put('Watch bell',.491,-2.234,0,-.14)
    well=s.put('Well',-.322,1.305,0,-.288)
    with s.inside(well):
        s.put('Pail',0,.112,.351,.217,.81)
        s.put('Rope coil',.821,-.372,.884,1.612,.562)
    s.put('Hay cart',-4.951,-4.839,0,.758,.817)
    s.put('Split rail',-6.879,7.165,0,-.152)
    gate=s.put('Garden gate',-3.984,7.47,0,-.038)
    with s.inside(gate):
        s.put('Sheaf',1.061,.107,1.241,0,.624)
    for i in range(3):
        for j in range(4):
            s.put('Wheat bed',-11.427+2.271*i,8.489+j*1.083,0,.017*j)
        s.put('Split rail',-11.341+i*3.68,13.119)
    s.put('Flour sack',-4.768,6.51,.013,-.492)
    s.put('Flour sack',-5.639,6.728,.016,.518,.874)
    s.put('Pail',-3.297,6.159,.006,.292,.861)
    s.put('Split rail',5.678,7.724,0,.224)
    s.put('Split rail',-9.17,-2.322,0,.214)
    s.put('Split rail',-10.243,-6.576,0,1.37)
    s.put('Flour sack',-10.986,-4.798,0,-.273)
    s.put('Log pile',7.831,-5.078,0,-.178)
    s.put('Log pile',11.788,-11.064,0,-1.469)
    s.put('Chopping block',4.461,-4.897,.002,-.465,1.162)
    s.put('Packing crate',9.897,-4.676,0,.141,.948)
    for i in [-1,1]:
        s.put('Supply barrel',4.535+i*.446,6.21-i*.321,0,.671*i)
    s.put('Cider press',4.739,-.417,0,-.539)
    s.put('Cellar doors',6.492,-2.027,0,-.418)
    s.put('Lost basket',3.883,6.688,0,-.778,.842)
    s.put('Apple tree',9.082,9.188,0,.714,1.285)
    s.put('Apple tree',13.809,6.058,0,.481,1.064)
    s.put('Apple tree',12.598,-1.68,0,.813,.832)
    s.put('Bench',-4.124,.157,.004,1.206)
    for x,z,k in [(-11.828,-5.736,.911),(12.614,-4.53,.926),
                  (-12.36,-11.342,.979),(14.234,-6.239,1.172),(3.645,-21.63,.885)]:
        s.put('Oak',x,z,yaw=s.u(0,tau),s=k,tag='Canopy')
    s.trees(['Oak','Woodland oak','Oak'],28,21.76,34.239,scale=(.672,1.071),arc=(-1.221,1.454))
    for x,z,h in [(-5.199,-42,5.635),(4.146,-43.27,5.388),(14.331,-42,6.926)]:
        s.put('Cut bank',x,z,s.height(x,z)-2.138,s.u(-.26,.261),(1.83,1.44,h/5.488),tag='Ridge')
    s.mist(.0033)
    s.garden((-12,-14,12,13.139),816,.032,.222,.035,
             [(x,z,4.157) for key,x,z,yaw in houses]+[(.491,-2.234,1.381),(-.322,1.305,1.54),
              (4.534,6.21,1.431),(-3.984,7.47,1.257),(4.746,-4.922,1.361),(6.512,-4.767,1.281),
              (-4.948,-4.839,1.968),(4.739,-.417,1.314),(6.492,-2.027,1.261),
              (-5.346,6.389,1.083),(-8.471,10.031,3.336)])
    for x,z,k in [(-3.96,9.39,1.2),(-2.589,9.633,.84),(-3.269,7.816,.83),(4.772,9.493,1.46),
                  (5.399,8.716,1.492),(3.5,9.151,.54),(4.525,7.49,.829),(-5.722,-2.17,1.049)]:
        s.scatter('Mossy boulder',x,z,k)
        for i in range(5):
            s.scatter('Rose campion' if i%2 else 'Daisies',x+s.u(-.831,.831),z+s.u(-.689,.61),s.u(.74,1.726))


def yard(s):
    s.ground([[(.044,13,1.38),(.821,7.618,1.404),(.055,4.109,1.382),
               (.448,2.063,1.32),(2.747,-1.832,1.414),(3.364,-3.464,1.376)],
              [(.108,3.989,1.298),(-2.604,.006,1.496),(-3.188,-5.771,1.474),
               (-.894,-9.92,1.507),(-.948,-18.919,1.272)]],BIRCH_GRASS)
    s.pave(skip=.113)
    # All fittings are expressed in the workshop's local frame.
    def workshop(key,x,z,y=.093,yaw=0,scale=1):
        a=-.879
        s.put(key,4.063+x*cos(a)+z*sin(a),-5.643+z*cos(a)-x*sin(a),y,a+yaw,scale)
    workshop('Dye house',0,0,0)
    workshop('Bolt shelf',1.286,-1.403)
    workshop('Trestle table',-1.248,-.812)
    workshop('Bench',-1.193,.136)
    workshop('Lost basket',-2.116,1.196,.094,.788,.796)
    workshop('Supply barrel',-3.056,2.737,.01,.711,.91)
    workshop('Packing crate',2.213,1.716,.093,-.159,.876)
    s.put('Drying frame',-3.751,1.255,0,1.034)
    s.put('Indigo rack',-3.666,-3.663,0,-.167)
    s.put('Indigo rack',-7.857,-2.116,0,1.096)
    vats=[(-3.44,3.288,.143,1),(-1.821,1.636,-.56,.966),(-5.348,-.856,-.413,.911)]
    for i,(x,z,a,k) in enumerate(vats):
        s.steam(s.put('Copper vat',x,z,0,a,k),i)
    s.put('Supply barrel',-3.584,5.184,0,.216,.724)
    s.put('Lost basket',-1.756,4.028,0,-.344,.803)
    s.put('Split rail',6.141,2.426,0,.928)
    s.put('Split rail',8.422,-.824,0,.986)
    for x,z,k in [(-6.739,3.882,1.457),(-5.512,4.78,1.37),(-5.474,-2.44,1.298),
                  (4.872,4.467,1.191),(5.336,3.529,.934),(6.798,.552,1.585),
                  (8.963,-4.207,1.519),(1.404,-8.883,1.222),(-.381,-5.65,1.323)]:
        s.put('Silver birch',x,z,yaw=s.u(0,tau),s=k,tag='Canopy')
    s.trees(['Silver birch'],69,10.251,34.814,(1.02,1.655),arc=(-1.49,1.39),keep=[(4.32,-5.815,5.598)])
    s.mist(.0067,(.703,.91,1))
    # A second row catches the high light through gaps between the birches.
    for i in range(19):
        x=-19.926+i*2.161
        z=-25.513+3.179*cos(i*1.986)
        s.put('Silver birch',x,z,s.height(x,z)-.093,i*.899,1.684+.286*sin(i*2.447),tag='Canopy')
    s.lamp((-.511,5.142,3.667),517,(1,.917,.689),3.7,'Vat light',(-2.774,.894,2.447))
    s.lamp((-2.671,6.943,-2.678),567,(1,.985,.651),6.322,'Birch light',(-1.394,7.636,-13.328))
    s.lamp((-1.164,7.781,4.413),683,(1,.883,.631),6.432,'Sun patch',(-1.368,.783,2.067))
    s.lamp((2.007,2.924,-2.045),253,(1,.83,.648),2.132,'Workshop bounce',(4.756,1.384,-5.717))
    s.garden((-12,-13,13,9.818),612,.042,.216,.043,
             [(4.32,-5.815,4.889),(-3.31,2.54,2.91),(-3.666,-3.663,2.237)])
    for x,z in [(3.978,4.936),(4.813,5.981),(3.923,5.362),(-4.26,5.068),(-3.866,6.3)]:
        s.scatter('Mossy boulder',x,z,s.u(.616,1.241))
        for i in range(5):
            s.scatter('Rose campion' if i<3 else 'Daisies',x+s.u(-.583,.623),z+s.u(-.433,.61),s.u(.94,1.847))


def oakheart(s):
    s.ground([[(1.916,12.622,1.518),(2.82,7.426,1.234),(2.33,4.293,1.26),
               (3.466,1.949,1.254),(4.631,-1.91,1.088),(4.542,-5.831,.977),
               (1.415,-9.782,.949),(-3.336,-12.728,.796)],
              [(-2.965,-2.418,.796),(-2.814,2.36,.916),(-.434,4.463,.873),(2.233,4.778,1.013)]],
             PINE_NEEDLES,['61472b','775434','7b5d3d','9a7046','85623e'])
    s.pave(skip=.183)
    s.put('Elder',-2.87,.443,-.007,.191)
    s.put('Lintel',4.641,-2.289,.005,-.285)
    s.trees(['Woodland oak','Woodland oak','Cedar'],92,11.23,32.425,(.91,1.771))
    for x,z,k in [(-7.659,-1.398,1.465),(-5.54,-6.435,1.431),(1.688,-7.118,1.556),
                  (8.637,-2.961,1.46),(7.657,3.111,1.276),(-5.126,6.631,1.272)]:
        s.put('Woodland oak',x,z,yaw=s.u(0,tau),s=k,tag='Canopy')
    s.garden((-11.21,-10.436,12.847,7.867),585,.262,.015,.142,[(-2.87,.443,2.72)])
    for x,z,k in [(-.422,6.321,1.084),(1.156,6.363,.877),(4.289,6.161,1.328),
                  (5.886,2.702,1.244),(.061,4.59,1.27),(-3.608,3.845,1.262)]:
        s.scatter('Mossy boulder',x,z,k)
        s.scatter('Fern',x-.499,z+.537,k)
    for i in range(9):
        x=-13.679+i*2.636
        z=-25.224+2.489*cos(i*2.347)
        s.put('Cedar',x,z,s.height(x,z)-.151,.791*i,1.247+.281*sin(i),tag='Canopy')
    s.put('Cut bank',-3.949,-25.268,s.height(-3.949,-25.268)-1.732,.267,
          (1.789,1.061,.794),tag='Ridge')
    s.mist(.018,(.494,.764,.7))
    s.lamp((.155,5.261,4.418),543,(1,.863,.518),3.262,'Sun patch',(-1.852,1.587,.634))
    s.lamp((5.029,6.402,-5.839),1286,(1,.97,.526),4.41,'Clearing',(4.42,0,-1.139))
    s.lamp((-3.219,1.4,-2.406),80,(.233,.82,.657),.83,'Root stair')


# X, height and Z for camera and aim, then focal length in mm.
SCENES=[
    (wagon,'01 · Greenhollow · Wagon camp',HOLLOW,((4.107,2.507,9.764),(-.121,1.442,.214),30),
        dict(day=1.39,strength=1.085,azimuth=17)),
    (scouts,'02 · Greenhollow · Scout camp',HOLLOW,((2.427,1.636,7.833),(-.131,1.525,-.084),31),
        dict(day=.728,strength=.498,azimuth=164)),
    (brackenford,'03 · Greenhollow · Brackenford',HOLLOW,((1.676,3.468,12.757),(-.331,2.093,.216),23),
        dict(day=1.692,strength=1.118,azimuth=42)),
    (kitchen,'04 · Greenhollow · The translator',HOLLOW,((.243,1.823,2.894),(.082,.689,.357),23),
        dict(day=1.227,strength=.894,azimuth=29)),
    (gorge,'05 · Greenhollow · Hollowbank',HOLLOW,((1.44,3.063,17.635),(-.111,-.379,-.257),23),
        dict(day=2.197,strength=1.183,azimuth=53)),
    (yard,'06 · Silkwood · Dyers’ yard',SILK,((.823,1.619,11.485),(-.477,2.113,.494),27),
        dict(day=1.873,strength=1.354,azimuth=42)),
    (birchwalk,'07 · Silkwood · Birch Walk',SILK,((1.669,1.708,6.897),(.536,1.874,-.119),27),
        dict(day=1.428,strength=.959,azimuth=36)),
    (den,'08 · Silkwood · Spider den',SILK,((-.723,2.014,7.436),(.392,1.646,-.693),23),
        dict(day=0,ambience=(.193,.427,.579),strength=.716)),
    (glade,'09 · Silkwood · Moth Glade',SILK,((1.941,1.73,5.19),(-.012,1.471,.511),25),
        dict(day=.792,strength=.716,azimuth=149)),
    (lodge,'10 · Deepwood · Greenward Lodge',DEEP,((1.653,2.084,13.646),(.131,2.859,2.447),28),
        dict(day=1.28,strength=.88,azimuth=21)),
    (table,'11 · Deepwood · A place at the table',DEEP,((1.189,2.103,2.176),(.199,.848,.225),22),
        dict(day=1.166,strength=.954,azimuth=31)),
    (oakheart,'12 · Deepwood · Oakheart',DEEP,((2.683,1.457,10.052),(.739,2.244,.018),27),
        dict(day=1.946,strength=.674,azimuth=142)),
    (roots,'13 · Deepwood · Root Room',DEEP,((.47,2.426,5.664),(.065,1.766,-.151),21),
        dict(day=0,ambience=(.192,.378,.451),strength=.526)),
]


def make(studio,camera,selected):
    result=[]
    for fn,title,zone,view,light in SCENES:
        if selected and fn.__name__ not in selected:
            continue
        print('Staging',title,flush=True)
        s=Set(title,fn.__name__,zone,view,studio,camera,**light)
        fn(s)
        result.append(s.sc)
    return result
