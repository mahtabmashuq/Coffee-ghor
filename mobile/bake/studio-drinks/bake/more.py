# ---------- the recipe page: closer, three quarter light, the foot cut
RSC={'moka':1.36,'italian':1.36,'americano':1.06,'cappuccino':.98,'latte':1.04,'flatwhite':1.08,'mocha':1.06,'doodh':1.02,'icedlatte':1.06,'icedmocha':1.06,'dalgona':1.0,'fbutterscotch':.96,'fdarkchoc':.96,'fcookies':.96}
RTOP={'moka':.50,'italian':.60,'americano':.96,'cappuccino':.95,'latte':1.12,'flatwhite':.68,'mocha':1.03,'doodh':.74,'icedlatte':1.07,'icedmocha':1.07,'dalgona':1.10,'fbutterscotch':1.24,'fdarkchoc':1.26,'fcookies':1.28}
def recipe(k):
    frame(390,440); world('#4A2412',.4); s=RSC[k]
    f=plane([(0,'#E3B27A'),(.22,'#B9682F'),(.42,'#7A3214'),(.62,'#36150B'),(1,'#120705')],-1.1,2.6,ang=-.10); f.visible_glossy=False
    b=set(bpy.data.objects); build(k); rootall(b,s,(0,0,0),radians(-14))
    area((-2.6,2.4,2.7),(0,0,.7),(1.1,2.8),170,'#FFF3E2'); area((2.4,.9,1.9),(0,0,.6),(.4,2.4),60,'#FFB072'); area((-1.2,-4,4.6),(0,0,.3),(3,2.4),165,'#FFF1DF',gloss=False)
    l=window(3.6); l.location=(-1.45,-1.05,.03); l.rotation_euler=(pi,0,-.95)
    top=RTOP[k]*s; z=max(top-.50,.20); short=max(0,.62-top); camera((-1.5,-6.4,2.73+z),(-.13 if D[k][4] else -.10,0,z-short*.25),236,fstop=9,focus=(-.1,-.25,z+.38)); shoot('recipe-'+k)
# ---------- the finish, from above
def finish(k):
    frame(390,500); world('#8A4A22',.5)
    m,n,out=mat('fl'); g=n('ShaderNodeNewGeometry').outputs['Position']; y=n('ShaderNodeSeparateXYZ',i={0:g}).outputs[1]
    t=n.math('DIVIDE',n.math('ADD',y,1.02),2.3,True); st=[(0,'#EBD2AC'),(.13,'#DFAA70'),(.32,'#AE5C2A'),(.55,'#5E2611'),(.8,'#2A0F08'),(1,'#170905')]
    p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Roughness',.6); n.set(p,'Base Color',n.ramp(t,st,'EASE')); n.l.new(p.outputs[0],out.inputs[0]); fl=mesh('floor',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],m)
    b=set(bpy.data.objects); s=1.
    if k=='foam':
        rf=vessel(.32,.44,.72,.5,.026,.09,dict(W=.23,r=.038)); fill(rf,.09,.56,drinkmat(CAP,.09,.56,.2),base=.09); fill(rf,.55,.63,foam2('#FFEFE0',img=(ART['heart'],rf(.63),.63),dust=(.30,-.02,.03,.6,.10),dustc='#6A2A0E',bump=.10,cells=50.),base=0)
    if k=='crema':
        s=1.12; rf=vessel(.255,.325,.52,.4,.030,.09,dict(W=.19,r=.034)); fill(rf,.09,.385,drinkmat([(0,'#150502'),(1,'#260B04')],.09,.385,.2),base=.09)
        fill(rf,.38,.43,foam2(crema=[(.30,'#4A1A08'),(.42,'#8A4214'),(.52,'#B96A2A'),(.64,'#D8914C'),(.8,'#EBB878')],bump=.10,cells=70.,rough=.22,sss=.3),base=0); rootall(b,1,(0,0,.026)); saucer(R=.47)
    if k in('iced','frappe'): 
        kk={'iced':'icedlatte','frappe':'fbutterscotch'}[k]; s=1.12; global D_; old=D[kk]; D[kk]=(.31,.40,.80 if k=='iced' else .72,0,0) if k=='iced' else (.31,.42,.72,0,0); build(kk); D[kk]=old
        if k=='iced': pass
    rootall(b,s,(.0,.0,0),radians(-24) if k in('foam','crema') else 0)
    area((-2.6,2.2,2.6),(0,0,.6),(1.0,2.6),150,'#FFF1DE'); area((2.4,1.2,1.4),(0,0,.6),(.4,2.),45,'#FFB072'); area((0,-3.5,5),(0,0,0),(4,3),115,'#FFF0DC',gloss=False)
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
        for x,y,zz,rx,ry,rz in [(-.42,.1,.2,.1,.1,.4),(.12,.32,.2,.2,0,2.2),(.48,-.05,.2,-.1,.2,1.2),(-.05,-.22,.2,.15,-.1,-.3),(.02,.12,.5,.35,.2,.7)]: bean(m,(x,y,zz),(rx,ry,rz),.70)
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
        g=icemat(); [ice(g,(x,y,zz),(.05*i,.04,r),.48,i) for i,(x,y,zz,r) in enumerate([(-.29,.02,.24,.25),(.28,.16,.24,-.35),(.02,.10,.70,.8)])]; z,c=.44,1.55
    if k=='condensed':
        can([(0,0),(.36,0),(.36,.025),(.345,.04),(.345,.80),(.36,.815),(.36,.84),(.33,.84),(.325,.815),(0,.815)],STEEL(),r=.008); lathe('lab',[(.347,.10),(.349,.105),(.349,.735),(.347,.74)],pbr('p','#FBEBD2',.45)[0],128); lathe('lab2',[(.3495,.14),(.3505,.142),(.3505,.34),(.3495,.342)],pbr('p','#B4521E',.45)[0],128)
        o=mesh('drop',[(cos(t)*.085,0,sin(t)*.085-(0.0)) for t in np.linspace(0,2*pi,49)[:-1]],[tuple(range(48))],pbr('p','#B4521E',.45)[0],False); o.location=(-.02,-.352,.54); z,c=.42,1.25
    if k=='cinnamon':
        m,n,p=pbr('cin','#A0521F',.7); v=tex(n); no=noise(n,v,14.,5,.6,.5,(1,.12,1)); n.set(p,'Base Color',n.ramp(no,[(.3,'#6E300F'),(.55,'#A9571F'),(.75,'#C97B3A')])); n.set(p,'Normal',n('ShaderNodeBump',i={'Height':no,'Strength':.4,'Distance':.03}).outputs[0])
        quill(.21,1.45,1,m,(-.16,.02,.15),(0,.1,-.72)); quill(.20,1.40,2,m,(.20,.14,.15),(0,-.2,-.62)); quill(.20,1.35,3,m,(.02,.05,.43),(0,.3,-.95)); c=1.45; z=.22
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
        lathe('rim',fillet([(.33,.79),(.42,.79),(.41,.835),(.34,.83)],.01),m,96); st=STEEL(); sweepstar('sp',[(.05+.62*t,.08+.18*t,.66+.62*t) for t in np.linspace(0,1,20)],lambda t:.030,st,1,0,n=16); z,c=.46,1.4
    if k=='cookies':
        ck=grainy('#26100A',.6,60.,.6,col2='#3E1B0E'); f=foam2('#FFF4E6',shade='#F6E2C8',bump=.08); cookie((-.08,.10,.075),0,.3,ck,f,.52,0); cookie((-.02,.06,.215),.03,.9,ck,f,.52,.02); cookie((.30,-.30,.42),.18,.2,ck,f,.50,pi/2-.62); c=1.5; z=.28
    if k=='cream':
        f=foam2('#FFF4E6',shade='#F6E2C8',bump=.06,sss=.6); g=glass(); lathe('bw',fillet([(0,0),(.28,0),(.30,.04),(.20,.10),(.50,.36),(.56,.50),(.53,.50),(.46,.37),(.16,.13),(0,.13)],.03),g,128); lathe('bf',[(0,.16),(.20,.17),(.45,.38),(.50,.48),(0,.50)],f,96); cream(.33,.52,.46,f,2.5,.215,.4,8); z,c=.50,1.45
    if k=='kettle': kettle_(); z,c=.84,2.65; yaw=.35
    if k=='scale':
        bk=pbr('b','#1E0D08',.35)[0]; o=box(bk,(1.24,.98,.13),(0,0,.09),bv=.06); box(STEEL(),(1.12,.62,.045),(0,.12,.18),bv=.02); scr=pbr('sc','#0A0403',.12)[0]; box(scr,(.62,.17,.02),(0,-.35,.158),bv=.008); em,n,out=mat('em'); e=n('ShaderNodeEmission',i={'Color':srgb('#FFB45A'),'Strength':3.}); n.l.new(e.outputs[0],out.inputs[0])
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
