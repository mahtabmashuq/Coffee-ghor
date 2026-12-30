s=open('scenes.py').read()
def R(a,b,n=1):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b)
R("moka(0,lid=138,stream_=0,turn=math.radians(30)); flames(-3.25); halo(0,14,7600,2600)","moka(0,lid=134,stream_=0,turn=math.radians(20),backpane=False); flames(-3.25); halo(2.0,16.5,8600,3000)")
# spoons
a=s.index("@sc\ndef spoons():"); b=s.index("# ================= the cold table")
s=s[:a]+'''@sc
def spoons():
    t=principled('table',(.060,.030,.017),rough=.5,bump=.06,bscale=.6)
    table_stage(z=66,to=0,w=27,front=-22,edge=418,mat_=t); st=steel(.24); rn=random.Random(8); y=-9.5
    cof=grit('cof',(.24,.075,.020),5,bump=.9,var=.6); su=grit('su',(1,.82,.58),9,rough=.5,bump=.35,var=.2,emit=.18); w=seethru('w',(1,.66,.28),.75,.55,.45)
    for x,k in ((-8.4,0),(0,1),(8.4,2)):
        spoon(st,L=13,scale=1.45,loc=(x,y,1.3),rot=(0,0,math.radians(90+(-x)*1.0)),fill=[cof,su,None][k],fh=1.5,seed=3+k,liq=w if k==2 else None)
    steam(8.4,2.2,10,3,y=y-1,st=1.3,seed=4)
    halo(0,8,7000,4000); rims(6,1.0,4600); q=area((0,11,24),(0,-8,0),16,5,(1,.60,.28),4600,80); q.visible_glossy=False
    for m_,x in ((principled('c1',(.16,.05,.015),rough=.8),-8.4),(principled('c2',(1,.82,.6),rough=.5),0)): crumbs([(x+rn.gauss(0,2.2),y-3.6+rn.gauss(0,1.0),.06) for _ in range(70)],.17,m_,rn)
'''+s[b:]
# milk and ice, stacked to the rim
a=s.index("    for i in range(pokes): a=i*2.2+seed"); b=s.index("    return grp('mg',P,loc,(0,0,0),scale)")
s=s[:a]+'''    for i in range(pokes): a=i*2.5+seed; r=1.75 if i<5 else 1.3; P.append(ice(2.75,(r*math.cos(a),r*math.sin(a)*.9,fill+.2+1.15*(i//2)+.4*(i%2)),rr(rn),im))
'''+s[b:]
R("milkglass((-6.0,-1,0),seed=2); milkglass((7.0,3,0),seed=5,emit=.6)","milkglass((-6.0,-1,0),fill=9.0,seed=2,pokes=7); milkglass((7.0,3,0),fill=9.0,seed=6,emit=.7,pokes=7)")
s=s.replace("rad=",'rad=')
# cream
R("principled('cm',(1,.48,.16),rough=.42,emit=(1,.40,.10),est=.26)","principled('cm',(.66,.22,.045),rough=.42,emit=(.9,.28,.05),est=.16)")
R("[(10.0,(.62,.18,.03)),(12.0,(.90,.36,.08)),(15.0,(1.0,.52,.18))],emit=.95","[(10.0,(.40,.09,.012)),(12.0,(.62,.18,.03)),(15.0,(.85,.34,.08))],emit=.7")
a=s.index("    q=cream_top(2.1,0,cm"); b=s.index("    coldhalo(-1.2,12.5,1.1)")
s=s[:a]+'''    dollop(2.5,2.6,cm,(1.0,-.7,20.9),(math.radians(10),math.radians(-20),0),seed=2)
    dollop(1.15,2.2,cm,(-2.0,-.9,17.9),(0,math.radians(24),0),seed=5)
    halo_=0
'''+s[b:]
R("coldhalo(-1.2,12.5,1.1); rims(10,1.1,2600)","coldhalo(-1.2,9.5,.95); rims(10,1.1,3000)")
R("def creaset(end):",'''def dollop(R,H,m,loc,rot=(0,0,0),seed=1):
    """A spoonful that holds its shape: a leaning peak with one spiral fold."""
    from mathutils import noise
    v=[];f=[];n=96;k=44
    for i in range(k+1):
        u=i/k; r0=R*(math.sin(min(1,u*2.6)*math.pi/2))*(1-max(0,u-.15)/.85)**.62 if u<1 else 0; z=-.35*R+(H+.35*R)*u
        for j in range(n):
            a=2*math.pi*j/n; g=.5+.5*math.cos(a+u*7.0+seed); r=r0*(1+.13*g+.10*noise.noise(V(math.cos(a),math.sin(a),u*2+seed))); v.append((r*math.cos(a)+.45*R*u**2.4,r*math.sin(a),z))
    for i in range(k):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    f.append(tuple(range(n))[::-1]); o=mesh('dol',v,f,m,True); recalc(o); o.location=loc; o.rotation_euler=rot; return o
def creaset(end):''')
R("[(.5,(.42,.10,.014)),(3.5,(.78,.26,.05)),(L,(1.0,.50,.16))],emit=.95","[(.5,(.30,.06,.008)),(3.5,(.60,.17,.028)),(L,(.90,.38,.10))],emit=.72")
R("cm=principled('cm',(1,.50,.17),rough=.42,emit=(1,.42,.11),est=.28); cream_top(4.22,L-.05,cm,amp=.75,seed=7,peak=1.2)","cm=principled('cm',(.80,.30,.075),rough=.42,emit=(.95,.32,.07),est=.20); cream_top(4.22,L-.05,cm,amp=.75,seed=7,peak=1.3)")
R("c=[(.5,(.80,.30,.07)),(3.2,(1,.52,.18)),(6.0,(1.05,.74,.40))]; m=liquid('w',c,emit=1.25","c=[(.5,(.52,.15,.025)),(3.2,(.84,.35,.09)),(6.0,(1.0,.62,.27))]; m=liquid('w',c,emit=.85")
# chill
R("im=icemat()\n    B=","im=iceglow()\n    B="); R("def chillset(end):",'''def iceglow():
    m=icemat(); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.74,.42,1); b.inputs['Emission Strength'].default_value=.20; b.inputs['Transmission Weight'].default_value=.86; return m
def chillset(end):''')
R(",.42,.34,.3,ramp=[(.5,(.45,.17,.04))",",.42,.24,.3,ramp=[(.5,(.45,.17,.04))")
# scoop
R("(7.5,0,3.7),(10.6,0,3.9),(11.8,0,3.75)]","(6.0,0,3.6),(8.4,0,3.8),(9.6,0,3.7)]"); R("grp('scoop',P,(2.6,-6.2,0),(0,0,math.radians(-14)),1.12)","grp('scoop',P,(3.4,-6.2,0),(0,0,math.radians(-24)),1.36)"); R("pts=[(2.6+rn","pts=[(3.4+rn"); R("(-6.4,3.2,0),(math.radians(-2)","(-6.6,3.2,0),(math.radians(-2)")
# beans on the table
s=s.replace("bean((x,y,.28),(rn.uniform(-.3,.3),rn.uniform(-.2,.2),r),bm,1.25)","bean((x*.86,y,.4),(rn.uniform(-.3,.3),rn.uniform(-.2,.2),r),bm,1.75)")
# basket alone
a=s.index("    sp=spoon(st,L=10.5"); b=s.index("    halo(0,14,8000,4600); rims(9,1.0,2600); area((-4"); s=s[:a]+s[b:]
R("table_stage(z=46,to=8.0,w=27,edge=425)","table_stage(z=46,to=8.0,w=26,edge=412)")
R("table_stage(z=12,to=11.6,w=37,x=1.2)","table_stage(z=12,to=11.6,w=36,x=1.2)")
R("def milk():\n    hob_stage()","def milk():\n    hob_stage(x=1.8)")
# cool
a=s.index("@sc\ndef cool():"); b=s.index("@sc\ndef again():")
s=s[:a]+'''@sc
def cool():
    cx=-6.4; table_stage(z=15,to=8.6,w=38,x=-1.6); rn=random.Random(5); st=steel(.2)
    B=[(0,0),(9.4,0,1.2),(11.4,3.8)]; b=fillet(B,.5,12); lathe('basin',b+[(11.32,3.94),(11.15,3.94)]+[(max(0,r-.28),z+.3 if r<8.6 else z+.03) for r,z in b[::-1]],gl(),160,loc=(cx,0,0))
    wl=2.3; wt=(1,.86,.62); w=seethru('w',(1,.86,.62),.45,.40,.3,ramp=[(.4,(.40,.17,.05)),(wl-.4,(.95,.66,.36)),(wl,(1.3,1.05,.78))]); lathe('w',[(0,.45)]+[(r-.36,z+.1) for r,z in b if .4<z<wl]+[(10.25,wl),(0,wl)],w,128,loc=(cx,0,0))
    phi=math.radians(22); moka(.80,door=0,lit=.5,loc=(-.6,.3,2.5),rot=(0,phi,0),lean=phi)
    tx=-2.9; zt=12.6; hit=7.5
    tube('tap',[(-23,0,-1),(-23,0,10),(-22.6,0,17.6),(-17,0,19.2),(-9,0,18.4),(tx-.05,0,16.6),(tx,0,13.8)],.9,st); lathe('noz',fillet([(0,0),(1.12,0,.1),(1.12,1.7,.2),(0,1.8)],.2,5),st,64,loc=(tx,0,zt))
    sm=seethru('st',wt,1.5,.72,.3); stream([(tx,-.2,zt+.2),(tx,-.2,zt-2),(tx+.02,-.3,hit+1.5),(tx+.1,-.4,hit-.2)],.66,sm,(1.0,.95,.9,1.05))
    sh=seethru('sh',wt,1.15,.62,.25)
    for y0,y1,k in ((-.9,-1.7,1.0),(.0,.2,.8),(-2.0,-3.6,.85)): stream([(tx+.1,-.5,hit),(tx-1.0,(y0+y1)*.5,hit-1.5),(-5.2,y1,4.3),(-5.7,y1*1.05,wl-.1)],.66*k,sh,(1.0,1.2,.9,1.2))
    bb=principled('bb',(1,.9,.7),rough=.1,emit=wt,est=1.1)
    for _ in range(90):
        a=rn.uniform(.7,3.7); d=rn.random()**.8*3.6; r=rn.uniform(.05,.16); q=lathe('dr',[(0,-r),(r*.8,-r*.5),(r,0),(r*.7,r*.7),(0,r)],bb,10); q.location=(tx+d*math.cos(a),-1.6+rn.gauss(0,.9),hit+.2+d*math.sin(a)*.75-d*d*.09)
    for _ in range(70): r=rn.uniform(.08,.26); q=lathe('fo',[(0,-r),(r*.8,-r*.5),(r,0),(r*.7,r*.7),(0,r)],bb,12); q.location=(-5.9+rn.gauss(0,1.3),-1.6+rn.gauss(0,1.8),wl+.03)
    halo(3.2,13.0,8600,4600); rims(8,1.0,2600); point((-7,-10,9),(1,.75,.45),260,1)
'''+s[b:]
open('scenes.py','w').write(s)
