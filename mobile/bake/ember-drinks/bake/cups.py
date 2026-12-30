"""The 14 drinks as real vessels. The body of each drink is painted per vertex in numpy (layers, plumes, sauce, crumbs, ice pressed
against the glass) and lit through by lib.liquid's shader; what stands above the rim is real geometry."""
from lib import *
import numpy as np, random
from scipy.ndimage import map_coordinates, gaussian_filter
from mathutils.bvhtree import BVHTree
_v=gaussian_filter(np.random.default_rng(3).standard_normal((64,64,64)),1.0,mode='wrap'); _v/=_v.std()
def noi(p,s,oct=3,off=0):
    p=np.asarray(p,float)*s+off; o=np.zeros(len(p)); a=1
    for i in range(oct): o+=a*map_coordinates(_v,((p*(2**i)*4+i*17.3)%64).T,order=1,mode='wrap'); a*=.5
    return o/1.3
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
C=dict(esp=(.115,.014,.003),long=(.25,.046,.007),crema=(.95,.42,.085),cmilk=(.80,.27,.055),mmilk=(.50,.135,.028),milk=(1.05,.86,.62),foam=(1.15,.98,.74),choc=(.045,.009,.004),
       cremina=(1,.52,.15),dalg=(.98,.43,.095),lait=(.74,.265,.052),butter=(1.0,.47,.12),dark=(.24,.052,.014),cook=(1.0,.68,.38),blk=(.045,.0050,.0012),blk2=(.075,.0095,.0018),gold=(1.10,.56,.150),pale=(1.0,.47,.135),tea=(.46,.122,.021),mmoc=(.56,.165,.033),chm=(.34,.080,.017),toffee=(.50,.10,.010),groove=(.62,.27,.075),ice=(1.0,.78,.50),coco=(.16,.035,.010))
# shape, width, height, layers bottom up (colour, share), fill
V={
 'moka':('cup',6.3,5.3,[('blk',.86),('gold',.14)],.80),
 'italian':('mug',6.2,6.2,[('blk',.66),('cremina',.34)],.93),
 'americano':('mug',7.5,9.6,[('blk2',.93),('gold',.07)],.90),
 'cappuccino':('cup',9.4,7.6,[('esp',.33),('cmilk',.33),('foam',.34)],.97),
 'latte':('mug',7.4,11.0,[('esp',.17),('pale',.66),('foam',.17)],.93),
 'flatwhite':('cup',8.7,6.5,[('esp',.40),('cmilk',.51),('foam',.09)],.90),
 'mocha':('mug',7.7,9.8,[('choc',.21),('esp',.16),('mmoc',.52),('foam',.11)],.93),
 'doodh':('belly',8.2,8.2,[('tea',.945),('foam',.055)],.91),
 'icedlatte':('glass',7.0,12.2,[('esp',.30),('cmilk',.18),('milk',.52)],.86),
 'icedmocha':('glass',7.0,12.2,[('choc',.28),('chm',.28),('mmoc',.11),('milk',.33)],.86),
 'dalgona':('glass',7.6,10.6,[('milk',.74),('dalg',.26)],.97),
 'fbutterscotch':('soda',7.7,12.0,[('butter',1)],.95),
 'fdarkchoc':('soda',7.7,12.0,[('dark',1)],.95),
 'fcookies':('soda',7.7,12.0,[('cook',1)],.95),
}
IDS=list(V); FR=('fbutterscotch','fdarkchoc','fcookies'); PALE=('cappuccino','latte','flatwhite','mocha','doodh','icedlatte','icedmocha','dalgona','italian')+FR
def attrmat(name,emit,trans=.7,rough=.35,edge=.8,gloss=.05,bump=0):
    m=mat(name); nt=m.node_tree; out=nt.nodes['Material Output']; nt.nodes.remove(nt.nodes['Principled BSDF']); L=nt.links.new
    a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='Col'; c=a.outputs['Color']
    if edge:
        lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
        p=nt.nodes.new('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=1.7; L(lw.outputs['Facing'],p.inputs[0])
        g=nt.nodes.new('ShaderNodeGamma'); L(c,g.inputs[0]); k=nt.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY_ADD'; k.inputs[1].default_value=edge*2.2; k.inputs[2].default_value=1; L(p.outputs[0],k.inputs[0]); L(k.outputs[0],g.inputs[1])
        hs=nt.nodes.new('ShaderNodeHueSaturation'); vv=nt.nodes.new('ShaderNodeMath'); vv.operation='MULTIPLY_ADD'; vv.inputs[1].default_value=-edge*.75; vv.inputs[2].default_value=1; L(p.outputs[0],vv.inputs[0]); L(vv.outputs[0],hs.inputs['Value']); L(g.outputs[0],hs.inputs['Color']); c=hs.outputs[0]
    tr=nt.nodes.new('ShaderNodeBsdfTranslucent'); df=nt.nodes.new('ShaderNodeBsdfDiffuse'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value=emit
    gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=rough; gl.inputs[0].default_value=(1,.85,.7,1)
    for n in (tr,df,em): L(c,n.inputs[0])
    x=nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value=trans; L(df.outputs[0],x.inputs[1]); L(tr.outputs[0],x.inputs[2])
    g=nt.nodes.new('ShaderNodeMixShader'); g.inputs[0].default_value=gloss; L(x.outputs[0],g.inputs[1]); L(gl.outputs[0],g.inputs[2])
    ad=nt.nodes.new('ShaderNodeAddShader'); L(g.outputs[0],ad.inputs[0]); L(em.outputs[0],ad.inputs[1]); L(ad.outputs[0],out.inputs[0])
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=5; tc=nt.nodes.new('ShaderNodeTexCoord'); L(tc.outputs['Object'],n.inputs['Vector'])
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.15; L(n.outputs[0],b.inputs['Height'])
        for s in (tr,df,gl): L(b.outputs[0],s.inputs['Normal'])
    return m
def paint(o,col):
    a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); col=np.clip(col,0,4); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype(np.float32).ravel())
def verts(o): v=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',v); return v.reshape(-1,3)
def resample(p,n):
    p=np.array(p,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; s=np.linspace(0,d[-1],n); return np.c_[np.interp(s,d,p[:,0]),np.interp(s,d,p[:,1])]
def profile(shape,W,H):
    """outer, inner polylines as (r,z), foot to rim"""
    R=W/2; t=.22
    if shape=='cup':
        b=R*.60; o=[(0,0),(b-.1,0,.25),(b+(R-b)*.36,H*.20,1.7),(R,H)]; i=[(0,.55),(b-t-.1,.55,.4),(b+(R-b)*.36-t,H*.22,1.7),(R-t,H)]
    elif shape=='belly':
        o=[(0,0),(R*.58,0,.3),(R*.98,H*.20,2.6),(R*1.0,H)]; i=[(0,.55),(R*.56-t,.55,.5),(R*.97-t,H*.22,2.5),(R*1.0-t,H)]
    elif shape=='soda':  # a tall frappe glass: heavy foot, waist, open rim
        o=[(0,0),(R*.74,0,.2),(R*.74,.55,.3),(R*.60,1.5,.9),(R*.82,H*.5,5),(R*1.02,H)]; i=[(0,1.7),(R*.52-t*.2,1.75,.7),(R*.82-t,H*.5,5),(R*1.02-t,H)]
    else:
        b=R*(.78 if shape=='glass' else .76); f=1.0 if shape=='glass' else .6; o=[(0,0),(b,0,.35),(R,H)]; i=[(0,f),(b-t,f,.5),(R-t,H)]
    return fillet(o,.4,12),fillet(i,.4,12)
ICE=None
def icemat():
    """Cloudy ice: glass skin, a pale heart that holds the light."""
    m=mat('ice'); nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(1,.93,.82,1); b.inputs['Roughness'].default_value=.06; b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.31
    L=nt.links.new; em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(1,.62,.27,1)
    lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.9; L(tc.outputs['Object'],n.inputs[0])
    k=nt.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY_ADD'; k.inputs[1].default_value=-.55; k.inputs[2].default_value=.62; L(lw.outputs['Facing'],k.inputs[0]); q=nt.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; L(k.outputs[0],q.inputs[0]); L(n.outputs[0],q.inputs[1]); L(q.outputs[0],em.inputs[1])
    ad=nt.nodes.new('ShaderNodeAddShader'); L(b.outputs[0],ad.inputs[0]); L(em.outputs[0],ad.inputs[1]); L(ad.outputs[0],nt.nodes['Material Output'].inputs[0]); return m
def icecube(loc,rot,s,m):
    h=s/2; o=mesh('ice',[(x*h,y*h,z*h) for x in(-1,1) for y in(-1,1) for z in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); recalc(o)
    b=o.modifiers.new('b','BEVEL'); b.width=s*.13; b.segments=5; o.data.polygons.foreach_set('use_smooth',[True]*6); o.location=loc; o.rotation_euler=rot; return o
def boxsdf(p,loc,rot,s):
    from mathutils import Euler
    M=np.array(Euler(rot).to_matrix()); q=np.abs((p-np.array(loc))@M)-(s/2-s*.14); return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-s*.14
def tubemesh(name,pts,rad,m,lobes=0,amp=0,n=48,phase=0):
    """A swept tube with its own radius at every point and an optional star section, as from a piping bag."""
    P=np.array(pts,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; up=np.array([0,0,1.]); v=[];f=[]
    for k,(p,t,r) in enumerate(zip(P,T,rad)):
        a=np.cross(t,up); a=a/max(1e-6,np.linalg.norm(a)) if np.linalg.norm(a)>1e-3 else np.array([1.,0,0]); b=np.cross(a,t)
        for j in range(n):
            u=2*math.pi*j/n; q=r*(1+amp*(abs(math.cos(lobes*u/2+phase+k*.012))*2-1) if lobes else 1); v.append(tuple(p+a*q*math.cos(u)+b*q*math.sin(u)))
    N=len(P)
    for k in range(N-1):
        for j in range(n): f.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
    f.append(tuple(range(n))[::-1]); f.append(tuple((N-1)*n+j for j in range(n))); o=mesh(name,v,f,m,True); recalc(o); return o
def swirl(R,z,h,m,turns=2.6,lobes=9,amp=.13,fat=1.0,seed=0):
    N=int(turns*70); P=[];r=[]
    for i in range(N):
        t=i/(N-1); a=2*math.pi*turns*t+seed; rp=(R*.60)*(1-t)**.72; P.append((rp*math.cos(a),rp*math.sin(a),z+h*(t**1.12)*.92)); r.append(R*.46*fat*(1-t)**.52+.03)
    # the tip is pulled up as the nozzle leaves
    P.append((P[-1][0]*.4,P[-1][1]*.4,z+h)); r.append(.02); return tubemesh('cream',P,r,m,lobes,amp)
def creampaint(o,lobes,amp,n,base,deep,extra=None):
    q=verts(o); N=len(q)//n; j=np.arange(len(q))%n; k=np.arange(len(q))//n; u=2*np.pi*j/n; c=np.abs(np.cos(lobes*u/2+k*.012))
    a=sm(.55,0,c)*.75; z=q[:,2]; r=np.hypot(q[:,0],q[:,1]); ce=np.array([q[i*n:(i+1)*n].mean(0) for i in range(N)]); low=(z-ce[k,2]); w=np.array([np.ptp(q[i*n:(i+1)*n,2])/2+1e-3 for i in range(N)]); a=np.clip(a+.55*sm(.1,-.9,low/w[k]),0,.9)
    col=np.array(base)*(1-a[:,None])+np.array(deep)*a[:,None]
    if extra: col=extra(q,col)
    paint(o,col); return o
def drop(o,xy,lift=0):
    """height and normal of an object under each (x,y)"""
    bpy.context.view_layer.update(); V_=[v.co.copy() for v in o.data.vertices]; b=BVHTree.FromPolygons(V_,[tuple(p.vertices) for p in o.data.polygons]); out=[]
    for x,y in xy:
        h=b.ray_cast(Vector((x,y,60)),Vector((0,0,-1)))
        out.append((h[0]+Vector((0,0,lift)),h[1]) if h[0] else (None,None))
    return out
def dome(R,z,h,m,col,seed=0,rough=.10,n=160,rings=40,edge=.0,peaks=0):
    prof=[]; v=[];f=[]
    for k in range(rings+1):
        u=k/rings
        for j in range(n):
            a=2*math.pi*j/n; r=R*u; v.append((r*math.cos(a),r*math.sin(a),z+h*(1-u**2.6)))
    p=np.array(v); w=(1-(np.hypot(p[:,0],p[:,1])/R)**4); q=noi(p*[1,1,0],.22,3,seed); p[:,2]+=rough*q*w
    if peaks: s=np.sin(2.4*np.hypot(p[:,0]+.4*q,p[:,1])*1.0-1.0*np.arctan2(p[:,1],p[:,0])+q*1.2); p[:,2]+=peaks*s*w
    for k in range(rings):
        for j in range(n): f.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
    o=mesh('dome',[tuple(x) for x in p],f,m,True); recalc(o); paint(o,col(p) if callable(col) else np.tile(col,(len(p),1))); return o
def dust(p,base,dc,seed=5,R=3.4,dens=.0,k=6,cx=0,cy=0):
    """cocoa through a sieve: thick in the middle, specks at the edge"""
    r=np.hypot(p[:,0]-cx,p[:,1]-cy)/R; n=noi(p*[1,1,0],k*.34,2,seed); a=sm(-.25,.55,n+dens+1.1*(1-r*1.55))[:,None]*.92; return np.array(base)*(1-a)+np.array(dc)*a
def straw(z0,z1,m,x0=.2,x1=2.9,y=.9,r=.34): return tube('straw',[(x0,y,z0),(x0+(x1-x0)*.5,y,(z0+z1)/2),(x1,y,z1)],r,m)
def cookie(loc,rot,R=2.3,k=1):
    w=principled('wafer',(.15,.048,.018),rough=.42,bump=.25,bscale=3); c=principled('fill',(1,.78,.5),rough=.6,emit=(1,.72,.42),est=.55); e=bpy.data.objects.new('ck',None); link(e); P=[]
    for s in (-1,1):
        a,b=.21*s,.60*s; P.append(lathe('w',[(0,a),(R-.1,a),(R,a+.08*s),(R,b-.10*s),(R-.12,b),(R*.80,b),(R*.77,b-.13*s),(R*.70,b-.13*s),(R*.67,b),(0,b)],w,72))
        for i in range(24):
            t=2*math.pi*i/24; q=box('t',R*.84,R*.965,-.10,.10,min(b,b+.07*s),max(b,b+.07*s),w); q.rotation_euler=(0,0,t); P.append(q)
        for i in range(8):
            t=2*math.pi*i/8; q=lathe('n',[(0,b+.12*s),(.20,b+.08*s),(.28,b-.02*s)],w,16); q.location=(R*.40*math.cos(t),R*.40*math.sin(t),0); P.append(q)
        q=lathe('n',[(0,b+.13*s),(.30,b+.09*s),(.40,b-.02*s)],w,20); P.append(q)
    P.append(lathe('f',[(0,-.24),(R*.93,-.24),(R*.97,0),(R*.93,.24),(0,.24)],c,72))
    for p in P: p.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(k,)*3; return e
def crumbs(o,n,R,rn,m,size=(.10,.32),bias=1):
    xy=[(R*math.sqrt(rn.random())**bias*math.cos(a),0) for a in [0]] ; xy=[]; 
    for i in range(n): a=rn.uniform(0,2*math.pi); r=R*rn.random()**(.5*bias); xy.append((r*math.cos(a),r*math.sin(a)))
    P=[]
    for (h,nn) in drop(o,xy):
        if h is None: continue
        s=rn.uniform(*size); v=[(rn.uniform(.6,1.1)*s*x,rn.uniform(.6,1.1)*s*y,rn.uniform(.5,.9)*s*z) for x,y,z in ((1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1),(0,0,-1),(.7,.7,.4),(-.7,.6,-.4))]
        import bmesh; bm=bmesh.new(); [bm.verts.new(q) for q in v]; bmesh.ops.convex_hull(bm,input=bm.verts); me=bpy.data.meshes.new('cr'); bm.to_mesh(me); bm.free(); q=link(bpy.data.objects.new('cr',me)); me.materials.append(m); q.location=h+nn*s*.3; q.rotation_euler=(rn.random()*6,rn.random()*6,rn.random()*6); P.append(q)
    return P
def shave(c,P,n,R,rn):
    ch=principled('shave',(.050,.016,.008),rough=.35,coat=.3); xy=[]
    for i in range(n): a=rn.uniform(0,6.283); r=R*rn.random()**.6; xy.append((r*math.cos(a),r*math.sin(a)))
    for h,nn in drop(c,xy):
        if h is None: continue
        l=rn.uniform(.35,.75); k=rn.uniform(.5,1.4); pts=[(l*math.sin(k*s)/k,0,l*(1-math.cos(k*s))/k*.6) for s in np.linspace(-1,1,9)]; g=tubemesh('sh',pts,[.05+.10*(1-s*s) for s in np.linspace(-1,1,9)],ch,n=8); g.scale=(1,1.9,.6); g.location=h+nn*.04; q_=nn.to_track_quat('Z','Y').to_euler(); g.rotation_euler=(q_.x,q_.y,rn.random()*6.28); P.append(g)
def broken(loc,rot,R,cuts):
    """a piece of the cookie: cuts are (point, normal), the side the normal points to is gone"""
    import bmesh; e=cookie((0,0,0),(0,0,0),R=R); bpy.context.view_layer.update()
    for q in [o for o in bpy.data.objects if o.parent==e]:
        b=bmesh.new(); b.from_mesh(q.data); b.transform(q.matrix_local); 
        for co,no in cuts:
            r=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=co,plane_no=no,clear_outer=True); ed=[g for g in r['geom_cut'] if isinstance(g,bmesh.types.BMEdge)]
            if ed: bmesh.ops.holes_fill(b,edges=ed,sides=0)
        q.location=(0,0,0); q.rotation_euler=(0,0,0); b.to_mesh(q.data); b.free()
    e.location=loc; e.rotation_euler=rot; return e
def drink(kind,loc=(0,0,0),turn=0,scale=1,emit=1.3,handle=True,straw_=True,glass=True,extras=True):
    shape,W,H,lay,fill=V[kind]; R=W/2; e=bpy.data.objects.new('dr_'+kind,None); link(e); P=[]; gm=glassmat(); rn=random.Random(IDS.index(kind)+4)
    fo,fi=profile(shape,W,H); ro,ri=fo[-1][0],fi[-1][0]
    if glass: P.append(lathe('glass',fo+[(ro-.03,H+.10),((ro+ri)/2,H+.14),(ri+.03,H+.10)]+fi[::-1],gm,160))
    zi=fi[0][1]; lv=zi+(H-zi)*fill; inner=lambda z:np.interp(z,[p[1] for p in fi if p[0]>0],[p[0] for p in fi if p[0]>0])
    # --- body: dense lathe painted in numpy
    wall=[(r-.03,max(z,zi)) for r,z in fi if 0<r and z<lv]; top=float(inner(lv))-.03
    wall=resample([(0,zi+.01)]+wall+[(top,lv)],190); cap=[(top-.12,lv+.02),(top-.5,lv-.02),(top*.5,lv-.03),(0,lv-.03)]; prof=[tuple(p) for p in wall]+cap; prof[0]=(0,zi+.01)
    lm=attrmat('l_'+kind,emit,trans=.75); o=lathe('liq',prof,lm,320); p=verts(o); L=lv-zi; iced=kind in('icedlatte','icedmocha','dalgona')
    zz=p[:,2]+ (noi(p*[1,1,.5],.16,3,2)*L*.030 + (noi(p*[1,1,.35],.10,4,9)*L*.045 if iced else 0)); u=np.clip((zz-zi)/L,0,1); u=np.where(p[:,2]>lv-.06,1,u)
    tot=sum(s for _,s in lay); z=0; st=[]; cs=[]
    for i,(c,s) in enumerate(lay):
        s/=tot; a,b=z,z+s; k=min(.05 if not iced else .035,s*.42); st+=[a+(k if i else 0),b-(k if i<len(lay)-1 else 0)]; cs+=[C[c]]*2; z=b
    cs=np.array(cs); col=np.stack([np.interp(u,st,cs[:,i]) for i in range(3)],-1); th=np.arctan2(p[:,1],p[:,0]); mixc=lambda col,c,a:col*(1-a[:,None])+np.array(c)*a[:,None]
    if kind in('moka','italian','americano'): col*= (1+2.4*sm(.42,0,u)**1.4)[:,None]   # light pools at the foot of a black coffee
    if kind=='doodh': col*=(1.0+.12*sm(.6,0,u))[:,None]
    if kind=='italian': col=mixc(col,C['crema'],.55*sm(-.2,.8,noi(p,.35,3,4))*sm(.60,.68,u))
    if 0: col=mixc(col,C['esp'],.35*sm(-.3,1,noi(p*[1,1,.4],.12,3,1)))
    drips=[]
    if kind in('icedmocha','fdarkchoc'):  # chocolate coffee drawn up into the milk; ripples of cocoa in the frappe
        q=np.stack([p[:,0],p[:,1],p[:,2]*.42],-1); d=np.stack([noi(q,.11,3,3),noi(q,.11,3,23),noi(q,.11,3,43)],-1); w=noi(q+d*1.7,.13,3,5)
        if kind=='icedmocha': col=mixc(col,C['chm'],.92*sm(.25,.75,w)*sm(.99,.62,u)*sm(.30,.5,u)); 
        else: col=mixc(col,C['choc'],.80*np.exp(-((w-.3)/.24)**2)); col=mixc(col,(.42,.105,.024),.6*sm(.7,1.5,w))
    if kind=='fbutterscotch': drips=[(-2.5,.80,.17),(-2.02,.46,.20),(-1.50,.90,.15),(-1.05,.58,.20),(-.55,.80,.17),(-3.0,.5,.2),(.3,.7,.3),(1.2,.6,.3),(2.1,.8,.3)]; dc=C['toffee']
    for a0,ln,w in drips:
        d=np.angle(np.exp(1j*(th-a0-.10*np.sin(p[:,2]*.9+a0*5)-.05*np.sin(p[:,2]*2.3+a0)))); s=(lv-p[:,2])/L; ww=w*(.55+.45*sm(ln*.55,0,s)); ww=np.where(s>ln-.09,np.maximum(ww,w*.9)*np.sqrt(np.clip(1-((s-(ln-.05))/.05)**2,0,1)),ww); col=mixc(col,dc,sm(1.12,.86,np.abs(d)/np.maximum(ww,1e-4))*(s<ln+.02))
    if drips: col=mixc(col,dc,sm(.055,.03,(lv-p[:,2])/L+.02*noi(p,.4,2,3)) if kind in FR else 0*u)
    if kind=='fcookies':
        a=np.zeros(len(p))
        for i in range(150):
            t=rn.uniform(-math.pi,math.pi); z=rn.uniform(zi+.3,lv-.2); r=float(inner(z)); q=np.array([r*math.cos(t),r*math.sin(t),z]); s=rn.choice([.10,.14,.2,.26,.36]); d=np.linalg.norm((p-q)*[1,1,rn.uniform(.8,1.7)],axis=1)*(1+.28*noi(p,1.4,1,i)); a=np.maximum(a,sm(s*1.12,s*.86,d))
        col=mixc(col,(.040,.012,.006),a*.95)
    ices=[]
    if iced:
        s=2.55 if kind!='dalgona' else 2.6; k=ri-1.25
        ices=[((-k*.62,-k*.62,lv-.55),(.35,.25,.3),s),((k*.70,-k*.55,lv-1.0),(.2,-.45,.9),s),((-.2,-k*.95,lv-3.1),(.55,.3,.2),s),((k*.8,-k*.4,lv-4.3),(.3,.7,1.2),s*.95),((-k*.85,-k*.45,lv-4.9),(.8,.1,.5),s*.95),((.3,k*.7,lv-.4),(.2,.3,.6),s)]
        if kind=='dalgona': ices=[(a[:2]+(a[2]-3.0+0*i,),b,c) for i,(a,b,c) in enumerate(ices[:5])]
        for a,b,c in ices:
            d=boxsdf(p,a,b,c); inn=sm(.03,-.10,d); rim=np.exp(-((d+.16)/.17)**2)
            heart=np.clip(.30+.16*noi(p,.5,3,a[0]),0,1)*sm(0,-1.0,d)+.34
            pale=col.mean(1)>.45; tc=np.where(pale[:,None],np.array([.86,.50,.20]),np.array(C['ice'])*.62); aa=inn*np.where(pale,.52*(1-heart*.55),heart*.95); col=col*(1-aa[:,None])+tc*aa[:,None]; col=col*(1+(np.where(pale,-.32,.9)*rim*inn)[:,None])+(np.where(pale,0,.10)*rim*inn)[:,None]*np.array([1,.6,.28])
    paint(o,col); P.append(o)
    # --- above the rim
    if extras:
        im=icemat() if iced else None
        if kind in('icedlatte','icedmocha'):
            for a,b,c in (ices[0],ices[1],ices[5]): P.append(icecube((a[0]*.92,a[1]*.92,a[2]+.75),b,c*.98,im))
        cm=lambda n,k=1.0,bump=.0: attrmat(n,emit*k,trans=.45,rough=.55,edge=.45,gloss=.03,bump=bump)
        if kind=='cappuccino': P.append(dome(ri-.04,lv-.02,1.25,cm('fo',.62,.25),lambda q:dust(q,np.array(C['foam']),C['coco'],R=3.6,dens=-.12),seed=2,rough=.13))
        if kind=='italian': P.append(dome(ri-.04,lv-.02,.85,cm('fo',.75,.1),lambda q:np.array(C['cremina'])*(1-.25*sm(0,1,noi(q,.5,3,2)))[:,None],seed=4,rough=.08,peaks=.10))
        if kind=='mocha':
            c=dome(ri-.04,lv-.02,.42,cm('fo',.60,.12),lambda q:dust(q,np.array(C['foam']),C['coco'],R=3.3,dens=-.02,seed=9),seed=6,rough=.05); P.append(c); shave(c,P,15,ri*.62,rn)
        if kind in('latte','flatwhite','doodh'): P.append(dome(ri-.04,lv-.02,.30,cm('fo',.6,.12),np.array(C['foam'])*(1 if kind!='doodh' else .85),seed=6,rough=.05))
        if kind=='dalgona':
            c=swirl(ri*.96,lv-.30,3.3,cm('dg',.72,.0),turns=2.3,lobes=5,amp=.07,fat=.96,seed=2.4); q=verts(c); d=np.stack([noi(q,.30,2,5+i*9) for i in range(3)],-1); q=q+d*.09; c.data.vertices.foreach_set('co',q.ravel()); creampaint(c,5,0,48,C['dalg'],(.34,.085,.014)); P.append(c)
        if kind in FR:
            c=swirl(ri*1.0,lv+.35,4.4,cm('cr',.42),turns=2.9,seed=.4); creampaint(c,9,.13,48,C['foam'],C['groove']); P.append(c); q=verts(c)
            if kind=='fbutterscotch':
                sa=principled('toffee',(.52,.11,.008),rough=.12,coat=.6,emit=(.75,.17,.012),est=emit*.42)
                for sd in (0,1):
                    xy=[]
                    for i in range(260):
                        t=i/259; y=-ri*.95+2*ri*.95*t; xy.append((ri*.86*math.sin(t*2*math.pi*3.2+sd)*math.sqrt(max(0,1-(y/ri)**2)),y) if not sd else (y,ri*.82*math.sin(t*2*math.pi*3.4)*math.sqrt(max(0,1-(y/ri)**2))))
                    pts=[h for h,_ in drop(c,xy) if h is not None]; pts=np.array(pts); pts[:,2]=gaussian_filter(np.maximum(pts[:,2],gaussian_filter(pts[:,2],2)),1.2); P.append(tubemesh('sauce',pts,[.15+.05*math.sin(i*.21) for i in range(len(pts))],sa,n=14))
            if kind=='fdarkchoc':
                shave(c,P,46,ri*.9,rn)
            if kind=='fcookies':
                cr=principled('crumb',(.028,.010,.006),rough=.7); P+=crumbs(c,95,ri*.98,rn,cr); P.append(broken((-1.25,-.35,lv+3.15),(math.radians(80),math.radians(26),math.radians(-24)),2.0,[((0,-.15,0),(.12,-1,.05))])); P.append(broken((.55,-1.45,lv+2.35),(math.radians(62),math.radians(-38),math.radians(20)),1.9,[((0,.2,0),(.2,-1,0)),((.1,0,0),(1,.35,0))]))
        if straw_ and kind in FR+('icedlatte','icedmocha'):
            P.append(straw(lv-2.5 if kind not in FR else lv+.2,H+(6.4 if kind in FR else 4.6),principled('straw',(.055,.026,.014),rough=.3,metal=.6,coat=.4),x0=.8,x1=3.1,y=1.1))
    if handle and shape in('cup','mug','belly') and glass:
        ra=lambda z:float(np.interp(z,[q[1] for q in fo if q[0]>0],[q[0] for q in fo if q[0]>0])); k=.34 if W>7 else .26; ex=R*.52
        if shape=='cup': pts=[(ra(H*.80)-.13,0,H*.80),(R+ex*.25,0,H*.88),(R+ex,0,H*.86),(R+ex*1.12,0,H*.55),(R+ex*.45,0,H*.30),(ra(H*.30)-.13,0,H*.30)]
        else: pts=[(ra(H*.82)-.13,0,H*.82),(R+ex*.35,0,H*.88),(R+ex*1.05,0,H*.83),(R+ex*1.05,0,H*.45),(R+ex*.5,0,H*.24),(ra(H*.26)-.13,0,H*.26)]
        P.append(tube('h',pts,k,gm,flat=1.25))
    if kind=='moka' and extras:
        s=principled('saucer',(.050,.026,.016),rough=.28,metal=.2,coat=.5); P.append(lathe('sau',fillet([(0,.0),(2.4,0,.1),(3.0,.35,.5),(5.6,.75,.3),(5.6,.92,.1),(3.0,.62,.5),(2.3,.30,.2),(0,.30)],.2,5),s,128))
        for q in P[:-1]: q.location.z+=.30
    for q in P: q.parent=e
    e.location=loc; e.rotation_euler=(0,0,turn); e.scale=(scale,)*3; e['top']=H; return e
O8=math.radians(22.5)
def alu(): return principled('alu',(.10,.060,.040),rough=.30,metal=.85,coat=.2)
def moka(loc=(0,0,0),turn=0,scale=1,lid=0,m=None,simple=False):
    """A real stovetop pot: octagonal boiler with its brass valve, waist, collector, hinged lid, bakelite handle and knob."""
    e=bpy.data.objects.new('mk',None); link(e); a=m or alu(); bk=principled('bake',(.02,.012,.009),rough=.38,coat=.3); br=principled('brass',(.75,.36,.08),rough=.25,metal=1); P=[]
    P.append(lathe('boil',[(0,0),(4.7,0),(4.75,.5),(3.75,6.3),(0,6.3)],a,8,rot=O8,smooth=False,bevel=.16))
    P.append(lathe('ring',[(0,6.3),(4.05,6.3),(4.15,6.6),(4.15,7.5),(3.95,7.8),(0,7.8)],a,64))
    P.append(lathe('coll',[(3.45,7.8),(4.65,14.6),(4.45,14.6),(3.3,8.0),(0,8.0),(0,7.8)],a,8,rot=O8,smooth=False,bevel=.10))
    P.append(mesh('spout',[(-3.6,-1.5,14.6),(-3.6,1.5,14.6),(-6.6,0,14.75),(-3.4,-.6,11.0),(-3.4,.6,11.0),(-6.0,0,13.9)],[(0,1,2),(0,2,5,3),(1,4,5,2),(3,5,4),(0,3,4,1)],a))
    le=bpy.data.objects.new('lid',None); link(le); Q=[lathe('lid',[(0,0),(4.85,0),(4.85,.35),(1.0,1.75),(0,1.75)],a,8,rot=O8,smooth=False,bevel=.09),lathe('knob',fillet([(0,1.7),(.5,1.7,.1),(.42,2.2,.1),(.95,2.5,.2),(.85,3.5,.25),(0,3.55)],.1,4),bk,24)]
    for q in Q: q.parent=le; q.location.x-=4.6
    le.location=(4.6,0,14.65); le.rotation_euler=(0,math.radians(lid),0); P.append(le)
    v=lathe('valve',[(0,0),(.62,0),(.62,.5),(.38,.55),(.38,.95),(0,1.0)],br,6,smooth=False,bevel=.05); v.location=(-2.0,-3.75,3.9); v.rotation_euler=(math.radians(82),0,math.radians(-28)); P.append(v)
    poly=fillet([(4.2,14.4),(8.6,14.9,1.0),(9.5,13.4,.9),(8.5,6.6,.6),(7.2,6.6,.5),(7.8,12.6,.8),(4.2,12.4)],.5,8); h=prism('hd',poly,-.6,.6,bk); b=h.modifiers.new('b','BEVEL'); b.width=.24; b.segments=4; b.angle_limit=math.radians(40); P.append(h)
    for q in P: q.parent=e
    e.location=loc; e.rotation_euler=(0,0,turn); e.scale=(scale,)*3; return e
