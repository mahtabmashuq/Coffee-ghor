import sys; from lib import *
W,H,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); kind=sys.argv[4] if len(sys.argv)>4 else 'cappuccino'; two=int(sys.argv[5]) if len(sys.argv)>5 else 1
reset()
plaster=principled('wall',walls((.26,.13,.065)),rough=.95,bump=.3,bscale=.2); table=principled('table',tops((.20,.095,.045)),rough=.36,bump=.04,bscale=.5)
wallwith('wall',[(x+7.5,z) for x,z in arch(23,33)],160,160,20,3.4,plaster); box('table',-140,140,-140,80,-4,0,table)
r=face('room',[(-90,-1),(-90,90),(90,90),(90,-1)],70,glow('room',None,2.0,ramp=door_ramp(46))); r.visible_shadow=False
sun((26,60,34),(0,0,0),(1,.58,.25),30 if DAY else 9,ang=2.4)
if DAY: world((1,.84,.62),2.3)
s=1.62 if DRINKS[kind][0] in('cup','mid','small') else 1.3
cup(kind,(4.4,1,0),turn=math.radians(-20),emit=2.5 if DAY else 1.35,scale=s)
if two: cup(kind,(-9.8,9,0),turn=math.radians(204),emit=1.5 if DAY else .62,scale=s)
area((-30,6,20),(0,0,7),3,20,(1,.50,.20),1500,70)
camera((0,-62,15),(0,0,7.4),lens=50,shift=(0,.06),fstop=1.0,focus=61)
render('recipe_%s%s'%(kind,'' if two else '1'),W,H,SPP)
