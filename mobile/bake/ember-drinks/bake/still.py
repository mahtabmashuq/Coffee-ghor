"""finish:*, page:pantry|learn|level, ing:*"""
from sets import *
from pot import pot
from mathutils import noise as mn
from scipy.ndimage import maximum_filter1d
def m_iron(r=.30): return principled('iron',(.050,.028,.018),rough=r,metal=.5,coat=.4)
def m_steel(r=.26): return principled('steel',(.30,.19,.125),rough=r,metal=.9)
def m_dark(r=.42): return principled('dk',(.022,.012,.009),rough=r,coat=.2)
def m_cream(e=.25,r=.55): return principled('crm',(.95,.78,.56),rough=r,emit=(1,.62,.30),est=e)
# ---------- from above
def disc(R,z,h,fn,emit,seed=0,rough=.0,rings=230,n=520,bump=0,tr=.3): return dome(R,z,h,attrmat('surf',emit,trans=tr,rough=.38,edge=0,gloss=.06,bump=bump),fn,seed=seed,rough=rough,n=n,rings=rings)
def heart(x,y): return (x*x+y*y-1)**3-x*x*y**3
def finish(k):
    reset(); table=principled('table',(.085,.032,.013),rough=.5,bump=.12,bscale=.35); box('t',-120,120,-120,120,-3,0,table)
    HA=math.radians(-60); Rr=4.7; H=7.6; fr=k in('frappe','darkchoc','cookies'); iced=fr or k in('iced','whipped')
    dk=principled('saucer',(.050,.024,.014),rough=.30,metal=.15,coat=.5)
    if not iced:
        lathe('sau',fillet([(0,0),(3.2,0,.2),(3.8,.4,.5),(7.0,1.1,.4),(7.0,1.3,.1),(3.8,.72,.5),(3.3,.42,.2),(0,.40)],.2,6),dk,160)
        keep=V['cappuccino']
        if k=='crema': V['cappuccino']=keep[:3]+([('blk',.96),('blk2',.04)],keep[4])
        drink('cappuccino',(0,0,.4),turn=HA,emit=.9,extras=False); V['cappuccino']=keep; z=.4+7.44; ri=4.44
    else:
        lathe('coaster',fillet([(0,0),(5.9,0,.2),(5.9,.45,.2),(0,.45)],.2,5),dk,128)
        kd={'iced':'icedlatte','whipped':'dalgona','frappe':'fbutterscotch','darkchoc':'fdarkchoc','cookies':'fcookies'}[k]; W,HH=V[kd][1:3]; s=9.4/W; fl=V[kd][4]; zi_=1.7 if fr else 1.0
        drink(kd,(0,0,.45),turn=0,emit=.8,scale=s,extras=False,straw_=False); z=.48+s*(zi_+(HH-zi_)*fl); ri=4.33
    F=np.array(C['foam']); 
    if k=='foam':
        def col(p):
            q=p*[1,1,0]; w=noi(q,.10,4,3); w2=noi(q,.17,3,40); fine=noi(q,.8,3,60); r=np.hypot(p[:,0],p[:,1])/ri
            # poured art: a layered heart, each push of milk outlined by a thread of crema
            w3=noi(q,.055,2,77); w4=noi(q,.055,2,31); X=p[:,0]+.22*w2+.42*w3; Y=p[:,1]+.30+.18*w+.40*w4+.05*X
            from scipy.spatial import cKDTree
            tt=np.linspace(0,2*np.pi,1400,endpoint=False); hx=16*np.sin(tt)**3; hy=13*np.cos(tt)-5*np.cos(2*tt)-2*np.cos(3*tt)-np.cos(4*tt)+2.5
            def hd(s,dy):  # signed distance to a heart of half width s, in cm
                hxx,hyy=hx/16*s,hy/16*s+dy; d,i=cKDTree(np.c_[hxx,hyy]).query(np.c_[X,Y]); n=len(tt); j=(i+1)%n; k=(i-1)%n; tx,ty=hxx[j]-hxx[k],hyy[j]-hyy[k]
                return d*np.sign((X-hxx[i])*ty*-1+(Y-hyy[i])*tx) 
            f0=hd(3.05,0); f0=f0*np.sign(f0[np.argmax(np.hypot(X,Y))]); a=sm(.05,-.05,f0); th=0*X
            for s,dy,k_ in ((2.50,.12,.55),(1.95,.27,.55),(1.40,.46,.55),(.85,.70,.55)):
                f=np.abs(hd(s,dy)); wd=.055*(1+.55*np.clip(w2,-1,1))*(1+.5*sm(-.5,1.5,Y)); th=np.maximum(th,np.exp(-(f/wd)**2)*k_)
            halo=np.exp(-((f0-.36-.10*w2)/.085)**2)*.50*sm(-1.6,1.4,Y+.9*w3)
            base=np.array([.66,.185,.030])*(1+.22*w+.10*fine)[:,None]*(1.10-.70*sm(.72,1.0,r))[:,None]
            t=np.clip(np.maximum(a*(1-.86*th),halo),0,1)[:,None]; return base*(1-t)+F*(.98+.03*fine)[:,None]*t
        disc(ri,z,.18,col,.62,bump=.05)
    if k=='crema':
        def col(p):
            x,y=p[:,0],p[:,1]; r=np.hypot(x,y)/ri; tw=1.9*(1-r)**1.2+.3; q=np.stack([x*np.cos(tw)-y*np.sin(tw),(x*np.sin(tw)+y*np.cos(tw)),0*x],-1)
            d=np.stack([noi(q,.10,3,3),noi(q,.10,3,23),0*x],-1); w=noi((q+d*1.6)*[.42,1.5,1],.20,4,5); f=noi(q,1.1,3,70)
            film=np.array([.40,.112,.017]); hi=np.array([.86,.33,.066]); blk=np.array([.020,.0032,.0010])
            thin=.50*np.exp(-((w-.25)/.22)**2)+.55*np.exp(-((w+.75)/.18)**2)+.20*sm(.2,1.2,f)+1.05*sm(.62,.97,r+.05*w)   # where the film has opened
            k_=(np.exp(-((w-.95)/.32)**2)*.55*sm(1,.5,r))[:,None]; c=(film*(1-k_)+hi*k_)*(1+.12*f)[:,None]; a=np.clip(thin,0,.97)[:,None]; return c*(1-a)+blk*a
        disc(ri,z,.02,col,.62,bump=.10)
    if k=='iced':
        def col(p):
            q=p*[1,1,0]; d=np.stack([noi(q,.08,3,3),noi(q,.08,3,23),0*q[:,0]],-1); w=noi(q+d*2.0,.075,3,5); r=np.hypot(p[:,0],p[:,1])/ri
            a=sm(-.35,.55,w-.25+.9*sm(.6,1,r))[:,None]; c=np.array([1.12,.80,.46])*(1-a)+np.array([.74,.255,.052])*a; return c
        disc(ri,z,.02,col,.62)
        im=icemat()
        for x,y,rz,s,zz in ((-2.3,2.35,.35,2.7,.35),(.75,2.95,-.3,2.5,.2),(2.95,.75,.7,2.35,.3),(-2.9,-1.7,1.0,2.4,.15),(2.1,-2.75,.25,2.5,.28)): icecube((x*.93,y*.93,z+zz-.45),(.16*math.sin(x*3),.18*math.cos(y*2),rz),s,im)
        tube('straw',[(2.0,1.9,z-3),(3.4,3.3,z+2),(5.4,5.2,z+7.5)],.38,m_iron())
    if k=='whipped':
        disc(ri,z,.02,lambda p:np.tile(C['dalg'],(len(p),1)),.5)
        c=swirl(ri*1.0,z-.35,4.4,attrmat('dg',.52,trans=.35,rough=.5,edge=.15,gloss=.05),turns=2.3,lobes=5,amp=.08,seed=2.4); q=verts(c); d=np.stack([noi(q,.26,2,5+i*9) for i in range(3)],-1); c.data.vertices.foreach_set('co',(q+d*.12).ravel()); creampaint(c,5,0,48,(.86,.33,.062),(.22,.050,.009))
    if fr:
        disc(ri,z,.02,lambda p:np.tile(C['butter'],(len(p),1)),.5)
        c=swirl(ri*1.0,z+.05,4.2,attrmat('cr',.34,trans=.35,rough=.55,edge=.15,gloss=.04),turns=2.5,lobes=11,amp=.17,seed=.9); creampaint(c,11,.17,48,C['foam'],(.50,.185,.042))
        rn=random.Random(11)
        if k=='frappe':  # butterscotch: one long pour, back and forth
            sa=principled('toffee',(.45,.085,.006),rough=.10,coat=.7,emit=(.70,.14,.010),est=.35); xy=[]
            for i in range(700):
                u=i/699; y=ri*(-.90+1.80*u); hw=math.sqrt(max(0,1-(y/ri)**2)); g=math.sin(u*2*math.pi*4.25+.5); x=ri*.86*hw*(g+.10*math.sin(3*u*9)); xy.append((x,y+.10*math.sin(u*31)))
            ca,sa_=math.cos(.45),math.sin(.45); pts=np.array([h for h,_ in drop(c,[(x*ca-y*sa_,x*sa_+y*ca) for x,y in xy]) if h is not None]); pts=gaussian_filter(pts,(3,0)); pts[:,2]=gaussian_filter(maximum_filter1d(pts[:,2],41),7)+.10
            tubemesh('sauce',pts,[.135+.035*math.sin(i*.07)+.02*math.sin(i*.19+1) for i in range(len(pts))],sa,n=14)
        if k=='darkchoc':  # grated dark chocolate and a breath of cocoa
            q=verts(c); col=np.empty(len(q)*4); c.data.color_attributes['Col'].data.foreach_get('color',col); col=col.reshape(-1,4); rr=np.hypot(q[:,0]+.3,q[:,1]-.2)/ri; a=.80*(sm(.15,.95,noi(q,1.5,2,3)+.55*(1-rr*1.5)))[:,None]
            col[:,:3]=col[:,:3]*(1-a)+np.array([.17,.040,.011])*a; c.data.color_attributes['Col'].data.foreach_set('color',col.astype(np.float32).ravel())
            n0=len(bpy.data.objects); P=[]; shave(c,P,210,ri*.86,rn)
            for g in P: s_=rn.uniform(.45,1.25); g.scale=(s_,s_*rn.uniform(.45,1.0),s_*.45)
        if k=='cookies':
            crumbs(c,190,ri*.95,rn,principled('crumb',(.040,.014,.008),rough=.7),size=(.07,.30))
            h=drop(c,[(1.35,-.9)])[0][0]; broken((1.45,-1.05,h.z+.35),(math.radians(24),math.radians(20),math.radians(28)),2.25,[((0,.35,0),(-.35,1,.05))])
            h=drop(c,[(-2.0,1.5)])[0][0]; broken((-2.0,1.7,h.z+.25),(math.radians(-14),math.radians(-24),math.radians(150)),2.0,[((0,.1,0),(.25,1,0)),((.2,0,0),(1,-.3,0))])
        tube('straw',[(2.2,2.2,z-1),(3.6,3.5,z+3),(5.6,5.4,z+8)],.42,m_iron())
    if k in('cookies','darkchoc'): area((-9,8,z+7),(0,0,z),3,3,(1,.62,.32),650,100)
    if k=='crema':  # two strips that only the glass sees, so the handle keeps its edge
        for p_ in ((17,-4,5.5),(-6,-19,5.5)): o=area(p_,(4,-7,5.5),3,12,(1,.60,.28),2600,120); o.visible_diffuse=False
        area((-12,14,z+5),(-3,3,z),2,8,(1,.62,.32),500,60)
    # the same doorway sun, low from the upper left
    sun((-30,34,19),(0,0,0),(1,.62,.30),7.5,ang=2.0); area((-14,22,26),(-2,2,6),10,10,(1,.68,.38),2600,120); area((16,-20,30),(0,0,6),14,14,(1,.50,.20),700,120)
    camera((.1,-9.0,z+35),(.1,-1.05,z),lens=82); rnd('finish-'+k,390,500)
# ---------- the ledge in front of a small lit arch, right of centre
def ledge(cx,w,h,k=.62,far=9):
    plaster=principled('wall',(.26,.14,.075),rough=.92,bump=.3,bscale=.25); table=principled('table',(.20,.10,.05),rough=.38,bump=.04,bscale=.5)
    wallwith('wall',[(x+cx,z) for x,z in arch(w,h)],140,160,far,3.0,plaster); box('table',-140,140,-120,80,-40,0,table)
    r=face('room',[(-90,-1),(-90,90),(90,90),(90,-1)],60,glow('room',None,2.0,ramp=dramp(46,k))); r.visible_shadow=False
    sun((cx+22,60,27),(cx,0,0),(1,.60,.27),8,ang=2.2)
def bean(loc,rot,s,m):
    global _B
    try: me=_B[m.name]
    except Exception:
        n=64; r=28; v=[];f=[]
        for i in range(r+1):
            u=math.pi*i/r
            for j in range(n):
                t=2*math.pi*j/n; x=math.cos(u); q=math.sin(u); y=q*math.cos(t)*.70; z=q*math.sin(t)*(.52 if math.sin(t)>0 else .40)
                if z>0: z-=.40*math.exp(-((y+.07*math.sin(x*3.4))/.105)**2)*min(1,q*2.6)
                v.append((x,y,z))
        for i in range(r):
            for j in range(n): f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
        me=bpy.data.meshes.new('bean'); me.from_pydata(v,[],f); me.polygons.foreach_set('use_smooth',[True]*len(f)); me.materials.append(m); me.validate(); _B={m.name:me}
    o=link(bpy.data.objects.new('bean',me)); o.location=loc; o.rotation_euler=rot; o.scale=(s,)*3; return o
_B={}
def beanmat(): return principled('bean',(.25,.082,.027),rough=.34,coat=.35)
def sub(p):
    o=[p[0]]
    for a,b in zip(p,p[1:]):
        d=math.hypot(b[0]-a[0],b[1]-a[1])
        if d>.8: o+=[(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u) for u in (.04/d,.12/d,.5,1-.12/d,1-.04/d)]
        o.append(b)
    return o
def fillm(prof,e,c,edge=.5,n=128):
    q=lathe('lq',[tuple(p) for p in resample(prof,120)],attrmat('f',e,trans=.6,edge=edge),n); paint(q,np.tile(c,(len(q.data.vertices),1))); return q
def jar(loc,R,H,fill,what,lid='cork',glass=True):
    """glass jar with a real load: beans, sugar, grounds or milk"""
    x,y,z=loc; g=glassmat(); o=fillet([(0,0),(R,0,.5),(R,H*.80,1.2),(R*.80,H*.92,.3),(R*.80,H)],.4,8); i=fillet([(0,.35),(R-.2,.35,.4),(R-.2,H*.79,1.1),(R*.80-.18,H*.92,.3),(R*.80-.18,H)],.4,8); lathe('jar',o+i[::-1],g,96,loc=loc)
    rn=random.Random(int(R*100)); top=H*fill
    if what=='beans':
        m=beanmat(); lathe('core',[(0,.4),(R-1.0,.4),(R-1.0,top-.5),(0,top-.4)],m_dark(),48,loc=loc)
        for a in range(int(8.6*R*top)):
            t=rn.uniform(-math.pi,.05) if rn.random()<.95 else rn.uniform(0,math.pi); rr=R-.2-rn.uniform(.42,.72); bean((x+rr*math.cos(t),y+rr*math.sin(t),z+rn.uniform(.8,top)),(rn.random()*6,rn.random()*6,rn.random()*6),rn.uniform(.62,.74),m)
        for a in range(int(5*R*R)):
            t=rn.random()*6.28; rr=(R-.9)*rn.random()**.5; bean((x+rr*math.cos(t),y+rr*math.sin(t),z+top+rn.uniform(-.2,.25)),(rn.uniform(-.7,.7),rn.uniform(-.7,.7),rn.random()*6),.70,m)
    else:
        c,e,rgh={'sugar':(C['milk'],.75,.35),'milk':(C['milk'],1.0,.05),'ground':((.13,.035,.010),.5,.5),'instant':((.40,.115,.022),.7,.5),'cocoa':((.20,.045,.012),.6,.3)}[what]
        prof=[(0,.38)]+[(min(np.interp(zz,[p[1] for p in i if p[0]>0],[p[0] for p in i if p[0]>0]),R)-.03,zz) for zz in np.linspace(.4,top,60)]+[(0,top+.02)]
        q=lathe('load',prof,attrmat('ld'+what,e,trans=.6,edge=.5),128,loc=loc); p=verts(q); u=(p[:,2]/top); col=np.array(c)*(.80+.30*sm(0,1,u)+ (rgh*.5*noi(p,1.6,3,2) if what in('ground','instant','cocoa') else 0))[:,None]; paint(q,col)
        if what!='milk': d=dome(float(prof[-2][0]),top,.45,attrmat('ldt',e,trans=.5,edge=0),lambda p:np.array(c)*(1+rgh*.5*noi(p,1.6,3,2))[:,None],rough=.18,seed=3); d.location=loc
    if lid=='cork': lathe('cork',fillet([(0,H-.8),(R*.74,H-.8,.1),(R*.80,H+.9,.25),(0,H+.95)],.2,5),principled('cork',(.42,.20,.085),rough=.85,bump=.5,bscale=3),64,loc=loc)
    elif lid=='metal': lathe('cap',fillet([(R*.86,H-1.1),(R*.88,H+.35,.25),(0,H+.40)],.2,5),m_iron(),72,loc=loc)
def bottle(loc,s=1,H=13.5):
    g=glassmat(); R=2.9; o=fillet([(0,0),(R,0,.5),(R,7.2,2.2),(1.55,10.4,1.6),(1.55,12.6,.2),(1.8,12.8,.1),(1.8,H)],.4,8); i=fillet([(0,.4),(R-.2,.4,.4),(R-.2,7.1,2.1),(1.35,10.4,1.6),(1.35,H)],.4,8)
    a=lathe('btl',o+i[::-1],g,96,loc=loc); prof=[(0,.42)]+[(np.interp(zz,[p[1] for p in i if p[0]>0],[p[0] for p in i if p[0]>0])-.03,zz) for zz in np.linspace(.45,9.8,80)]+[(0,9.8)]
    b=lathe('mlk',prof,attrmat('mk',.95,trans=.6,edge=.55),128,loc=loc); p=verts(b); paint(b,np.array(C['milk'])*(.86+.22*sm(0,9,p[:,2]))[:,None])
    c=lathe('foil',fillet([(1.92,12.5),(1.95,13.3,.2),(1.5,13.75,.2),(0,13.7)],.2,5),principled('foil',(.62,.30,.10),rough=.28,metal=1),64,loc=loc)
    for q in (a,b,c): q.scale=(s,)*3
def book(x0,y0,z0,w,d,h,ang,col):
    e=bpy.data.objects.new('bk',None); link(e); m=principled('cloth',col,rough=.75,bump=.15,bscale=6); pg=principled('pages',(.85,.62,.38),rough=.8); P=[box('b',-w/2,w/2,-d/2,d/2,0,.28,m,bevel=.08),box('b',-w/2,w/2,-d/2,d/2,h-.28,h,m,bevel=.08),box('p',-w/2+.35,w/2-.35,-d/2+.35,d/2-.1,.28,h-.28,pg),box('sp',-w/2,w/2,-d/2,-d/2+.30,.05,h-.05,m,bevel=.10)]
    for i in range(3): P.append(box('bd',-w/2+1.2+i*.5,-w/2+1.4+i*.5,-d/2-.03,-d/2+.1,.06,h-.06,principled('gilt',(.9,.48,.12),rough=.3,metal=1)))
    for p in P: p.parent=e
    e.location=(x0,y0,z0); e.rotation_euler=(0,0,ang)
def page(k):
    reset()
    if k=='pantry':
        ledge(11.2,25,30,k=.70,far=7); jar((4.2,.5,0),3.5,9.6,.74,'beans','cork'); bottle((11.3,1.6,0),1.05); jar((17.6,-.4,0),2.8,6.2,.66,'sugar','cork')
        for x,y,r in ((-.4,-3.2,.4),(1.0,-4.6,2.1),(-2.9,-4.0,1.2),(9.6,-4.6,.2)): bean((x,y,.36),(0,.1,r),.78,beanmat())
        area((-24,-10,26),(6,0,5),6,14,(1,.55,.24),900,80); area((-4,-40,24),(9,0,4),8,8,(1,.62,.32),6000,50); camera((0,-66,15),(0,3,8.6),lens=37,shift=(-.004,0))
    if k=='learn':
        ledge(12.5,25,30,k=.85,far=9); book(10.6,1.4,0,17,10.5,2.5,math.radians(4),(.20,.050,.016)); book(10.2,1.2,2.5,14.6,9.6,2.0,math.radians(174),(.36,.11,.030)); moka((9.6,1.4,4.5),turn=math.radians(-10),scale=.90)
        area((-24,-10,26),(8,0,8),6,14,(1,.55,.24),1500,80); area((-8,-40,16),(10,0,3),8,8,(1,.62,.32),2600,60); camera((0,-66,15),(0,3,8.6),lens=36,shift=(-.004,0))
    if k=='level':
        table=principled('table',(.20,.10,.05),rough=.32,bump=.04,bscale=.5); box('wall',-140,140,15,20,-60,160,principled('wall',(.30,.145,.07),rough=.95,bump=.3,bscale=.22)); box('table',-140,140,-90,15,-9,0,table)
        pot(level=.72,door=13); point((0,11.5,12),(1,.38,.085),7000,2.5); point((0,11.5,3),(1,.28,.045),2600,2)
        # light falls out of the open door onto the table
        l=bpy.data.lights.new('d','SPOT'); l.energy=26000; l.color=(1,.56,.22); l.spot_size=math.radians(58); l.spot_blend=.35; l.shadow_soft_size=.15; o=link(bpy.data.objects.new('d',l)); o.location=(0,-3.6,2.9); o.rotation_euler=(Vector((0,-13,-1.5))-Vector(o.location)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
        area((-30,5,16),(0,0,10),2.5,30,(1,.50,.20),5200,60); area((30,5,18),(0,0,10),2.5,30,(1,.42,.14),4200,60)
        area((-34,-4,4),(0,0,3),2.5,10,(1,.50,.20),700,60); area((34,-4,4),(0,0,3),2.5,10,(1,.42,.14),550,60); camera((0,-80,17),(0,0,9.0),lens=46,shift=(0,.0))
    rnd('page-'+k,390,300)
# ---------- pantry stamps, 56 pt: one thing, a dark shape with one bright edge, or a bright thing on ember
def ing(k):
    reset(); table=principled('table',(.22,.11,.05),rough=.4,bump=.04,bscale=.5); box('table',-60,60,-40,18,-4,0,table)
    bright=k in('milk','sugar','ice','cream','condensed','scale','flask','thermo'); r=face('room',[(-60,-20),(-60,90),(60,90),(60,-20)],40,glow('room',None,1.9,ramp=dramp(44,.09 if k in('sugar','cream') else .20 if bright else .34))); r.visible_shadow=False
    sun((8,60,30),(0,0,0),(1,.60,.27),8,ang=2.4); L=10; Z=4.2; CX=0; rn=random.Random(2)
    if k=='beans':
        m=beanmat()
        m=principled('bean',(.27,.092,.030),rough=.36,coat=.35)
        for (x,y,z,a,rx,s) in ((-1.75,.2,2.35,1.15,1.05,2.45),(1.95,.5,1.95,-.62,1.10,2.45),(.35,-2.6,1.05,.12,.72,1.9)):
            from mathutils import Matrix
            o=bean((x,y,z),(0,0,0),s,m); o.rotation_euler=(Matrix.Rotation(rx,3,'X')@Matrix.Rotation(a,3,'Z')).to_euler()
        Z=2.2; L=9.8
    if k=='ground':
        m=principled('gr',(.13,.042,.014),rough=.85,bump=.9,bscale=5); d=dome(4.3,.0,4.0,attrmat('g',.35,trans=.1,edge=0),lambda p:np.array([.15,.042,.012])*(1+.55*noi(p,1.7,2,2))[:,None],rough=.22,seed=3); q=verts(d); r=np.hypot(q[:,0],q[:,1])/4.3; q[:,2]=4.3*np.clip(1-r**1.25,0,1)+.12*noi(q,1.3,3,1)*(1-r)+.05*noi(q,3.2,2,5); d.data.vertices.foreach_set('co',q.ravel()); 
        for i in range(60): a=rn.random()*6.28; rr=rn.uniform(4.0,5.4); s=rn.uniform(.06,.16); box('c',0,s,0,s,0,s,m).location=(rr*math.cos(a),rr*math.sin(a),0)
        st=m_steel(); 
        q=lathe('bowl',[(1.5*math.sin(t),-1.5*math.cos(t)*.55) for t in np.linspace(0,math.pi/2,14)]+[(1.36*math.sin(t),-1.36*math.cos(t)*.55+.0) for t in np.linspace(math.pi/2,0,14)],st,48); q.location=(1.7,-1.6,3.3); q.rotation_euler=(.55,.45,0); tube('hn',[(2.9,-1.6,3.0),(4.4,-1.2,4.4),(6.4,-.8,6.4)],.24,st,flat=1.6); Z=2.9; L=10.5
    if k=='instant': jar((0,0,0),3.4,7.4,.72,'instant','metal'); Z=4.0; L=10.6
    if k=='milk': bottle((0,0,0),.92); Z=6.0; L=14.6
    if k=='sugar':
        m=principled('sg',(1,.86,.66),rough=.6,bump=.55,bscale=6,emit=(1,.74,.45),est=.85)
        area((-14,-20,12),(0,0,3),4,4,(1,.75,.5),700,90)
        for x,y,z,t in ((-1.75,0,0,.18),(1.65,.2,0,-.25),(-.1,.1,2.6,.42)): o=box('cu',-1.3,1.3,-1.3,1.3,0,2.6,m,bevel=.16); o.location=(x,y,z); o.rotation_euler=(0,0,t)
        Z=2.6; L=8.6
    if k=='cocoa':
        m=principled('ch',(.22,.070,.025),rough=.30,coat=.4); e=bpy.data.objects.new('b',None); link(e)
        for i in range(3):
            for j in range(4):
                if (i,j)==(2,3): continue
                o=mesh('sq',[(a*x,b_,c*z) for b_,a,c in ((-.9,.72,.72),(0,1,1)) for x,z in ((-1.12,-.92),(1.12,-.92),(1.12,.92),(-1.12,.92))],[(0,1,2,3),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m); recalc(o); bv=o.modifiers.new('b','BEVEL'); bv.width=.1; bv.segments=3; o.location=((i-1)*2.28,0,1.0+j*1.88); o.parent=e
        o=box('bk',-3.42,3.42,0,.45,.05,5.72,m,bevel=.1); o.parent=e; o=box('bk',-3.42,1.14,0,.45,5.7,7.6,m,bevel=.1); o.parent=e; e.rotation_euler=(math.radians(-9),math.radians(9),math.radians(-20)); e.location=(0,0,.1)
        d=dome(2.6,0,1.1,attrmat('g',.4,trans=.1,edge=0),lambda p:np.array([.62,.18,.045])*(1+.3*noi(p,1.7,2,2))[:,None],rough=.2,seed=3); d.location=(2.6,-2.8,0); Z=3.9; L=11
        area((-14,-24,16),(0,0,4),4,4,(1,.6,.3),1500,70)
    if k=='ice':
        m=icemat(); icecube((-1.8,.2,1.6),(0,0,.3),3.2,m); icecube((1.9,.5,1.6),(0,0,-.35),3.2,m); icecube((.1,.2,4.7),(.0,.12,.7),3.1,m); Z=3.1; L=9.6
    if k=='condensed':
        st=m_steel(.30); lathe('can',fillet([(0,0),(3.0,0,.1),(3.12,.18,.1),(3.0,.4,.1),(3.0,6.6,.1),(3.14,6.8,.1),(3.0,7.0,.05),(2.86,7.0,.05),(2.86,6.5,.1),(0,6.5)],.1,4),st,96); 
        lb=lathe('lab',[(3.03,.9),(3.03,6.1)],principled('lab',(.42,.10,.022),rough=.5,emit=(.6,.13,.02),est=.25),96); lathe('band',[(3.05,2.6),(3.05,4.4)],m_cream(.35),96)
        o=lathe('lid',fillet([(0,0),(2.8,0,.05),(2.9,.12,.05),(2.8,.16,.03),(0,.12)],.05,3),st,72); o.location=(.0,2.7,7.0); o.rotation_euler=(math.radians(52),math.radians(10),0); o.location=(.3,2.0,9.1)
        cm=m_cream(.55,.15); lathe('mk',[(0,6.75),(2.84,6.75)],cm,64); a0=math.radians(-118)
        pts=[(2.5*math.cos(a0),2.5*math.sin(a0),6.85),(3.05*math.cos(a0),3.05*math.sin(a0),7.1),(3.25*math.cos(a0),3.25*math.sin(a0),6.4),(3.2*math.cos(a0),3.2*math.sin(a0),4.4),(3.2*math.cos(a0),3.2*math.sin(a0),3.6)]; pp=np.array([np.interp(np.linspace(0,4,60),range(5),[p[i] for p in pts]) for i in range(3)]).T; tubemesh('dr',gaussian_filter(pp,(2,0)),[.40]*20+[.28]*26+[.28+.022*i for i in range(14)],cm,n=20); Z=5.8; L=14
    if k=='cinnamon':
        m=principled('cn',(.55,.19,.052),rough=.6,bump=.5,bscale=2.5)
        def stick(loc,rot,l=9):
            pr=[]
            for t in np.linspace(0,1,40): a=t*5.6*math.pi/2.2; r=.84-.46*t; pr.append((.55*math.cos(0)+r*math.cos(a+2.2),r*math.sin(a+2.2)))
            pr2=[(-x+1.1,y) for x,y in pr]; 
            for pp in (pr,pr2):
                v=[];f=[]
                for sx in (-l/2,l/2): v+=[(sx,x-.55,y) for x,y in pp]
                n=len(pp); f=[(i,i+1,n+i+1,n+i) for i in range(n-1)]; o=mesh('ck',v,f,m,True); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.17; o.location=loc; o.rotation_euler=rot
        stick((-1.15,.6,1.0),(0,0,1.02),8); stick((1.25,.4,1.0),(0,0,.86),8); stick((.25,.3,2.55),(0,0,.52),8.4); tube('tw',[(0,0,0)]*4,.01,m) if 0 else None; Z=1.9; L=9.6
    if k=='vanilla':
        g=principled('amb',(.50,.13,.02),rough=.05,trans=1,ior=1.45); lathe('bt',fillet([(0,0),(2.1,0,.4),(2.1,5.0,.9),(.95,6.1,.4),(.95,7.0)],.3,8)+fillet([(.8,7.0),(.8,6.1,.4),(1.92,4.95,.8),(1.92,.3,.3),(0,.3)],.3,8),g,96); fillm([(0,.33),(1.88,.33),(1.88,3.9),(0,3.9)],1.0,(.42,.09,.012))
        lathe('cap',fillet([(0,6.7),(1.15,6.7,.1),(1.15,8.1,.15),(.62,8.3,.1),(.62,8.7,.2),(.78,9.6,.5),(.45,10.8,.4),(0,10.9)],.2,6),m_dark(),48); lathe('lab',[(2.13,1.3),(2.13,4.3)],m_cream(.25),96); Z=5.0; L=12.6
    if k=='butterscotch':
        g=glassmat(); lathe('bt',fillet([(0,0),(2.5,0,.6),(2.5,6.4,1.2),(1.4,7.4,.4),(1.4,7.9)],.3,8)+fillet([(1.2,7.9),(1.2,7.4,.4),(2.3,6.3,1.1),(2.3,.3,.4),(0,.3)],.3,8),g,96); q=lathe('lq',[(0,.33),(2.26,.33),(2.26,5.9),(1.7,6.4),(0,6.4)],liquid('v',[(0,(.55,.11,.010)),(3,(.95,.27,.03)),(6.4,(1,.45,.08))],emit=1.1,edge=.6),64)
        lathe('noz',fillet([(0,7.7),(1.62,7.7,.1),(1.62,8.7,.2),(.8,9.1,.3),(.28,12.0,.1),(0,12.0)],.2,5),m_dark(),48); Z=5.7; L=13.6
    if k=='cookies':
        area((-16,-9,12),(1,-2,3),3,3,(1,.62,.32),1100,80); cookie((-.2,.2,.62),(0,0,.2),R=3.0); cookie((.25,.3,1.88),(0,0,.9),R=3.0); cookie((2.1,-2.2,2.9),(math.radians(70),0,math.radians(-30)),R=3.0); Z=2.9; L=10
    if k=='cream': c=swirl(4.2,.2,6.2,attrmat('cr',.55,trans=.4,rough=.55,edge=.35,gloss=.03),turns=3.0,seed=.4); creampaint(c,9,.13,48,C['foam'],C['groove']); lathe('dish',fillet([(0,0),(2.4,0,.2),(4.4,.9,.5),(4.4,1.05,.1),(2.4,.25,.3),(0,.25)],.2,5),m_iron(),96); Z=3.4; L=10.6
    if k=='kettle':
        iron=principled('iron',(.10,.055,.035),rough=.26,metal=.75,coat=.4); bk=m_dark(); lathe('body',fillet([(0,0),(4.2,0,.9),(4.7,2.4,3),(3.7,6.0,3),(1.9,7.0,.6),(1.9,7.2,.1),(0,7.3)],.5,10),iron,128); lathe('lid',fillet([(0,7.2),(2.1,7.2,.2),(2.0,7.6,.3),(.4,8.0,.3),(.35,8.3,.2),(.75,8.6,.3),(.6,9.2,.3),(0,9.25)],.3,6),bk,64)
        sp=tube('spout',[(-3.6,0,2.0),(-5.6,0,2.8),(-5.9,0,5.6),(-7.5,0,7.4)],.70,iron)
        for p,r in zip(sp.data.splines[0].points,(1.5,1.1,.8,.6)): p.radius=r
        Z=5.7; L=16.4; CX=-1.2; tube('hd',[(-3.0,0,6.0),(-3.9,0,9.3),(-2.6,0,12.0),(0,0,12.5),(2.6,0,12.0),(3.9,0,9.3),(3.0,0,6.0)],.38,bk,flat=1.4)
        area((-14,-24,16),(0,0,4),5,5,(1,.6,.3),500,90)
    if k=='scale':
        b=box('b',-5.2,5.2,-4.4,4.4,.2,1.3,m_iron(.25),bevel=.3); lathe('pl',fillet([(0,1.3),(4.0,1.3,.1),(4.1,1.7,.15),(0,1.75)],.1,4),m_steel(.22),96); box('dp',-1.9,1.9,-4.46,-4.40,.36,1.18,glow('dp',(1,.42,.08),1.5)); 
        cu=bpy.data.curves.new('tx','FONT'); cu.body='20 g'; cu.size=.80; cu.align_x='CENTER'; cu.align_y='CENTER'; tx=link(bpy.data.objects.new('tx',cu)); tx.location=(0,-4.48,.80); tx.rotation_euler=(math.pi/2,0,0); cu.materials.append(m_dark())
        drink('moka',(0,.3,1.45),turn=math.radians(-20),emit=1.3,scale=.92,extras=False); Z=3.0; L=11.8; area((-10,-26,16),(0,0,2),6,6,(1,.6,.3),420,90)
    if k=='thermo':
        st=m_steel(.22); g=principled('dial',(.95,.80,.58),rough=.5,emit=(1,.68,.36),est=.55); e=bpy.data.objects.new('t',None); link(e); P=[lathe('rim',fillet([(0,0),(2.9,0,.2),(2.9,.8,.2),(2.55,.8,.05),(2.55,.62)],.1,5),st,96),lathe('face',[(0,.62),(2.56,.62)],g,96),lathe('stem',[(0,-9.5),(.16,-9.2),(.2,-1),(.45,-.6),(.45,0),(0,0)],st,32)]
        dk=m_dark(.6)
        for i in range(11): a=math.radians(225-27*i); q=box('tk',1.95,2.35,-.055,.055,.64,.68,dk); q.rotation_euler=(0,0,a); P.append(q)
        q=mesh('nd',[(-.35,-.12,.72),(1.95,0,.72),(-.35,.12,.72)],[(0,1,2)],principled('nd',(.55,.07,.01),rough=.4,emit=(.7,.08,.01),est=.4)); q.rotation_euler=(0,0,math.radians(32)); P.append(q); P.append(lathe('hb',[(0,.80),(.28,.78),(.3,.64)],dk,24))
        for p in P: p.parent=e
        e.rotation_euler=(math.radians(64),0,0); e.location=(-.4,-1,7.2)
        # the probe leaves the dial from behind and stands in a small glass of milk
        P[2].hide_render=True; tube('st',[(-.4,.2,6.6),(-.2,.2,3.0),(.1,.2,.8)],.17,st)
        jarless=lathe('cup',sub(fillet([(0,0),(2.3,0,.4),(2.7,4.6)],.4,8)+fillet([(2.5,4.6),(2.1,.35,.4),(0,.35)],.4,8)),glassmat(),96); fillm([(0,.38),(2.08,.38),(2.36,3.4),(0,3.4)],.95,C['milk']); Z=5.0; L=12.6; area((-8,-26,18),(0,0,6),6,6,(1,.66,.36),420,90)
    if k=='flask':
        st=principled('bd',(.24,.085,.030),rough=.32,metal=.35,coat=.5); bk=m_dark(); s=m_steel(); lathe('b',fillet([(0,0),(2.5,0,.3),(2.5,9.2,.5),(1.9,10.1,.3),(1.9,10.5)],.3,8),st,96); lathe('r1',fillet([(2.52,.0),(2.6,.0,.05),(2.6,.9,.05),(2.52,.9)],.05,3),s,96); lathe('r2',fillet([(1.92,10.0),(2.1,10.0,.1),(2.1,10.5,.1),(1.92,10.5)],.05,3),s,96); lathe('cp',fillet([(0,10.5),(2.05,10.5,.1),(1.85,13.2,.35),(0,13.3)],.3,6),s,96)
        tube('hd',[(2.3,0,8.6),(4.5,0,8.9),(4.6,0,6.5),(4.4,0,3.4),(2.3,0,3.4)],.42,bk,flat=1.5); Z=6.4; L=15.2; area((-14,-22,18),(0,0,6),4,10,(1,.6,.3),700,90)
    if k=='blender':
        g=glassmat(); bk=m_iron(.3); lathe('bs',fillet([(0,0),(3.5,0,.3),(3.3,1.6,.6),(2.3,4.0,.4),(2.3,4.3,.1),(0,4.4)],.3,6),bk,64); lathe('kn',[(0,0),(.7,0),(.7,.4),(0,.45)],m_steel(),32,loc=(0,-3.25,1.6)).rotation_euler=(math.radians(80),0,0)
        lathe('jr',sub([(0,4.4),(2.2,4.4),(3.2,12.6),(3.0,12.6),(2.0,4.7),(0,4.7)]),g,96); fillm([(0,4.75),(1.98,4.75),(2.62,10),(0,10)],1.3,C['lait']); lathe('ld',fillet([(0,12.6),(3.35,12.6,.1),(3.3,13.4,.2),(1.3,13.6,.1),(1.2,14.5,.2),(0,14.5)],.1,4),m_dark(),64)
        tube('hd',[(3.0,0,11.6),(5.2,0,11.8),(5.1,0,9.0),(4.4,0,6.2),(2.4,0,6.2)],.36,g,flat=1.4); Z=7.0; L=17
    if k in('beans','ground','cinnamon'): area((-12,-24,16),(0,0,2),5,5,(1,.62,.32),1500 if k!='ground' else 700,90)
    area((-22,-8,20),(0,0,Z),3,14,(1,.52,.22),260,70); area((-10,-40,30),(0,0,Z),8,8,(1,.62,.34),300,70)
    camera((CX,-60,Z+4.5),(CX,0,Z),lens=24*60.2/L); rnd('ing-'+k,112*FI,112*FI)
FI=float(os.environ.get('FI','1'))
ING='beans ground instant milk sugar cocoa ice condensed cinnamon vanilla butterscotch cookies cream kettle scale thermo flask blender'.split()
if __name__=='__main__':
    for a in sys.argv[1:]:
        s,k=a.split(':')
        for kk in (ING if k=='all' else [k]):
            try: {'finish':finish,'page':page,'ing':ing}[s](kk)
            except Exception: import traceback; traceback.print_exc()
