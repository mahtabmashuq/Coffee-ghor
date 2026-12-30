"""python stage.py <set> <scale> <spp> name...   sets: home recipe cup finish ing wide"""
import sys,time
from kit import *; import film, kit
SET,S,SPP=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]); NAMES=sys.argv[4:]
if NAMES==['all']: NAMES=list(D)
PRE=S<1.4; OUT=ROOT+('/raw/' if not PRE else '/raw/p-')
DAY=[(0,"#C8743A"),(.05,"#B4591F"),(.12,"#8A3616"),(.20,"#54200F"),(.30,"#2A100A"),(.42,"#180B06"),(1,"#120805")]
COOL={'icedlatte','icedmocha','dalgona','fbutterscotch','fdarkchoc','fcookies'}
SAND=[(0,"#D9BE9C"),(.05,"#C6A27C"),(.12,"#966C48"),(.20,"#634230"),(.30,"#38231A"),(.42,"#241712"),(1,"#1A110D")]
def frame(w,h,**k):
    s=reset(int(w*S),int(h*S),SPP,**k); s.render.threads_mode='FIXED'; s.render.threads=2; s.cycles.adaptive_threshold=.035; s.cycles.adaptive_min_samples=12; kit.GLASS=None; return s
def only(light,*names):
    c=bpy.data.collections.new('rx'); [c.objects.link(o) for o in bpy.data.objects if o.name.split('.')[0] in names]; light.light_linking.receiver_collection=c
def shoot(name): 
    t=time.time(); a=render(('p-' if PRE else '')+name); film.save(film.develop(a,scale=S,amt=.05),f'{ROOT}/wip/{"p-" if PRE else ""}{name}.png'); print('TIME',name,round(time.time()-t,1),flush=True); return a
def plane(stops,y0,y1,rough=.6,spec=.3,ang=0):
    m,n,out=mat('pl'); g=n('ShaderNodeNewGeometry').outputs['Position']; xy=n('ShaderNodeSeparateXYZ',i={0:g}); y=n.math('ADD',xy.outputs[1],n.math('MULTIPLY',xy.outputs[0],ang))
    t=n.math('DIVIDE',n.math('SUBTRACT',y,y0),y1-y0,True); p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Roughness',rough); n.set(p,'Specular IOR Level',spec); n.set(p,'Base Color',n.ramp(t,stops,'EASE')); n.l.new(p.outputs[0],out.inputs[0])
    return mesh('floor',[(-60,-20,0),(60,-20,0),(60,90,0),(-60,90,0)],[(0,1,2,3)],m)
# ---------- the hero on the paper sweep. 244 px of a 390 frame to the unit, foot at 452
HS={'moka':1.40,'italian':1.36,'americano':.98,'cappuccino':1.0,'latte':.86,'flatwhite':1.16,'mocha':.94,'doodh':1.08,'icedlatte':.87,'icedmocha':.87,'dalgona':.90,'fbutterscotch':.80,'fdarkchoc':.80,'fcookies':.78}
def home(k):
    frame(390,560); cold=k in COOL; world('#2A1208' if not cold else '#4A3A30',.25 if not cold else .4)
    if cold: sweep(SAND,[(0,'#F4E8D6'),(.16,'#F0E2CB'),(.36,'#DDC4A4'),(.56,'#B8977A'),(.8,'#8A6A54')],top=6.2,back=4.2,rad=2.2,rough=.55,fz=(.0,1.0),glow=(.75,1.0,1.15,'#AE8456',.36))
    else: sweep(DAY,[(0,'#F0DFC6'),(.16,'#EDD5B0'),(.36,'#D9995C'),(.56,'#AE5A24'),(.8,'#7E3414')],top=6.2,back=4.2,rad=2.2,rough=.55,fz=(.0,1.0),glow=(.75,1.0,1.15,'#C0662A',.45))
    bpy.data.objects['sweep'].visible_glossy=False; b=set(bpy.data.objects); build(k); s=HS[k]; a,c=width(k); rootall(b,s,(.055-(a+c)/2*s,0,0))
    lamps(cold)
    camera((-.35,-7.2,2.0),(.055,0,.655),166,shift=(0,-.010)); shoot('home-'+k)
def window(p=3.2):
    # flared glass looks down at the table: the window is a strip of light lying on it. gloss only
    l=area((-1.15,-1.45,.03),(-1.15,-1.45,3),(.13,2.0),p,'#FFE2C2'); l.rotation_euler=(pi,0,-.62); l.visible_diffuse=False; return l
def lamps(cold=False):
    area((-3.0,.6,2.8),(0,0,.5),(.9,3.0),165,'#FFEBD4' if not cold else '#FFF6EC'); area((-1.5,-4,2.5),(0,0,.5),(2,2),96,'#FFE9D0' if not cold else '#FFF5EA',gloss=False); area((2.3,1.6,1.8),(0,0,.5),(.35,2.8),95 if not cold else 70,'#FFA45C' if not cold else '#FFE4C8')
    window()
    only(area((-2.2,-3.4,5.5),(0,0,0),(2.6,2.6),270,'#FFF1DE' if not cold else '#FFF7EE',gloss=False),'sweep')
# ---------- the shelf: 120 x 160, foot at 150, 100 px to the unit. Three exposures: on a light card, on black, and the shadow alone
CS={'moka':1.12,'italian':1.12,'americano':1.05,'cappuccino':1.,'latte':1.05,'flatwhite':1.02,'mocha':1.05,'doodh':1.02,'icedlatte':1.02,'icedmocha':1.02,'dalgona':1.03,'fbutterscotch':1.,'fdarkchoc':1.,'fcookies':1.}
def edgeglass():
    m,n,out=mat('eg'); f=n('ShaderNodeLayerWeight',i={0:.5}).outputs[1]; c=n.ramp(f,[(.06,'#FBF1E2'),(.34,'#E6C79C'),(.72,'#8A5228')]); g=n('ShaderNodeBsdfGlass',i={'IOR':1.40,'Roughness':0.}); n.l.new(c,g.inputs[0]); n.l.new(g.outputs[0],out.inputs[0]); return m
def warmglass():
    "handle glass for the dark shelf: clear, with amber light gathering toward its edges"
    m,n,out=mat('warm'); g=n('ShaderNodeBsdfGlass',i={'Color':(1,1,1,1),'Roughness':0.,'IOR':1.47}); lw=n('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5
    e=n('ShaderNodeEmission'); e.inputs[0].default_value=tuple(color.undo(color.h2('#E08A48')))+(1,); w=n.math('ADD',n.math('MULTIPLY',n.math('POWER',lw.outputs['Facing'],2.2),.20),.035); n.l.new(w,e.inputs[1])
    a=n('ShaderNodeAddShader'); n.l.new(g.outputs[0],a.inputs[0]); n.l.new(e.outputs[0],a.inputs[1]); n.l.new(a.outputs[0],out.inputs[0]); return m
def cup(k):
    t=time.time(); frame(120,160); s=CS[k]; world('#3A1A0C',.5)
    kit.TUBE=False; kit.HGLASS=warmglass(); b=set(bpy.data.objects); build(k); kit.HGLASS=None; a,c=width(k); rootall(b,s,(-(a+c)/2*s,0,0))
    objs=[o for o in bpy.data.objects if o.type in('MESH','CURVE')]
    fl=plane([(0,'#EBD5B4'),(1,'#EBD5B4')],0,1); fl.visible_camera=False; fl.visible_transmission=False; fl.visible_glossy=False
    # the light card behind and under the cup, seen only by the lens and through the glass
    prof=[(-7,-.004),(.9,-.004),(1.6,-.004)]+[(1.6+.8*sin(u),.796-.8*cos(u)) for u in np.linspace(0,pi/2,16)[1:]]+[(2.4,5.)]; W=1.05; V=[];F=[]
    for y,z in prof: w=W if y>1 or z>0 else 3.2; V+=[(-w,y,z),(w,y,z)]
    for i in range(len(prof)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))
    m,n,out=mat('card'); e=n('ShaderNodeEmission'); n.l.new(e.outputs[0],out.inputs[0]); cd=mesh('card',V,F,m); cd.visible_diffuse=cd.visible_glossy=cd.visible_shadow=False
    area((-3.0,.6,2.8),(0,0,.5),(.9,3.0),150,'#FFF0DE'); area((-1.5,-4,3.0),(0,0,.5),(2.4,2.4),150,'#FFEFDC',gloss=False); area((2.3,1.6,1.8),(0,0,.5),(.35,2.8),40,'#FFB478'); window(3.4)
    # the dark shelf: an amber edge from the right and behind, and glowing cards at the sides that only the glass sees
    area((2.6,1.3,1.5),(0,0,.6),(.5,2.6),140,'#FF8A3C'); area((-2.4,2.4,1.6),(0,0,.7),(.4,2.4),60,'#FFA45C')
    for x,c0,g in((2.0,'#C8662A',1.),(-2.6,'#8A3E18',.7)):
        m,n,out=mat('side'); q=n('ShaderNodeEmission'); n.l.new(q.outputs[0],out.inputs[0]); q.inputs[0].default_value=tuple(color.undo(color.h2(c0)))+(1,); q.inputs[1].default_value=g
        o=mesh('side',[(x,-2.5,-.2),(x,2.5,-.2),(x,2.5,3.),(x,-2.5,3.)],[(0,1,2,3)],m); o.visible_camera=o.visible_diffuse=o.visible_shadow=False
    camera((0,-9.0,2.6),(0,0,.66),9.28*36/1.2,shift=(0,.0)); pr='p-' if PRE else ''
    P=color.undo(color.h2(PAGE)); e.inputs[0].default_value=tuple(P)+(1,)
    render(f'{pr}cup-{k}-A'); e.inputs[0].default_value=(0,0,0,1); render(f'{pr}cup-{k}-B')
    # shadow: a soft top light and the window side, on white
    for o in objs: o.visible_camera=False
    cd.hide_render=True; fl.visible_camera=True
    for o in list(bpy.data.objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    area((-1.5,.5,4.6),(0,0,0),(1.6,1.6),200,'#FFFFFF'); area((0,-.5,5),(0,0,0),(6,6),200,'#FFFFFF'); sc=bpy.context.scene; sc.render.resolution_percentage=50
    render(f'{pr}cup-{k}-S')
    for o in objs: o.hide_render=True
    if not os.path.exists(f'{ROOT}/raw/{pr}cup-plate.npy') or k=='moka': render(f'{pr}cup-plate')
    print('TIME cup',k,round(time.time()-t,1),flush=True)
PAGE='#F6E8D1'
# ---------- the recipe page: closer, three quarter light, the foot cut
RSC={'moka':1.36,'italian':1.36,'americano':1.06,'cappuccino':.98,'latte':1.04,'flatwhite':1.08,'mocha':1.06,'doodh':1.02,'icedlatte':1.06,'icedmocha':1.06,'dalgona':1.0,'fbutterscotch':.96,'fdarkchoc':.96,'fcookies':.96}
RTOP={'moka':.50,'italian':.60,'americano':.96,'cappuccino':.95,'latte':1.12,'flatwhite':.68,'mocha':1.03,'doodh':.74,'icedlatte':1.07,'icedmocha':1.07,'dalgona':1.10,'fbutterscotch':1.24,'fdarkchoc':1.26,'fcookies':1.28}
def recipe(k):
    frame(390,440); cold=k in COOL; world('#4A2412' if not cold else '#5E4A3C',.4); s=RSC[k]
    f=plane([(0,'#E3B27A'),(.22,'#B9682F'),(.42,'#7A3214'),(.62,'#36150B'),(1,'#120705')] if not cold else [(0,'#F2E2C8'),(.22,'#DDBF98'),(.42,'#B88E68'),(.62,'#8A6248'),(1,'#5C3E2E')],-1.1,2.6,ang=-.10); f.visible_glossy=False
    b=set(bpy.data.objects); build(k); rootall(b,s,(0,0,0),radians(-14))
    area((-2.6,2.4,2.7),(0,0,.7),(1.1,2.8),170,'#FFF3E2' if not cold else '#FFF8F0'); area((2.4,.9,1.9),(0,0,.6),(.4,2.4),60,'#FFB072' if not cold else '#FFE8D2'); area((-1.2,-4,4.6),(0,0,.3),(3,2.4),165,'#FFF1DF',gloss=False)
    l=window(2.3); l.location=(-1.45,-1.05,.03); l.rotation_euler=(pi,0,-.95)
    top=RTOP[k]*s; z=max(top-.50,.20)+.13; short=max(0,.62-top); camera((-1.5,-6.4,2.73+z),(-.13 if D[k][4] else -.10,0,z-short*.25),236,fstop=9,focus=(-.1,-.25,z+.38)); shoot('recipe-'+k)
# ---------- the finish, from above
def finish(k):
    frame(390,500); cold=k in('iced','frappe'); world('#8A4A22' if not cold else '#8A7462',.5)
    m,n,out=mat('fl'); g=n('ShaderNodeNewGeometry').outputs['Position']; y=n('ShaderNodeSeparateXYZ',i={0:g}).outputs[1]
    t=n.math('DIVIDE',n.math('ADD',y,1.02),2.3,True); st=[(0,'#EBD2AC'),(.13,'#DFAA70'),(.32,'#AE5C2A'),(.55,'#5E2611'),(.8,'#2A0F08'),(1,'#170905')]
    if cold: st=[(0,'#F0E2CC'),(.13,'#E4CCAC'),(.32,'#B8967A'),(.55,'#7E5E4C'),(.8,'#4A342A'),(1,'#33231C')]
    p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Roughness',.6); n.set(p,'Base Color',n.ramp(t,st,'EASE')); n.l.new(p.outputs[0],out.inputs[0]); fl=mesh('floor',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],m)
    b=set(bpy.data.objects); s=1.
    if k=='foam':
        rf=vessel(.32,.44,.72,.5,.026,.09,dict(W=.23,r=.038)); fill(rf,.09,.56,drinkmat(CAP,.09,.56,.2),base=.09); fill(rf,.55,.63,foam2('#FFEFE0',img=(ART['heart'],rf(.63),.63),bump=.08,cells=50.),base=0)
    if k=='crema':
        s=1.12; rf=vessel(.255,.325,.52,.4,.030,.09,dict(W=.19,r=.034)); fill(rf,.09,.385,drinkmat([(0,'#150502'),(1,'#260B04')],.09,.385,.2),base=.09)
        fill(rf,.38,.43,foam2(crema=[(.30,'#4A1A08'),(.42,'#8A4214'),(.52,'#B96A2A'),(.64,'#D8914C'),(.8,'#EBB878')],bump=.10,cells=70.,rough=.22,sss=.3),base=0); rootall(b,1,(0,0,.026)); saucer(R=.47).visible_glossy=False
    if k=='frappe':
        s=1.12; old=D['fbutterscotch']; D['fbutterscotch']=(.31,.42,.72,0,0); kit.CREAMK=.84; build('fbutterscotch'); kit.CREAMK=1.; D['fbutterscotch']=old
    if k=='iced':
        s=1.12; rf=vessel(.31,.40,.80,0,.026,.09); t=.66; fill(rf,.09,t,drinkmat([(0,'#200903'),(.2,'#3A1508'),(.45,'#C08A58'),(.8,'#F6E4C8'),(1,'#FBEEDA')],.09,t,.2,.3,seed=7),base=.09)
        fill(rf,t-.003,t+.006,foam2(crema=[(.28,'#9A5C32'),(.38,'#C99460'),(.48,'#E8CAA2'),(.60,'#F8E8CE'),(.8,'#FDF2E0')],bump=.04,cells=60.,rough=.12,sss=.3),base=0)
        gm=icemat(.25); [ice(gm,(x,y,t+z),(rx,ry,r),.25,q+3) for q,(x,y,z,r,rx,ry) in enumerate([(-.12,-.10,.045,.42,.08,.10),(.14,-.05,.055,-.30,-.10,.12),(-.01,.16,.05,1.0,.12,-.10)])]
    rootall(b,s,(.0,.0,0),radians(-24) if k in('foam','crema') else 0)
    area((-2.6,2.2,2.6),(0,0,.6),(1.0,2.6),150,'#FFF1DE'); area((2.4,1.2,1.4),(0,0,.6),(.4,2.),45,'#FFB072' if not cold else '#FFE8D2'); area((0,-3.5,5),(0,0,0),(4,3),115,'#FFF0DC',gloss=False)
    camera((0,-2.6,8.),(.03,-.13,.6),240); shoot('finish-'+k)
# ---------- things in the cupboard, 56 x 56
STEEL=lambda:aluminium(.17)
def can(prof,m,loc=(0,0,0),r=.01,n=128): return lathe('c',fillet(prof,r),m,n,off=loc)
def kettle_(loc=(0,0,0)):
    st=STEEL(); bk=bakelite(); b=set(bpy.data.objects); body=[(0,.0),(.70,0),(.80,.05),(.86,.22),(.84,.50),(.70,.80),(.47,.98),(.44,1.0),(.44,1.03),(.40,1.05),(.20,1.13),(0,1.15)]; lathe('k',fillet(body,.12,8),st,160)
    lathe('kn',fillet([(0,1.14),(.05,1.14),(.045,1.2),(.10,1.24),(.10,1.31),(0,1.33)],.02),bk,64); tube('sp',[(-.72,0,.28),(-1.02,0,.42),(-1.16,0,.78),(-1.30,0,1.06),(-1.46,0,1.10)],[.15,.10,.075,.062,.058],st)
    P=[(.62*cos(t)+.02,0,.98+.80*sin(t)) for t in np.linspace(-.05,pi+.05,60)]; sweepstar('hd',P,lambda t:.062 if .14<t<.86 else .036,bk,1,0,n=24); return rootall(b,1,loc)
def jar(R,H,stuff,lid='#1B0B06',loc=(0,0,0),z1=.8):
    b=set(bpy.data.objects); g=glass(); lathe('j',fillet([(0,0),(R*.93,0),(R,.03),(R,H*.86),(R*.86,H*.96),(R*.86,H),(R*.80,H),(R*.80,H*.95),(R*.93,H*.84),(R*.93,.07),(0,.05)],.03),g,128)
    if stuff: stuff(R*.935,.05,H*z1)
    if lid: lathe('l',fillet([(0,H*.985),(R*.92,H*.985),(R*.92,H*1.13),(0,H*1.13)],.02),pbr('l',lid,.35)[0],96)
    return rootall(b,1,loc)
def bottle(loc=(0,0,0),s=1.,cap='#B4521E'):
    b=set(bpy.data.objects); g=glass(); pr=[(0,.02),(.24,0),(.31,.03),(.32,.75),(.30,.92),(.17,1.12),(.155,1.30),(.175,1.32),(.175,1.36),(.13,1.36),(.13,1.12),(.265,.90),(.285,.74),(.28,.08),(0,.06)]; lathe('b',fillet(pr,.05),g,128)
    lathe('m',fillet([(0,.055),(.284,.075),(.289,.74),(.268,.90),(.15,1.08),(0,1.08)],.05),pbr('milk','#FFF4E8',.3,**{'Subsurface_Weight':.5,'Subsurface_Scale':.1})[0],128); lathe('c',fillet([(0,1.35),(.195,1.35),(.195,1.44),(0,1.44)],.02),pbr('cp',cap,.35)[0],96); return rootall(b,s,loc)
def beans_in(R,z0,z1,n=150,s=.17,bm=None):
    bm=bm or beanmat(); random.seed(8); lathe('core',[(0,z0),(R*.72,z0),(R*.72,z1-.06),(0,z1-.04)],pbr('c','#1A0904',.8)[0],64)
    for i in range(n):
        a=i*2.39996; z=z0+.05+(z1-z0-.06)*(i/n) if i<n*.8 else z1-.02; q=R*.86 if i<n*.8 else R*.8*random.random()**.5; bean(bm,(q*cos(a),q*sin(a),z),(random.uniform(0,6),random.uniform(0,6),random.uniform(0,6)),s)
def quill(R,L,seed,m,loc,rot):
    r=np.random.default_rng(seed); n=70; T=np.linspace(-2.6*pi,2.6*pi,n); prof=[]
    for t in T:
        q=R*(1-.60*abs(t)/(2.6*pi)); sx=.52*R*(1 if t>0 else -1); prof.append((sx+q*.62*cos(t if t>0 else -t+pi) , q*.62*sin(abs(t))))
    P=np.array(prof); d=np.gradient(P,axis=0); nn=np.stack([-d[:,1],d[:,0]],-1); nn/=np.linalg.norm(nn,axis=1)[:,None]; th=R*.06; ring=np.concatenate([P+nn*th,(P-nn*th)[::-1]]); RG=[]
    for y in np.linspace(-L/2,L/2,24): j=1+.04*mnoise.noise((y*3,seed,0)); RG.append([(a*j,y,b_*j) for a,b_ in ring])
    o=loft('q',RG,m,True,True,True); o.location=loc; o.rotation_euler=rot; return o
def ing(k):
    frame(56,56); world('#7A4420',.55); plane([(0,'#F0CE9C'),(.30,'#DE9A58'),(.58,'#B8642C'),(.85,'#8A3C16'),(1,'#74300F')],-1.0,2.1,.6,ang=-.12).visible_glossy=False; random.seed(4); c,z=1.5,.30; yaw=0; b=set(bpy.data.objects)
    if k=='beans':
        m=beanmat()
        for x,y,zz,rx,ry,rz in [(-.40,.30,.18,.55,.05,.75),(.40,.26,.18,.60,-.10,-.55),(.02,-.34,.19,.62,.10,.22)]: bean(m,(x,y,zz),(rx,ry,rz),.80)
    if k=='ground': heap(grainy('#4A2210',.75,46.,.8,col2='#7E4322'),.74,.60,amp=.05); c=1.45
    if k=='instant': jar(.42,.98,lambda R,a,b_:lathe('g',[(0,a),(R,a),(R,b_),(0,b_+.03)],grainy('#7A3C18',.5,22.,1.,col2='#C07434'),128)); z,c=.56,1.5
    if k=='milk': bottle(); z,c=.72,1.72
    if k=='sugar':
        m=grainy('#FFF6EA',.5,70.,.5,.4)
        for x,y,zz,r in [(-.28,.05,.19,.2),(.18,.2,.19,-.3),(-.03,.12,.57,.62)]: box(m,(.38,.38,.38),(x,y,zz),(0,0,r),.03)
        z=.38
    if k=='cocoa':
        ch=pbr('ch','#3E170B',.26,**{'Coat_Weight':.4,'Coat_Roughness':.15})[0]
        for a in range(3):
            for b_ in range(2): o=box(ch,(.40,.40,.17),(0,0,0),bv=.05); o.matrix_world=Matrix.Translation((.05,.10,.11))@Matrix.Rotation(.45,4,'Z')@Matrix.Rotation(radians(6),4,'X')@Matrix.Translation((-.41+a*.41,-.205+b_*.41,0))
        box(ch,(.40,.40,.17),(.05,-.12,.36),(.35,-.25,1.1),bv=.05); c=1.45; z=.22
    if k=='ice':
        g=icemat(.48); [ice(g,(x,y,zz),(.05*i,.04,r),.48,i) for i,(x,y,zz,r) in enumerate([(-.29,.02,.24,.25),(.28,.16,.24,-.35),(.02,.10,.70,.8)])]; z,c=.44,1.55
    if k=='condensed':
        can([(0,0),(.36,0),(.36,.025),(.345,.04),(.345,.80),(.36,.815),(.36,.84),(.33,.84),(.325,.815),(0,.815)],STEEL(),r=.008); lathe('lab',[(.347,.10),(.349,.105),(.349,.735),(.347,.74)],pbr('p','#FBEBD2',.45)[0],128); lathe('lab2',[(.3495,.14),(.3505,.142),(.3505,.34),(.3495,.342)],pbr('p','#B4521E',.45)[0],128)
        o=mesh('drop',[(cos(t)*.085,0,sin(t)*.085-(0.0)) for t in np.linspace(0,2*pi,49)[:-1]],[tuple(range(48))],pbr('p','#B4521E',.45)[0],False); o.location=(-.02,-.352,.54); z,c=.42,1.25
    if k=='cinnamon':
        m,n,p=pbr('cin','#A0521F',.7); v=tex(n); no=noise(n,v,14.,5,.6,.5,(1,.12,1)); n.set(p,'Base Color',n.ramp(no,[(.3,'#6E300F'),(.55,'#A9571F'),(.75,'#C97B3A')])); n.set(p,'Normal',n('ShaderNodeBump',i={'Height':no,'Strength':.4,'Distance':.03}).outputs[0])
        quill(.21,1.45,1,m,(-.16,.02,.15),(0,.1,-.72)); quill(.20,1.40,2,m,(.20,.14,.15),(0,-.2,-.62)); quill(.20,1.35,3,m,(.02,.05,.43),(0,.3,-.95)); c=1.72; z=.24
    if k=='vanilla':
        g=glass((.62,.26,.07,1)); b2=set(bpy.data.objects); lathe('v',fillet([(0,0),(.27,0),(.29,.03),(.29,.66),(.22,.78),(.125,.84),(.12,.97),(.09,.97),(.09,.84),(.20,.75),(.265,.65),(.265,.05),(0,.04)],.04),g,128); lathe('vf',fillet([(0,.045),(.26,.05),(.26,.52),(0,.52)],.03),pbr('vn','#2A0D04',.1)[0],96)
        lathe('vc',fillet([(0,.95),(.135,.95),(.135,1.13),(0,1.13)],.02),pbr('cp','#1B0B06',.35)[0],64); lathe('vl',[(.2915,.16),(.2925,.165),(.2925,.50),(.2915,.505)],pbr('p','#FBEBD2',.5)[0],128)
        f=pbr('fl','#FFF3DC',.5,**{'Subsurface_Weight':.4,'Subsurface_Scale':.05})[0]; rootall(b2,1,(-.16,.12,0)); pod=pbr('pod','#2E1206',.35)[0]
        sweepstar('pod',[(-.30+.98*t,-.42+.10*sin(t*3),.05+.05*t) for t in np.linspace(0,1,40)],lambda t:.040*min(1,.35+t*5,.35+(1-t)*5),pod,3,.15,n=24); sweepstar('pod',[(-.12+.86*t,-.60+.22*t+.05*sin(t*4),.05) for t in np.linspace(0,1,40)],lambda t:.038*min(1,.35+t*5,.35+(1-t)*5),pod,3,.15,n=24)
        for i in range(5):
            a=2*pi*i/5+.3; o=mesh('pt',[((.02+.20*t)*1.0,.075*sin(pi*min(1,t*1.02))**.7*q,.05*sin(t*2.4)+.02*abs(q)) for t in np.linspace(0,1,14) for q in(-1,-.5,0,.5,1)],[(r*5+j,r*5+j+1,(r+1)*5+j+1,(r+1)*5+j) for r in range(13) for j in range(4)],f); o.location=(.44,-.20,.14); o.rotation_euler=(.55,0,0); o.rotation_euler=(Matrix.Rotation(.6,3,'X')@Matrix.Rotation(a,3,'Z')).to_euler()
        z,c=.46,1.5
    if k=='butterscotch':
        m=pbr('bs','#C06A14',.10,**{'Subsurface_Weight':.5,'Subsurface_Scale':.12,'Coat_Weight':.6})[0]; jar(.42,.80,lambda R,a,b_:lathe('g',fillet([(0,a),(R,a),(R,b_),(0,b_)],.03),m,128),lid=None,z1=.80)
        for a,L in((-1.9,.34),(-1.35,.52),(-.9,.22)): sweepstar('dr',[((.385+.05*min(1,t*6))*cos(a),(.385+.05*min(1,t*6))*sin(a),.82-t*L+(.02 if t<.1 else 0)) for t in np.linspace(0,1,40)],lambda t:.034+.026*t**4,m,1,0,n=20)
        lathe('rim',fillet([(.33,.79),(.42,.79),(.41,.835),(.34,.83)],.01),m,96); st=STEEL(); sweepstar('sp',[(.05+.50*t,.10+.20*t,.66+.44*t) for t in np.linspace(0,1,20)],lambda t:.030,st,1,0,n=16); z,c=.46,1.4
    if k=='cookies':
        ck=grainy('#4A2415',.42,60.,.4,col2='#6A361F'); f=foam2('#FFF4E6',shade='#F6E2C8',bump=.08); [cookie((x,y,.135+.268*q),0,q*.9,ck,f,.50,0) for q,(x,y) in enumerate([(-.05,.10),(.05,.05)])]; cookie((.30,-.44,.40),.55,.2,ck,f,.44,pi/2-.55); c=1.55; z=.32
    if k=='cream':
        f=foam2('#FFF4E6',shade='#F6E2C8',bump=.06,sss=.6); g=glass(); lathe('bw',fillet([(0,0),(.28,0),(.30,.04),(.20,.10),(.50,.36),(.56,.50),(.53,.50),(.46,.37),(.16,.13),(0,.13)],.03),g,128); lathe('bf',[(0,.16),(.20,.17),(.45,.38),(.50,.48),(0,.50)],f,96); cream(.33,.52,.46,f,2.5,.215,.4,8); z,c=.50,1.45
    if k=='kettle': kettle_(); rootall(b,.56,(.09,0,0)); z,c=.47,1.5; yaw=.35
    if k=='scale':
        bk=pbr('b','#F1DFC4',.35,**{'Coat_Weight':.3})[0]; o=box(bk,(1.24,.98,.13),(0,0,.09),bv=.06); box(STEEL(),(1.12,.62,.045),(0,.12,.18),bv=.02); scr=pbr('sc','#0A0403',.12)[0]; box(scr,(.62,.17,.02),(0,-.35,.158),bv=.008); em,n,out=mat('em'); e=n('ShaderNodeEmission',i={'Color':srgb('#FFB45A'),'Strength':3.}); n.l.new(e.outputs[0],out.inputs[0])
        seg={'1':'bc','8':'abcdefg','0':'abcdef'}; 
        for i,d_ in enumerate('180'):
            X=-.17+i*.14+(.03 if i==2 else 0)
            for q,(x,y,w,h) in dict(a=(0,.055,.07,.014),g=(0,0,.07,.014),d=(0,-.055,.07,.014),b=(.037,.028,.014,.045),c=(.037,-.028,.014,.045),f=(-.037,.028,.014,.045),e=(-.037,-.028,.014,.045)).items():
                if q in seg[d_]: box(em,(w,h,.004),(X+x,-.35+y,.1705),bv=.001,seg=1)
        box(em,(.016,.016,.004),(X-.075,-.405,.1705),bv=.001,seg=1); heap(grainy('#4A2210',.75,46.,.8,col2='#7E4322'),.30,.24,amp=.03,n=120,loc=(0,.12,.205)); z,c=.17,1.62; yaw=.32
    if k=='thermo':
        st=STEEL(); b2=set(bpy.data.objects); fc,n,p=pbr('face','#FFF3E0',.4); can([(0,0),(.46,0),(.48,.03),(.48,.13),(.45,.15),(.43,.13),(0,.125)],st,r=.015); o=lathe('fa',[(0,.128),(.43,.131)],fc,96)
        rd=pbr('rd','#B4521E',.4)[0]; bk=pbr('b','#1E0D08',.4)[0]
        for i in range(21):
            a=radians(220-i*13); big=i%5==0; q=box(bk,(.10 if big else .055,.022 if big else .012,.006),(0,0,0),bv=.001,seg=1); q.matrix_world=Matrix.Rotation(a,4,'Z')@Matrix.Translation((.375 if big else .39,0,.137))
        P=[((r)*cos(a),(r)*sin(a),.1355) for r in(.27,.325) for a in np.linspace(radians(220-10*13),radians(220-14.*13),24)]; mesh('zone',P,[(i,i+1,24+i+1,24+i) for i in range(23)],rd,False)
        q=box(rd,(.36,.03,.01),(0,0,0),bv=.003); q.matrix_world=Matrix.Rotation(radians(220-12.*13),4,'Z')@Matrix.Translation((.13,0,.150)); can([(0,.13),(.045,.13),(.045,.17),(0,.17)],bk)
        sweepstar('pr',[(0,-.46-.95*t,.06) for t in np.linspace(0,1,20)],lambda t:.034 if t<.97 else .02,st,1,0,n=20); r=rootall(b2,1); r.rotation_euler=(radians(52),0,0); r.rotation_euler=(Matrix.Rotation(radians(-32),3,'Y')@Matrix.Rotation(radians(58),3,'X')).to_euler(); r.location=(.10,.10,.98); z,c=.72,1.75
    if k=='flask':
        st=aluminium(.22); rd=pbr('rd','#A8481A',.38,**{'Coat_Weight':.3})[0]; bk=bakelite(); can([(0,0),(.34,0),(.36,.03),(.36,1.02),(.30,1.16),(.26,1.18),(0,1.18)],rd,r=.05); can([(.355,.0),(.366,.02),(.366,.12),(.355,.14)],st); can([(0,1.16),(.265,1.16),(.265,1.24),(.24,1.26),(.24,1.52),(.21,1.56),(0,1.56)],st,r=.03); sweepstar('h',[(.33+.24*sin(pi*t)**.6,0,1.0-.62*t) for t in np.linspace(0,1,50)],lambda t:.045,bk,1,0,n=20,flat=.7); z,c=.78,1.95; yaw=.25
    if k=='blender':
        bk=pbr('b','#241009',.32,**{'Coat_Weight':.3})[0]; st=STEEL(); can([(0,0),(.42,0),(.44,.04),(.36,.34),(.30,.40),(0,.40)],bk,r=.04); o=can([(0,0),(.075,0),(.075,.05),(0,.05)],st); o.rotation_euler=(pi/2+.2,0,0); o.location=(0,-.385,.17); g=glass()
        lathe('jg',fillet([(0,.42),(.23,.42),(.25,.44),(.37,1.28),(.35,1.28),(.225,.48),(0,.47)],.015),g,96); lathe('fr',[(0,.475),(.232,.48),(.312,1.0),(0,1.0)],drinkmat([(0,'#B87A48'),(1,'#D9A874')],.48,1.0,.5,.3),96); can([(0,1.27),(.385,1.27),(.385,1.35),(.16,1.36),(.15,1.45),(0,1.45)],bk,r=.02); sweepstar('h',[(.335+.24*sin(pi*t)**.55,0,1.16-.56*t) for t in np.linspace(0,1,50)],lambda t:.036,g,1,0,n=20); z,c=.74,1.85; yaw=.2
    if yaw: rootall(b,1,(0,0,0),-yaw)
    area((-2.6,1.6,2.9),(0,0,.4),(1.2,2.4),130,'#FFF1DE'); area((2.3,1.0,1.6),(0,0,.4),(.4,2.),50,'#FFB070'); area((-1.,-4.2,4.),(0,0,.3),(3,2),150,'#FFEFDA'); camera((-.5,-6.6,3.6),(0,0,z),7.55*36/c/1.08); shoot('ing-'+k)
# ---------- wide calm pictures, words on the left and below
def table(w,h,ang=.30):
    frame(w,h); world('#5A3018',.45); f=plane([(0,'#BE6A30'),(.22,'#9C4A1E'),(.45,'#6E2E13'),(.70,'#42190C'),(1,'#220D07')],-1.9,4.6,rough=.5,ang=ang); return f
def tablelight(k=1.):
    area((-3.2,.8,4.0),(.6,0,.6),(1.6,3.0),205*k,'#FFF1DE'); area((3.6,1.0,2.6),(.6,0,.7),(.4,2.6),110*k,'#FF9A4A'); area((-.4,-4.2,6.0),(.4,0,.4),(4.2,2.4),200*k,'#FFEBD0')
def pantry(k=''):
    table(390,300); bm=beanmat(); random.seed(2)
    bottle((.36,.50,0),1.06); jar(.44,.86,lambda R,a,b_:beans_in(R,a,b_,110,.20,bm),loc=(1.02,.06,0),z1=.84,lid='#B4521E')
    m=grainy('#FFF6EA',.5,70.,.5,.4); [box(m,(.21,.21,.21),(x,y,z),(0,0,r),.018) for x,y,z,r in((1.40,-.52,.107,.3),(1.66,-.40,.107,-.4),(1.52,-.46,.318,.9))]
    for x,y,r in((.26,-.46,.6),(.02,-.24,2.2),(.52,-.70,1.4)): bean(bm,(x,y,.075),(.3,.1,r),.26)
    tablelight(); camera((-.9,-7.6,3.7),(.16,0,.62),88); shoot('pantry')
def learn(k=''):
    table(390,300); random.seed(3)
    def roast(a,b_,c): 
        m,n,p=pbr('bean',a,.36,**{'Coat_Weight':.2,'Coat_Roughness':.25}); g=tex(n); oi=n('ShaderNodeObjectInfo').outputs['Random']; no=noise(n,g,9.,5); n.set(p,'Base Color',n.ramp(n.math('ADD',n.math('MULTIPLY',no,.7),n.math('MULTIPLY',oi,.35)),[(.2,a),(.55,b_),(.9,c)])); n.set(p,'Normal',n('ShaderNodeBump',i={'Height':no,'Strength':.2,'Distance':.04}).outputs[0]); return m
    for q,(cols,cx,cy) in enumerate(((('#8A4A1E','#B06A32','#CC8A4C'),.06,.60),(('#50240F','#743819','#92502A'),.74,.16),(('#241008','#3A190D','#542615'),1.44,-.28))):
        m=roast(*cols); pts=[]
        for z,R,nb in((.085,.31,11),(.205,.19,5),(.31,.03,1)):
            for i in range(nb):
                a=i*2.39996+q; rr=R*((i+.5)/nb)**.5; pts.append((cx+rr*cos(a),cy+rr*sin(a),z+random.uniform(-.02,.03)))
        for x,y,z in pts: bean(m,(x,y,z),(random.uniform(-.2,1.1),random.uniform(-.4,.4),random.uniform(0,6)),.245)
    tablelight(); camera((-.9,-7.0,4.6),(.38,0,.20),100); shoot('learn')
def level(k=''):
    frame(390,300); world('#4A2412',.45)
    plane([(0,'#8A3F18'),(.25,'#642A12'),(.5,'#41190C'),(.75,'#260E07'),(1,'#160805')],-1.9,4.6,rough=.45,ang=.25,spec=.35)
    moka(lid=0,rot=radians(22.5+4),alu=aluminium(.20,(.93,.90,.86,1)))
    M0=Matrix.Rotation(radians(4),4,'Z'); em,n,out=mat('lamp'); z=sep(n,tex(n))[2]; e=n('ShaderNodeEmission'); n.l.new(n.ramp(n.math('DIVIDE',z,.42),[(0,'#FF8A1E'),(.45,'#FFC05A'),(1,'#FFE3A0')]),e.inputs[0]); e.inputs[1].default_value=7.; n.l.new(e.outputs[0],out.inputs[0])
    ap=lambda z:(.60+(.475-.60)*(z-.10)/.70)*cos(pi/8)
    def arch(w,h,d,z0): 
        P=[(-w,z0),(w,z0)]+[(w*cos(t),h-w+w*sin(t)) for t in np.linspace(0,pi,24)]; return [(x,-(ap(z)+d),z) for x,z in P]
    o=mesh('door',arch(.112,.46,.010,.115),[tuple(range(26))],em,False); o.matrix_world=M0
    br=pbr('brass','#7A3416',.35)[0]; P=arch(.130,.48,.014,.105); P=[P[1]]+P[2:]+[P[0]]; f=sweepstar('fr',P,lambda t:.017,br,1,0,n=16); f.matrix_world=M0
    s=box(STEEL(),(.34,.12,.035),(0,0,0),bv=.01); s.matrix_world=M0@Matrix.Translation((0,-.64,.018))
    for x in(0,1):
        k_=lathe('kn',fillet([(0,0),(.012,0),(.012,.012),(0,.012)],.003),br,16) if x==0 else None
    l=area((0,-(ap(.25)+.05),.26),(0,-3,.0),(.18,.30),9,'#FFA23E'); l.location=M0@l.location
    area((-3.0,1.6,3.0),(0,0,.9),(1.4,3.0),170,'#FFE2C2'); area((2.8,1.0,2.4),(0,0,1.),(.45,2.8),130,'#FF8A38'); area((-2.8,-4.6,1.4),(0,0,.9),(.5,2.4),26,'#FFD0A0'); area((-1.8,-4.4,4.4),(0,0,.9),(2.6,2.6),110,'#FFE0BC')
    l=area((-1.0,-2.3,.02),(-1.0,-2.3,3),(1.0,1.9),2.6,'#FFE9CF'); l.rotation_euler=(pi,0,-.35); l.visible_diffuse=False
    l=area((.75,-2.1,.02),(.75,-2.1,3),(.35,1.9),1.4,'#FFB060'); l.rotation_euler=(pi,0,.25); l.visible_diffuse=False
    camera((-.7,-7.2,3.5),(-.52,0,1.06),64); shoot('level')
if __name__=='__main__':
    for k in NAMES: globals()[SET](k)
