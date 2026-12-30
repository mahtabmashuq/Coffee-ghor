"""One lit window per drink. The opening fills the tile; the app clips it to an arch."""
import sys; from lib import *
W,H,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); kinds=sys.argv[4].split(',') if len(sys.argv)>4 else list(DRINKS)
for kind in kinds:
    reset(); typ=DRINKS[kind][0]
    table=principled('table',tops((.22,.11,.05)),rough=.4,bump=.04,bscale=.5); box('table',-60,60,-30,18,-4,0,table)
    r=face('room',[(-60,-20),(-60,90),(60,90),(60,-20)],40,glow('room',None,1.9,ramp=[(z*.55,c) for z,c in door_ramp(44)])); r.visible_shadow=False
    sun((6,60,30),(0,0,0),(1,.60,.27),22 if DAY else 8,ang=2.4)
    if DAY: world((1,.84,.62),1.4)
    s={'glass':1.0,'tall':1.18,'cup':1.22,'mid':1.22,'small':1.3}[typ]
    cup(kind,(0 if typ=='glass' else -.9,0,0),turn=math.radians(-16),emit=2.6 if DAY else 1.3,scale=s)
    area((-22,-8,20),(0,0,6),3,14,(1,.52,.22),260,70)
    camera((0,-60,11),(0,0,7.0),lens=98,shift=(0,.0)); render('w_'+kind,W,H,SPP)
