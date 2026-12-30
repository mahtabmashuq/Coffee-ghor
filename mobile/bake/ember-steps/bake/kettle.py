"""Step 1, Heat the water: proof that another scene is the same set with one new object."""
import sys; from pot import *
W,H,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
reset()
box('wall',-140,140,13,20,-60,160,principled('wall',walls((.30,.145,.07)),rough=.95,bump=.3,bscale=.22))
hob(0); flames(-3.25)
iron=principled('iron',(.045,.026,.018),rough=.26,metal=.75,coat=.4); solid=principled('bake',(.02,.012,.009),rough=.42)
lathe('body',fillet([(0,0),(6.3,0,.9),(7.0,3.2,3),(5.6,8.4,3),(2.9,9.6,.6),(2.9,9.9,.1),(0,10.0)],.5,10),iron,128)
lathe('lid',fillet([(0,9.9),(3.1,9.9,.2),(3.0,10.4,.3),(1.0,10.9,.4),(.45,11.2,.2),(.45,11.5,.2),(.95,11.9,.4),(.8,12.6,.4),(0,12.7)],.3,6),solid,64)
for i in range(9):  # spout, tapering
    pass
sp=[(-5.6,0,3.2),(-8.0,0,4.4),(-8.6,0,7.4),(-10.6,0,9.7)]
o=tube('spout',sp,.95,iron); sps=o.data.splines[0]
for p,r in zip(sps.points,(1.55,1.15,.85,.62)): p.radius=r
tube('handle',[(-4.4,0,8.2),(-5.4,0,12.5),(-3.6,0,16.6),(0,0,17.3),(3.6,0,16.6),(5.4,0,12.5),(4.4,0,8.2)],.48,solid,flat=1.3)
point((0,9.5,11),(1,.40,.09),8000,2); point((0,9,3),(1,.28,.045),3600,2); point((0,-1,-2.5),(1,.40,.09),900,2)
area((-30,5,14),(0,0,7),2.5,30,(1,.50,.20),5200,60); area((30,5,16),(0,0,7),2.5,30,(1,.42,.14),4200,60); area((-14,-44,40),(0,0,8),10,10,(1,.55,.28),1500,80)
camera((0,-80,7.5),(0,0,8.4),lens=50.5,shift=(0,-.045)); render('kettle',W,H,SPP)
