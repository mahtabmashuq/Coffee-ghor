"""python scenes.py key[,key] width spp [suffix]   One step per function. All plates 390 x 430."""
import sys; from sets import *
from pot import flames
SC={}
def sc(f): SC[f.__name__.replace('_','-')]=f; return f
AMB=(1,.40,.09)
def lit(lvl,f=1):
    """The light in brew.py, whose strength follows the level."""
    p=.10+1.25*lvl; point((0,9.5,14),AMB,11500*p,2); point((0,9,3),(1,.28,.045),3800*(.25+1.55*lvl),2); point((0,-1,-2.5),AMB,900,2)
def kettle_body(I,S,sp=True):
    P=[lathe('body',fillet([(0,0),(6.3,0,.9),(7.0,3.2,3),(5.6,8.4,3),(2.9,9.6,.6),(2.9,9.9,.1),(0,10.0)],.5,10),I,128),
       lathe('lid',fillet([(0,9.9),(3.1,9.9,.2),(3.0,10.4,.3),(1.0,10.9,.4),(.45,11.2,.2),(.45,11.5,.2),(.95,11.9,.4),(.8,12.6,.4),(0,12.7)],.3,6),S,64)]
    o=tube('spout',[(-5.2,0,2.6),(-7.6,0,3.0),(-9.2,0,5.0),(-9.3,0,7.8),(-10.2,0,9.9),(-11.5,0,10.6)],.95,I)
    for p,r in zip(o.data.splines[0].points,(1.9,1.5,1.0,.75,.66,.66)): p.radius=r
    P.append(o); P.append(tube('handle',[(-4.4,0,8.2),(-5.4,0,12.5),(-3.6,0,16.6),(0,0,17.3),(3.6,0,16.6),(5.4,0,12.5),(4.4,0,8.2)],.48,S,flat=1.3)); return P
@sc
def kettle():
    hob_stage(); flames(-3.25); grp('k',kettle_body(iron(.26),bake()),(.9,0,0))
    halo(.9,11); point((0,-1,-2.5),AMB,900,2); rims(7); steam(-10.9,10.8,11.5,3.4,st=.95,seed=1,lean=-.75)
def heatlight(lvl,x=2.0,k=1):
    """scene-heat's own light: low while the pot is empty, past it when the pot is full."""
    q=.42+.95*lvl; area((-16,-10,30),(6,0,21),5,5,(1,.55,.26),900,60); halo(x,16.5,8600*q*k,3000*q*1.15*k); point((x-2.0,-1,-2.5),AMB,900,2); rims(9)
def brewset(lvl,wick=1):
    """The pot of scene-heat, standing still, lid open."""
    hob_stage(1.12,x=1.2); moka(lvl,lid=134,stream_=wick,turn=math.radians(20),backpane=.16); flames(-3.25); heatlight(lvl)
@sc
def brew(): brewset(0,.0)
@sc
def brew_end(): brewset(.92)
@sc
def heat():
    area((-16,-10,30),(6,0,21),5,5,(1,.55,.26),900,60); hob_stage(1.12,x=1.2); moka(0,lid=134,stream_=0,turn=math.radians(20),backpane=False); flames(-3.25); halo(2.0,16.5,8600,3000); point((0,-1,-2.5),AMB,900,2); rims(9)
@sc
def milk():
    hob_stage(x=1.8); flames(-3.25); I=iron(); S=bake()
    R,H=7.4,9.2; 
    lathe('pan',fillet([(0,0),(R-.2,0,1.2),(R,H)],.4,10)+[(R+.1,H+.12),(R-.05,H+.2),(R-.22,H+.1)]+fillet([(R-.25,H),(R-.45,.35,1.0),(0,.35)],.4,10),gl(),128)
    lathe('band',[(R+.02,H-1.5),(R+.16,H-1.5),(R+.18,H-.5),(R+.04,H-.5)],I,128,closed=True)
    hd=prism('handle',fillet([(R-.1,H-.45),(R+3,H-.2,.6),(R+9.4,H+.35,.6),(R+9.4,H-.75,.6),(R+3,H-1.45,.6),(R-.1,H-1.55)],.4,6),-.6,.6,S); bv=hd.modifiers.new('b','BEVEL'); bv.width=.25; bv.segments=4
    L=6.6; m=liquid('milk',[(.4,(.42,.10,.018)),(L*.35,(.80,.34,.10)),(L*.8,(1,.68,.36)),(L,(1.15,.98,.74))],emit=.85,trans=.5)
    lathe('m',[(0,.42),(R-.75,.42),(R-.42,1.5),(R-.32,L),(R-.7,L-.05),(0,L-.08)],m,128)
    rn=random.Random(5); b=principled('bub',(1,.86,.62),rough=.25,emit=(1,.80,.52),est=.55)
    for i in range(70):
        a=rn.uniform(math.pi*.95,math.pi*2.05); r=R-.45-rn.random()**2*.8; s=rn.uniform(.16,.42)
        o=lathe('bb',[(0,-s)]+[(s*math.cos(t),s*math.sin(t)) for t in [(-math.pi/2)+math.pi*(k+1)/9 for k in range(8)]]+[(0,s)],b,16,loc=(r*math.cos(a),r*math.sin(a),L+.05+rn.uniform(-.05,.18)))
    halo(0,11,6000,3000); point((0,-1,-2.5),AMB,900,2); rims(7); steam(-1.5,9.2,11,3.6,st=1.0,seed=2); steam(2.6,9.0,9,2.8,st=.7,seed=5)

# ================= the table
def glassware(prof_out,H,t=.24,R=None,handle=None,hr=.36,name='g',spoutlip=0):
    """An open glass from its outer profile [(r,z,fillet)], wall t, thick foot."""
    g=gl(); fo=fillet(prof_out,.4,10); R=prof_out[-1][0]
    inn=[(0,.5)]+[(max(.1,r-t),max(z,.5),*q) for r,z,*q in prof_out[1:]]; fi=fillet(inn,.4,10)
    o=lathe(name,fo+[(R-t*.15,H+.10),(R-t*.5,H+.14),(R-t*.85,H+.10)]+fi[::-1],g,160)
    if spoutlip:
        for v in o.data.vertices:
            a=math.atan2(v.co.y,v.co.x); d=abs(abs(a)-math.pi); k=math.exp(-(d/.28)**2)*max(0,(v.co.z-H*.72)/(H*.28))**2
            v.co.x-=spoutlip*k
    P=[o]
    if handle: P.append(tube('h',handle,hr,g,flat=1.25))
    return P
def filling(prof_out,z0,z1,m,t=.24,dome=.0,meniscus=.12):
    """Fits inside the same profile."""
    def r(z):
        for (a,b),(c,d) in zip([p[:2] for p in prof_out[1:]],[p[:2] for p in prof_out[2:]]):
            if b<=z<=d: return a+(c-a)*(z-b)/(d-b)
        return prof_out[-1][0]
    n=24; zs=[z0+(z1-z0)*i/n for i in range(n+1)]; q=.7
    pf=[(0,z0)]+[(max(.1,r(max(z,.5))-t-.03-(q*(1-min(1,(z-z0)/q))**2 if z0<.8 else 0)),z) for z in zs]
    rr_=pf[-1][0]; pf+=[(rr_-.25,z1-meniscus),(rr_*.5,z1-meniscus+dome*.8),(0,z1-meniscus+dome)]; return lathe('fill',pf,m,128)
@sc
def crank():
    table_stage(z=11,to=9.2,w=37); g=gl(); I=iron(.26); S=bake(); rn=random.Random(2); x0=-1.6; P=[]
    # catch jar
    j=[(0,0),(3.5,0,.5),(3.5,6.6)]; P+=glassware(j,6.6)
    P+=mound(3.1,1.1,grit('gr',(.10,.032,.010),7),loc=(0,0,1.9),seed=2,grains=1800,size=.17); P.append(lathe('gbody',[(0,.5),(2.7,.5),(3.12,1.0),(3.12,1.95),(0,1.95)],grit('gr2',(.10,.032,.010),7),96))
    P.append(crumbs([(rn.gauss(0,.8),rn.gauss(0,.5),rn.uniform(2.9,6.4)) for _ in range(150)],.17,principled('cr',(.35,.12,.03),rough=.7),rn))
    P.append(lathe('body',fillet([(0,6.5),(3.75,6.5,.15),(3.75,7.7,.3),(3.2,8.6,.8),(3.2,10.2,.8),(3.8,11.3,.3),(3.8,12.0,.15),(0,12.0)],.2,8),I,128))
    P.append(lathe('ring',[(3.78,7.0),(3.92,7.0),(3.92,7.35),(3.78,7.35)],brass(),128,closed=True))
    h=[(0,0),(3.45,0,.3),(4.3,5.4)]; q=glassware(h,5.4); 
    for o in q: o.location.z=11.9
    P+=q; bm=beanmat(); ins=lambda x,y,z:(x*x+y*y)**.5<3.0+.85*(z-12)/5.4-.12 and z<15.9+.5*math.sin(x*1.3)
    P+=[bean(p,rr(rn),bm,1.02) for p in pack(ins,-4.2,4.2,-4.2,4.2,12.75,16.3,.82,rn)]
    P.append(lathe('cap',fillet([(0,17.35),(4.5,17.35,.12),(4.5,17.9,.2),(1.0,18.5,.4),(.6,18.7,.1),(.6,19.4,.1),(0,19.4)],.2,6),I,128))
    P.append(tube('arm',[(-.9,0,19.55),(0,0,19.6),(3,-.4,19.75),(6.4,-.9,20.1),(8.6,-1.2,20.25)],.34,steel(.22),flat=1.6))
    k=lathe('knob',fillet([(0,0),(.85,0,.2),(.62,.9,.4),(1.05,2.4,.7),(.7,3.3,.5),(0,3.4)],.3,8),S,64); k.location=(8.4,-1.2,20.4); P.append(k)
    grp('g',P,(x0,0,0))
    for x,y,r in ((-12.4,-4,.3),(-10.8,-6,1.4),(-11.5,-7.4,2.5),(9.6,-6,.9),(-9.4,-4.2,2.0)): bean((x*.86,y,.4),(rn.uniform(-.3,.3),rn.uniform(-.2,.2),r),bm,1.75)
    halo(x0,14.5,9000,5200); rims(10,1.0,3200); point((-9,-16,16),(1,.5,.2),500,1.5)
@sc
def grind():
    table_stage(z=11,to=8.4,w=31); I=iron(.24); S=bake(); rn=random.Random(4); bm=beanmat(); P=[]
    P.append(lathe('body',fillet([(0,0),(5.7,0,.4),(5.75,1.0,.4),(4.9,8.2,.5),(0,8.2)],.3,8),I,128))
    P.append(lathe('foot',[(5.55,.05),(5.9,.05),(5.9,.5),(5.55,.5)],S,128,closed=True)); P.append(lathe('ring',[(4.9,7.9),(5.1,7.9),(5.1,8.35),(4.9,8.35)],brass(),128,closed=True))
    b=lathe('btn',fillet([(0,0),(1.15,0,.1),(1.05,.5,.25),(0,.62)],.2,8),S,64); b.location=(0,-5.22,4.7); b.rotation_euler=(math.pi/2+math.radians(-6.6),0,0); P.append(b)
    b=lathe('btnr',[(1.2,0),(1.5,0),(1.5,.22),(1.2,.22)],brass(),64,closed=True); b.location=(0,-5.22,4.7); b.rotation_euler=(math.pi/2+math.radians(-6.6),0,0); P.append(b)
    d=fillet([(4.95,8.3),(4.95,13.6,2.6),(3.4,15.6,1.6),(0,15.9)],1,14); P.append(lathe('dome',d+[(r-.2 if r>.2 else 0,z-.2) for r,z in d[::-1]],gl(),128))
    P+=mound(4.55,.7,grit('gr',(.13,.042,.013),7),loc=(0,0,9.5),seed=5,grains=1500,size=.2); P.append(lathe('gb',[(0,8.3),(4.6,8.3),(4.6,9.55),(0,9.55)],grit('gr2',(.13,.042,.013),7),96))
    ins=lambda x,y,z:(x*x+y*y)**.5<4.35 and z<12.3+.7*math.sin(x*.9+1)
    P+=[bean(p,rr(rn),bm,1.08) for p in pack(ins,-4.6,4.6,-4.6,4.6,9.9,13.2,.92,rn)]
    P+=[bean((rn.uniform(-3.4,3.4),rn.uniform(-2,2),rn.uniform(12.6,14.3)),rr(rn),bm,1.0) for _ in range(5)]
    grp('g',P,(0,0,0),scale=1.12)
    for x,y,r in ((-12.6,-4,.3),(-11,-6,1.4),(-9.9,-3.6,2.5),(10.6,-5,.9)): bean((x*.86,y,.4),(rn.uniform(-.3,.3),rn.uniform(-.2,.2),r),bm,1.75)
    halo(0,14,9000,4200); rims(8,1.0,3000)
@sc
def measure():
    table_stage(z=20,to=6.2,w=32,edge=408,x=1.0); rn=random.Random(6); gr=grit('gr',(.13,.042,.013),8); 
    # the packet
    import bmesh
    from mathutils import noise
    paper=principled('paper',(.30,.135,.055),rough=.8,bump=.25,bscale=1.2); b=bmesh.new(); N=40; M=46; W_,D_,H_=5.2,3.0,15.5; vs=[]
    for i in range(M+1):
        z=H_*i/M; u=i/M; d=D_*(1-max(0,u-.45)/.55*.93); w=W_*(1+.03*u); row=[]
        for j in range(N):
            a=2*math.pi*j/N; c,s=math.cos(a),math.sin(a); e=.34; x=w*math.copysign(abs(c)**e,c); y=d*math.copysign(abs(s)**e,s); n=noise.noise(V(x*.35,y*.5,z*.33+3)); y+=n*.55*min(1,d/2)*(1 if u<.97 else 0); x+=n*.18
            row.append(b.verts.new((x,y,z)))
        vs.append(row)
    for i in range(M):
        for j in range(N): b.faces.new((vs[i][j],vs[i][(j+1)%N],vs[i+1][(j+1)%N],vs[i+1][j]))
    b.faces.new(vs[0][::-1]); b.faces.new(vs[M]); m=bpy.data.meshes.new('bag'); b.to_mesh(m); b.free(); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); m.materials.append(paper); bag=link(bpy.data.objects.new('bag',m))
    fold=box('fold',-5.45,5.45,-.75,.45,H_-1.5,H_+.25,paper,bevel=.2); clip=box('tie',-6.1,6.1,-.95,.6,H_-.55,H_-.1,principled('tin',(.9,.5,.18),rough=.35,metal=1),bevel=.08)
    lab=face('label',[(x,z+3.0) for x,z in arch(4.4,6.6)],-3.62,principled('label',(1,.74,.42),rough=.7)); dot=face('ld',[(x,z+3.0) for x,z in arch(1.5,2.9)],-3.64,principled('ld',(.16,.03,.01),rough=.7))
    grp('bag',[bag,fold,clip,lab,dot],(-6.6,3.2,0),(math.radians(-2),0,math.radians(10)))
    # the scoop, heaped
    st=steel(.24); cu=[(0,0),(2.75,0,.7),(3.05,3.4)]; fo=fillet(cu,.4,8); fi=fillet([(0,.18),(2.55,.18,.6),(2.87,3.4)],.4,8)
    P=[lathe('cup',fo+[(2.98,3.48),(2.93,3.48)]+fi[::-1],st,128)]
    P+=mound(2.95,1.9,gr,loc=(0,0,3.25),seed=8,peak=1.35,grains=2200,size=.17,rough=.16)
    P.append(tube('hd',[(2.6,0,2.9),(4.2,0,3.2),(6.0,0,3.6),(8.4,0,3.8),(9.6,0,3.7)],.36,st,flat=2.0))
    grp('scoop',P,(3.4,-6.2,0),(0,0,math.radians(-42)),1.36)
    pts=[(3.4+rn.gauss(-1.2,3.0),-6.4+rn.gauss(0,1.5),.06) for _ in range(260)]; crumbs(pts,.19,principled('cr',(.16,.05,.015),rough=.8),rn)
    halo(1.5,9.5,9500,4600); rims(6,1.1,3600); point((10,-14,14),(1,.52,.2),900,2)
def wbase(cold,basket=False,level=4.45):
    if cold: w=seethru('w',(1,.90,.74),1.05,.80,.2,ramp=[(.8,(.22,.11,.045)),(level*.55,(.52,.31,.15)),(level-.22,(.92,.68,.42)),(level-.02,(1.7,1.5,1.2))])
    else: w=seethru('w',(1,.62,.22),1.05,.80,.2,ramp=[(.8,(.16,.030,.004)),(level*.55,(.48,.12,.018)),(level-.22,(.98,.44,.10)),(level-.02,(1.9,1.4,.75))])
    P=glassbase(level,water=w); v=valve(5.45,math.radians(-45),1.0); P.append(v); return P
def waterset(cold):
    table_stage(z=13,to=9.2,w=31); s=1.72; grp('b',wbase(cold),(-.6,0,0),(0,0,0),s)
    wc=(1,.88,.68) if cold else (1,.66,.30); sm=seethru('st',wc,1.25,.55,.35)
    if not cold:
        k=grp('k',kettle_body(iron(.26),bake()),(0,0,0),(0,math.radians(-52),0),1.0)
        import mathutils; T=Matrix.Rotation(math.radians(-52),3,'Y')@V(-11.6,0,10.6); tip=V(1.0,0,22.6); k.location=tip-T
        stream([(tip.x+.15,0,tip.z+.15),(tip.x-.75,0,tip.z-.9),(-.9,0,19.2),(-1.0,0,15),(-1.0,0,4.45*s)],.42,sm,(1.25,1.1,.95,.85,.8))
        steam(-2.6,15.2,11,3.6,y=-5,st=1.2,seed=3); steam(2.2,14.8,9,3,y=-5,st=.7,seed=7)
    else:
        b=steel(.2); lathe('noz',fillet([(0,21.6),(1.0,21.6,.1),(1.0,22.6,.2),(.75,22.9,.2),(.75,30),(0,30)],.1,5),b,96,loc=(-.9,0,0)); lathe('nr',[(.95,21.9),(1.12,21.9),(1.12,22.4),(.95,22.4)],b,96,loc=(-.9,0,0),closed=True)
        stream([(-.9,0,21.8),(-.9,0,19),(-.9,0,14),(-.9,0,4.45*s)],.52,sm,(1.1,1.0,.9,.85))
    rn=random.Random(3); bb=principled('bb',(1,.9,.7),rough=.1,emit=wc,est=.9)
    for _ in range(26): r=rn.uniform(.05,.16); q=lathe('bub',[(0,-r)]+[(r*math.cos(t),r*math.sin(t)) for t in (-1,-.4,.2,.8)]+[(0,r)],bb,12); q.location=(-.9+rn.gauss(0,1.4),-3+rn.uniform(-2,1),4.45*s-rn.random()**2*3.2)
    halo(-.6,11,8000,4600); rims(8,1.0,1800); point((9.5,-13,12.5),(1,.62,.28),420,1.2)
@sc
def water(): waterset(False)
@sc
def water_cold(): waterset(True)
@sc
def basket():
    table_stage(z=46,to=8.0,w=26,edge=412); st=steel(.26); s=1.62; rn=random.Random(9)
    P=wbase(False); P.append(lathe('bk',[(2.72,5.4),(2.9,5.4),(2.9,8.62),(3.52,8.66),(3.56,8.74),(3.52,8.84),(2.8,8.84),(2.72,8.7)],st,128,closed=True)); P.append(lathe('fun',[(2.9,5.4),(.55,4.5),(.42,4.2),(.42,1.0),(.3,1.0),(.3,4.3),(2.7,5.5)],st,96,closed=True))
    P+=mound(2.76,0,grit('gr',(.17,.055,.017),9,bump=.8),loc=(0,0,8.70),seed=3,flat=True,grains=3600,size=.12,rough=.05)
    grp('b',P,(-.4,0,0),(0,0,0),s)
    halo(0,14,8000,4600); rims(9,1.0,2600); area((-4,10,34),(0,0,14),8,8,(1,.62,.30),2600,70)
SM=[(0,0),(4.0,0,.5),(5.4,8.6)]
def smallcup(): return glassware(SM,8.6,t=.26,handle=[(4.95,0,7.4),(6.2,0,7.8),(8.0,0,7.4),(8.1,0,4.2),(6.6,0,2.2),(4.30,0,2.4)],hr=.40)
def cupstage(z=17): table_stage(z=z,to=6.8,w=26,x=.8); halo(-.5,11,8000,4600); rims(7,1.0,2600)
@sc
def sugar():
    cupstage(); smallcup(); su=grit('su',(1,.80,.56),9,rough=.5,bump=.35,var=.22,emit=.32); rn=random.Random(4)
    filling(SM,.52,2.2,su,meniscus=0); mound(3.95,1.5,su,loc=(-.2,0,2.15),seed=3,peak=1.5,grains=1800,size=.17)
    # a spoon tipping more in
    spoon(steel(.22),L=12,scale=1.15,fill=su,fh=.8,loc=(-1.6,-.4,14.2),rot=(math.radians(34),math.radians(-14),math.radians(-9)))
    crumbs([(-1.7+rn.gauss(0,.55),-.9+rn.gauss(0,.4),rn.uniform(3.4,13.4)) for _ in range(420)],.17,principled('gr',(1,.86,.62),rough=.3,emit=(1,.8,.5),est=.5),rn)
    crumbs([(rn.gauss(-2,5),-8+rn.gauss(0,1.4),.07) for _ in range(90)],.15,principled('gr3',(1,.84,.62),rough=.5),rn)
def cream_top(R,z,m,amp=.5,seed=1,loc=(0,0),peak=0,tw=2.6):
    """Whipped surface: ridges left by a spoon."""
    from mathutils import noise
    v=[];f=[];n=128;k=60
    for i in range(k+1):
        r=R*i/k
        for j in range(n):
            a=2*math.pi*j/n; e=1-(r/R)**4; h=amp*e*(.55*math.sin(a*2+r*tw/R*2.4+seed)+.45*math.sin(a+r*tw/R*4.2+seed*2)+.35*noise.noise(V(r*math.cos(a)*.6,r*math.sin(a)*.6,seed)))+peak*math.exp(-(r/(R*.32))**2)
            v.append((r*math.cos(a)+loc[0],r*math.sin(a)+loc[1],z+h))
    for i in range(k):
        for j in range(n): f.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
    return mesh('ctop',v,f,m,True)
def dollop(R,H,m,loc,rot=(0,0,0),seed=1):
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
def creaset(end):
    cupstage(); smallcup(); st=steel(.22)
    if not end:
        m=liquid('w',[(.5,(.09,.010,.0015)),(1.6,(.16,.020,.003)),(2.45,(.34,.055,.008)),(2.62,(.34,.055,.008)),(2.75,(.62,.20,.04))],emit=.9,trans=.5); filling(SM,.52,2.75,m); su=grit('su',(1,.72,.42),9,rough=.4,var=.3,emit=.35); mound(2.3,1.25,su,loc=(-1.2,-.3,2.45),seed=3,grains=900,size=.16)
        spoon(st,L=13,scale=1.0,loc=(-1.2,-1.0,2.6),rot=(0,math.radians(-58),math.radians(4)))
    else:
        c=[(.5,(.52,.15,.025)),(3.2,(.84,.35,.09)),(6.0,(1.0,.62,.27))]; m=liquid('w',c,emit=.85,trans=.55); filling(SM,.52,5.5,m,meniscus=.05); mt=principled('cr',(1,.62,.30),rough=.42,emit=(1,.56,.22),est=.30); cream_top(4.62,5.5,mt,amp=.42,seed=2,peak=.35)
        spoon(st,L=13,scale=1.0,loc=(-1.0,-.8,6.4),rot=(0,math.radians(-50),math.radians(4)))
        cream_top(1.5,6.6,mt,amp=.25,seed=5,loc=(-1.2,-.8),peak=.75)
@sc
def cremina(): creaset(0)
@sc
def cremina_end(): creaset(1)
PI=[(0,0),(4.7,0,.6),(4.5,14.0)]
def marks(R,zs):
    m=principled('mk',(1,.80,.5),rough=.4,emit=(1,.72,.38),est=1.1)
    for z,w in zs:
        n=16; a0=-math.pi/2-w/2+.62; v=[];f=[]
        for i in range(n+1):
            a=a0+w*i/n; r=R(z)+.03; v+=[(r*math.cos(a),r*math.sin(a),z-.07),(r*math.cos(a),r*math.sin(a),z+.07)]
        for i in range(n): f.append((2*i,2*i+2,2*i+3,2*i+1))
        mesh('mk',v,f,m)
def pitcher(kind,end):
    table_stage(z=13,to=10.0,w=29,x=1.0); halo(-.6,12,8000,4600); rims(9,1.0,2200)
    glassware(PI,14,t=.24,handle=[(4.5,0,12.2),(6.0,0,12.9),(8.6,0,12.3),(8.7,0,7.6),(7.6,0,3.6),(4.65,0,3.2)],hr=.46,spoutlip=1.3)
    marks(lambda z:4.7-.2*z/14,[(3.4,.35),(5.0,.6),(6.6,.35),(8.2,.6),(9.8,.35)])
    I=iron(.26); S=bake(); st=steel(.2); x=-.5; dz=0; lean=math.radians(9)
    if kind=='froth':
        if not end: L=5.0; filling(PI,.52,L,liquid('m',[(.5,(.62,.20,.05)),(L*.4,(.85,.40,.13)),(L*.85,(1,.70,.38)),(L,(1.1,.92,.66))],emit=.85,trans=.5))
        else:
            L=10.0; filling(PI,.52,L,liquid('m',[(.5,(.42,.11,.02)),(2.6,(.75,.27,.07)),(4.5,(.92,.42,.13)),(5.2,(1.15,.95,.70)),(L,(1.25,1.08,.86))],emit=.95,trans=.5,swirl=.7)); fm=principled('fm',(1,.90,.72),rough=.6,emit=(1,.86,.62),est=.55); cream_top(4.22,L-.08,fm,amp=.32,seed=4)
            rn=random.Random(3)
            for _ in range(46): r=rn.uniform(.08,.24); a=rn.uniform(0,6.28); d=4.0*rn.random()**.5; q=lathe('b',[(0,-r)]+[(r*math.cos(t),r*math.sin(t)) for t in (-1,-.4,.2,.8)]+[(0,r)],fm,12); q.location=(d*math.cos(a),d*math.sin(a),L+.2)
        w=3.6 if not end else 8.2
    else:
        if not end: L=2.5; filling(PI,.52,L,liquid('m',[(.5,(.07,.008,.001)),(L*.55,(.14,.018,.003)),(L-.12,(.26,.042,.006)),(L,(.50,.15,.03))],emit=.8,trans=.5))
        else:
            L=7.8; filling(PI,.52,L,liquid('m',[(.5,(.30,.06,.008)),(3.5,(.60,.17,.028)),(L,(.90,.38,.10))],emit=.72,trans=.5,swirl=.9)); cm=principled('cm',(.80,.30,.075),rough=.42,emit=(.95,.32,.07),est=.20); cream_top(4.22,L-.05,cm,amp=.75,seed=7,peak=1.3)
        w=1.5 if not end else 6.4
    # the frother: grip, shaft, whisk ring
    P=[lathe('shaft',[(0,0),(.16,0),(.16,13),(0,13)],st,24),lathe('col',fillet([(0,12.6),(.45,12.6,.1),(.8,13.6,.4),(1.35,14.6,.6),(1.45,34,.4),(0,34)],.3,6),S,96),lathe('bnd',[(1.38,14.9),(1.52,14.9),(1.52,15.25),(1.38,15.25)],brass(),96,closed=True)]
    P.append(tube('ring',[(.95*math.cos(t*math.pi/4),.95*math.sin(t*math.pi/4),(.12 if t%2 else -.12)) for t in range(8)],.13,st,cyclic=True))
    grp('fr',P,(x,-.6,w),(math.radians(-4),lean,0))
@sc
def froth(): pitcher('froth',0)
@sc
def froth_end(): pitcher('froth',1)
@sc
def whip(): pitcher('whip',0)
@sc
def whip_end(): pitcher('whip',1)
@sc
def spoons():
    """From above, on the table: three equal spoons, light falling from the top left."""
    t=principled('table',(.16,.070,.032),rough=.55,bump=.10,bscale=.5); box('table',-90,90,-90,90,-4,0,t); st=steel(.24); rn=random.Random(8)
    cof=grit('cof',(.24,.075,.020),5,bump=.9,var=.6); su=grit('su',(1,.82,.58),9,rough=.5,bump=.35,var=.2,emit=.18); w=seethru('w',(1,.66,.28),.95,.45,.4)
    for x,k in ((-8.6,0),(0,1),(8.6,2)):
        spoon(st,L=9.6,scale=1.5,loc=(x-.9,-6.2,1.35),rot=(0,0,math.radians(78)),fill=[cof,su,None][k],fh=1.5,seed=3+k,liq=w if k==2 else None)
    q=steam(7.6,0,9,3.0,st=.8,seed=4); q.location=(7.9,-5.6,4.0); q.rotation_euler=(math.radians(-62),0,0)
    for m_,x in ((principled('c1',(.10,.03,.009),rough=.8),-9.4),(principled('c2',(1,.82,.6),rough=.5),-.8)): crumbs([(x+rn.gauss(0,1.9),-11.3+rn.gauss(0,.7),.08) for _ in range(60)],.18,m_,rn)
    point((-7,14,15),(1,.44,.11),13000,2.2); point((5,16,11),(1,.36,.08),6000,2); area((-14,-16,30),(0,-4,0),8,8,(1,.58,.28),4200,90)
    y,z=-34,62; c=camera((0,y,z),(0,-1.5,0),lens=24*(y*y+z*z)**.5/30.5,shift=(0,.07))
# ================= the cold table: the same wall, a paler light
PALE=(1,.56,.24)
def coldhalo(x,z,k=1): point((x,9.5,z),PALE,7800*k,2.4); point((x,9,max(2,z-8)),(1,.36,.09),4200*k,2)
TG=[(0,0),(4.1,0,.5),(5.1,15.4)]
def milkglass(loc,fill=11.2,seed=1,scale=1,cream=False,emit=.85,pokes=3,topping=0):
    P=glassware(TG,15.4,t=.26); rn=random.Random(seed); im=iceglow(.13,.9)
    P.append(filling(TG,.52,fill,liquid('mk',[(.5,(.40,.13,.03)),(fill*.4,(.80,.42,.17)),(fill,(1.1,.90,.64))],emit=emit,trans=.55)))
    for i in range(pokes): a=i*2.5+seed; r=1.75 if i<5 else 1.3; P.append(ice(2.75,(r*math.cos(a),r*math.sin(a)*.9,fill+.2+1.15*(i//2)+.4*(i%2)),rr(rn),im))
    return grp('mg',P,loc,(0,0,0),scale)
@sc
def glass():
    table_stage(z=15,to=8.8,w=30,x=.4); milkglass((-6.0,-1,0),fill=9.0,seed=2,pokes=7); milkglass((7.0,3,0),fill=9.0,seed=6,emit=.7,pokes=7); coldhalo(-1,11,1.1); rims(9,1.1,2200)
    pass
@sc
def creamtop():
    table_stage(z=16,to=9.6,w=31); milkglass((-1.4,0,0),fill=10.4,seed=2,pokes=0); cm=principled('cm',(.66,.22,.045),rough=.42,emit=(.9,.28,.05),est=.16)
    f=liquid('cf',[(10.0,(.40,.09,.012)),(12.0,(.62,.18,.03)),(15.0,(.85,.34,.08))],emit=.7,trans=.5); o=filling(TG,10.35,14.4,f,meniscus=0); o.location.x=-1.4; o=cream_top(4.78,14.35,cm,amp=.6,seed=3); o.location.x=-1.4
    spoon(steel(.22),L=12,scale=1.12,loc=(1.6,-.6,21.6),rot=(math.radians(16),math.radians(-20),math.radians(-8)))
    dollop(2.4,2.3,cm,(1.4,-.7,21.6),(math.radians(10),math.radians(-20),0),seed=2)
    dollop(3.9,3.7,cm,(-1.4,-.2,15.0),seed=4)
    halo_=0
    coldhalo(-1.2,9.5,.95); rims(10,1.1,3000)
@sc
def chill(): chillset(0)
@sc
def chill_end(): chillset(1)
def iceglow(e=.20,t=.86):
    m=icemat(); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.74,.42,1); b.inputs['Emission Strength'].default_value=e; b.inputs['Transmission Weight'].default_value=t; return m
def chillset(end):
    table_stage(z=20,to=7.4,w=30); rn=random.Random(5); im=iceglow()
    B=[(0,0),(5.6,0,1.8),(10.2,4.2,4),(11.2,8.0)]; 
    b=fillet(B,.5,14); lathe('bowl',b+[(11.1,8.12),(10.95,8.12)]+[(max(0,r-.26),z+.3 if r<6 else z+.05) for r,z in b[::-1]],gl(),160)
    wl=6.3; w=seethru('w',(1,.80,.52),.42,.24,.3,ramp=[(.5,(.45,.17,.04)),(wl-.8,(.95,.60,.28)),(wl,(1.15,.9,.6))]); lathe('w',[(0,.6)]+[(r-.34,z+.1) for r,z in b if .5<z<wl]+[(10.35,wl),(0,wl)],w,128)
    J=[(0,0),(3.7,0,.5),(3.7,13.6)]; L=8.6
    c=[(.5,(.10,.010,.001)),(L*.5,(.26,.034,.004)),(L*.9,(.42,.075,.010)),(L-.12,(.60,.15,.022)),(L,(.72,.25,.06))] if not end else [(.5,(.07,.009,.002)),(L*.5,(.17,.03,.005)),(L*.88,(.36,.09,.02)),(L,(.72,.34,.12))]
    P=glassware(J,13.6,t=.24,handle=[(3.7,0,12.2),(5.0,0,12.9),(7.3,0,12.3),(7.2,0,9.6),(5.8,0,8.4),(3.7,0,8.2)],hr=.42,spoutlip=1.2); P.append(filling(J,.52,L,liquid('c',c,emit=1.5 if not end else .75,trans=.5))); grp('jug',P,(0,.6,.75))
    spoon(steel(.22),L=15,scale=.9,loc=(-.6,.2,7.6),rot=(0,math.radians(-70),math.radians(6)))
    n=15 if not end else 10; s0=3.0 if not end else 2.1
    for i in range(n):
        a=i*2*math.pi/n+rn.uniform(-.1,.1); r=rn.uniform(6.4,8.4) if i%2 else rn.uniform(6.0,7.6); ice(s0*rn.uniform(.85,1.1),(r*math.cos(a),.0+r*math.sin(a),wl+rn.uniform(-.7,.35)),rr(rn),im)
    if not end: steam(-.4,14.2,9.5,3.4,y=-1,st=1.15,seed=2); steam(1.6,14.0,8,2.6,y=-1,st=.7,seed=6)
    else:
        dw=gl(.05)
        for _ in range(110): a=rn.uniform(-math.pi,0); z=rn.uniform(7.6,13.6); r=rn.uniform(.07,.17); q=lathe('dew',[(0,-r),(r*.8,-r*.6),(r,0),(r*.7,r*.7),(0,r)],dw,10); q.location=(3.74*math.cos(a),.6+3.74*math.sin(a),z)
    coldhalo(0,12.5,1.0); rims(9,1.1,2600)
@sc
def blend(): blendset(0)
@sc
def blend_end(): blendset(1)
def blendset(end):
    table_stage(z=12,to=11.6,w=36,x=1.2); I=iron(.25); S=bake(); rn=random.Random(6)
    lathe('base',fillet([(0,0),(6.2,0,.4),(6.2,1.2,.6),(4.7,6.4,1.0),(4.3,7.0,.3),(0,7.0)],.3,8),I,128); k=lathe('dial',fillet([(0,0),(1.25,0,.1),(1.1,.7,.25),(0,.8)],.2,6),S,64); k.location=(0,-5.62,3.2); k.rotation_euler=(math.pi/2-.28,0,0); k=lathe('dr',[(1.35,0),(1.6,0),(1.6,.2),(1.35,.2)],brass(),64,closed=True); k.location=(0,-5.62,3.2); k.rotation_euler=(math.pi/2-.28,0,0)
    lathe('collar',[(3.9,6.9),(4.5,6.9),(4.5,8.1),(3.9,8.1)],S,96,closed=True)
    J=[(0,0),(3.9,0,.5),(5.7,14.6)]; P=glassware(J,14.6,t=.28,handle=[(5.45,0,12.8),(7.0,0,13.4),(9.0,0,12.6),(8.8,0,7.2),(7.4,0,3.6),(4.35,0,3.4)],hr=.5)
    for a in range(4): b=box('bl',.1,1.7,-.22,.22,0,.09,steel(.15)); b.rotation_euler=(0,math.radians(-28 if a%2 else 18),a*math.pi/2); b.location=(0,0,1.1); P.append(b)
    if not end:
        L=6.2; P.append(filling(J,.52,L,liquid('c',[(.5,(.13,.018,.003)),(1.9,(.30,.05,.008)),(3.2,(.95,.46,.16)),(L,(1.1,.86,.58))],emit=1.3,trans=.5,swirl=1.2))); im=icemat()
        ins=lambda x,y,z:(x*x+y*y)**.5<3.1+.12*(z-6)
        for p in ((-1.8,-1.4,7.2),(1.6,-1.6,7.0),(.1,1.8,7.3),(-1.9,1.0,9.4),(1.5,.4,9.3),(-.3,-2.2,9.6),(2.3,-1.2,11.0),(-1.6,-.9,11.7)): P.append(ice(2.7,p,rr(rn),im))
    else:
        L=11.0; P.append(filling(J,.52,L,liquid('c',[(.5,(.62,.24,.07)),(L*.45,(.85,.38,.12)),(L*.80,(.98,.55,.24)),(L*.87,(1.15,.92,.66)),(L,(1.2,1.0,.76))],emit=.9,trans=.5,swirl=1.0))); fm=principled('fm',(1,.84,.60),rough=.55,emit=(1,.78,.48),est=.5); P.append(cream_top(4.85,L-.05,fm,amp=.45,seed=4))
    P.append(lathe('lid',fillet([(0,14.7),(5.95,14.7,.1),(5.95,15.6,.3),(2.2,15.9,.3),(2.0,17.0,.3),(0,17.1)],.2,6),S,128)); grp('jar',P,(0,0,7.6))
    coldhalo(0,14.5,1.1); rims(12,1.1,2200)
# ================= under the tap
@sc
def cool():
    cx=-6.4; table_stage(z=15,to=8.6,w=38,x=-1.6); rn=random.Random(5); st=steel(.2)
    B=[(0,0),(9.4,0,1.2),(11.4,3.8)]; b=fillet(B,.5,12); lathe('basin',b+[(11.32,3.94),(11.15,3.94)]+[(max(0,r-.28),z+.3 if r<8.6 else z+.03) for r,z in b[::-1]],gl(),160,loc=(cx,0,0))
    bpy.data.materials['glass'].node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.10; bpy.data.materials['glass'].name='bowlglass'
    wl=2.3; wt=(1,.86,.62); w=seethru('w',(1,.80,.50),.55,.20,.45,ramp=[(.4,(.34,.12,.03)),(wl-.4,(.85,.46,.19)),(wl,(1.5,1.15,.8))]); lathe('w',[(0,.45)]+[(r-.36,z+.1) for r,z in b if .4<z<wl]+[(10.25,wl),(0,wl)],w,128,loc=(cx,0,0))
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
    halo(3.2,13.0,8600,4600); rims(8,1.0,2600)
    for o in bpy.context.scene.objects:
        if o.type=='LIGHT': o.visible_transmission=False
    point((-7,-11,8),(1,.75,.45),620,1)
@sc
def again():
    hob_stage(1.12,x=-2.4)
    lv=.30; moka(lv,lid=134,stream_=1,turn=math.radians(20),backpane=.16); flames(-3.25); heatlight(lv)
    J=[(0,0),(4.3,0,.7),(4.5,8.5,3.0),(3.0,12.6)]; L=8.2
    P=glassware(J,12.6,t=.24)
    P.append(filling(J,.52,L,liquid('c',[(.5,(.11,.012,.0015)),(L*.5,(.28,.036,.005)),(L*.85,(.66,.15,.02)),(L-.2,(1,.38,.07)),(L,(1,.80,.42))],emit=2.0,trans=.5)))
    P.append(lathe('lid',fillet([(0,12.65),(3.5,12.65,.1),(3.5,13.5,.3),(1.0,14.0,.3),(.5,14.3,.1),(.95,15.1,.4),(0,15.5)],.2,6),bake(),96)); P.append(lathe('col',[(3.05,11.9),(3.22,11.9),(3.22,12.5),(3.05,12.5)],brass(),96,closed=True)); grp('jug',P,(-14.4,-2.0,-4.4))
    point((-14.4,9.5,7),AMB,4200,2); point((-14.8,6,0),(1,.28,.045),1500,2)
if __name__=='__main__':
    ks=sys.argv[1].split(','); W=int(sys.argv[2]); spp=int(sys.argv[3]); sf=sys.argv[4] if len(sys.argv)>4 else ''
    for k in ks: 
        import sets; sets._bean=None; reset(); SC[k](); render(k+sf,W,round(W*430/390),spp)
