import sys; from pot import *
W,H,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); lvl=float(sys.argv[4]); name=sys.argv[5]
reset()
box('wall',-140,140,13,20,-60,160,principled('wall',walls((.30,.145,.07)),rough=.95,bump=.3,bscale=.22))
hob(0); pot(lvl,door=3.2 if DAY else 1.5,lit=.62 if DAY else .55); flames(-3.25,st=1.3 if DAY else 2.4)
p=.10+1.25*lvl
point((0,9.5,14),(1,.40,.09),11500*p,2); point((0,9,3),(1,.28,.045),3800*(.25+1.55*lvl),2)
point((0,-1,-2.5),(1,.40,.09),900,2)
area((-30,5,14),(0,0,9),2.5,30,(1,.50,.20),5200,60); area((30,5,16),(0,0,9),2.5,30,(1,.42,.14),4200,60)
area((-14,-44,40),(0,0,8),10,10,(1,.55,.28),1500,80)
if DAY:
    world((1,.82,.60),1.15)
    k=principled('blk',(0,0,0),rough=1); m=wallwith('mask',[(x-22,z+22) for x,z in arch(27,44)],260,300,-46,1,k,z0=-200)
    for a in ('camera','diffuse','glossy','transmission'): setattr(m,'visible_'+a,False)
    sun((-28,-60,34),(0,0,6),(1,.76,.46),15,ang=1.6)
camera((0,-80,7.5),(0,0,8.4),lens=50.5,shift=(0,-.045))
render(name,W,H,SPP)
