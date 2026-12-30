"""Stage and props for the step pictures. Same light, same paper, same film as the director's sets. 1 unit = 1 dm."""
import sys,time
from objects import *; import film
from mathutils import noise as nz
W,H=390,430
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def frame(S,spp):
    s=reset(int(W*S),int(H*S),spp); s.render.threads_mode='FIXED'; s.render.threads=int(os.environ.get('T','2')); s.cycles.adaptive_threshold=.03; return s
PAPER=[(0,'#BE6A32'),(.12,'#A8511F'),(.30,'#7A3011'),(.50,'#481709'),(.72,'#220C07'),(.90,'#130805'),(1,'#120705')]
def floor(stops=PAPER,glow=(.74,.46,.34,.26,'#D0601E',.50),lit='#5A2410',k=.80,rough=.5,ang=.16):
    """seamless paper. The gradient is painted across the frame, so every set stands on the same sweep; the lamps only add shadow and pool. glow=(x,y,rx,ry,colour,amount)"""
    m,n,out=mat('pl'); w=n('ShaderNodeTexCoord').outputs['Window']; xy=n('ShaderNodeSeparateXYZ',i={0:w}); u,v=xy.outputs[0],xy.outputs[1]
    t=n.math('ADD',v,n.math('MULTIPLY',n.math('SUBTRACT',.5,u),ang),True); em=n.ramp(t,color.grad(stops),'LINEAR')
    if glow:
        dx=n.math('DIVIDE',n.math('SUBTRACT',u,glow[0]),glow[2]); dy=n.math('DIVIDE',n.math('SUBTRACT',v,glow[1]),glow[3])
        g=n.math('MULTIPLY',n.math('POWER',2.718,n.math('MULTIPLY',n.math('ADD',n.math('MULTIPLY',dx,dx),n.math('MULTIPLY',dy,dy)),-1.)),glow[5])
        mx=n('ShaderNodeMix',data_type='RGBA'); n.set(mx,0,g); n.l.new(em,mx.inputs[6]); mx.inputs[7].default_value=tuple(color.undo(color.h2(glow[4])))+(1,); em=mx.outputs[2]
    p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Base Color',srgb(lit)); n.set(p,'Roughness',rough); n.set(p,'Specular IOR Level',.3); n.l.new(em,p.inputs['Emission Color']); lp=n('ShaderNodeLightPath').outputs['Is Camera Ray']; n.set(p,'Emission Strength',n.math('ADD',n.math('MULTIPLY',lp,k*.62),k*.38)); n.l.new(p.outputs[0],out.inputs[0])
    return mesh('floor',[(-300,-300,0),(300,-300,0),(300,300,0),(-300,300,0)],[(0,1,2,3)],m)
def lights(h=.9,k=1.,rim=1.,front=1.,top=1.,low=1.):
    area((-3.2,.8,h+3.7),(0,0,h),(1.6,3.0),215*k,'#FFF1DE'); area((2.8,1.0,h+1.7),(0,0,h),(.4,2.6),110*rim,'#FF9A4A')
    area((-.4,-4.2,h+5.5),(0,0,h-.3),(4.2,2.4),200*top,'#FFEBD0'); area((-2.6,-5,h),(0,0,h-.1),(.9,2.5),60*low,'#FFD9B0')
def card(az,dist,z,size,power,col='#FFEAD0',h=1.):
    a=radians(az); return area((dist*cos(a),dist*sin(a),z),(0,0,h),size,power,col)
def facets(rot,camaz=-93,z=.5,p=(26,60,14),n=(22.5,)):
    """a card for every visible facet: bright on the left, quiet in front, ember on the right"""
    d=math.degrees(rot); N=[]
    for k in range(8):
        a=(d+22.5+45*k-camaz+180)%360-180
        if abs(a)<72: N.append(a)
    N.sort(); cols=['#FFEAD0','#FFEAD0','#FFB06A','#FF9A4A']
    for i,a in enumerate(N):
        w=p[min(i,len(p)-1)]; card(camaz+2*a,4.6,z,(1.7,1.7),w,cols[i if len(N)>2 else i+1])
def skirt(cx=0,cy=0,R=2.4,z=.004,k=1.):
    """a printed reflector lying round the set, seen only by the metal: cream left, black in front, ember right"""
    m,n,out=mat('sk'); g=n('ShaderNodeNewGeometry').outputs['Position']; xy=n('ShaderNodeSeparateXYZ',i={0:g}); a=n.math('ARCTAN2',n.math('SUBTRACT',xy.outputs[1],cy),n.math('SUBTRACT',xy.outputs[0],cx))
    t=n.math('DIVIDE',n.math('ADD',a,pi),pi,True) # 0 = left, .5 = front, 1 = right
    c=n.ramp(t,[(0,(.30,.13,.05,1)),(.10,(.95,.62,.36,1)),(.19,(1.25,.92,.62,1)),(.27,(.34,.12,.04,1)),(.42,(.085,.026,.010,1)),(.62,(.05,.016,.008,1)),(.76,(.34,.09,.02,1)),(.86,(1.1,.40,.10,1)),(1,(.25,.07,.02,1))])
    e=n('ShaderNodeEmission',i={'Color':c,'Strength':k}); n.l.new(e.outputs[0],out.inputs[0])
    o=lathe('skirt',[(0,z),(R*.4,z),(R,z)],m,96); o.location=(cx,cy,0); o.visible_camera=o.visible_diffuse=o.visible_shadow=o.visible_transmission=False; return o
def ice_m():
    m,n,out=mat('icem'); g=n('ShaderNodeBsdfGlass',i={'Color':(.985,.995,1,1),'Roughness':.03,'IOR':1.31}); p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Base Color',srgb('#F2F6F4')); n.set(p,'Roughness',.35); n.set(p,'Subsurface Weight',.6); n.set(p,'Subsurface Scale',.10)
    gg=n('ShaderNodeTexCoord').outputs['Object']; no=n('ShaderNodeTexNoise',i={'Vector':gg,'Scale':7.,'Detail':5.,'Distortion':1.}).outputs[0]
    tr=n('ShaderNodeBsdfTransparent',i={'Color':(.95,.96,.96,1)}); lp=n('ShaderNodeLightPath'); mx=n('ShaderNodeMixShader'); n.set(mx,0,n.ramp(no,[(.36,.10),(.70,.52)])); n.l.new(g.outputs[0],mx.inputs[1]); n.l.new(p.outputs[0],mx.inputs[2])
    m2=n('ShaderNodeMixShader'); n.l.new(lp.outputs['Is Shadow Ray'],m2.inputs[0]); n.l.new(mx.outputs[0],m2.inputs[1]); n.l.new(tr.outputs[0],m2.inputs[2]); n.l.new(m2.outputs[0],out.inputs[0]); return m
def view(target,az=-5,el=35,dist=10.,width=3.4,at=(195,265),fstop=None,focus=None):
    """width: how many units the 390 pt span at the target. at: where the target lands, in points"""
    a,e=radians(az-90),radians(el); t=Vector(target); loc=t+Vector((cos(a)*cos(e),sin(a)*cos(e),sin(e)))*dist
    return camera(tuple(loc),target,36*dist/width,shift=(-(at[0]-W/2)/W,(at[1]-H/2)/W),fstop=fstop,focus=focus)
# ---------- materials
def steel(r=.16): return aluminium(r)
def iron(): return pbr('iron','#17100C',.42,.6)[0]
def brass(r=.22): return pbr('brass','#C98A3A',r,1)[0]
def water_m(tint='#E4F2F0'):
    m,n,out=mat('water'); g=n('ShaderNodeBsdfGlass',i={'Color':srgb(tint),'Roughness':.0,'IOR':1.33}); t=n('ShaderNodeBsdfTransparent',i={'Color':(.92,.95,.95,1)}); lp=n('ShaderNodeLightPath'); mx=n('ShaderNodeMixShader')
    n.l.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); n.l.new(g.outputs[0],mx.inputs[1]); n.l.new(t.outputs[0],mx.inputs[2]); n.l.new(mx.outputs[0],out.inputs[0]); return m
def falling_m(tint='#F4F1EE',k=.34):
    """running water: glass with a little air in it, so it reads against the dark"""
    m=water_m(tint); n=N(m); out=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; src=out.inputs[0].links[0].from_socket
    p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Base Color',srgb('#FAF0E8')); n.set(p,'Roughness',.25); n.set(p,'Emission Color',srgb('#F6E8DC')); n.set(p,'Emission Strength',.10)
    g=n('ShaderNodeNewGeometry').outputs['Position']; mp=n('ShaderNodeMapping',i={0:g}); mp.inputs['Scale'].default_value=(34,34,3.2); no=n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':1.,'Detail':3.}).outputs[0]
    mx=n('ShaderNodeMixShader'); n.set(mx,0,n.math('MULTIPLY',n.math('SUBTRACT',no,.30),k*3.2,True)); n.l.new(src,mx.inputs[1]); n.l.new(p.outputs[0],mx.inputs[2]); n.l.new(mx.outputs[0],out.inputs[0]); return m
def lit_water(tint='#E6F2F3',k=.50,em=.15):
    """standing water in a dark vessel: clear, but it carries its own light"""
    m=water_m(tint); n=N(m); out=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; src=out.inputs[0].links[0].from_socket
    p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Base Color',srgb('#A9CDD3')); n.set(p,'Roughness',.12); n.set(p,'Emission Color',srgb('#9CC4CB')); n.set(p,'Emission Strength',em)
    mx=n('ShaderNodeMixShader'); n.set(mx,0,k); n.l.new(src,mx.inputs[1]); n.l.new(p.outputs[0],mx.inputs[2]); n.l.new(mx.outputs[0],out.inputs[0]); return m
def tap(end,m=None,r=.10,reach=1.1,rise=.45,back=.9,foot=0,wash=True):
    """a chrome swan neck whose mouth is at end"""
    st=m or steel(.12); x,y,z=end; bx,by=x-reach,y+back; q=lambda t,h:(x+(bx-x)*t,y+(by-y)*t,z+h)
    tube('tap',[(bx,by,foot),(bx,by,z+rise*.2),q(.86,rise*.86),q(.5,rise*1.25),q(.14,rise*.86),q(0,rise*.2),(x,y,z+.02)],r,st)
    lathe('mouth',fillet([(r*.80,-.01),(r*1.22,-.01),(r*1.22,.16),(r*1.0,.17)],.012),st,64,off=(x,y,z)); lathe('foot',fillet([(0,0),(r*2.0,0),(r*2.0,.06),(r*1.3,.10),(r*1.3,.20),(0,.20)],.015),st,64,off=(bx,by,foot)); return st
def pour_kettle(tip,tilt=40,side=1,scale=1.,az=0):
    """kettle tipped so that its spout mouth is at tip. side 1 pours toward +x"""
    t=radians(-tilt); lx,lz=-1.50,1.06; X=lx*cos(t)+lz*sin(t); Z=-lx*sin(t)+lz*cos(t); a=pi if side>0 else 0; a+=az
    k=kettle((tip[0]-X*cos(a)*scale,tip[1]-X*sin(a)*scale,tip[2]-Z*scale),(0,t,a)); k.scale=(scale,)*3; return k
def ceramic(col='#EFE0C8',r=.28): return pbr('cer',col,r,**{'Coat_Weight':.3,'Coat_Roughness':.1,'Subsurface_Weight':.15,'Subsurface_Scale':.05})[0]
def milk_m(col='#F7ECD9'): return pbr('milk',col,.2,**{'Subsurface_Weight':.5,'Subsurface_Scale':.08})[0]
def grounds_m(s=52.): return grainy('#2E1107',.85,s,1.,col2='#6E3A1A')
def sugar_m(): return grainy('#FFF8EC',.5,80.,.6,.35)
# ---------- props
def bar(name,pts,w,t,m,seg=1):
    """flat iron bar along pts in the xz sense: width w across, thickness t"""
    o=tube(name,pts,1,m); return o
def spoon(L=1.5,bw=.21,bl=.36,depth=.085,m=None,loc=(0,0,0),rot=(0,0,0),curve=.10,hw=.052):
    """a real spoon: bowl at the origin, handle running to +x"""
    nt,nv=64,16; V=[];F=[]
    T=np.linspace(0,1,nt)**1.0
    for t in T:
        x=-bl+t*(L+bl)
        if x<bl*.96:
            u=x/bl; w=bw*max(0,1-abs(u)**2.2)**.5*(1-.10*u); 
        else: w=0
        nk=ss(np.array(x),bl*.55,bl*1.5); hwx=hw*(.62+.75*max(0,(x-bl*1.3)/(L-bl*1.3))**1.4)
        endc=1 if x<L-.10 else math.sqrt(max(0,1-((x-(L-.10))/.10)**2))
        w=max(w,hwx*float(ss(np.array(x),bl*.5,bl*.9))*endc,.002)
        d=depth*(max(0,1-(x/bl)**2)**.8 if abs(x)<bl else 0)
        zc=curve*math.sin(min(1,max(0,(x-bl*.7)/(L-bl*.7)))*pi*.9)
        for v in np.linspace(-1,1,nv+1):
            V.append((x,v*w,zc-d*(1-abs(v)**2.2)+(.012*(1-v*v) if x>bl else 0)))
    k=nv+1
    for i in range(nt-1):
        for j in range(nv): F.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
    o=mesh('spoon',V,F,m or steel(.14)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.020; s.offset=-1; b=o.modifiers.new('b','SUBSURF'); b.levels=b.render_levels=2
    o.location=loc; o.rotation_euler=rot; return o
def spoonload(m,bw=.21,bl=.36,h=.10,amp=.02,loc=(0,0,0),rot=(0,0,0),freq=18,level=False,seed=1):
    """what lies in the bowl"""
    V=[];F=[];n=90
    for i in range(n+1):
        r=(i/n)*.93
        for j in range(140):
            a=2*pi*j/140; x=bl*r*cos(a); y=bw*(1-.10*cos(a)*r)*r*sin(a)
            z=(h*(1-r**2.0)**.9 if not level else .0)-.012+(amp*(nz.noise((x*freq,y*freq,seed))+.6*nz.noise((x*freq*2.3,y*freq*2.3,seed)))*min(1,(1-r/.93)*7))
            V.append((x,y,z))
    for i in range(n):
        for j in range(140): l=(j+1)%140; F.append((i*140+j,(i+1)*140+j,(i+1)*140+l,i*140+l))
    o=mesh('load',V,F,m); o.location=loc; o.rotation_euler=rot; return o
def disc(m,R,z,dome=.0,amp=.0,freq=15,loc=(0,0),n=80,k=220,seed=1,edge=0,name='disc',f=None):
    """a surface inside a round vessel. f(x,y,r) adds height"""
    V=[(loc[0],loc[1],z+dome+(f(0,0,0) if f else 0))]; F=[]
    for i in range(1,n+1):
        r=(i/n)**.85
        for j in range(k):
            a=2*pi*j/k; x,y=R*r*cos(a),R*r*sin(a); h=dome*(1-r*r)+edge*max(0,(r-.94)/.06)**2
            if amp: h+=amp*(nz.noise((x*freq,y*freq,seed))+.7*nz.noise((x*freq*2.4,y*freq*2.4,seed+3)))*min(1,(1-r)*14+.25)
            if f: h+=f(x,y,r)
            V.append((x+loc[0],y+loc[1],z+h))
    F+=[(0,1+j,1+(j+1)%k) for j in range(k)]
    for i in range(n-1):
        for j in range(k): l=(j+1)%k; F.append((1+i*k+j,1+(i+1)*k+j,1+(i+1)*k+l,1+i*k+l))
    return mesh(name,V,F,m)
def steam(loc,w=.5,h=1.1,k=.5,seed=0,az=0,lean=.0):
    """a soft veil of steam, lit from the left"""
    m,n,out=mat('steam'); tc=n('ShaderNodeTexCoord').outputs['UV']; xy=n('ShaderNodeSeparateXYZ',i={0:tc}); u,v=xy.outputs[0],xy.outputs[1]
    mp=n('ShaderNodeMapping',i={0:tc}); mp.inputs['Scale'].default_value=(2.6,1.15,1); mp.inputs['Location'].default_value=(seed*3.7,seed*1.9,0)
    no=n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':1.5,'Detail':2.5,'Roughness':.45,'Distortion':1.6}).outputs[0]
    warp=n('ShaderNodeTexNoise',noise_dimensions='1D',i={'W':n.math('ADD',n.math('MULTIPLY',v,1.7),seed*5.1),'Scale':1.6,'Detail':1.}).outputs[0]
    cx=n.math('ADD',.5,n.math('MULTIPLY',n.math('SUBTRACT',warp,.5),n.math('MULTIPLY',v,1.1)))
    d=n.math('DIVIDE',n.math('SUBTRACT',u,cx),n.math('ADD',.07,n.math('MULTIPLY',v,.24))); g=n.math('POWER',2.718,n.math('MULTIPLY',n.math('MULTIPLY',d,d),-1.))
    fil=n.math('MULTIPLY',n.math('SUBTRACT',no,.24),1.75,True)
    vf=n.math('MULTIPLY',n.ramp(v,[(0,0.),(.10,1.)]),n.ramp(v,[(.30,1.),(1,0.)])); a=n.math('MULTIPLY',n.math('MULTIPLY',n.math('MULTIPLY',g,fil),vf),k,True)
    e=n('ShaderNodeEmission',i={'Color':srgb('#FFE9D0'),'Strength':.75}); t=n('ShaderNodeBsdfTransparent'); mx=n('ShaderNodeMixShader'); n.l.new(a,mx.inputs[0]); n.l.new(t.outputs[0],mx.inputs[1]); n.l.new(e.outputs[0],mx.inputs[2]); n.l.new(mx.outputs[0],out.inputs[0])
    o=mesh('steam',[(-w/2,0,0),(w/2,0,0),(w/2+lean,0,h),(-w/2+lean,0,h)],[(0,1,2,3)],m,False); uv=o.data.uv_layers.new(); 
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))): l.uv=c
    o.location=loc; o.rotation_euler=(0,0,radians(az)); o.visible_shadow=False; o.visible_diffuse=False; o.visible_glossy=False; o.visible_transmission=False; return o
def flames(z,R=.40,n=14,h=.24,seed=3,k=1.,out=.35):
    rn=random.Random(seed)
    for i in range(n):
        a=2*pi*(i+.5)/n; hh=h*rn.uniform(.8,1.2); N=20; w=.042
        m,q,o_=mat('fl'); g=q('ShaderNodeTexCoord').outputs['Object']; zz=q.math('DIVIDE',q('ShaderNodeSeparateXYZ',i={0:g}).outputs[2],hh,True)
        c=q.ramp(zz,[(0,(.35,.10,.05,1)),(.25,(.9,.30,.06,1)),(.50,(1.,.60,.20,1)),(.72,(1.,.70,.28,1)),(1,(1.,.26,.03,1))]); e=q('ShaderNodeEmission',i={'Color':c,'Strength':3.6*k}); t=q('ShaderNodeBsdfTransparent')
        lw=q('ShaderNodeLayerWeight',i={'Blend':.35}).outputs['Facing']; al=q.math('MULTIPLY',q.math('SUBTRACT',1.,lw),q.ramp(zz,[(0,.25),(.25,.9),(.75,.9),(1,.0)])); al=q.math('POWER',al,1.1,True)
        mx=q('ShaderNodeMixShader'); q.l.new(al,mx.inputs[0]); q.l.new(t.outputs[0],mx.inputs[1]); q.l.new(e.outputs[0],mx.inputs[2]); q.l.new(mx.outputs[0],o_.inputs[0])
        prof=[(1e-3,0)]+[(w*min(1,(u*3.2)**.6)*(1-u)**.95,hh*u) for u in [(j+1)/N for j in range(N-1)]]+[(0,hh)]
        o=lathe('flame',prof,m,20); o.location=(R*cos(a),R*sin(a),z); o.rotation_mode='ZYX'; o.rotation_euler=(-out*sin(a)*-1*-1,out*cos(a),0); o.visible_shadow=False
def burner(low=False,top=.60,flame=True,R=1.02):
    """a small enamel hob: tray, brass crown, iron grate. returns the height things stand on"""
    en=pbr('enamel','#1B0F0A',.22,**{'Coat_Weight':.5,'Coat_Roughness':.08})[0]; ir=iron(); br=brass(.28)
    lathe('hob',fillet([(0,.0),(R+.02,.0),(R+.10,.05),(R+.10,.12),(R+.02,.17),(R-.06,.17),(R-.14,.13),(.40,.12),(0,.12)],.03),en,160)
    lathe('ring',fillet([(R-.10,.165),(R-.10,.19),(R-.02,.19),(R-.02,.165)],.008),br,160)
    lathe('head',fillet([(0,.12),(.36,.12),(.36,.22),(.40,.24),(.40,.27),(.30,.31),(0,.32)],.012),br,96)
    for i in range(24):
        a=2*pi*i/24; o=box(ir,(.03,.012,.03),(.402*cos(a),.402*sin(a),.225),(0,0,a),.002,1)
    for i in range(4):
        a=pi/4+i*pi/2+.18; q=lambda r,z:(r*cos(a),r*sin(a),z)
        s=.036; P=[(R-.05,.17),(R-.07,top-.09),(R-.14,top-s),(.62,top-s),(.24,top-s)]
        rings=[]
        for j,(r,z) in enumerate(P):
            r0,z0=P[max(j-1,0)]; r1,z1=P[min(j+1,len(P)-1)]; d=Vector((r1-r0,z1-z0)).normalized(); nn=(-d[1],d[0]); 
            rings.append([ (cos(a)*(r+nn[0]*s*u)-sin(a)*s*.8*w_, sin(a)*(r+nn[0]*s*u)+cos(a)*s*.8*w_, z+nn[1]*s*u) for u,w_ in ((1,1),(1,-1),(-1,-1),(-1,1))])
        o=loft('arm',rings,ir); bevel(o,.008,2,30)
    if flame:
        flames(.235,.43,20,.24 if low else .40)
        l=bpy.data.lights.new('f','POINT'); l.energy=5 if low else 9; l.color=(1,.42,.10); l.shadow_soft_size=.25; o=link(bpy.data.objects.new('f',l)); o.location=(0,0,.40)
        l=bpy.data.lights.new('f2','POINT'); l.energy=2.5; l.color=(1,.42,.10); l.shadow_soft_size=.10; o=link(bpy.data.objects.new('f',l)); o.location=(-.2,-.62,.34)
    return top
def kettle(loc=(0,0,0),rot=(0,0,0),m=None,lidoff=False):
    st=m or steel(.16); bk=bakelite(); O=[]; A=O.append
    body=[(0,.0),(.66,0),(.79,.05),(.86,.24),(.83,.52),(.69,.82),(.47,.98),(.44,1.0),(.44,1.03),(.40,1.05),(.20,1.13),(0,1.15)]
    A(lathe('k',fillet(body,.12,8),st,160)); A(lathe('kn',fillet([(0,1.14),(.05,1.14),(.045,1.2),(.10,1.24),(.10,1.31),(0,1.33)],.02),bk,64))
    # spout: open gooseneck
    P=[(-.66,0,.24),(-.98,0,.36),(-1.13,0,.70),(-1.25,0,1.0),(-1.42,0,1.07)]
    A(tube('sp',P,[.17,.115,.080,.064,.060],st)); A(lathe('tip',[(.036,-.012),(.062,-.012),(.066,0),(.062,.012),(.036,.012)],st,48,closed=True)); tip=O[-1]; tip.rotation_euler=(0,pi/2-.25,0); tip.location=(-1.44,0,1.075)
    arc=lambda d:(.055+.565*cos(radians(d)),0,1.02+.72*sin(radians(d)))
    A(tube('hd',[arc(d) for d in np.linspace(22,158,9)],[.052,.062,.068,.072,.073,.072,.068,.062,.052],bk))
    A(tube('ha',[(.57,0,.84)]+[arc(d) for d in (0,12,26)],[.045]*4,st)); A(tube('hb',[(-.47,0,.86)]+[arc(d) for d in (180,168,154)],[.045]*4,st))
    root=bpy.data.objects.new('kettle',None); link(root)
    for x in O: x.parent=root
    root.location=loc; root.rotation_euler=rot; return root
def mbase_prof(z): return .625+(.475-.625)*max(0,min(1,(z-.07)/(.80-.07)))
def valve(rot,z=.46,r=None):
    """brass safety valve on a facet"""
    b=brass(.2); r=r if r is not None else mbase_prof(z)*cos(pi/8)
    O=[lathe('v1',fillet([(0,0),(.105,0),(.105,.05),(0,.05)],.008),b,6),lathe('v2',fillet([(0,.05),(.062,.05),(.062,.10),(.052,.115),(0,.115)],.008),b,48),lathe('v3',fillet([(0,.115),(.026,.115),(.026,.15),(0,.15)],.006),b,32)]
    bevel(O[0],.008,2,30); e=bpy.data.objects.new('v',None); link(e); e.location=(r*cos(rot),r*sin(rot),z); e.rotation_euler=(0,pi/2,rot)
    for x in O: x.parent=e
    return e
def mbase(rot=0,section=None,window=None,loc=(0,0,0),vz=.46,valve_at=None):
    """the lower half: octagon outside, round boiler inside, threaded neck. section: y below which it is sawn open"""
    al=aluminium(.2); o=[octring(.59,0),octring(.625,.02),octring(.625,.07),octring(.60,.10),octring(.475,.80)]
    # outer octagon blends into the round neck
    N=96
    def rr(r,z): 
        out=[]
        for k in range(N):
            a=2*pi*k/N; f=(a%(pi/4))-pi/8; out.append((r*cos(pi/8)/cos(f)*cos(a),r*cos(pi/8)/cos(f)*sin(a),z))
        return out
    cr=lambda r,z:[(r*cos(2*pi*k/N),r*sin(2*pi*k/N),z) for k in range(N)]
    R=[rr(.585,0),rr(.62,.02),rr(.625,.035),rr(.625,.07),rr(.612,.09)]+[rr(.60+(.475-.60)*t,.10+.70*t) for t in np.linspace(0,1,8)]
    R+=[cr(.455,.805),cr(.455,.83)]
    for i in range(4): R+=[cr(.455,.84+i*.035),cr(.468,.85+i*.035),cr(.468,.858+i*.035),cr(.455,.868+i*.035)]
    R+=[cr(.452,.99),cr(.445,1.0),cr(.412,1.0),cr(.405,.99),cr(.405,.80),cr(.42,.74),cr(.505,.20),cr(.50,.13),cr(.45,.075),cr(.30,.06)]
    b=loft('mb',R,al,True,True,True); 
    m=b.modifiers.new('w','WEIGHTED_NORMAL'); e=b.modifiers.new('es','EDGE_SPLIT'); e.split_angle=radians(28)
    b.rotation_euler=(0,0,rot); b.location=loc
    if section is not None:
        b.modifiers.clear(); cu=box(al,(4,4,4),(0,section-2,1),bv=0); cu.modifiers.clear(); cu.hide_render=True; bo=b.modifiers.new('c','BOOLEAN'); bo.object=cu; bo.operation='DIFFERENCE'; bo.solver='EXACT'
        e=b.modifiers.new('es','EDGE_SPLIT'); e.split_angle=radians(28); bv=b.modifiers.new('b','BEVEL'); bv.width=.006; bv.segments=2; bv.limit_method='ANGLE'; bv.angle_limit=radians(60)
    if window:
        x0,x1,z0,z1=window; b.modifiers.clear(); cu=box(al,(x1-x0,1.2,z1-z0),((x0+x1)/2,-.8,(z0+z1)/2),bv=.07,seg=6); cu.hide_render=True; cu.data.materials.clear(); cu.data.materials.append(aluminium(.3)); b.data.materials.append(aluminium(.3))
        bo=b.modifiers.new('c','BOOLEAN'); bo.object=cu; bo.operation='DIFFERENCE'; bo.solver='EXACT'; bo.material_mode='TRANSFER'
        e=b.modifiers.new('es','EDGE_SPLIT'); e.split_angle=radians(28)
    return b
def rin_base(z): return float(np.interp(z,[.06,.075,.13,.20,.74,.80,1.0],[.30,.45,.50,.505,.42,.405,.405]))
def funnel(loc=(0,0,0),fill=True,m=None,dome=.012,amp=.02):
    """the basket: rolled rim, wall, cone, stem"""
    st=m or steel(.16); x,y,z=loc
    lathe('fun',fillet([(.055,-.80),(.055,-.17),(.075,-.15),(.385,-.09),(.392,.0),(.392,.012),(.47,.016),(.47,.034),(.375,.034),(.372,.0),(.372,-.08),(.05,-.14),(.045,-.80)],.012),st,160,off=loc)
    if fill: disc(grounds_m(),.373,z+.022,dome,amp,17,(x,y))
def pitcher(m=None,loc=(0,0,0)):
    st=m or steel(.16); x0,y0,_=loc
    R=lambda z:.56-.13*min(1,max(0,(z-.55)/.6))+.05*max(0,(z-1.12)/.2)
    n_=128; zs=list(np.linspace(.03,1.32,30))
    def ring(z,off):
        r=R(z)-off; k=max(0,(z-1.0)/.32)**1.6
        return [((r+.20*k*max(0,-cos(a))**10)*cos(a)+x0,(r+.20*k*max(0,-cos(a))**10)*sin(a)+y0,z+.04*k*max(0,-cos(a))**8) for a in [2*pi*i/n_ for i in range(n_)]]
    loft('jug',[[((x-x0)*.9+x0,(y-y0)*.9+y0,0) for x,y,_ in ring(.03,0)]]+[ring(z,0) for z in zs]+[ring(z,.022) for z in zs[::-1]],st,True,True,True)
    tube('h',[(.44+x0,y0,1.16),(.72+x0,y0,1.20),(.82+x0,y0,.86),(.74+x0,y0,.46),(.55+x0,y0,.32)],[.05,.055,.055,.05,.045],st)
    return R
def whisk(tip,top,m=None,r=.10):
    st=m or steel(.12); tx,ty,tz=tip
    tube('wh',[tip,tuple((Vector(tip)+Vector(top))/2),top],[.018]*3,st)
    pts=[(tx+r*cos(t),ty+r*sin(t),tz+.03*cos(t)) for t in np.linspace(0,2*pi,13)[:-1]]; tube('coil',pts,.020,st,cyclic=True)
    # the frother itself: black grip, steel collar
    U=(Vector(top)-Vector(tip)).normalized(); q=U.to_track_quat('Z','Y').to_matrix().to_4x4(); B=Matrix.Translation(Vector(tip)+U*1.12)@q
    for o in (lathe('grip',fillet([(0,.0),(.05,.0),(.075,.10),(.125,.22),(.135,.9),(.13,2.2),(0,2.2)],.05),bakelite(),64),lathe('gc',fillet([(.0,-.05),(.035,-.05),(.055,.03),(.078,.10),(.0,.10)],.01),st,48)): o.matrix_world=B
    return st
def stream(p0,p1,r0,r1,m,vx=0,wob=.12,seed=0,n=26,squash=1.):
    """falling liquid: narrows as it falls, breathes a little"""
    rn=random.Random(seed); P=[];Rr=[]; ph=rn.random()*6
    for i in range(n):
        t=i/(n-1); z=p0[2]+(p1[2]-p0[2])*t; k=math.sqrt(t) if vx else t; x=p0[0]+(p1[0]-p0[0])*k; y=p0[1]+(p1[1]-p0[1])*k
        P.append((x,y,z)); Rr.append((r0+(r1-r0)*t**.6)*(1+wob*sin(t*15+ph)*t))
    if vx: P[0:2]=[(p0[0]-.085,p0[1],p0[2]+.045),(p0[0]-.03,p0[1],p0[2]+.035),(p0[0]+.010,p0[1],p0[2]-.02)]; Rr[0:2]=[r0*.85,r0*.95,r0]
    return tube('stream',P,Rr,m,12)
def ripples(cx,cy,A=.02,k=26.,dec=3.):
    return lambda x,y,r:A*cos(k*math.hypot(x-cx,y-cy))*math.exp(-dec*math.hypot(x-cx,y-cy))
