"""Ember bake library: real light, rendered in Cycles, saved as linear EXR. Units are centimetres."""
import bpy, math, sys, time, os
from mathutils import Vector
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW=os.path.join(ROOT,'raw')
CAUSTICS=False
DAY=bool(os.environ.get('DAY'))
SFX='_day' if DAY else ''

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(0.02,0.01,0.005,1); w.node_tree.nodes['Background'].inputs[1].default_value=0.0
    return s
def world(col,st):
    b=bpy.context.scene.world.node_tree.nodes['Background']; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=st

def render(name,w,h,spp=96,transparent=False,bounces=10):
    s=bpy.context.scene; r=s.render; c=s.cycles
    r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100
    c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=0.03
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=bounces; c.transmission_bounces=bounces; c.transparent_max_bounces=12; c.diffuse_bounces=4; c.glossy_bounces=5
    c.sample_clamp_indirect=6; c.caustics_reflective=False; c.caustics_refractive=CAUSTICS; c.blur_glossy=0.6
    r.film_transparent=transparent; r.threads_mode='FIXED'; r.threads=2
    r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='16'
    s.view_settings.view_transform='Standard'
    p=os.path.join(RAW,name+SFX+'.exr'); r.filepath=p; t=time.time()
    bpy.ops.render.render(write_still=True); print('RENDER',name,w,h,round(time.time()-t,1),'s',flush=True)

def link(o): bpy.context.scene.collection.objects.link(o); return o
def mesh(name,v,f,mat=None,smooth=False):
    m=bpy.data.meshes.new(name); m.from_pydata(v,[],f); m.validate(); m.update()
    o=link(bpy.data.objects.new(name,m))
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    if mat: m.materials.append(mat)
    return o
def recalc(o):
    import bmesh
    b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()

# ---- materials
def mat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; return m
def principled(name,col,rough=.5,metal=0,trans=0,ior=1.45,coat=0,bump=0,bscale=2,emit=None,est=0,sheen=0):
    m=mat(name); nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=ior; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=est
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bscale; n.inputs['Detail'].default_value=6
        tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        k=nt.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value=bump; k.inputs['Distance'].default_value=.4
        nt.links.new(n.outputs[0],k.inputs['Height']); nt.links.new(k.outputs[0],b.inputs['Normal'])
    return m
def glow(name,col,st,ramp=None,axis=2):
    """Emission. ramp: [(z,(r,g,b),strength)] along an object axis."""
    m=mat(name); nt=m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF']); e=nt.nodes.new('ShaderNodeEmission')
    nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0])
    if ramp: nt.links.new(zramp(nt,ramp,axis),e.inputs[0]); e.inputs[1].default_value=st
    else: e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=st
    return m
def zramp(nt,ramp,axis=2,swirl=0):
    lo,hi=ramp[0][0],ramp[-1][0]
    tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sx.inputs[0])
    mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=lo; mr.inputs[2].default_value=hi
    src=sx.outputs[axis]
    if swirl:
        mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.55); nt.links.new(tc.outputs['Object'],mp.inputs[0])
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.42; n.inputs['Detail'].default_value=3; n.inputs['Distortion'].default_value=1.1; nt.links.new(mp.outputs[0],n.inputs[0])
        q=nt.nodes.new('ShaderNodeMath'); q.operation='SUBTRACT'; q.inputs[1].default_value=.5; nt.links.new(n.outputs[0],q.inputs[0])
        a=nt.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=swirl; nt.links.new(q.outputs[0],a.inputs[0]); nt.links.new(src,a.inputs[2]); src=a.outputs[0]
    nt.links.new(src,mr.inputs[0]); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(mr.outputs[0],cr.inputs[0])
    els=cr.color_ramp.elements; cr.color_ramp.interpolation='EASE'
    for i,(z,c) in enumerate(ramp):
        t=(z-lo)/(hi-lo); e=els[i] if i<2 else els.new(t)
        if i<2: e.position=t
    for e,(z,c) in zip(sorted(els,key=lambda e:e.position),ramp): e.color=(*c,1)
    return cr.outputs[0]
def liquid(name,ramp,emit=.25,trans=.75,rough=.35,swirl=0,edge=.0):
    """Lit through, like tea in a window. ramp of colours up the height."""
    m=mat(name); nt=m.node_tree; out=nt.nodes['Material Output']; nt.nodes.remove(nt.nodes['Principled BSDF'])
    c=zramp(nt,ramp,2,swirl)
    if edge:
        lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
        p=nt.nodes.new('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=1.7; nt.links.new(lw.outputs['Facing'],p.inputs[0])
        g=nt.nodes.new('ShaderNodeGamma'); nt.links.new(c,g.inputs[0]); k=nt.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY_ADD'; k.inputs[1].default_value=edge*2.2; k.inputs[2].default_value=1; nt.links.new(p.outputs[0],k.inputs[0]); nt.links.new(k.outputs[0],g.inputs[1])
        hs=nt.nodes.new('ShaderNodeHueSaturation'); vv=nt.nodes.new('ShaderNodeMath'); vv.operation='MULTIPLY_ADD'; vv.inputs[1].default_value=-edge*.75; vv.inputs[2].default_value=1; nt.links.new(p.outputs[0],vv.inputs[0]); nt.links.new(vv.outputs[0],hs.inputs['Value']); nt.links.new(g.outputs[0],hs.inputs['Color']); c=hs.outputs[0]
    tr=nt.nodes.new('ShaderNodeBsdfTranslucent'); df=nt.nodes.new('ShaderNodeBsdfDiffuse'); em=nt.nodes.new('ShaderNodeEmission')
    gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=rough; gl.inputs[0].default_value=(1,.85,.7,1)
    em.inputs[1].default_value=emit
    for n in (tr,df,em): nt.links.new(c,n.inputs[0])
    a=nt.nodes.new('ShaderNodeMixShader'); a.inputs[0].default_value=trans; nt.links.new(df.outputs[0],a.inputs[1]); nt.links.new(tr.outputs[0],a.inputs[2])
    g=nt.nodes.new('ShaderNodeMixShader'); g.inputs[0].default_value=.05; nt.links.new(a.outputs[0],g.inputs[1]); nt.links.new(gl.outputs[0],g.inputs[2])
    ad=nt.nodes.new('ShaderNodeAddShader'); nt.links.new(g.outputs[0],ad.inputs[0]); nt.links.new(em.outputs[0],ad.inputs[1]); nt.links.new(ad.outputs[0],out.inputs[0])
    return m

# ---- shapes
def lathe(name,prof,mat,n=128,loc=(0,0,0),closed=False,smooth=True,rot=0,bevel=0,seg=3):
    """prof: [(r,z)]. r 0 ends become a pole."""
    v=[];f=[];ring=[]
    for r,z in prof:
        if r<1e-6: ring.append([len(v)]); v.append((0,0,z))
        else:
            ring.append(list(range(len(v),len(v)+n)))
            v+= [(r*math.cos(rot+2*math.pi*i/n),r*math.sin(rot+2*math.pi*i/n),z) for i in range(n)]
    pairs=list(zip(ring,ring[1:]))+([(ring[-1],ring[0])] if closed else [])
    for a,b in pairs:
        for i in range(n):
            j=(i+1)%n
            if len(a)==1 and len(b)==1: continue
            if len(a)==1: f.append((a[0],b[j],b[i]))
            elif len(b)==1: f.append((a[i],a[j],b[0]))
            else: f.append((a[i],a[j],b[j],b[i]))
    o=mesh(name,v,f,mat,smooth); recalc(o); o.location=loc
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(20)
    return o
def fillet(pts,r,seg=6):
    """Rounds the corners of an open 2D polyline. pts may carry their own radius as a third value."""
    out=[tuple(pts[0][:2])]
    for a,b,c in zip(pts,pts[1:],pts[2:]):
        k=b[2] if len(b)>2 else r; A,B,C=Vector(a[:2]),Vector(b[:2]),Vector(c[:2]); u=(A-B);w=(C-B); d=min(k,u.length*.49,w.length*.49)
        p,q=B+u.normalized()*d,B+w.normalized()*d
        for i in range(seg+1):
            t=i/seg; x=p*(1-t)**2+B*2*t*(1-t)+q*t*t; out.append((x.x,x.y))
    out.append(tuple(pts[-1][:2])); return out
def tube(name,pts,rad,mat,flat=1,res=24,cyclic=False,loc=(0,0,0),typ='BEZIER'):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=rad; cu.bevel_resolution=8; cu.resolution_u=res; cu.use_fill_caps=True
    sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.order_u=4; sp.use_endpoint_u=True; sp.use_cyclic_u=cyclic
    for p,q in zip(sp.points,pts): p.co=(*q,1)
    o=link(bpy.data.objects.new(name,cu)); o.location=loc; cu.materials.append(mat); o.scale=(1,flat,1); return o
def arch(w,h,n=48):
    """An arched door, foot on z=0, as (x,z)."""
    r=w/2; return [(-r,0)]+[(r*math.cos(math.pi-math.pi*i/n),h-r+r*math.sin(math.pi-math.pi*i/n)) for i in range(n+1)]+[(r,0)]
def prism(name,poly,y0,y1,mat):
    n=len(poly); v=[(x,y0,z) for x,z in poly]+[(x,y1,z) for x,z in poly]
    f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=mesh(name,v,f,mat); recalc(o); return o
def face(name,poly,y,mat):
    n=len(poly); return mesh(name,[(x,y,z) for x,z in poly],[tuple(range(n))],mat)
def box(name,x0,x1,y0,y1,z0,z1,mat,bevel=0):
    o=prism(name,[(x0,z0),(x0,z1),(x1,z1),(x1,z0)],y0,y1,mat)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=4
    return o
def cut(o,tool):
    m=o.modifiers.new('cut','BOOLEAN'); m.object=tool; m.operation='DIFFERENCE'; m.solver='EXACT'; tool.hide_render=True; tool.hide_viewport=True
def wallwith(name,poly,W,H,y,th,mat,z0=-10):
    """A wall with one hole."""
    o=box(name,-W,W,y,y+th,z0,H,mat); cut(o,prism(name+'c',poly,y-5,y+th+5,mat)); return o
def area(loc,to,sx,sy,col,st,spread=180,vis=False):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=st; l.color=col; l.spread=math.radians(spread)
    o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=vis; return o
def point(loc,col,st,r=.5):
    l=bpy.data.lights.new('p','POINT'); l.energy=st; l.color=col; l.shadow_soft_size=r; o=link(bpy.data.objects.new('p',l)); o.location=loc; o.visible_camera=False; o.visible_transmission=False; return o
def sun(frm,to,col,st,ang=.6):
    l=bpy.data.lights.new('s','SUN'); l.energy=st; l.color=col; l.angle=math.radians(ang); o=link(bpy.data.objects.new('s',l))
    o.rotation_euler=(Vector(to)-Vector(frm)).to_track_quat('-Z','Y').to_euler(); return o
def camera(loc,to,lens=50,shift=(0,0),fstop=0,focus=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_fit='HORIZONTAL'; c.sensor_width=24; c.shift_x,c.shift_y=shift; c.clip_end=5000
    o=link(bpy.data.objects.new('c',c)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop/10; c.dof.focus_distance=focus
    bpy.context.scene.camera=o; return o

# ---- drinks. Colours are what light does through them, not the paint.
ESP=(.13,.018,.003); LONG=(.34,.075,.012); CREMA=(1,.50,.12); CMILK=(.80,.27,.055); MILK=(1,.82,.56); FOAM=(1.08,.90,.62); CHOC=(.07,.015,.007); WHIP=(1,.60,.20)
G=dict(cup=(9.2,7.6),tall=(7.6,10.4),small=(5.8,5.4),mid=(8.2,7.2),glass=(7.4,12.2))
def band(*b):
    """[(colour, share)] bottom up to a softly blended ramp of 0..1."""
    tot=sum(s for _,s in b); z=0; out=[]
    for i,(c,s) in enumerate(b):
        s/=tot; a,e=z,z+s; k=min(.075,s*.45); out+= [(a+(k if i else 0),c),(e-(k if i<len(b)-1 else 0),c)]; z=e
    return out
DRINKS={
 'espresso':('small',band((ESP,.86),(CREMA,.14))), 'italian':('small',band((ESP,.62),(WHIP,.38))),
 'americano':('tall',band((LONG,.94),(CREMA,.06))), 'cappuccino':('cup',band((ESP,.34),(CMILK,.34),(FOAM,.32))),
 'latte':('tall',band((ESP,.2),(CMILK,.66),(FOAM,.14))), 'flatwhite':('mid',band((ESP,.38),(CMILK,.54),(FOAM,.08))),
 'mocha':('tall',band((CHOC,.16),(ESP,.24),(CMILK,.46),(FOAM,.14))), 'cafeaulait':('mid',band((CMILK,.96),(FOAM,.04))),
 'icedlatte':('glass',band((MILK,.55),(CMILK,.15),(ESP,.3))), 'icedmocha':('glass',band((CHOC,.2),(MILK,.4),(ESP,.4))),
 'dalgona':('glass',band((MILK,.68),(WHIP,.32))), 'butterscotch':('glass',band((CMILK,.72),(FOAM,.28))),
 'darkchoc':('glass',band((LONG,.72),(FOAM,.28))), 'cookies':('glass',band(((.8,.55,.36),.72),(FOAM,.28))),
}
GLASS=None
def glassmat():
    global GLASS
    GLASS=principled('glass',(1,.97,.93),rough=.02,trans=1,ior=1.42); return GLASS
def cup(kind='cappuccino',loc=(0,0,0),turn=0,fill=1.0,emit=.12,handle=True,scale=1,trans=.75):
    typ,ramp=DRINKS[kind]; W,H=G[typ]; R=W/2; gm=glassmat(); b=R*(.62 if typ=='cup' else .74 if typ!='glass' else .8); t=.22
    outer=[(0,0),(b-.1,0,.25),(b+ (R-b)*.34 if typ=='cup' else b+(R-b)*.3,H*.22,1.6),(R,H,.1)] if typ=='cup' else [(0,0),(b,0,.35),(R,H,.1)]
    fo=fillet(outer[:-1]+[(R,H)],.4,10)
    inn=[(0,.55),(b-t-.1,.55,.4),(b+(R-b)*.34-t,H*.24,1.6),(R-t,H)] if typ=='cup' else [(0,.6),(b-t,.6,.45),(R-t,H)]
    fi=fillet(inn,.4,10)
    e=bpy.data.objects.new('cup_'+kind,None); link(e); parts=[]
    lip=[(R-t*.15,H+.10),(R-t*.5,H+.14),(R-t*.85,H+.10)]
    parts.append(lathe('glass',fo+lip+fi[::-1],gm,128))
    top=H*(.90 if typ!='glass' else .86); z0=.60; lv=z0+(top-z0)*fill
    # the liquid follows the inner wall, a hair inside
    pf=[(max(0,r-.03),max(z,z0)) for r,z in fi if z<=lv]; rr=pf[-1][0]+(lv-pf[-1][1])*((R-b)/H)
    pf=[(0,z0+.01)]+[p for p in pf if p[0]>0]+[(rr-.05,lv),(rr-.35,lv-.04 if typ!='cup' else lv+.10),(0,lv-.05 if typ!='cup' else lv+.16)]
    lm=liquid('l_'+kind,[(z0+(top-z0)*u,c) for u,c in ramp],emit=emit,trans=trans,swirl=(top-z0)*.20,edge=.8)
    parts.append(lathe('liq',pf,lm,128))
    if handle and typ!='glass':
        s=H*.5; x=lambda z:b+(R-b)*(z/H)
        if typ=='cup': pts=[(R-.35,0,H*.80),(R+.6,0,H*.86),(R+2.3,0,H*.84),(R+2.5,0,H*.55),(R+1.2,0,H*.34),(b+(R-b)*.62,0,H*.30)]
        else: pts=[(x(H*.84)-.12,0,H*.84),(R+.8,0,H*.88),(R+2.0,0,H*.82),(R+2.0,0,H*.45),(R+.9,0,H*.24),(x(H*.26)-.12,0,H*.26)]
        k=.36 if typ!='small' else .27
        parts.append(tube('h',pts,k,gm,flat=1.25))
    for p in parts: p.parent=e
    e.location=loc; e.rotation_euler=(0,0,turn); e.scale=(scale,)*3; return e
def door_ramp(h): return [(-1,(1.5,1.05,.52)),(h*.09,(1.5,.88,.33)),(h*.26,(.85,.30,.065)),(h*.52,(.36,.075,.013)),(h*.80,(.13,.018,.004)),(h*1.05,(.045,.006,.002)),(h*2.4,(.01,.002,.001))]

if DAY:  # the same door on a bright morning: cream walls, honey in the doorway
    def door_ramp(h): return [(-1,(5.5,4.4,2.7)),(h*.09,(5,3.6,1.9)),(h*.26,(3.2,1.55,.46)),(h*.50,(1.35,.40,.065)),(h*.78,(.46,.095,.013)),(h*1.02,(.16,.022,.004)),(h*2.4,(.1,.012,.002))]
def walls(rgb): return (.80,.60,.36) if DAY else rgb
def tops(rgb): return (.72,.46,.24) if DAY else rgb
