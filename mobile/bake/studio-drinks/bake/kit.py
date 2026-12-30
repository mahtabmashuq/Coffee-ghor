"""The bar: 14 drinks as real glasses, built at natural size round 0,0,0 and hung on one scaled root."""
from objects import *
import random
from mathutils import noise as mnoise
from mathutils.bvhtree import BVHTree
GLASS=None; HGLASS=None; TUBE=True; CREAMK=1.; LAID=False; FROST=.45
def tex(n): return n('ShaderNodeTexCoord').outputs['Object']
def sep(n,v): return n('ShaderNodeSeparateXYZ',i={0:v}).outputs
def noise(n,v,sc,det=4.,rough=.55,dist=0.,scale=(1,1,1),loc=(0,0,0)):
    mp=n('ShaderNodeMapping',i={0:v}); mp.inputs['Scale'].default_value=scale; mp.inputs['Location'].default_value=loc
    return n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':float(sc),'Detail':float(det),'Roughness':rough,'Distortion':float(dist)}).outputs[0]
def vor(n,v,sc,out=0,feature='F1'): return n('ShaderNodeTexVoronoi',feature=feature,i={'Vector':v,'Scale':float(sc)}).outputs[out]
def mix(n,k,a,b):
    m=n('ShaderNodeMix',data_type='RGBA'); n.set(m,0,k)
    for i,c in ((6,a),(7,b)): n.set(m,i,srgb(c) if isinstance(c,str) else c)
    return m.outputs[2]
def smooth(n,x,a,b):
    r=n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); n.set(r,0,x); n.set(r,1,a); n.set(r,2,b); return r.outputs[0]
def drinkmat(stops,z0,z1,swirl=.12,plume=.0,edge=None,sauce=None,crumbs=None,sss=.12,seed=0,rough=.16,spec=.25):
    m,n,p=pbr('liq','#000000',rough); v=tex(n); x,y,z=sep(n,v); A,M,S=(lambda a,b:n.math('ADD',a,b)),(lambda a,b:n.math('MULTIPLY',a,b)),(lambda a,b:n.math('SUBTRACT',a,b))
    f=n.math('DIVIDE',S(z,z0),z1-z0)
    if swirl: f=A(f,M(S(noise(n,v,4.2,7,.6,1.5,(1,1,.5),(seed,seed*2.,seed*.7)),.5),swirl))
    if plume: f=A(f,M(S(noise(n,v,7.,6,.62,2.2,(1,1,.16),(seed*3.,1.,seed)),.5),plume))
    col=n.ramp(n.math('ADD',f,0,True),stops,'EASE')
    if edge:
        lw=n('ShaderNodeLayerWeight',i={0:.5}).outputs[1]; col=mix(n,M(smooth(n,lw,.45,.98),edge[1]),col,edge[0])
    if crumbs:
        for sc,th,sd in ((13.,.30,1.),(24.,.32,5.),(40.,.34,9.)):
            jn=n('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc*1.6,'Detail':3.}).outputs[1]; ds=n('ShaderNodeVectorMath',operation='SCALE',i={0:jn}); ds.inputs[3].default_value=.9/sc; d=n('ShaderNodeTexVoronoi',i={'Vector':n('ShaderNodeVectorMath',operation='ADD',i={0:n('ShaderNodeVectorMath',operation='ADD',i={0:v,1:ds.outputs[0]}).outputs[0],1:(sd,sd,sd)}).outputs[0],'Scale':sc,'Randomness':1.}); r=sep(n,d.outputs[1])
            wob=M(S(noise(n,v,60.,3),.5),.5); k=n.math('GREATER_THAN',S(A(M(r[1],.22),A(.12,wob)),d.outputs[0]),0); k=M(k,n.math('GREATER_THAN',r[0],crumbs[1])); col=mix(n,k,col,crumbs[0])
    if sauce: # (colour, painted mask, z0, z1)
        k=n.math('MULTIPLY',runmask(n,v,*sauce[1:]),n.math('LESS_THAN',n.math('ABSOLUTE',sep(n,n('ShaderNodeNewGeometry').outputs['True Normal'])[2]),.6)); col=mix(n,k,col,sauce[0]); n.set(p,'Roughness',n.math('SUBTRACT',rough,n.math('MULTIPLY',k,rough*.6)))
    n.set(p,'Base Color',col); n.set(p,'Subsurface Weight',sss); n.set(p,'Subsurface Radius',(1,.5,.25)); n.set(p,'Subsurface Scale',.05); n.set(p,'Specular IOR Level',spec); return m
def foam2(col='#FFF0E0',dust=None,dustc='#5A230C',cells=30.,bump=.3,sss=.45,shade='#F5DFBF',img=None,rough=.5,crema=None):
    """dust=(radius,cx,cy,zmin,density) powder on the top. img=(path,radius): latte art in plan"""
    m,n,p=pbr('foam',col,rough); v=tex(n); x,y,z=sep(n,v); A,M,S=(lambda a,b:n.math('ADD',a,b)),(lambda a,b:n.math('MULTIPLY',a,b)),(lambda a,b:n.math('SUBTRACT',a,b))
    no=noise(n,v,5.,4,.55,.4); c=n.ramp(no,[(.30,shade),(.58,col)])
    if crema: # (stops) tiger flecks
        q=A(noise(n,v,5.5,7,.62,2.4,(1,1,1),(4.,2.,0)),M(S(vor(n,v,30.),.35),.12)); c=n.ramp(q,crema)
    if img:
        t=n('ShaderNodeTexImage'); t.image=bpy.data.images.load(img[0],check_existing=True); t.extension='EXTEND'; mp=n('ShaderNodeMapping',i={0:v}); k=.5/img[1]; mp.inputs['Scale'].default_value=(k,k,k); mp.inputs['Location'].default_value=(.5,.5,0)
        n.l.new(mp.outputs[0],t.inputs[0]); c=mix(n,smooth(n,z,img[2]-.010,img[2]-.003),col,t.outputs[0])
    if dust:
        dx,dy=S(x,dust[1]),S(y,dust[2]); r=n.math('DIVIDE',n.math('SQRT',A(M(dx,dx),M(dy,dy))),dust[0]); fall=smooth(n,A(r,M(S(noise(n,v,6.,3),.5),.5)),1.,.15)
        k=M(A(S(noise(n,v,46.,5,.8),.66),M(fall,dust[4] if len(dust)>4 else .26)),9.); k=M(n.math('ADD',k,0,True),n.math('MULTIPLY',smooth(n,z,dust[3]-.01,dust[3]+.015),n.math('GREATER_THAN',fall,.02))); c=mix(n,k,c,dustc)
    h=A(M(vor(n,v,cells),.45),A(M(vor(n,v,cells*2.6),.25),M(no,.8))); n.set(p,'Normal',n('ShaderNodeBump',i={'Height':h,'Strength':bump,'Distance':.03}).outputs[0])
    n.set(p,'Base Color',c); n.set(p,'Subsurface Weight',sss); n.set(p,'Subsurface Radius',(1,.55,.3)); n.set(p,'Subsurface Scale',.09); n.set(p,'Specular IOR Level',.35); return m
def icemat(size=.25):
    """clear cube, clouded in the heart, frosted along its edges"""
    m,n,out=mat('ice'); v=tex(n); g=n('ShaderNodeBsdfGlass',i={'Color':(1,.99,.965,1),'Roughness':.015,'IOR':1.25}); d=n('ShaderNodeBsdfPrincipled'); n.set(d,'Base Color',srgb('#FFFAF3')); n.set(d,'Roughness',.3); n.set(d,'Specular IOR Level',.2); n.set(d,'Emission Color',srgb('#FFF1DE')); n.set(d,'Emission Strength',.16)
    ed=n.math('ABSOLUTE',sep(n,v)[0]); x,y,z=sep(n,v); far=n.math('MAXIMUM',n.math('ABSOLUTE',x),n.math('MAXIMUM',n.math('ABSOLUTE',y),n.math('ABSOLUTE',z))); sm=n.math('ADD',n.math('ADD',n.math('ABSOLUTE',x),n.math('ABSOLUTE',y)),n.math('ABSOLUTE',z)); mn=n.math('SUBTRACT',sm,far)
    e=smooth(n,mn,size*.44,size*.80); c=smooth(n,noise(n,v,8.,4,.55,1.2,(1,1,.4)),.50,.75); k=n.math('ADD',n.math('MULTIPLY',e,FROST),n.math('ADD',n.math('MULTIPLY',c,FROST*.62),.06),True); mx=n('ShaderNodeMixShader'); n.set(mx,0,k); n.l.new(g.outputs[0],mx.inputs[1]); n.l.new(d.outputs[0],mx.inputs[2])
    n.set(g,'Normal',n('ShaderNodeBump',i={'Height':noise(n,v,5.,1),'Strength':.10,'Distance':.05}).outputs[0]); n.l.new(mx.outputs[0],out.inputs[0]); return m
def sweepstar(name,path,rad,m,lobes=8,depth=.20,twist=0.,n=96,flat=1.):
    """a piped rope: star section carried along a path"""
    P=[Vector(p) for p in path]; N_=len(P); u=None; rings=[]
    for i,p in enumerate(P):
        T=(P[min(i+1,N_-1)]-P[max(i-1,0)]).normalized(); 
        q=u if u is not None else (Vector((0,0,1)) if abs(T.z)<.9 else Vector((1,0,0))); u=(q-T*q.dot(T)).normalized(); w=T.cross(u); r=rad(i/(N_-1)); tw=twist*i/(N_-1)
        rings.append([tuple(p+(u*cos(a)*flat+w*sin(a))*r*(1-depth+depth*abs(cos(lobes*(a+tw)/2))**.8*1.6)) for a in [2*pi*k/n for k in range(n)]])
    return loft(name,rings,m,True,True,True)
def cream(R,z,h,m,turns=2.7,r0=.15,seed=0,lobes=9,tip=True):
    """whipped cream from a star nozzle: overlapping rings that climb to a soft peak"""
    n=420; P=[(R*cos(a),R*sin(a),z-.02+.02*(a-seed)/2/pi) for a in np.linspace(seed-2*pi,seed,120)[:-1]]
    for i in range(n):
        t=i/(n-1); q=R*(1-t**1.35)*1.; a=t*turns*2*pi+seed; P.append((q*cos(a),q*sin(a),z+h*(t**1.12)))
    e=P[-1]
    if tip: P+=[(e[0]+.012*k,e[1]-.004*k,e[2]+.012*k) for k in range(1,7)]
    return sweepstar('cream',P,lambda t:r0*(1-.62*t)*(1 if t<.95 else max(.04,(1-t)/.05)**.7)*min(1,.5+t*10),m,lobes,.20,twist=5.)
def bvh(objs):
    dg=bpy.context.evaluated_depsgraph_get(); V=[];F=[]
    for o in objs:
        e=o.evaluated_get(dg); me=e.to_mesh(); b=len(V); V+=[o.matrix_world@v.co for v in me.vertices]; F+=[tuple(b+i for i in p.vertices) for p in me.polygons]; e.to_mesh_clear()
    return BVHTree.FromPolygons(V,F)
def drop(tree,x,y,z=5):
    h=tree.ray_cast(Vector((x,y,z)),Vector((0,0,-1))); return h[0],h[1]
def drape(tree,xy,r,m,lift=.4):
    pts=[]
    for x,y in xy:
        c,nn=drop(tree,x,y)
        if c is not None: pts.append(c+nn*r*lift)
    for _ in range(2): pts=[pts[0]]+[(pts[i-1]+pts[i]*2+pts[i+1])/4 for i in range(1,len(pts)-1)]+[pts[-1]]
    return sweepstar('drz',pts,lambda t:r*(.75+.5*mnoise.noise((t*9,r*50,0)))*min(1,.4+t*12,.4+(1-t)*12),m,1,0,n=20)
def scatter(tree,m,n,R,size,seed=0,cx=0,cy=0,kind='shard'):
    random.seed(seed)
    for i in range(n):
        a=random.uniform(0,2*pi); q=R*random.random()**.6; c,nn=drop(tree,cx+q*cos(a),cy+q*sin(a))
        if c is None: continue
        s=size*random.uniform(.5,1.3)
        if kind=='shard': o=box(m,(s*1.9,s*.55,s*.16),(0,0,0),bv=s*.05,seg=2)
        elif kind=='curl0':
            o=sweepstar('cl',[(.35*s*cos(t),(t/9-.5)*s*1.9,.35*s*sin(t)) for t in np.linspace(0,8,40)],lambda t:s*.12,m,2,.4,n=10)
        elif kind=='curl':
            q=random.uniform(3.2,5.2); w=s*random.uniform(.5,.9); rg=[]
            for t in np.linspace(0,q,26):
                rr_=s*(.30+.05*t); c_,s_=cos(t),sin(t); th=s*.05*min(1,.3+min(t,q-t)*2); rg.append([(rr_*c_,-w,rr_*s_),((rr_+th)*c_,-w,(rr_+th)*s_),((rr_+th)*c_+.2*s,w,(rr_+th)*s_),(rr_*c_+.2*s,w,rr_*s_)])
            o=loft('cl',rg,m,True,True,True); bevel(o,s*.02,2,40)
        else:
            V=[(x*random.uniform(.6,1.1)*s/2,y*random.uniform(.6,1.1)*s/2,z*random.uniform(.5,1.)*s/2) for x in(-1,1) for y in(-1,1) for z in(-1,1)]; o=mesh('cr',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); bevel(o,s*.1,2,30)
        o.location=c+nn*s*(.06 if kind=='shard' else .2); o.rotation_euler=(nn.to_track_quat('Z','Y').to_matrix()@Matrix.Rotation(random.uniform(0,6),3,'Z')@Matrix.Rotation(random.uniform(-.5,.5),3,'X')).to_euler()
def handle(xw,H,g,W=.205,a=.84,b=.26,r=.038):
    """one smooth ear, flared where it is welded on"""
    P=[];n=90; zc=(a+b)/2*H; hh=(a-b)/2*H
    for i in range(n+1):
        t=pi/2-pi*i/n; c,s=max(cos(t),0),sin(t); z=zc+hh*s; P.append((xw(z)-.012+(W*(1+.10*s))*c**.72,0,z))
    fl=lambda t:r*(1+.75*math.exp(-(min(t,1-t)/.045)**2))
    if TUBE: # drawn tube, not a rod: clear in the middle, dark only at its edges
        o=sweepstar('hni',P[2:-2],lambda t:fl(t)*.62,g,1,0,n=32,flat=.82); o.data.flip_normals()
    return sweepstar('hnd',P,fl,g,1,0,n=40,flat=.82)
def vessel(R0,R1,H,curve=0,wall=.026,base=.10,hnd=None):
    global GLASS; g=GLASS or glass(); rf=tumbler(R0,R1,H,wall,base,g,False,curve=curve); xw=lambda z:rf(z)+wall-.006-wall*.45
    if hnd: handle(xw,H,HGLASS or g,**hnd)
    return rf
CAP=[(0,'#1C0803'),(.17,'#2C0E05'),(.33,'#6B3012'),(.50,'#B5713A'),(.72,'#D39D66'),(1,'#DDB07C')]
D={ # R0,R1,H,curve,handle | width of the handle
 'moka':(.205,.262,.47,.3,.165),'italian':(.205,.27,.60,.1,.165),'americano':(.28,.35,.96,0,.20),'cappuccino':(.31,.405,.86,.35,.21),'latte':(.275,.355,1.12,0,.21),
 'flatwhite':(.27,.365,.68,.55,.19),'mocha':(.27,.345,.98,0,.20),'doodh':(.25,.40,.74,1.1,.20),
 'icedlatte':(.30,.36,.98,0,0),'icedmocha':(.30,.36,.98,0,0),'dalgona':(.31,.375,.86,.2,0),'fbutterscotch':(.28,.39,.92,0,0),'fdarkchoc':(.28,.39,.92,0,0),'fcookies':(.28,.39,.92,0,0)}
TOTAL={'cappuccino':.93,'italian':.57,'icedlatte':1.20,'icedmocha':1.20,'dalgona':1.20,'fbutterscotch':1.46,'fdarkchoc':1.46,'fcookies':1.50}
def build(k,art=None):
    b=set(bpy.data.objects); build_(k,art)
    if k=='moka': rootall(b,1,(0,0,.026)); saucer().visible_glossy=False
def build_(k,art=None):
    R0,R1,H,cv,hw=D[k]; b=.09; rf=vessel(R0,R1,H,cv,(.026 if H>.61 else .032),b,dict(W=hw,r=.036 if H>.6 else .029) if hw else None)
    if k=='moka':
        t=.345; fill(rf,b,t,drinkmat([(0,'#1E0702'),(1,'#341005')],b,t,.2,edge=('#A83A0C',.95),sss=.25,spec=.04),base=b)
        fill(rf,t-.004,t+.062,foam2(crema=[(.32,'#7A3410'),(.46,'#A8591F'),(.60,'#CC8540'),(.8,'#E3A868')],bump=.12,cells=60.,rough=.28,sss=.3),base=0)
    elif k=='italian':
        t=.375; fill(rf,b,t,drinkmat([(0,'#1E0702'),(.80,'#341005'),(1,'#62280E')],b,t,.25,edge=('#9A340B',.9),sss=.25,spec=.04),base=b)
        f=foam2('#EBC394',shade='#CC9354',bump=.22,cells=70.,sss=.35,rough=.42); fill(rf,t-.004,t+.155,f,dome=.03,base=0)
        z=t+.165; sweepstar('sw',[(.20*(1-i/90)**.8*cos(i*.13+2),.20*(1-i/90)**.8*sin(i*.13+2),z+.028*(i/90)) for i in range(88)],lambda u:.040*(1-.5*u)*min(1,.2+u*8),f,1,0,n=24,flat=.62)
    elif k=='americano':
        t=.855; fill(rf,b,t,drinkmat([(0,'#1A0602'),(.6,'#280B04'),(1,'#3E1507')],b,t,.2,edge=('#A23C0E',.95),sss=.2),base=b)
        fill(rf,t-.004,t+.038,foam2(crema=[(.34,'#4A1A08'),(.50,'#8A4214'),(.66,'#BC722E'),(.85,'#DCA060')],bump=.10,cells=60.,rough=.2,sss=.3),base=0)
    elif k=='cappuccino':
        t=.560; fill(rf,b,t,drinkmat(CAP,b,t,.16,.10,seed=1),base=b)
        fill(rf,t-.004,H-.004,foam2('#FFEFE0',dust=(.40,.02,-.02,H-.01,.27)),dome=.085,base=0)
    elif k=='latte':
        t=.985; fill(rf,b,t,drinkmat([(0,'#2C0E05'),(.10,'#4E200B'),(.24,'#A96832'),(.45,'#CD9660'),(.75,'#DDB07E'),(1,'#E6BF90')],b,t,.13,.12,seed=2),base=b)
        fill(rf,t-.004,t+.075,foam2('#FFEFE0',img=(art or ART['heart'],rf(t+.075),t+.075),bump=.10),base=0)
    elif k=='flatwhite':
        t=.585; fill(rf,b,t,drinkmat([(0,'#5E280E'),(.25,'#91501F'),(.65,'#BC7A42'),(1,'#CB8F58')],b,t,.2,.12,seed=3),base=b)
        fill(rf,t-.004,t+.030,foam2('#F6DDB8',img=(art or ART['heart'],rf(t+.03),t+.03),bump=.06),base=0)
    elif k=='mocha':
        t=.715; fill(rf,b,t,drinkmat([(0,'#160502'),(.20,'#220903'),(.27,'#5E2A12'),(.55,'#8E4F2A'),(1,'#AC6E42')],b,t,.10,.06,sauce=('#1C0602',runs(5,.05,t+.19,t+.20,11,.12,.52,band=None),.05,t+.19),seed=5),base=b)
        f=foam2('#FFEFDA',bump=.3); ob=fill(rf,t-.004,t+.185,f,dome=.045,base=0); random.seed(3)
        ch=pbr('ch','#2A0D05',.3,**{'Coat_Weight':.3})[0]; bpy.context.view_layer.update(); T=bvh([ob]); scatter(T,ch,46,.22,.055,3,0,-.02); scatter(T,ch,7,.14,.075,8,.01,0,'curl')
        # sauce on the inside of the foam ring
        fill(lambda z:rf(z)+.0015,t+.0,t+.186,saucewall('#1C0602',ROOT+'/wip/runs-5.png',.05,t+.19),base=0)
    elif k=='doodh':
        t=.625; fill(rf,b,t,drinkmat([(0,'#BA7A44'),(.4,'#CF955C'),(1,'#DBA771')],b,t,.35,.1,seed=6,sss=.25),base=b)
        fill(rf,t-.004,t+.022,foam2('#EBC799',shade='#CF9C64',bump=.35,cells=22.,rough=.3),base=0)
        bm=glass((1,.93,.82,1),.0,1.2); random.seed(5); zz=t+.022
        for i in range(70):
            a=random.uniform(0,6.28); q=(rf(zz)-.03)*random.uniform(.80,1.)**.7; r=random.uniform(.007,.022); bubble((q*cos(a),q*sin(a),zz+r*.1),r,bm)
    elif k in('icedlatte','icedmocha'):
        t=.77; Z1=t+.18; 
        if k=='icedlatte': m=drinkmat([(0,'#200903'),(.17,'#341206'),(.30,'#7C3E1A'),(.43,'#C58E58'),(.60,'#EBD0A8'),(.80,'#F8E8CE'),(1,'#FDF0DC')],b,t,.20,.40,seed=7)
        else: m=drinkmat([(0,'#1A0603'),(.24,'#2E0E06'),(.38,'#64301A'),(.54,'#A46C46'),(.74,'#D0A47C'),(1,'#E4C6A2')],b,t,.20,.36,sauce=('#1A0602',runs(9,.05,Z1,Z1-.03,10,.22,.72),.05,Z1),seed=9)
        fill(rf,b,t,m,base=b)
        if k=='icedmocha': lathe('sk',[(rf(z)-.004,z) for z in np.linspace(t-.01,Z1-.004,20)],saucewall('#1C0602',ROOT+'/wip/runs-9.png',.05,Z1),128)
        g=icemat(); ic=[(-.125,-.10,t+.055,.42,.10,.16),(.135,-.055,t+.095,-.30,-.16,.22),(-.01,.15,t+.15,1.0,.30,-.26)]
        for i,(x,y,z,r,rx,ry) in enumerate(ic): ice(g,(x,y,z),(rx,ry,r),.25,i+3)
    elif k=='dalgona':
        t=.60; fill(rf,b,t,drinkmat([(0,'#FFF6E8'),(.86,'#FCEBD3'),(1,'#E9C396')],b,t,.10,.10,sss=.4,seed=4),base=b)
        f=foam2('#CF8850',shade='#AE6630',bump=.16,cells=55.,sss=.3,rough=.33); fill(rf,t-.004,H-.03,f,dome=.03,base=0)
        cream(R1-.13,H-.035,.22,f,2.1,.135,1.,1,True)
    else:
        t=H-.055; c={'fbutterscotch':drinkmat([(0,'#B86E2C'),(.3,'#CF934F'),(1,'#DEB077')],b,t,.35,.2,sauce=('#A2500E',runs(11,.05,t+.05,t+.03,10,.18,.66,.026),.05,t+.05),seed=11),
           'fdarkchoc':drinkmat([(0,'#260B05'),(.25,'#4A1F10'),(.7,'#673220'),(1,'#7A412A')],b,t,.35,.2,sauce=('#140401',runs(13,.05,t+.05,t+.03,10,.18,.60,.026),.05,t+.05),seed=13),
           'fcookies':drinkmat([(0,'#CDAA82'),(.4,'#DDC09A'),(1,'#E8D0AE')],b,t,.3,.1,crumbs=('#1E0A05',.62),seed=15)}[k]
        fill(rf,b,t,c,base=b,dome=.03); f=foam2('#FFF4E6',shade='#F6E2C8',bump=.10,cells=40.,sss=.6); pass
        cr=cream((R1-.155)*CREAMK,H+.015,.27,f,2.4,.150*CREAMK,.6,8); bpy.context.view_layer.update(); T=bvh([cr])
        if k!='fcookies':
            s=pbr('sauce','#AC560E' if k=='fbutterscotch' else '#240A04',.10,**{'Subsurface_Weight':.35,'Subsurface_Scale':.04,'Coat_Weight':.5})[0]
            Z=[]; q=.31
            for i in range(9):
                yy=-.27+.54*i/8; w=(q*q-yy*yy)**.5 if abs(yy)<q else .05; Z+=[(( -1 if i%2 else 1)*w*(u*2-1),yy+.06*u) for u in np.linspace(0,1,36)]
            drape(T,Z,.0150 if k=='fbutterscotch' else .012,s,.75)
        if k=='fdarkchoc':
            ch=pbr('ch','#2A0D05',.3,**{'Coat_Weight':.3})[0]; scatter(T,ch,34,.30,.05,4); scatter(T,ch,8,.17,.066,6,kind='curl')
        if k=='fcookies':
            ck=grainy('#3E1C10',.5,60.,.5,col2='#5E301C'); scatter(T,ck,70,.33,.035,2,kind='crumb')
            if LAID: cookie((.105,.085,H+.235),.30,.35,ck,f,rx=.42)   # seen from above: lying back on the cream, its face up
            else:
                for x,y,z,ry,rz in ((.135,-.06,H+.215,.38,.12),): cookie((x,y,z),ry,rz,ck,f)
def cookie(loc,ry,rz,ck,f,R=.172,rx=pi/2-.28):
    """two embossed biscuits and a thick white middle"""
    k=R/.172*(1 if R<.3 else .85); M_=Matrix.Translation(loc)@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')
    for dz in(-.036*k,.036*k):
        F_=M_@Matrix.Translation((0,0,dz))@(Matrix.Identity(4) if dz>0 else Matrix.Rotation(pi,4,'X')); o=lathe('ck',fillet([(0,-.014*k),(R,-.014*k),(R,.012*k),(R-.012*k,.018*k),(R-.030*k,.018*k),(R-.036*k,.009*k),(R*.62,.009*k),(R*.60,.018*k),(R*.53,.018*k),(R*.51,.009*k),(R*.2,.009*k),(R*.18,.018*k),(0,.018*k)],.003*k),ck,96); o.matrix_world=F_
        for i in range(24): 
            a=2*pi*i/24; q=box(ck,(.030*k,.011*k,.018*k),(0,0,0),bv=.003*k,seg=2); q.matrix_world=F_@Matrix.Rotation(a,4,'Z')@Matrix.Translation((R*.735,0,.010*k))
    o=lathe('ckf',fillet([(0,-.024*k),(R-.010*k,-.024*k),(R-.010*k,.024*k),(0,.024*k)],.008*k),f,96); o.matrix_world=M_
def bubble(loc,r,m):
    import bmesh; me=bpy.data.meshes.new('b'); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=r); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(m); o=link(bpy.data.objects.new('b',me)); o.location=loc; return o
def runs(seed,z0,z1,top,count,Lmin,Lmax,w=.030,R=.33,band=.015):
    """sauce run down the inside of a glass: capsules with a heavy end, wrapped round 360 degrees. saved as a mask"""
    f=f'{ROOT}/wip/runs-{seed}.png'; W,H=1600,700; r=np.random.default_rng(seed); u=np.arange(W)/W*2*pi*R; z=(z0+(z1-z0)*(1-np.arange(H)/H))[:,None]; d=np.full((H,W),9.,np.float32); per=2*pi*R
    for i in range(count):
        c=per*(i+r.uniform(-.28,.28))/count; L=r.uniform(Lmin,Lmax); b=w*r.uniform(.6,1.15); zb=top-L; hx=u-c+.012*np.sin(z*9+i); hx=np.abs((hx+per/2)%per-per/2); t=np.clip((top-z)/L,0,1); ww=b*(.55+.75*(1-t)**3+.35*np.exp(-((t-.95)/.12)**2))
        dd=np.sqrt(hx**2+np.maximum(zb-z,0)**2)-ww; d=-.012*np.log(np.exp(-np.clip(d,-1,1)/.012)+np.exp(-np.clip(dd,-1,1)/.012))
    d=np.minimum(d,(top-band)-z+0*u) if band is not None else d; d=np.where(z>top+.03,9,d); a=np.clip(.5-d/.006,0,1); from PIL import Image
    Image.fromarray((a*255).astype(np.uint8)).save(f); return f
def runmask(n,v,f,z0,z1):
    x,y,z=sep(n,v); a=n.math('ADD',n.math('DIVIDE',n.math('ARCTAN2',y,x),2*pi),.5); t=n('ShaderNodeTexImage',interpolation='Cubic'); t.image=bpy.data.images.load(f,check_existing=True); t.image.colorspace_settings.name='Non-Color'
    q=n('ShaderNodeCombineXYZ',i={0:a,1:n.math('DIVIDE',n.math('SUBTRACT',z,z0),z1-z0)}).outputs[0]; n.l.new(q,t.inputs[0]); return sep(n,t.outputs[0])[0]
def saucewall(col,f,z0,z1):
    """a skin that is only sauce, clear elsewhere"""
    m,n,p=pbr('sk',col,.10); out=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; v=tex(n); k=runmask(n,v,f,z0,z1); r=n.math('LESS_THAN',n.math('ABSOLUTE',sep(n,n('ShaderNodeNewGeometry').outputs['True Normal'])[2]),.6)
    t=n('ShaderNodeBsdfTransparent'); mx=n('ShaderNodeMixShader'); n.set(mx,0,n.math('MULTIPLY',k,r)); n.l.new(t.outputs[0],mx.inputs[1]); n.l.new(p.outputs[0],mx.inputs[2]); n.l.new(mx.outputs[0],out.inputs[0]); return m
def saucer(loc=(0,0,0),R=.40):
    m,n,p=pbr('china','#F3E3CB',.22,**{'Coat_Weight':.4,'Coat_Roughness':.08}); pr=[(0,.004),(R*.50,.004),(R*.52,0),(R*.60,0),(R*.62,.014),(R*.80,.035),(R,.078),(R+.006,.088),(R-.004,.094),(R*.80,.056),(R*.60,.034),(R*.56,.026),(0,.026)]
    return lathe('saucer',fillet(pr,.012),m,160,off=loc)
ART={'heart':ROOT+'/wip/art-heart.png','rosetta':ROOT+'/wip/art-rosetta.png','tulip':ROOT+'/wip/art-tulip.png'}
def rootall(before,s=1.,loc=(0,0,0),rot=0):
    r=link(bpy.data.objects.new('root',None))
    for o in bpy.data.objects:
        if o not in before and o is not r and not o.parent: o.parent=r
    r.scale=(s,s,s); r.location=loc; r.rotation_euler=(0,0,rot); bpy.context.view_layer.update(); return r
def width(k):
    R0,R1,H,cv,hw=D[k]; return (-R1,R1+(hw*1.05+.02 if hw else 0))
