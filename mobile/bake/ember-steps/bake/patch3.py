s=open('scenes.py').read()
def R(a,b):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b)
a=s.index("@sc\ndef spoons():"); b=s.index("# ================= the cold table")
s=s[:a]+'''@sc
def spoons():
    """From above, on the table: three equal spoons, light falling from the top left."""
    t=principled('table',(.16,.070,.032),rough=.55,bump=.10,bscale=.5); box('table',-90,90,-90,90,-4,0,t); st=steel(.24); rn=random.Random(8)
    cof=grit('cof',(.17,.050,.013),5,bump=.9,var=.6); su=grit('su',(1,.82,.58),9,rough=.5,bump=.35,var=.2,emit=.18); w=seethru('w',(1,.62,.24),.55,.42,.5)
    for x,k in ((-8.6,0),(0,1),(8.6,2)):
        spoon(st,L=9.6,scale=1.5,loc=(x-.9,-6.2,1.35),rot=(0,0,math.radians(78)),fill=[cof,su,None][k],fh=1.5,seed=3+k,liq=w if k==2 else None)
    q=steam(7.6,0,9,3.0,st=.8,seed=4); q.location=(7.9,-5.6,4.0); q.rotation_euler=(math.radians(-62),0,0)
    for m_,x in ((principled('c1',(.10,.03,.009),rough=.8),-9.4),(principled('c2',(1,.82,.6),rough=.5),-.8)): crumbs([(x+rn.gauss(0,1.9),-11.3+rn.gauss(0,.7),.08) for _ in range(60)],.18,m_,rn)
    point((-7,15,13),(1,.44,.11),5200,2.2); point((4,17,9),(1,.36,.08),2200,2); area((-14,-16,30),(0,-4,0),8,8,(1,.58,.28),1500,90)
    y,z=-34,62; c=camera((0,y,z),(0,-1.5,0),lens=24*(y*y+z*z)**.5/30.5,shift=(0,.07))
'''+s[b:]
R("spoon(steel(.22),L=12,scale=1.12,loc=(1.2,-.6,20.9)","spoon(steel(.22),L=12,scale=1.12,loc=(1.6,-.6,21.6)")
a=s.index("    dollop(2.5,2.6,cm"); b=s.index("    halo_=0\n"); s=s[:a]+'''    dollop(2.4,2.3,cm,(1.4,-.7,21.6),(math.radians(10),math.radians(-20),0),seed=2)
    dollop(3.9,3.7,cm,(-1.4,-.2,15.0),seed=4)
'''+s[b:]
R("filling(TG,10.35,14.7,f","filling(TG,10.35,14.4,f"); R("cream_top(4.80,14.65,cm,amp=.75,seed=3,peak=2.6)","cream_top(4.78,14.35,cm,amp=.6,seed=3)")
R("P=glassware(TG,15.4,t=.26); rn=random.Random(seed); im=icemat()","P=glassware(TG,15.4,t=.26); rn=random.Random(seed); im=iceglow(.13,.9)")
R("def iceglow():","def iceglow(e=.20,t=.86):"); R("b.inputs['Emission Strength'].default_value=.20; b.inputs['Transmission Weight'].default_value=.86","b.inputs['Emission Strength'].default_value=e; b.inputs['Transmission Weight'].default_value=t")
R("(L*.9,(.60,.13,.016)),(L-.12,(.95,.36,.07)),(L,(1,.62,.26))]","(L*.9,(.42,.075,.010)),(L-.12,(.60,.15,.022)),(L,(.72,.25,.06))]")
R("w=seethru('w',(1,.86,.62),.45,.40,.3,ramp=[(.4,(.40,.17,.05)),(wl-.4,(.95,.66,.36)),(wl,(1.3,1.05,.78))])","w=seethru('w',(1,.80,.50),.55,.20,.45,ramp=[(.4,(.34,.12,.03)),(wl-.4,(.85,.46,.19)),(wl,(1.5,1.15,.8))])")
R("halo(3.2,13.0,8600,4600); rims(8,1.0,2600);","halo(3.2,13.0,8600,4600); rims(8,1.0,2600)\n    for o in bpy.context.scene.objects:\n        if o.type=='LIGHT': o.visible_transmission=False\n   ")
open('scenes.py','w').write(s)
