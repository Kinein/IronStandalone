"""The two fork boards share their lettering and timber joints."""
from math import sin, pi, sqrt, atan2
from craft import (HOLLOW, asset, at, strip, loft, hoop, pin, ridge, plank, oval,
                   rod, relief, finish, rand, GOLD, IRON, STONE, LIME, BRONZE)

# A small cutting alphabet for the fork boards. Each segment has two
# chisel ends. The space inside the B and R stays open at play distance.
LETTERS = {
    ' ': (),
    'S': ('45 36 16 05 04 13 33 42 41 30 10 01',),
    'I': ('06 46','26 20','00 40'),
    'L': ('06 00 40',),
    'W': ('06 00 23 40 46',),
    'A': ('00 16 26 40','13 33'),
    'B': ('00 06 36 45 44 33 03','33 42 41 30 00'),
    'C': ('45 36 16 05 01 10 30 41',),
    'D': ('00 06 26 45 41 20 00',),
    'E': ('46 06 00 40','03 33'),
    'F': ('46 06 00','03 33'),
    'H': ('06 00','46 40','03 43'),
    'K': ('06 00','46 02','13 40'),
    'N': ('00 06 40 46',),
    'O': ('36 16 05 01 10 30 41 45 36',),
    'R': ('00 06 36 45 44 33 03','23 40')
}


def lettering(word,centre,h):
    step=min(.225,2.38/len(word))
    for j,ch in enumerate(word):
        x=centre+(j-.5*(len(word)-1))*step
        with at(x,h,.277,roll=rand(-.021,.021)):
            for run in LETTERS[ch]:
                points=[((int(code[0])-2)*.036,(int(code[1])-3)*.047) for code in run.split()]
                for i,((x1,y1),(x2,y2)) in enumerate(zip(points,points[1:])):
                    dx=x2-x1
                    dy=y2-y1
                    with at((x1+x2)/2,(y1+y2)/2,.00062*i,roll=atan2(dy,dx)):
                        plank('fff1bb',0,0,0,sqrt(dx*dx+dy*dy)+.024,.039,.012)


def wayboard(mill=False):
    key,wording=('Red Sail fork','RED SAIL') if mill else ('Orchard fork','ORCHARD')
    with asset(key,HOLLOW,'Brackenford to the left, '+wording.lower()+' to the right.'):
        with finish(STONE):
            loft('857970',[(0,-.478,0,.61,.504),(0,.14,0,.526,.427),
                           (0,.254,0,.42,.384)],6,.063,.17)
            loft('cab596',[(0,.218,0,.453,.443),(0,.411,0,.428,.421),
                           (0,.492,0,.354,.342)],6,.037,.18)
        plank('894d2f',0,1.576,0,.317,3.319,.339,.038)
        for h in (.551,1.347,2.717,2.947):
            with finish(surface='iron'):
                plank(IRON,0,h,0,.363,.104,.377,.013)
            pin(0,h,.195,.026,GOLD)
        for s in (-1,1):
            ridge((s*.115,1.222,.014),(s*.768,1.834,.014),.115,.143,'744027')
        plank('b36c39',0,3.021,0,.415,.125,.441,.017)
        loft('7f3821',[(0,3.018,0,.43,.428),(0,3.098,0,.474,.475),
              (0,3.285,0,.214,.216),(0,3.579,0,.056,.059)],4,phase=pi/4)
        with finish(surface='copper'):
            oval(GOLD,0,3.563,0,.103,.124,.103,8)
            rod(BRONZE,(0,3.517,0),(0,3.825,0),.052,.014,7)
        for s,h,word,turn in [(-1,2.422,'BRACKENFORD',.009),(1,1.768,wording,-.035)]:
            # One iron through-bolt and a second pin at the tail.
            with at(0,h,0,roll=turn):
                w=1.386 if s<0 else 1.143 if mill else 1.058
                t=.23*s
                def shape(a):
                    v=w-a
                    d=.287-a
                    return [(t-s*v,-d),(t+s*v,-d),(t+s*(v+.407),.015),
                            (t+s*v,d),(t-s*v,d)]
                relief('784126',shape(0),.177,.179)
                relief('d0984e',shape(.022),.254,.038)
                relief('284757' if s<0 else '98381d' if mill else '673324',shape(.054),.265,.022)
                lettering(word,t,0)
                for k in (-1,1):
                    for y in (-.187,.187):
                        pin(t+k*(w-.103),y,.281,.021,'dbab5b')
                with finish(surface='copper'):
                    arrow=t+s*(w+.083)
                    relief('ffe194',[(arrow-s*.063,.132),(arrow+s*.106,.013),
                           (arrow-s*.063,-.133),(arrow-s*.024,0)],.281,.018)
        # A short length of the expedition braid has caught on the nail.
        for h in (1.128,1.09,1.052):
            hoop('b17e4b',0,h,0,.261,.033,.031,10)
        with finish(LIME,'linen'):
            grid=[]
            for j in range(10):
                t=j/9
                grid.append([(.10+.269*t+.15*sin(t*4.227)+.126*i/4,
                  1.158-.536*t+.024*t*i,.252+.108*t+.028*sin(2*t+i)) for i in range(5)])
            strip(lambda j,i:'dbad4c' if i==1 else 'bd4624' if mill else '205679',grid,(.007,0,-.02))
