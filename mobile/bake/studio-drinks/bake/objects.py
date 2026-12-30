from lib import *
OCT=[pi/8*0+2*pi*k/8 for k in range(8)]          # vertex 4 points to -x: the spout
def octring(r,z,spout=0,lift=0,rot=0):
    out=[]
    for k,a in enumerate(OCT):
        R=r+(spout if k==4 else 0); out.append((R*cos(a+rot),R*sin(a+rot),z+(lift if k==4 else 0)))
    return out
RZ=[(1.02,.43),(1.80,.585)]
def rin(z): t=(z-RZ[0][0])/(RZ[1][0]-RZ[0][0]); return RZ[0][1]+t*(RZ[1][1]-RZ[0][1])
def sp(z): t=max(0,min(1,(z-1.24)/(1.80-1.24))); return .30*t**1.35
def moka(lid=0,level=None,alu=None,loc=(0,0,0),rot=0,brew=False):
    alu=alu or aluminium(); bk=bakelite(); obs=[]; A=obs.append
    A(bevel(loft('base',[octring(.60,0),octring(.625,.015),octring(.625,.07),octring(.60,.10),octring(.475,.80)],alu),.014))
    A(lathe('collar',fillet([(.40,.79),(.505,.79),(.505,.845),(.488,.86),(.488,.875),(.505,.89),(.505,.945),(.40,.945)],.01),alu))
    v=lathe('valve',fillet([(.0,.07),(.035,.07),(.035,.03),(.062,.03),(.062,0),(0,0)],.008),pbr('brass','#C98A3A',.25,1)[0],48); v.rotation_euler=(pi/2,0,0); a=-pi/2+pi/8; v.location=(.52*cos(a),.52*sin(a),.42); v.rotation_euler=(pi/2,0,pi/8); A(v)
    o=[octring(.455,.94),octring(.455,1.0),octring(.475,1.03)]+[octring(.475+(z-1.03)/(1.76-1.03)*(.625-.475),z,sp(z)) for z in (1.24,1.36,1.48,1.60,1.70,1.76)]
    o+=[octring(.645,1.775,.31,.01),octring(.645,1.815,.315,.022),octring(.60,1.82,.305,.022)]
    i=[octring(rin(z),z,sp(z)*.96) for z in (1.76,1.70,1.60,1.48,1.36,1.24,1.03)]
    A(bevel(loft('top',o+i,alu),.012,3,18))
    if brew:
        A(lathe('col',fillet([(.13,1.02),(.085,1.12),(.062,1.55),(.062,1.60),(.05,1.625),(0,1.632)],.012),alu,64))
    if level is not None:
        m=coffee_top(level); A(mesh('pool',octring(rin(level)*1.0,level,sp(level)*.96)+[(0,0,level)],[(k,(k+1)%8,8) for k in range(8)],m,False))
        if brew:
            dk=pbr('stream','#6B2A0A',.06,IOR=1.4,**{'Subsurface_Weight':.5,'Subsurface_Scale':.05})[0]
            for s,a in ((1,-3.55),(-1,-.95)):
                d=(cos(a),sin(a)); q=lambda r,z:(r*d[0],r*d[1],z)
                A(tube('st',[q(.04,1.585),q(.09,1.60),q(.155,1.545),q(.20,1.44),q(.215,max(level-.03,1.05))],[.028,.034,.028,.022,.034],dk))
    # lid: hinge at the handle
    L=[octring(.64,0,.305,.012),octring(.65,.012,.31,.012),octring(.65,.035,.31,.012),octring(.60,.055,.27,.012),octring(.20,.215,.01,0),octring(.16,.225),octring(.0005,.23),octring(.0005,.20),octring(.15,.195),octring(.57,.03,.26,.01),octring(.60,0,.285,.012)]
    lo=bevel(loft('lid',L,alu,False,False,closed=True),.012,3,14)
    k=lathe('knob',fillet([(.0,.225),(.075,.225),(.055,.27),(.055,.30),(.115,.36),(.125,.44),(.10,.475),(0,.48)],.02),bk,8); bevel(k,.008,3,20)
    piv=bpy.data.objects.new('piv',None); link(piv); piv.location=(.665,0,1.83)
    for x in (lo,k): x.parent=piv; x.location=(-.665,0,0)
    piv.rotation_euler=(0,radians(lid),0); A(piv)
    h=lathe('hinge',fillet([(0,-.09),(.035,-.09),(.035,.09),(0,.09)],.006),alu,32); h.rotation_euler=(pi/2,0,0); h.location=(.69,0,1.835); A(h)
    # handle: one bent bar of bakelite
    path=[(.60,1.70,.11,.085),(.80,1.735,.10,.08),(1.06,1.75,.11,.085),(1.165,1.66,.12,.09),(1.13,1.38,.125,.09),(1.03,1.02,.115,.08),(1.00,.93,.10,.06)]
    P=[Vector((x,0,z)) for x,z,_,_ in path]; rings=[]
    for j,(x,z,w,t) in enumerate(path):
        T=((P[min(j+1,len(P)-1)]-P[max(j-1,0)])).normalized(); nn=Vector((-T.z,0,T.x)); 
        rings.append([tuple(P[j]+nn*(t*a)+Vector((0,w*b,0))) for a,b in ((1,.55),(1,-.55),(.45,-1),(-.45,-1),(-1,-.55),(-1,.55),(-.45,1),(.45,1))])
    hd=loft('handle',rings,bk,True,True,True); s=hd.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=3; A(hd)
    root=bpy.data.objects.new('moka',None); link(root)
    for x in obs:
        if not x.parent: x.parent=root
    root.location=loc; root.rotation_euler=(0,0,rot); return root
def coffee_top(level,pale=0):
    m,n,p=pbr('pool','#2A1008',.07); g=n('ShaderNodeTexCoord').outputs['Object']
    mp=n('ShaderNodeMapping',i={0:g}); mp.inputs['Location'].default_value=(3.1,1.7,0)
    a=n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':2.3,'Detail':7.,'Roughness':.55,'Distortion':1.9}).outputs[0]
    xyz=n('ShaderNodeSeparateXYZ',i={0:g}); r=n.math('SQRT',n.math('ADD',n.math('POWER',xyz.outputs[0],2.),n.math('POWER',xyz.outputs[1],2.)))
    f=n.math('ADD',a,n.math('MULTIPLY',n.math('SUBTRACT',r,.22),.62),True)
    n.set(p,'Base Color',n.ramp(f,[(.30,'#1E0803'),(.46,'#451807'),(.58,'#8A3F15'),(.70,'#C47334'),(.90,'#DF9A58')]))
    v=n('ShaderNodeTexVoronoi',i={'Vector':g,'Scale':34.}).outputs[0]; fo=n.ramp(f,[(.50,0.),(.66,1.)])
    n.set(p,'Normal',n('ShaderNodeBump',i={'Height':n.math('MULTIPLY',v,fo),'Strength':.35,'Distance':.02}).outputs[0])
    n.set(p,'Roughness',n.math('ADD',.05,n.math('MULTIPLY',fo,.3))); n.set(p,'Subsurface Weight',.15); n.set(p,'Subsurface Scale',.04)
    return m
def interp(prof,z):
    for (r0,z0),(r1,z1) in zip(prof,prof[1:]):
        if z0<=z<=z1 or z1<=z<=z0: return r0+(r1-r0)*((z-z0)/((z1-z0) or 1))
    return prof[-1][0]
def tumbler(R0=.30,R1=.40,H=.95,wall=.028,base=.10,g=None,handle=True,loc=(0,0,0),curve=.0):
    """thick based glass. returns inner radius function"""
    g=g or glass()
    prof=lambda t:R0+(R1-R0)*(t**.8 if curve==0 else (1-(1-t)**(1+curve)))
    zs=np.linspace(.05,1,14)
    out=[(0,.012),(R0*.72,.012),(R0*.80,0),(R0*.93,0),(prof(.03),.03)]+[(prof(t),t*H) for t in zs[:-1]]+[(prof(1),H-.012)]
    rim=[(prof(1)-wall*.28,H),(prof(1)-wall*.72,H),(prof(1)-wall,H-.012)]
    inn=[(prof(t)-wall,t*H) for t in zs[::-1][1:] if t*H>base+.07]+[(prof((base+.05)/H)-wall-.008,base+.05),(prof(base/H)-wall-.05,base+.008),(prof(base/H)*.5,base),(0,base)]
    rot=lathe('glass',out+rim+inn,g,160,off=loc)
    if handle:
        x=lambda z:prof(z/H)-wall*.45
        pts=[(x(H*.80),0,H*.80),(R1+.11,0,H*.845),(R1+.225,0,H*.72),(R1+.205,0,H*.50),(R1+.09,0,H*.315),(x(H*.30),0,H*.285)]
        tube('h',[(a+loc[0],b+loc[1],c+loc[2]) for a,b,c in pts],[.050,.036,.034,.034,.036,.050],g)
    return lambda z:prof(z/H)-wall+.006
def fill(rf,z0,z1,m,loc=(0,0,0),men=.012,dome=0,base=.10):
    zs=np.linspace(z0,z1,40); p=[(0,z0)]
    if z0<=base+.02: p+=[(rf(z0)*.5,z0-.003),(rf(z0)-.055,z0+.004)]; zs=zs[zs>z0+.05]
    p+=[(rf(z),z) for z in zs]
    if dome: p+=[(rf(z1)*cos(t)**.55,z1+dome*sin(t)) for t in np.linspace(0,pi/2,18)[1:]]
    else: p+=[(rf(z1)-.004,z1+men),(rf(z1)-.02,z1+men*.4),(rf(z1)-.05,z1),(rf(z1)*.5,z1),(0,z1)]
    return lathe('fill',p,m,128,off=loc)

import random
def bean(m,loc,rot,s=1.):
    U,V=48,32; vs=[];
    for j in range(V+1):
        t=pi*j/V
        for i in range(U):
            p=2*pi*i/U; x=cos(t); y=sin(t)*cos(p); z=sin(t)*sin(p)
            z=z*(.62 if z<0 else .42); yy=y-.10*sin(x*2.6); 
            if sin(p)>0: z-=.30*math.exp(-(yy/.10)**2)*(1-x*x)**.5
            vs.append((x*.62*s,y*.44*s,z*.62*s))
    fs=[(j*U+i,j*U+(i+1)%U,(j+1)*U+(i+1)%U,(j+1)*U+i) for j in range(V) for i in range(U)]
    o=mesh('bean',vs,fs,m); o.location=loc; o.rotation_euler=rot; return o
def beanmat():
    m,n,p=pbr('bean','#3A1809',.34,**{'Coat_Weight':.25,'Coat_Roughness':.25}); g=n('ShaderNodeTexCoord').outputs['Object']; oi=n('ShaderNodeObjectInfo').outputs['Random']
    no=n('ShaderNodeTexNoise',i={'Vector':g,'Scale':9.,'Detail':5.}).outputs[0]
    n.set(p,'Base Color',n.ramp(n.math('ADD',n.math('MULTIPLY',no,.7),n.math('MULTIPLY',oi,.35)),[(.2,'#200C05'),(.55,'#47200D'),(.9,'#6E3719')]))
    n.set(p,'Normal',n('ShaderNodeBump',i={'Height':no,'Strength':.25,'Distance':.05}).outputs[0]); return m
def heap(m,R,H,n=260,amp=.05,seed=1,loc=(0,0,0),p=1.2):
    from mathutils import noise
    V=[];F=[]
    for j in range(n):
        for i in range(n):
            x=(i/(n-1)*2-1)*R*1.25; y=(j/(n-1)*2-1)*R*1.25; r=math.hypot(x,y)/R; a=math.atan2(y,x)
            r*=1+.08*math.sin(3*a+seed)+.05*math.sin(7*a+2*seed); h=max(0,1-r)
            z=H*(1-(1-h)**p*1.0) if h>0 else -.02
            z=H*min(1,h**.82*1.02)+(amp*(noise.noise((x*16,y*16,seed))+.7*noise.noise((x*38,y*38,seed)))*min(1,h*6) if h>0 else -.02)
            V.append((x+loc[0],y+loc[1],z+loc[2]))
    for j in range(n-1):
        for i in range(n-1):
            f=(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i)
            if any(V[q][2]>loc[2]-.015 for q in f): F.append(f)
    return mesh('heap',V,F,m)
def box(m,size,loc,rot=(0,0,0),bv=.02,seg=4):
    x,y,z=[s/2 for s in size]; V=[(a,b,c) for a in(-x,x) for b in(-y,y) for c in(-z,z)]
    o=mesh('box',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); bevel(o,bv,seg,30); o.location=loc; o.rotation_euler=rot; return o
def grainy(col,rough=.7,scale=60.,bump=.5,sss=0,var=.0,col2=None):
    m,n,p=pbr('gr',col,rough); g=n('ShaderNodeTexCoord').outputs['Object']; v=n('ShaderNodeTexVoronoi',i={'Vector':g,'Scale':scale})
    n.set(p,'Normal',n('ShaderNodeBump',i={'Height':v.outputs[0],'Strength':bump,'Distance':.02}).outputs[0])
    if col2: n.set(p,'Base Color',n.ramp(n('ShaderNodeSeparateXYZ',i={0:v.outputs[1]}).outputs[0],[(0.,col),(1.,col2)]))
    if sss: n.set(p,'Subsurface Weight',sss); n.set(p,'Subsurface Radius',(1,.8,.6)); n.set(p,'Subsurface Scale',.08)
    return m
def ice(m,loc,rot,s=.24,seed=0):
    random.seed(seed); x=s/2; V=[(a*x*random.uniform(.86,1.1),b*x*random.uniform(.86,1.1),c*x*random.uniform(.86,1.1)) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    o=mesh('ice',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); bevel(o,s*.13,5,30); o.location=loc; o.rotation_euler=rot; return o
