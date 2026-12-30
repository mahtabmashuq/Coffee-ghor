"""Shared stages and props for every EMBER step. Same wall, same lights, same lens."""
from lib import *
import random
from mathutils import Matrix
R8=math.radians(22.5)
def V(*a): return Vector(a)

# ---- materials
def iron(r=.30,c=(.045,.026,.018)): return principled('iron',c,rough=r,metal=.75,coat=.3)
def bake(): return principled('bake',(.02,.012,.009),rough=.42)
def steel(r=.28): return principled('steel',(.42,.33,.26),rough=r,metal=1)
def brass(r=.22): return principled('brass',(1,.62,.22),rough=r,metal=1)
def clearshadow(m,tint=.93):
    """Light passes through glass and ice instead of leaving a black shadow."""
    nt=m.node_tree; out=nt.nodes['Material Output']; src=out.inputs[0].links[0].from_socket; lp=nt.nodes.new('ShaderNodeLightPath'); t=nt.nodes.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(tint,tint*.98,tint*.95,1)
    mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); nt.links.new(src,mx.inputs[1]); nt.links.new(t.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs[0]); return m
def gl(r=.02): return clearshadow(principled('glass',(1,.97,.93),rough=r,trans=1,ior=1.42))
def seethru(name,col,emit=.5,dens=.5,edge=0,ramp=None):
    """Clear liquid: tints what is behind it, glows a little, darker at the edges."""
    m=mat(name); nt=m.node_tree; out=nt.nodes['Material Output']; nt.nodes.remove(nt.nodes['Principled BSDF'])
    tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(*[min(1,c) for c in col],1)
    em=nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(*col,1); em.inputs[1].default_value=emit
    if ramp: nt.links.new(zramp(nt,ramp),em.inputs[0])
    gs=nt.nodes.new('ShaderNodeBsdfGlossy'); gs.inputs[1].default_value=.08
    mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=dens
    if edge:
        lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; k=nt.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY_ADD'; k.inputs[1].default_value=edge; k.inputs[2].default_value=dens; nt.links.new(lw.outputs['Facing'],k.inputs[0]); nt.links.new(k.outputs[0],mx.inputs[0])
    nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(em.outputs[0],mx.inputs[2])
    fr=nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.33; m2=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(fr.outputs[0],m2.inputs[0]); nt.links.new(mx.outputs[0],m2.inputs[1]); nt.links.new(gs.outputs[0],m2.inputs[2]); nt.links.new(m2.outputs[0],out.inputs[0]); return m
def grit(name,col,scale=9,rough=.85,var=.55,bump=.6,emit=0):
    """Grounds, sugar, cream: a grain you can see in the light."""
    m=mat(name); nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    tc=nt.nodes.new('ShaderNodeTexCoord'); v=nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=scale; nt.links.new(tc.outputs['Object'],v.inputs['Vector'])
    sx=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(v.outputs['Color'],sx.inputs[0])
    mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; nt.links.new(sx.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(*[c*(1-var) for c in col],1); mx.inputs[7].default_value=(*[c*(1+var) for c in col],1)
    nt.links.new(mx.outputs[2],b.inputs['Base Color']); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.12; bp.invert=True; nt.links.new(v.outputs['Distance'],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    if emit: nt.links.new(mx.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit
    return m

# ---- stages
def wall(): box('wall',-140,140,13,20,-60,160,principled('wall',(.30,.145,.07),rough=.95,bump=.3,bscale=.22))
def rims(z=8,k=1,key=1500):
    area((-30,5,z+6),(0,0,z),2.5,30,(1,.50,.20),5200*k,60); area((30,5,z+8),(0,0,z),2.5,30,(1,.42,.14),4200*k,60)
    area((-14,-44,40),(0,0,8),10,10,(1,.55,.28),key,80)
def halo(x,z,hi=8000,lo=3600,y=9.5): point((x,y,z),(1,.40,.09),hi,2); point((x,9,max(1.5,z-8)),(1,.28,.045),lo,2)
def view(z=7.5,to=8.4,w=38,y=-80,x=0,foot=None,pitch=None,shift=0):
    """w: centimetres across the picture at the object. The plate is 390 x 430, header on the top 100."""
    lens=24*abs(y)/w; return camera((x,y,z),(x,0,to),lens=lens,shift=(0,shift))
def edgeshift(y,z,to,w,pt,edge):
    """Camera shift that puts the point pt=(y,z) on line `edge` of the 430 point plate."""
    f=(V(0,0,to)-V(0,y,z)).normalized(); u=V(1,0,0).cross(f); d=V(0,*pt)-V(0,y,z); return abs(y)/w*d.dot(u)/d.dot(f)-(215-edge)/390
def hob_stage(back=1.0,x=0):
    from pot import hob
    wall(); hob(0)
    # same picture as kettle.png: 390 x 520 cut at the top 430
    w=24*80*back/50.5; view(7.5,8.4,w,shift=edgeshift(-80,7.5,8.4,w,(-13,-4.4),400),x=x)
def table_stage(z=9.5,to=6.6,w=36,y=-80,shift=0,front=-13,mat_=None,edge=402,x=0):
    wall(); t=mat_ or principled('table',(.055,.030,.018),rough=.26,coat=.25,bump=.05,bscale=.6)
    box('table',-90,90,front,14,-5,0,t,bevel=.35); return view(z,to,w,y,shift=edgeshift(y,z,to,w,(front,0),edge),x=x)

# ---- props
def grp(name,parts,loc=(0,0,0),rot=(0,0,0),scale=1):
    e=bpy.data.objects.new(name,None); link(e)
    for p in parts: p.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(scale,)*3; return e
def steam(x,z,h=9,w=4,y=-1,st=.55,seed=0,col=(1,.62,.32),lean=.0):
    """A curl of vapour with the light behind it."""
    m=mat('steam'); nt=m.node_tree; out=nt.nodes['Material Output']; nt.nodes.remove(nt.nodes['Principled BSDF']); L=nt.links.new
    N=lambda t,**k:nt.nodes.new(t)
    def M(op,a,b=None,c=None):
        n=N('ShaderNodeMath'); n.operation=op
        for i,q in enumerate((a,b,c)):
            if q is None: continue
            if isinstance(q,(int,float)): n.inputs[i].default_value=q
            else: L(q,n.inputs[i])
        return n.outputs[0]
    tc=N('ShaderNodeTexCoord'); s=N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'],s.inputs[0]); X,Z=s.outputs[0],s.outputs[2]
    u=M('DIVIDE',Z,h)
    # two or three strands that wander and widen as they climb
    tot=None
    for j,(ph,am,off) in enumerate(((seed*1.7,.26,0),(seed*1.7+.9,.42,0))):
        wv=M('MULTIPLY',M('SINE',M('MULTIPLY_ADD',u,5.6+j,ph)),M('MULTIPLY',u,am*w)); wv2=M('MULTIPLY',M('SINE',M('MULTIPLY_ADD',u,11.3-j*2,ph*2)),M('MULTIPLY',u,.10*w))
        cx=M('ADD',M('ADD',wv,wv2),M('ADD',M('MULTIPLY',u,lean*w),off*w*.5)); d=M('ABSOLUTE',M('SUBTRACT',X,cx)); wd=M('MULTIPLY_ADD',u,.26*w,.10*w)
        g=M('POWER',2.718,M('MULTIPLY',M('POWER',M('DIVIDE',d,wd),2),-1.0)); tot=g if tot is None else M('ADD',tot,M('MULTIPLY',g,.7))
    n=N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.55; n.inputs['Detail'].default_value=4; mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1,.6); mp.inputs['Location'].default_value=(seed*3,0,0); L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],n.inputs[0])
    nn=M('SUBTRACT',M('MULTIPLY',n.outputs[0],2.2),.45); nn=M('MAXIMUM',nn,0)
    fade=M('MULTIPLY',M('MINIMUM',M('MULTIPLY',u,2.6),1),M('POWER',M('MAXIMUM',M('SUBTRACT',1,u),0),1.15)); a=M('MULTIPLY',M('MULTIPLY',tot,nn),fade)
    e=N('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); L(M('MULTIPLY',a,st),e.inputs[1]); t=N('ShaderNodeBsdfTransparent'); ad=N('ShaderNodeAddShader'); L(e.outputs[0],ad.inputs[0]); L(t.outputs[0],ad.inputs[1]); L(ad.outputs[0],out.inputs[0])
    o=mesh('steam',[(-2.2*w,0,0),(2.2*w,0,0),(2.2*w,0,h),(-2.2*w,0,h)],[(0,1,2,3)],m); o.location=(x,y,z)
    for a_ in ('diffuse','glossy','transmission','shadow'): setattr(o,'visible_'+a_,False)
    return o
_bean=None
def beanmesh():
    """One coffee bean: a flat-bellied egg with its crease."""
    n,k=20,14; v=[];f=[]
    for i in range(k+1):
        th=math.pi*i/k
        for j in range(n):
            ph=2*math.pi*j/n; x=math.sin(th)*math.cos(ph); y=math.sin(th)*math.sin(ph); z=math.cos(th)
            X,Y,Z=z*.62,x*.43,y*.34
            if Z<0: Z*=.55
            c=math.exp(-((Y-.05*math.sin(X*5))/.06)**2)*(1-(abs(X)/.62)**4)
            if Z<0: Z+=.13*c
            v.append((X,Y,Z))
    for i in range(k):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    m=bpy.data.meshes.new('bean'); m.from_pydata(v,[],f); m.update(); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); return m
def bean(loc,rot,mt,s=1):
    global _bean
    try: _bean.name
    except Exception: _bean=beanmesh(); _bean.materials.append(mt)
    o=link(bpy.data.objects.new('bean',_bean)); o.location=loc; o.rotation_euler=rot; o.scale=(s,)*3; return o
def beanmat(): return principled('beans',(.17,.055,.018),rough=.34,coat=.35,bump=.12,bscale=4)
def pack(inside,x0,x1,y0,y1,z0,z1,step,rn):
    """Loose packing: a jittered lattice kept where inside(x,y,z) says so."""
    out=[]; k=0; z=z0
    while z<z1:
        y=y0+(k%2)*step*.5
        while y<y1:
            x=x0+((k*7)%3)/3*step
            while x<x1:
                p=(x+rn.uniform(-.2,.2)*step,y+rn.uniform(-.2,.2)*step,z+rn.uniform(-.2,.2)*step)
                if inside(*p): out.append(p)
                x+=step
            y+=step*.9
        z+=step*.62; k+=1
    return out
def rr(rn): return (rn.uniform(0,6.28),rn.uniform(0,6.28),rn.uniform(0,6.28))
def crumbs(pts,size,mt,rn,name='crumb'):
    """Many small grains in one mesh."""
    v=[];f=[]
    base=[(-1,-1,-.8),(1,-1,-1),(1,1,-.9),(-1,1,-1),(-.8,-1,1),(1,-.8,.9),(.9,1,1),(-1,.9,.8)]; fs=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    for p in pts:
        s=size*rn.uniform(.55,1.25)*.5; m=Matrix.Rotation(rn.uniform(0,6.28),3,'X')@Matrix.Rotation(rn.uniform(0,6.28),3,'Z'); k=len(v)
        for b in base: q=m@Vector(b)*s; v.append((p[0]+q.x,p[1]+q.y,p[2]+q.z))
        f+=[tuple(i+k for i in q) for q in fs]
    return mesh(name,v,f,mt)
def mound(R,h,mt,loc=(0,0,0),seed=1,rough=.10,peak=1.5,grains=1400,size=.16,flat=False,n=90,rings=40):
    """A heap (or, flat, a levelled bed) of something granular."""
    from mathutils import noise
    rn=random.Random(seed); H=lambda r,a:(h*(1-min(1,r/R)**peak) if not flat else h)+rough*noise.noise(V(r*math.cos(a)*2.2+seed,r*math.sin(a)*2.2,seed))*(1 if not flat else .5)
    v=[(0,0,H(0,0))]; f=[]
    for i in range(1,rings+1):
        r=R*i/rings
        for j in range(n): a=2*math.pi*j/n; v.append((r*math.cos(a),r*math.sin(a),H(r,a)))
    for j in range(n): f.append((0,1+j,1+(j+1)%n))
    for i in range(rings-1):
        for j in range(n): f.append((1+i*n+j,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n,1+i*n+(j+1)%n))
    o=mesh('mound',v,f,mt,True); o.location=loc; pts=[]
    for _ in range(grains): r=R*rn.random()**.5*.99; a=rn.uniform(0,6.283); pts.append((r*math.cos(a),r*math.sin(a),H(r,a)+size*.12))
    c=crumbs(pts,size,mt,rn); c.location=loc; return [o,c]
def spoon(mt,L=13,bw=2.0,bl=2.9,depth=.85,loc=(0,0,0),rot=(0,0,0),scale=1,handle_r=.26,fill=None,fh=.8,seed=3,liq=None):
    """Bowl at the origin, rim on z 0, handle along +x."""
    n,k=40,14; v=[];f=[]
    def ring(off,dz,s):
        q=[]
        for i in range(k+1):
            r=i/k; z=-(depth+off)*(1-r**2.2)+dz
            for j in range(n):
                a=2*math.pi*j/n; x=math.cos(a)*(bl+off)*r*s*(1 if math.cos(a)<0 else 1.08); y=math.sin(a)*(bw+off)*r*s*(1-.10*math.cos(a)); q.append((x,y,z))
        return q
    a_=ring(0,0,1); b_=ring(.10,-.0,1); v=a_+b_; m=len(a_)
    for i in range(k):
        for j in range(n):
            p,q,r,s=i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j; f.append((p,q,r,s)); f.append((m+p,m+s,m+r,m+q))
    for j in range(n): p,q=k*n+j,k*n+(j+1)%n; f.append((p,q,m+q,m+p))
    P=[mesh('bowl',v,f,mt,True)]; recalc(P[0])
    o=tube('hdl',[(bl*1.02,0,-.06),(bl*1.4,0,.12),(bl+L*.35,0,.75),(bl+L*.7,0,.62),(bl+L,0,.25)],handle_r,mt,flat=1.0); 
    for p,r in zip(o.data.splines[0].points,(1.2,.85,.8,1.1,1.5)): p.radius=r
    P.append(o)
    if fill:
        k2=mound(1,fh,fill,seed=seed,rough=.07,peak=2.2,grains=900,size=.085)
        for q in k2: q.scale=(bl*.95,bw*.95,1); q.location=(.1,0,-.05)
        P+=k2
    if liq: 
        d=lathe('sl',[(0,.02),(.90,.0),(.97,-.06)],liq,64); d.scale=(bl*.97,bw*.97,1); d.location=(.1,0,-.10); P.append(d)
    return grp('spoon',P,loc,rot,scale)
def icemat(): return clearshadow(principled('ice',(1,.97,.92),rough=.07,trans=1,ior=1.31,bump=.10,bscale=1.1),.8)
def ice(s,loc,rot,mt):
    import bmesh
    b=bmesh.new(); bmesh.ops.create_cube(b,size=s); bmesh.ops.bevel(b,geom=b.edges[:],offset=s*.13,segments=5,profile=.6,affect='EDGES'); m=bpy.data.meshes.new('ice'); b.to_mesh(m); b.free()
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); m.materials.append(mt); o=link(bpy.data.objects.new('ice',m)); o.location=loc; o.rotation_euler=rot; return o
def stream(pts,rad,mt,taper=None):
    o=tube('stream',pts,rad,mt)
    if taper:
        for p,r in zip(o.data.splines[0].points,taper): p.radius=r
    return o

# ---- the moka pot. Octagonal base with a brass valve, lantern above.
LO,HI,Z0,Z1=3.45,5.25,8.7,16.0
rad=lambda z:LO+(HI-LO)*(z-Z0)/(Z1-Z0)
brad=lambda z:5.2+(3.55-5.2)*z/7.2
def valve(z=5.0,a=0,s=1):
    """Brass safety valve on the face that looks along angle a."""
    b=brass(); r=brad(z)*math.cos(math.pi/8)
    o=[lathe('v1',[(0,-.2),(.78,-.2),(.78,.28),(0,.28)],b,6,smooth=False,bevel=.06),lathe('v2',[(0,.2),(.46,.2),(.46,.75),(.30,.95),(0,.95)],b,40),lathe('v3',[(0,.9),(.17,.9),(.17,1.18),(0,1.2)],bake(),24)]
    e=grp('valve',o,(r*math.cos(a),r*math.sin(a),z),(0,math.pi/2+math.radians(-13),a),s); return e
def glassbase(level=0,col=None,neck=True,water=None,emit=1.0,turn=0):
    """The base as a lantern, so you can see how far to fill it."""
    I=iron(); P=[]
    q=lambda R,z,a:(R*math.cos(a),R*math.sin(a),z)
    for i in range(8):
        a=R8+i*math.pi/4; P.append(tube('rib',[q(brad(.3),.3,a),q(brad(3.6),3.6,a),q(brad(7.0),7.0,a)],.19,I))
    P.append(lathe('foot',[(0,0),(5.25,0),(5.05,.75),(0,.75)],I,8,rot=R8,smooth=False,bevel=.1))
    P.append(lathe('shoulder',[(3.0,6.75),(3.72,6.75),(3.62,7.35),(3.0,7.35)],I,8,rot=R8,smooth=False,closed=True,bevel=.07))
    if neck:
        pr=[(2.95,7.2),(3.32,7.2)]
        for t in range(4): z=7.45+t*.27; pr+=[(3.32,z),(3.45,z+.07),(3.45,z+.13),(3.32,z+.2)]
        P.append(lathe('neck',pr+[(3.32,8.6),(2.95,8.6)],steel(.3),96,closed=True))
    P.append(lathe('pane',[(brad(.7)-.10,.7),(brad(6.9)-.10,6.9),(brad(6.9)-.22,6.9),(brad(.7)-.22,.7)],gl(),8,rot=R8,smooth=False,closed=True))
    if level: P.append(lathe('water',[(0,.78),(brad(.8)-.32,.78),(brad(level)-.32,level-.03),(brad(level)-.42,level),(0,level)],water,8,rot=R8,smooth=False))
    return P
def smoked(t):
    """The far panes of the lantern in smoked glass: t of the wall comes through."""
    m=principled('inside',(.05,.022,.010),rough=.6); nt=m.node_tree; out=nt.nodes['Material Output']; tr=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=t
    nt.links.new(nt.nodes['Principled BSDF'].outputs[0],mx.inputs[1]); nt.links.new(tr.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs[0]); return m
def moka(level=0,lid=0,door=1.5,lit=.55,stream_=1.0,backpane=True,loc=(0,0,0),turn=0,rot=None,scale=1,lean=0):
    from pot import pot
    P=[]; I=iron(); S=bake()
    b=lathe('base',[(0,0),(5.2,0),(3.55,7.2),(0,7.2)],I,8,rot=R8,smooth=False,bevel=.12)
    if door:
        c=prism('doorcut',arch(2.7,4.7),-8,-3.4,I); c.location.z=.55; cut(b,c); P.append(c)
        d=face('door',arch(2.7,4.7),-3.45,glow('door',None,door,ramp=[(0,(1.5,1.0,.42)),(2.0,(1.1,.52,.14)),(4.7,(.55,.12,.018))])); d.location.z=.55; P.append(d)
    P.append(b); P.append(valve(5.0,0))
    P.append(lathe('waist',[(0,7.2),(3.7,7.2),(4.1,7.6),(4.1,8.3),(3.7,8.7),(0,8.7)],I,8,rot=R8,smooth=False,bevel=.08))
    for i in range(8):
        a=R8+i*math.pi/4; q=lambda R,z:(R*math.cos(a),R*math.sin(a),z); P.append(tube('rib',[q(LO,Z0-.1),q(rad(12),12),q(HI,Z1)],.17,I))
    P.append(lathe('sill',[(HI-.35,Z1-.1),(HI+.18,Z1-.1),(HI+.18,Z1+.45),(HI-.35,Z1+.45)],I,8,rot=R8,smooth=False,closed=True,bevel=.06))
    P.append(lathe('pane',[(LO-.06,Z0),(HI-.06,Z1),(HI-.2,Z1),(LO-.2,Z0)],gl(),8,rot=R8,smooth=False,closed=True))
    if backpane:
        v=[];f=[]
        for i in [i for i in range(8) if math.sin(i*math.pi/4)>-.1]:
            k=len(v)
            for R,z in ((LO,Z0),(HI,Z1)):
                for a in (i*math.pi/4-math.pi/8,i*math.pi/4+math.pi/8): v.append((R*math.cos(a),R*math.sin(a),z))
            f.append((k,k+1,k+3,k+2))
        P.append(mesh('back',v,f,smoked(backpane) if 0<backpane<1 else principled('inside',(.10,.045,.02),rough=.6)))
    P.append(lathe('col',[(.75,Z0),(.62,13.6),(.62,14.0),(0,14.0)],steel(.4) if not backpane else S,48))
    if level>0:
        L=Z0+.12+(15.3-Z0)*level
        ram=[(Z0,(.10,.010,.001)),(Z0+(L-Z0)*.35,(.22,.026,.002)),(Z0+(L-Z0)*.72,(.62,.12,.012)),(max(L-.22,Z0+(L-Z0)*.8),(1,.36,.06)),(L-.01,(1,.80,.42))]
        P.append(lathe('coffee',[(0,Z0+.1),(LO-.3,Z0+.1),(rad(L)-.3,L),(0,L)],liquid('brew',ram,emit=4.6*lit,trans=.5),8,rot=R8,smooth=False))
        if lean:  # a leaning pot, a level drink
            import bmesh
            o=P.pop(); bpy.data.objects.remove(o); o=lathe('coffee',[(0,Z0+.1),(LO-.3,Z0+.1),(rad(15.6)-.3,15.6),(0,15.6)],bpy.data.materials['brew'],8,rot=R8,smooth=False); b=bmesh.new(); b.from_mesh(o.data); T=Matrix.Rotation(lean,4,'Y'); b.transform(T); zc=(T@V(0,0,L)).z
            r=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,zc),plane_no=(0,0,1),clear_outer=True); bmesh.ops.holes_fill(b,edges=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]); b.to_mesh(o.data); b.free(); o.rotation_euler=(0,-lean,0); P.append(o)
            nt=bpy.data.materials['brew'].node_tree
            for n in nt.nodes:
                if n.type=='MAP_RANGE': n.inputs[1].default_value+=zc-L; n.inputs[2].default_value+=zc-L
    else: L=Z0+.12
    if stream_>0:  # wells out of the column and runs down it, like a wick
        top,bot=14.2,max(L-.2,Z0)
        wk=glow('wick',None,1.5*lit/.55*min(1,stream_),ramp=[(bot,(.95,.26,.035)),(bot+(top-bot)*.6,(1,.42,.08)),(top,(1,.72,.30))])
        P.append(lathe('wick',[(.95,L-.2),(.80,L+.5),(.74,13.7),(.92,14.0),(.70,14.25),(0,14.32)],wk,48))
    # lid on its hinge, on the handle side
    zl=Z1+.4; hx=HI+.28
    ld=[lathe('lid',[(0,2.55),(HI-.1,.05),(HI-.1,0),(HI+.28,0),(HI+.28,.35),(1.0,3.0),(0,3.0)],I,8,rot=R8,smooth=False,bevel=.09),lathe('knob',[(0,2.9),(.75,2.9),(.75,3.9),(1.15,4.1),(1.15,5.1),(0,5.2)],S,8,rot=R8,smooth=False,bevel=.12)]
    for o in ld: o.location.x=-hx
    P.append(grp('lidg',ld,(hx,0,zl),(0,math.radians(lid),0)))
    if lid: h=lathe('hinge',[(0,-1.1),(.32,-1.1),(.32,1.1),(0,1.1)],I,32); h.rotation_euler=(math.pi/2,0,0); h.location=(hx,0,zl); P.append(h)
    P.append(mesh('spout',[(-3.9,-1.7,Z1+.42),(-3.9,1.7,Z1+.42),(-8.3,0,Z1+.55),(-3.4,-.7,11.6),(-3.4,.7,11.6),(-7.7,0,Z1-.5)],[(0,1,2),(0,2,5,3),(1,4,5,2),(3,5,4),(0,3,4,1)],I))
    poly=fillet([(4.4,Z1+.75),(9.9,Z1+.75,1.1),(9.15,7.0,.7),(7.75,7.0,.6),(8.3,14.1,.5),(4.4,13.2)],.5,8)
    if lid: poly=fillet([(4.4,Z1+.05),(9.9,Z1+.05,1.1),(9.15,7.0,.7),(7.75,7.0,.6),(8.3,14.1,.5),(4.4,13.2)],.5,8)
    hd=prism('handle',poly,-.62,.62,S); bv=hd.modifiers.new('b','BEVEL'); bv.width=.22; bv.segments=4; bv.angle_limit=math.radians(40); P.append(hd)
    return grp('pot',P,loc,rot or (0,0,turn),scale)
