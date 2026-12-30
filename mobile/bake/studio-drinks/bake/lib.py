"""Coffee Ghor studio: geometry, materials, light, film. 1 unit = 1 dm."""
import bpy, math, numpy as np, os, sys, color
from mathutils import Vector, Matrix
from math import sin, cos, pi, radians
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C=bpy.context
def srgb(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in v)+(1,)
def reset(w,h,spp=64,transparent=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.use_adaptive_sampling=True; c.adaptive_threshold=.02
    c.max_bounces=14; c.transmission_bounces=12; c.glossy_bounces=6; c.diffuse_bounces=4; c.transparent_max_bounces=12
    c.caustics_reflective=False; c.caustics_refractive=True; c.blur_glossy=.6; c.sample_clamp_indirect=6
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
    s.render.film_transparent=transparent; c.film_transparent_glass=True; c.film_transparent_roughness=.3
    s.view_settings.view_transform='Raw'
    w_=bpy.data.worlds.new('w'); s.world=w_; w_.use_nodes=True
    return s
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mesh(name,verts,faces,mat=None,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(v) for v in verts],[],faces); m.validate(); m.update()
    o=link(bpy.data.objects.new(name,m))
    if smooth: m.shade_smooth()
    if mat: m.materials.append(mat)
    return o
def loft(name,rings,mat,cap0=True,cap1=True,smooth=False,closed=False):
    n=len(rings[0]); V=[p for r in rings for p in r]; F=[]
    R=len(rings)
    for i in range(R if closed else R-1):
        j=(i+1)%R
        for k in range(n):
            l=(k+1)%n; F.append((i*n+k,i*n+l,j*n+l,j*n+k))
    if not closed:
        if cap0: F.append(tuple(reversed(range(n))))
        if cap1: F.append(tuple((R-1)*n+k for k in range(n)))
    return mesh(name,V,F,mat,smooth)
def lathe(name,prof,mat,n=128,closed=False,cap0=False,cap1=False,off=(0,0,0)):
    """prof [(r,z)]; r=0 allowed through a tiny radius"""
    rings=[[(max(r,1e-4)*cos(2*pi*k/n)+off[0],max(r,1e-4)*sin(2*pi*k/n)+off[1],z+off[2]) for k in range(n)] for r,z in prof]
    return loft(name,rings,mat,cap0,cap1,True,closed)
def fillet(prof,rad,seg=5):
    """round the corners of an open 2D profile. rad: number or list per point"""
    out=[prof[0]]
    for i in range(1,len(prof)-1):
        r=rad[i] if isinstance(rad,(list,tuple)) else rad
        p=np.array(prof[i],float); a=np.array(prof[i-1],float)-p; b=np.array(prof[i+1],float)-p
        la,lb=np.linalg.norm(a),np.linalg.norm(b); d=min(r,la*.45,lb*.45)
        if d<1e-4: out.append(tuple(p)); continue
        p0=p+a/la*d; p1=p+b/lb*d
        for t in np.linspace(0,1,seg+1): out.append(tuple((1-t)**2*p0+2*t*(1-t)*p+t*t*p1))
    out.append(prof[-1]); return out
def bevel(o,w=.012,seg=3,angle=20):
    m=o.modifiers.new('b','BEVEL'); m.width=w; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=radians(angle); m.harden_normals=True
    o.data.shade_smooth(); return o
def tube(name,pts,rad,mat,res=16,cyclic=False):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=res; cu.resolution_u=24; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for i,(b,p) in enumerate(zip(sp.bezier_points,pts)):
        b.co=p; b.handle_left_type=b.handle_right_type='AUTO'; b.radius=rad[i] if isinstance(rad,(list,tuple)) else rad
    sp.use_cyclic_u=cyclic
    o=link(bpy.data.objects.new(name,cu)); cu.materials.append(mat); return o
# ---------- materials
class N:
    def __init__(s,m): s.t=m.node_tree; s.n=s.t.nodes; s.l=s.t.links
    def __call__(s,t,**kw):
        x=s.n.new(t); ins=kw.pop('i',{})
        for k,v in kw.items(): setattr(x,k,v)
        for k,v in ins.items(): s.set(x,k,v)
        return x
    def set(s,x,k,v):
        if hasattr(v,'is_output') : s.l.new(v,x.inputs[k])
        else: x.inputs[k].default_value=v
    def ramp(s,fac,stops,interp='EASE'):
        r=s.n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation=interp; e=r.color_ramp.elements
        for i,(p,c) in enumerate(stops):
            el=e[i] if i<2 else e.new(p)
            el.position=p; el.color=srgb(c) if isinstance(c,str) else (c if isinstance(c,tuple) else (c,c,c,1))
        s.l.new(fac,r.inputs[0]); return r.outputs[0]
    def math(s,op,a,b=0,clamp=False):
        x=s.n.new('ShaderNodeMath'); x.operation=op; x.use_clamp=clamp; s.set(x,0,a); s.set(x,1,b); return x.outputs[0]
def mat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=N(m); n.n.clear()
    out=n('ShaderNodeOutputMaterial'); return m,n,out
def pbr(name,col='#888888',rough=.4,metal=0,**kw):
    m,n,out=mat(name); p=n('ShaderNodeBsdfPrincipled')
    n.set(p,'Base Color',srgb(col) if isinstance(col,str) else col); n.set(p,'Roughness',rough); n.set(p,'Metallic',metal)
    for k,v in kw.items(): n.set(p,k.replace('_',' '),v)
    n.l.new(p.outputs[0],out.inputs[0]); return m,n,p
def aluminium(rough=.2,tint=(.92,.905,.885,1)):
    m,n,p=pbr('alu',tint,rough,1)
    tc=n('ShaderNodeTexCoord').outputs['Object']
    mp=n('ShaderNodeMapping',i={0:tc}); mp.inputs['Scale'].default_value=(60,60,2.2)
    st=n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':3.,'Detail':4.,'Roughness':.6}).outputs[0]
    big=n('ShaderNodeTexNoise',i={'Vector':tc,'Scale':2.6,'Detail':2.}).outputs[0]
    r=n.math('ADD',n.math('MULTIPLY',st,.16),n.math('MULTIPLY',big,.2)); r=n.math('ADD',r,rough-.17,True)
    n.set(p,'Roughness',r)
    cast=n('ShaderNodeTexNoise',i={'Vector':tc,'Scale':5.,'Detail':1.}).outputs[0]
    b=n('ShaderNodeBump',i={'Height':n.math('ADD',n.math('MULTIPLY',cast,.6),n.math('MULTIPLY',st,.05)),'Strength':.10,'Distance':.05})
    n.set(p,'Normal',b.outputs[0]); return m
def glass(tint=(1,1,1,1),rough=0.0,ior=1.47):
    m,n,out=mat('glass'); g=n('ShaderNodeBsdfGlass',i={'Color':tint,'Roughness':rough,'IOR':ior})
    t=n('ShaderNodeBsdfTransparent',i={'Color':(.93,.9,.86,1)}); lp=n('ShaderNodeLightPath')
    mx=n('ShaderNodeMixShader'); n.l.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); n.l.new(g.outputs[0],mx.inputs[1]); n.l.new(t.outputs[0],mx.inputs[2])
    n.l.new(mx.outputs[0],out.inputs[0]); return m
def liquid(stops,z0,z1,swirl=.05,rough=.12,sss=.25,seed=0,bubble=None):
    """opaque coffee and milk. Colour by height, boundaries torn by turbulence. bubble=(z,amount) adds foam cells above z"""
    m,n,p=pbr('liq','#000000',rough); g=n('ShaderNodeNewGeometry').outputs['Position']
    sx=n('ShaderNodeSeparateXYZ',i={0:g}).outputs[2]
    mp=n('ShaderNodeMapping',i={0:g}); mp.inputs['Scale'].default_value=(1,1,.45); mp.inputs['Location'].default_value=(seed,seed*2,seed*.7)
    no=n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':4.2,'Detail':7.,'Roughness':.62,'Distortion':1.4}).outputs[0]
    f=n.math('DIVIDE',n.math('SUBTRACT',sx,z0),z1-z0); f=n.math('ADD',f,n.math('MULTIPLY',n.math('SUBTRACT',no,.5),swirl),True)
    n.set(p,'Base Color',n.ramp(f,stops,'EASE')); n.set(p,'Subsurface Weight',sss); n.set(p,'Subsurface Radius',(1,.55,.3)); n.set(p,'Subsurface Scale',.06); n.set(p,'IOR',1.36)
    return m
def foam(col='#F4E3C8',dust=None,dustc='#6A2F12',scale=26,sss=.6,bump=.35):
    m,n,p=pbr('foam',col,.5); g=n('ShaderNodeNewGeometry').outputs['Position']
    v=n('ShaderNodeTexVoronoi',i={'Vector':g,'Scale':float(scale)}).outputs[0]; v2=n('ShaderNodeTexVoronoi',i={'Vector':g,'Scale':scale*2.7}).outputs[0]
    no=n('ShaderNodeTexNoise',i={'Vector':g,'Scale':5.,'Detail':3.}).outputs[0]
    h=n.math('ADD',n.math('MULTIPLY',v,.5),n.math('ADD',n.math('MULTIPLY',v2,.25),n.math('MULTIPLY',no,.9)))
    n.set(p,'Normal',n('ShaderNodeBump',i={'Height':h,'Strength':bump,'Distance':.03}).outputs[0])
    n.set(p,'Subsurface Weight',sss); n.set(p,'Subsurface Radius',(1,.6,.35)); n.set(p,'Subsurface Scale',.12)
    c=srgb(col)
    tone=n.ramp(no,[(.3,dust[0] if dust else col),(.62,col)])
    if dust:
        sp=n('ShaderNodeTexNoise',i={'Vector':g,'Scale':38.,'Detail':5.,'Roughness':.75}).outputs[0]
        xy=n('ShaderNodeSeparateXYZ',i={0:g}); r=n.math('SQRT',n.math('ADD',n.math('POWER',n.math('SUBTRACT',xy.outputs[0],dust[2]),2.),n.math('POWER',n.math('SUBTRACT',xy.outputs[1],dust[3]),2.)))
        fall=n.math('SUBTRACT',1.,n.math('DIVIDE',r,dust[1]),True)
        k=n.math('MULTIPLY',n.math('ADD',n.math('SUBTRACT',sp,.62),n.math('MULTIPLY',fall,.30)),9.,True)
        mx=n('ShaderNodeMix',data_type='RGBA'); n.set(mx,0,k); n.l.new(tone,mx.inputs[6]); mx.inputs[7].default_value=srgb(dustc); tone=mx.outputs[2]
    n.set(p,'Base Color',tone); return m
def bakelite(): 
    m,n,p=pbr('bake','#120A07',.3,**{'Coat_Weight':.35,'Coat_Roughness':.18}); return m
# ---------- light
def area(loc,target,size,power,col='#FFFFFF',shape='RECTANGLE',spread=180,cam=False,gloss=True):
    l=bpy.data.lights.new('a','AREA'); l.shape=shape; l.size=size[0]; l.size_y=size[1]; l.energy=power; l.color=srgb(col)[:3]; l.spread=radians(spread)
    o=link(bpy.data.objects.new('a',l)); o.location=loc; d=Vector(target)-Vector(loc); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); o.visible_camera=cam; o.visible_glossy=gloss; o.visible_transmission=False
    return o
def world(col='#1A0C06',k=.2):
    b=bpy.context.scene.world.node_tree.nodes; bg=b.get('Background') or b.new('ShaderNodeBackground')
    o=b.get('World Output') or b.new('ShaderNodeOutputWorld'); bpy.context.scene.world.node_tree.links.new(bg.outputs[0],o.inputs[0])
    bg.inputs[0].default_value=srgb(col); bg.inputs[1].default_value=k
def sweep(stops,floor,depth=5.,back=6.,rad=2.2,top=9.,gain=1.,rough=.45,spec=.35,glow=None,fz=(.05,1.6)):
    """seamless paper: lit floor that turns into a self lit gradient wall. stops by wall height z/top"""
    n_=28; prof=[(-depth,0),(back-rad,0)]+[(back-rad+rad*sin(t),rad-rad*cos(t)) for t in np.linspace(0,pi/2,n_)[1:]]+[(back,top)]
    W=14; V=[];F=[]
    for y,z in prof: V+=[(-W,y,z),(W,y,z)]
    for i in range(len(prof)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))
    m,n,out=mat('sweep'); g=n('ShaderNodeNewGeometry').outputs['Position']; xyz=n('ShaderNodeSeparateXYZ',i={0:g})
    z=n.math('DIVIDE',xyz.outputs[2],top); z=n.math('ADD',z,0,True); em=n.ramp(z,color.grad(stops),'LINEAR')
    if glow: # (x,z,radius,colour,strength): a lamp on the paper
        dx=n.math('SUBTRACT',xyz.outputs[0],glow[0]); dz=n.math('SUBTRACT',xyz.outputs[2],glow[1])
        r=n.math('DIVIDE',n.math('SQRT',n.math('ADD',n.math('MULTIPLY',dx,dx),n.math('MULTIPLY',dz,dz))),glow[2])
        k=n.math('POWER',2.718,n.math('MULTIPLY',n.math('MULTIPLY',r,r),-1.)); k=n.math('MULTIPLY',k,glow[4])
        mx=n('ShaderNodeMix',data_type='RGBA'); n.set(mx,0,k); n.l.new(em,mx.inputs[6]); mx.inputs[7].default_value=tuple(color.undo(color.h2(glow[3])))+(1,); em=mx.outputs[2]
    e=n('ShaderNodeEmission'); n.l.new(em,e.inputs[0]); e.inputs[1].default_value=gain
    p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Base Color',srgb(floor) if isinstance(floor,str) else n.ramp(n.math('DIVIDE',n.math('ADD',xyz.outputs[1],1.),4.,True),floor,'EASE')); n.set(p,'Roughness',rough); n.set(p,'Specular IOR Level',spec)
    mix=n('ShaderNodeMixShader'); mr=n('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); n.set(mr,0,xyz.outputs[2]); n.set(mr,1,fz[0]); n.set(mr,2,fz[1])
    n.l.new(mr.outputs[0],mix.inputs[0]); n.l.new(p.outputs[0],mix.inputs[1]); n.l.new(e.outputs[0],mix.inputs[2]); n.l.new(mix.outputs[0],out.inputs[0])
    return mesh('sweep',V,F,m,True)
def camera(loc,target,lens=85,shift=(0,0),fstop=None,focus=None,sensor=36):
    c=bpy.data.cameras.new('c'); o=link(bpy.data.objects.new('c',c)); o.location=loc; d=Vector(target)-Vector(loc); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    c.lens=lens; c.sensor_width=sensor; c.sensor_fit='HORIZONTAL'; c.shift_x,c.shift_y=shift; c.clip_end=200
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop/10; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    bpy.context.scene.camera=o; return o
def render(name):
    """scene linear RGBA float npy"""
    s=bpy.context.scene; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='32'; s.render.image_settings.color_mode='RGBA'
    f=f'{ROOT}/raw/{name}.exr'; s.render.filepath=f; bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(f,check_existing=False); im.colorspace_settings.name='Non-Color'; w,h=im.size
    a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(h,w,4)[::-1]; np.save(f'{ROOT}/raw/{name}.npy',a); os.remove(f); return a
