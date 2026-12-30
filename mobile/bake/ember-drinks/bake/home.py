import sys; from lib import *
W,H,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); kind=sys.argv[4] if len(sys.argv)>4 else 'cappuccino'
SH=float(sys.argv[5]) if len(sys.argv)>5 else 0
def scene(kind):
    reset()
    plaster=principled('wall',walls((.26,.14,.075)),rough=.92,bump=.3,bscale=.25)
    table=principled('table',tops((.20,.10,.05)),rough=.38,bump=.04,bscale=.5)
    D=arch(23,36)
    wallwith('wall',D,140,160,16,3.2,plaster)
    box('table',-140,140,-19,80,-40,0,table,bevel=.5)
    r=face('room',[(-80,-1),(-80,90),(80,90),(80,-1)],60,glow('room',None,2.0,ramp=door_ramp(46)))
    r.visible_shadow=False
    sun((3,60,27),(0,0,0),(1,.60,.27),30 if DAY else 9,ang=2.2)
    if DAY: world((1,.84,.62),2.3)
    cup(kind,(0,1,0),turn=math.radians(-16),emit=2.6 if DAY else 1.35,scale=1.5 if DRINKS[kind][0]!='glass' else 1.25)
    area((-22,2,30),(0,1,6),4,4,(1,.5,.2),45)
    camera((0,-64,16),(0,3,8),lens=36.5,shift=(0,SH))
if __name__=='__main__':
    scene(kind); render('home_'+kind,W,H,SPP)
