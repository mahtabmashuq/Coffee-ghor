from sets2 import *
def bowl(m,R=1.3,H=.72,wall=.03,loc=(0,0,0),foot=.7):
    p=[(0,.0),(R*foot,.0)]+[(R*foot+(R-R*foot)*sin(t),.0+H*(1-cos(t))) for t in np.linspace(.15,pi/2,18)]
    q=[(r-wall if r>wall else 0,max(z+wall*(1-i/len(p)),wall)) for i,(r,z) in list(enumerate(p))[::-1]]; q[0]=(R-wall,H)
    return lathe('bowl',p+[(R-wall*.5,H+wall*.4)]+q,m,192,off=loc)
def bowl_in(z,R,H,foot,wall=.03): 
    c=1-min(1,max(0,z/H)); return R*foot+(R-R*foot)*math.sqrt(max(0,1-c*c))-wall-.004
# ---------- the base under the tap
def cool():
    floor(); lights(1.2); f=falling_m(k=.55); w=water_m('#E6F1F0'); st=steel(.2); R,Hh,ft=1.30,.60,.78
    bowl(st,R,Hh,.035,(0,0,0),ft); L=.17; disc(w,bowl_in(L,R,Hh,ft),L,f=lambda x,y,r:.018*cos(34*math.hypot(x+.62,y+.10))*math.exp(-2.0*math.hypot(x+.62,y+.10)),n=170,k=260,name='surf',edge=.012)
    # the pot, coffee inside, leans on the rim of the basin so the tap reaches its base
    p=moka(lid=0,rot=0,alu=aluminium(.2)); th=radians(26); e=bpy.data.objects.new('lean',None); link(e); p.parent=e; p.location=(-.60,0,0); p.rotation_euler=(0,0,0)
    e.rotation_euler=(0,th,radians(-6)); e.location=(.48,.10,.045)
    hit=(-.40,.02,.90); tap((-.40,.02,2.02),reach=.80,rise=.44,back=1.25,r=.10); stream((-.40,.02,2.03),hit,.078,.062,f)
    # the sheet of water that runs down the metal
    f2=falling_m(k=.38)
    for i,(dy,w0,dx) in enumerate(((-.02,.034,-.03),(-.12,.028,-.01),(.09,.028,-.02),(-.21,.018,.02),(.04,.022,-.10),(-.07,.020,-.12))): tube('run',[(hit[0]+.02,hit[1]+dy*.3,hit[2]+.05),(hit[0]-.05+dx*.4,hit[1]-.03+dy*.7,hit[2]-.06),(hit[0]-.10+dx,hit[1]-.05+dy,.55),(hit[0]-.11+dx*1.2,hit[1]-.05+dy*1.05,L-.02)],[w0*1.2,w0*1.15,w0*.8,w0*.62],f2,10)
    rn=random.Random(3); d=water_m()
    for i in range(34):
        a=rn.uniform(0,6.28); r=rn.uniform(.05,.42); o=lathe('drop',[(1e-3,-.5),(.35,-.36),(.5,0),(.35,.36),(1e-3,.5)],d,14); s=rn.uniform(.012,.034); o.scale=(s,s,s*1.3); o.location=(hit[0]-.06+r*cos(a),hit[1]-.12+r*sin(a)*.7,hit[2]+rn.uniform(-.14,.22)*(1-r)); 
    view((.26,0,.98),az=-6,el=33,dist=12,width=3.45,at=(195,270))
# ---------- once more
def again():
    floor(); lights(1.0); facets(radians(0),-94,.4,(60,22,14)); moka(lid=0,rot=0)
    br=pbr('arrow','#F3E0BE',.45)[0]; R=1.12; 
    for s0 in (radians(200),radians(20)):
        A0,A1=s0,s0+radians(136); n=60; V=[];w=.075; h=.045
        def at(a,r,z): return (r*cos(a),r*sin(a),z)
        rings=[[at(a,R-w,0),at(a,R+w,0),at(a,R+w,h),at(a,R-w,h)] for a in np.linspace(A0,A1,n)]
        o=loft('arc',rings,br,True,True); bevel(o,.012,3,40)
        da=radians(17); T=[(A1-.002,R-w*2.7),(A1-.002,R+w*2.7),(A1+da,R)]; V=[at(a,r,0) for a,r in T]+[at(a,r,h) for a,r in T]
        o=mesh('head',V,[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],br); bevel(o,.012,3,30)
    view((.04,-.06,.80),az=-4,el=35,dist=12,width=3.1,at=(195,262))
# ---------- cold table
def coffee_liq(z0,z1,seed=1): return liquid([(0,'#140602'),(.6,'#2A0E05'),(.90,'#5A250C'),(1,'#9A5A2A')],z0,z1,.12,.08,.1,seed)
def chill():
    floor(); lights(.9); card(-150,4.6,.5,(1.7,1.7),36); g=glass(); R,Hh,ft=1.22,.88,.62
    bowl(g,R,Hh,.045,(0,0,0),ft); w=lit_water('#EDF6F6',.17,.03); L=.56
    zs=np.linspace(.055,L,24); lathe('wat',[(0,.052)]+[(bowl_in(z,R,Hh,ft,.045)+.002,z) for z in zs]+[(bowl_in(L,R,Hh,ft,.045)-.03,L-.006),(0,L-.006)],w,160)
    st=steel(.16)
    if END: # frosted: the jug has gone cold
        m,n,p=pbr('frost','#C9CBC8',.5,1); gg=n('ShaderNodeNewGeometry').outputs['Position']; z=n('ShaderNodeSeparateXYZ',i={0:gg}).outputs[2]
        no=n('ShaderNodeTexNoise',i={'Vector':gg,'Scale':9.,'Detail':6.}).outputs[0]; dr=n('ShaderNodeTexVoronoi',i={'Vector':gg,'Scale':85.}).outputs[0]
        k=n.ramp(n.math('ADD',z,n.math('MULTIPLY',no,.5)),[(.55,1.),(1.,.95),]); t=n.ramp(n.math('ADD',n.math('MULTIPLY',z,.55),n.math('MULTIPLY',no,.35)),[(.55,1.),(.80,0.)])
        n.set(p,'Roughness',n.math('ADD',.18,n.math('MULTIPLY',t,.45))); n.set(p,'Metallic',n.math('SUBTRACT',1.,n.math('MULTIPLY',t,.62))); n.set(p,'Normal',n('ShaderNodeBump',i={'Height':dr,'Strength':n.math('MULTIPLY',t,.32),'Distance':.012}).outputs[0]); st=m
    z0=.10; n0=set(o.name for o in bpy.data.objects); RR=pitcher(st); lm=coffee_liq(0,1.30,3); d=disc(lm,RR(1.02)-.022,1.02,.0,n=40,edge=.02)
    for o in bpy.data.objects:
        if o.name not in n0: o.location.z+=z0; o.rotation_euler=(0,0,radians(-20))
    ig=ice_m(); rn=random.Random(8); n=0; P=[]; s=.30 if not END else .21; N=15 if not END else 9
    t=0
    while len(P)<N and t<5000:
        t+=1; a=rn.uniform(0,6.28); r=rn.uniform(.66,1.02); q=(r*cos(a),r*sin(a))
        if all(math.hypot(q[0]-u[0],q[1]-u[1])>s*.98 for u in P): P.append(q); ice(ig,(q[0],q[1],L+(.02 if not END else .0)),(rn.uniform(-.35,.35),rn.uniform(-.35,.35),rn.uniform(0,3)),s*rn.uniform(.9,1.08),len(P))
    for i in range(5 if not END else 0): a=-2.3+i*.4; ice(ig,(.86*cos(a),.86*sin(a),.30),(rn.random(),rn.random(),rn.random()),s*.9,40+i)
    if not END: steam((-.02,.12,1.10),.9,1.1,.55,5)
    view((.05,-.05,.70),az=-6,el=43,dist=12,width=2.85,at=(190,268))
def blend():
    floor(); lights(1.4); card(-150,4.6,.6,(1.7,1.7),40); st=steel(.17); bk=bakelite(); g=glass((.99,.985,.97,1)); zb=.62
    L=lambda nm,p,m,r=.02,n=160:lathe(nm,fillet(p,r),m,n)
    L('base',[(0,0),(.60,0),(.62,.04),(.50,.46),(.46,.52),(0,.52)],bk,.04); L('rg',[(.38,.50),(.47,.50),(.47,.60),(.38,.60)],st,.015)
    kn=lathe('kn',fillet([(0,0),(.13,0),(.13,.05),(.11,.08),(0,.08)],.015),brass(.2),64); kn.rotation_euler=(pi/2-.24,0,0); kn.location=(0,-.545,.26); tk=box(bk,(.02,.02,.09),(0,-.632,.30),(-.24,0,0),.004)
    H_=1.42; r=lambda z:.40+(.56-.40)*((z)/H_)**.9; zs=np.linspace(.05,H_,20)
    lathe('jar',[(0,zb),(.36,zb),(.39,zb+.02)]+[(r(z),zb+z) for z in zs]+[(r(H_)-.015,zb+H_+.01),(r(H_)-.03,zb+H_)]+[(r(z)-.03,zb+z) for z in zs[::-1]]+[(.33,zb+.05),(0,zb+.045)],g,160)
    tube('jh',[(r(1.2)-.01,0,zb+1.24),(.80,0,zb+1.26),(.90,0,zb+.90),(.78,0,zb+.42),(r(.34)-.01,0,zb+.30)],[.055,.05,.05,.05,.055],g)
    L('lid',[(0,zb+H_-.05),(.52,zb+H_-.05),(.52,zb+H_+.012),(.60,zb+H_+.012),(.60,zb+H_+.11),(.30,zb+H_+.13),(.30,zb+H_+.20),(0,zb+H_+.20)],bk,.02)
    rf=lambda z:r(max(.02,z-zb))-.026
    if END:
        top=zb+1.14; fill(rf,zb+.052,top,liquid([(0,'#B07C4C'),(.35,'#C4925E'),(1,'#D3A673')],zb,top,.30,.2,.35,2),base=zb+.05); f=foam('#EBCFA4',bump=.35,scale=30); disc(f,rf(top)-.002,top,.05,.012,12,f=lambda x,y,q:.02*sin(20*q+math.atan2(y,x)*2)*(1-q))
        fill(rf,top-.10,top+.004,foam('#E8C99C',bump=.3,scale=34),base=0)
    else:
        top=zb+.72; fill(rf,zb+.052,top,liquid([(0,'#1C0803'),(.30,'#3A1608'),(.46,'#8E5A34'),(.66,'#E8D2B0'),(1,'#F4E6CE')],zb+.05,top,.55,.15,.3,5),base=zb+.05)
        ig=ice_m(); rn=random.Random(5); 
        for i,(x,y,z) in enumerate([(-.24,-.22,.06),(.10,-.32,.05),(.33,-.05,.06),(-.32,.10,.05),(.05,.10,.08),(.26,.26,.05),(-.08,.34,.05),(-.12,-.12,.29),(.18,-.16,.29),(.16,.14,.30),(-.18,.17,.29)]): ice(ig,(x,y,top+z),(rn.uniform(-.4,.4),rn.uniform(-.4,.4),rn.uniform(0,3)),.25,i)
    view((.10,0,1.12),az=-6,el=17,dist=12,width=2.75,at=(188,262))
def milk():
    floor(); z=burner(top=.60); lights(1.2); card(-150,4.6,.8,(1.7,1.7),46); card(-60,4.6,.6,(1.6,1.0),16,'#FFC58E'); st=steel(.17); bk=bakelite()
    lathe('pan',fillet([(0,0),(.70,0),(.78,.06),(.80,.60),(.835,.625),(.835,.645),(.78,.635),(.765,.60),(.745,.08),(.68,.03),(0,.03)],.03),st,192,off=(0,0,z))
    a=radians(-14); tube('h1',[(.78*cos(a),.78*sin(a),z+.50),(1.02*cos(a),1.02*sin(a),z+.56)],[.05,.042],st); tube('h2',[(1.0*cos(a),1.0*sin(a),z+.555),(1.3*cos(a),1.3*sin(a),z+.62),(1.95*cos(a),1.95*sin(a),z+.68)],[.062,.075,.070],bk)
    m=milk_m('#F6E9D3'); lv=z+.44; disc(m,.752,lv,.0,.004,5,edge=.014,n=90,f=lambda x,y,q:.006*sin(9*q+2*math.atan2(y,x))*(1-q))
    b=pbr('bub','#FFF6E6',.12,**{'Subsurface_Weight':.3,'Subsurface_Scale':.03,'Alpha':.9})[0]; rn=random.Random(4); 
    for i in range(230):
        a=rn.uniform(0,6.28); r=.735-abs(rn.gauss(0,.045)); s=rn.uniform(.010,.030)*(1 if r>.66 else .7)
        o=lathe('bb',[(1e-3,-.6),(.75,-.4),(1,0),(.92,.38),(.71,.71),(.38,.92),(1e-3,1)],b,18); o.scale=(s,s,s*.8); o.location=(r*cos(a),r*sin(a),lv+.002)
    # dial thermometer, clipped to the rim
    T=Vector((-.40,.30,lv-.15)); U=Vector((-.62,.52,z+1.30)); tube('pr',[tuple(T),tuple((T+U)/2),tuple(U)],[.018]*3,st)
    ax=Vector((.12,-.80,.58)).normalized(); q=ax.to_track_quat('Z','Y').to_matrix().to_4x4(); D=Matrix.Translation(U)@q
    def on(o): o.matrix_world=D; return o
    on(lathe('d1',fillet([(0,-.05),(.205,-.05),(.22,-.02),(.22,.035),(.195,.035),(.19,.02),(0,.02)],.01),brass(.2),96)); on(lathe('d2',[(0,.022),(.19,.022)],pbr('face','#F6E9D2',.4)[0],96))
    dk=pbr('tick','#2A120A',.5)[0]; rd=pbr('red','#B4381A',.4)[0]
    for i in range(11):
        t=radians(215-i*25); o=box(dk,(.032,.009,.004),(0,0,0),bv=0); o.matrix_world=D@Matrix.Rotation(t,4,'Z')@Matrix.Translation((.158,0,.025))
    t=radians(215-6.5*25); o=box(rd,(.17,.016,.006),(0,0,0),bv=0); o.matrix_world=D@Matrix.Rotation(t,4,'Z')@Matrix.Translation((.06,0,.032)); on(lathe('d3',[(0,.04),(.022,.038),(.022,.022)],rd,24))
    steam((.18,.15,lv+.02),1.1,1.3,.60,3); steam((-.22,.1,lv+.02),.7,1.0,.35,7)
    view((.16,0,1.05),az=-5,el=36,dist=12,width=3.45,at=(195,268))
# ---------- the jug and the frother
def jug_stage(h=1.0): floor(); lights(h);  card(-150,4.6,.5,(1.7,1.7),34); card(-60,4.6,.4,(1.6,1.0),12,'#FFC58E')
def froth():
    jug_stage(); R=pitcher(); skirt(0,0); L=1.10 if END else .76
    if END:
        L=1.13; f=foam('#F7E7CE',bump=.55,scale=24,sss=.35); kk=((L+.05-1.0)/.32)**1.6
        fn=lambda x,y,q:(.050*abs(sin(9.5*q+math.atan2(y,x)+.7*nz.noise((x*3,y*3,2))))**.8*min(1,q*4)*(1-q**6)+.03*nz.noise((x*6,y*6,5))*(1-q**6))
        o=disc(f,R(L)-.019,L,.13,.007,14,f=fn,n=150)
        for v in o.data.vertices:
            x,y=v.co.x,v.co.y; r=math.hypot(x,y)
            if r>1e-4: g=1+.20*kk*max(0,-x/r)**10/(R(L)-.019)*(r/(R(L)-.019)); v.co.x*=g; v.co.y*=g
        bb=pbr('bb','#FFF4E2',.18,**{'Subsurface_Weight':.3,'Subsurface_Scale':.03})[0]; rn=random.Random(6)
        for i in range(90):
            t=rn.uniform(0,6.28); r=(R(L)-.05)*(1-abs(rn.gauss(0,.10))); q=r/(R(L)-.019); x,y=r*cos(t),r*sin(t); s=rn.uniform(.008,.022)
            o=lathe('disc',[(1e-3,-.6),(.75,-.4),(1,0),(.92,.38),(.71,.71),(.38,.92),(1e-3,1)],bb,18); o.scale=(s,s,s*.8); o.location=(x,y,L+.13*(1-q*q)+fn(x,y,q)+.002)
    else: disc(milk_m('#FFEEE2'),R(L)-.019,L,.0,.0,n=140,f=lambda x,y,q:.010*sin(30*math.hypot(x-.04,y))*math.exp(-3*q)-.03*math.exp(-(math.hypot(x-.04,y)/.12)**2),edge=.02)
    inlight(9 if END else 18); whisk((.04,.0,L-.06 if not END else L+.165),(.12,.40,3.2)); view((.10,0,.86),az=-7,el=50,dist=12,width=2.15,at=(188,262))
def whip():
    jug_stage(); R=pitcher(); skirt(0,0); L=.98 if END else .56
    if END:
        f=foam('#C08650',bump=.16,scale=22,sss=.35)
        def fn(x,y,q):
            a=math.atan2(y,x); return .055*abs(sin(13*q+a*1.0+.6*nz.noise((x*3,y*3,2))))**.8*(1-q*.5)*min(1,q*5)+.05*nz.noise((x*5,y*5,7))
        disc(f,R(L)-.019,L,.10,.006,16,f=fn,n=150)
    else:
        m,n,p=pbr('wet','#2A0E05',.12); g=n('ShaderNodeNewGeometry').outputs['Position']; a=n('ShaderNodeTexNoise',i={'Vector':g,'Scale':5.,'Detail':6.,'Distortion':1.8}).outputs[0]; n.set(p,'Base Color',n.ramp(a,[(.38,'#1E0803'),(.55,'#4A1E0B'),(.72,'#8E4E22')])); n.set(p,'Roughness',n.ramp(a,[(.5,.08),(.75,.4)])); disc(m,R(L)-.019,L,.0,.010,14,n=100,edge=.02)
    inlight(12 if END else 40); whisk((.04,.0,L-.02 if not END else L+.165),(.12,.40,3.2)); view((.10,0,.86),az=-7,el=50 if False else 53,dist=12,width=2.15,at=(188,262))
def spoons():
    floor(); lights(.4); card(-150,4.6,.5,(1.7,1.7),16); C=(-.10,1.45)
    ms=[grainy('#5A2810',.55,26.,1.,col2='#A8622C'),sugar_m(),None]; L=1.65
    for i,y in enumerate((.72,.0,-.72)):
        p=(-.52,y,.152); rot=(0,0,radians((5,0,-5)[i])); spoon(L,.27,.40,.13,loc=p,rot=rot)
        if i<2: spoonload(ms[i],.27,.40,.17,.022 if i==0 else .012,loc=(p[0],p[1],p[2]+.005),rot=rot,freq=(13,24)[i],seed=i)
        else: 
            w=lit_water('#DCEFF2',.42,.10); o=spoonload(w,.262,.392,.022,.0,loc=(p[0],p[1],p[2]+.002),rot=rot); steam((p[0],p[1]+.02,p[2]+.02),.55,.62,.55,4)
    crumbs(grainy('#5A2810',.6,30.),-.55,.72,.62,.38,26,3,.006,.012); crumbs(ms[1],-.55,0,.62,.36,30,4,.004,.008)
    view((.02,0,.08),az=-5,el=56,dist=12,width=2.55,at=(195,262))
# ---------- glasses
def tall(milk_top=.78,ic=5,stick=.12,loc=(0,0,0)):
    rf=tumbler(.29,.375,1.18,.026,.10,handle=False,loc=loc); fill(rf,.10,milk_top,liquid([(0,'#F1E2C8'),(1,'#FBF1E0')],.1,milk_top,.1,.18,.5),loc); return rf
def glass_():
    floor(); lights(.9); card(-150,4.6,.5,(1.7,1.7),18); loc=(.24,-.10,0); rf=tall(.80,loc=loc); g=ice_m(); rn=random.Random(3)
    for i,(x,y,z) in enumerate([(-.14,-.13,.03),(.13,-.12,.05),(.0,.15,.03),(-.10,.06,.24),(.13,.03,.26),(.0,-.10,.42)]): ice(g,(x+loc[0],y+loc[1],.80+z),(rn.uniform(-.35,.35),rn.uniform(-.35,.35),rn.uniform(0,3)),.235,i)
    B=(-.60,.42,0); pr=[(0,.02),(.27,0),(.35,.03),(.36,.85),(.33,1.04),(.19,1.28),(.17,1.50),(.19,1.52),(.19,1.57),(.145,1.57),(.145,1.28),(.295,1.02),(.325,.84),(.32,.08),(0,.06)]; lathe('b',fillet(pr,.05),glass(),160,off=B)
    lathe('m',fillet([(0,.055),(.324,.075),(.329,.84),(.298,1.0),(.27,1.06)],.05)+[(0,1.06)],milk_m('#FBF1E2'),128,off=B); lathe('c',fillet([(0,1.56),(.215,1.56),(.215,1.67),(0,1.67)],.02),brass(.25),96,off=B)
    for i,(x,y) in enumerate([(-.44,-.60),(-.13,-.80)]): ice(g,(x,y,.115),(0,0,.45+i*.7),.23,20+i)
    w=water_m('#EEF6F6'); o=disc(w,.36,.006,.0,n=20,loc=(-.25,-.74)); o.scale=(1,.5,1); o.location=(0,-.37,0)
    view((.02,-.05,.72),az=-5,el=25,dist=12,width=2.5,at=(195,268))
def creamtop():
    floor(); lights(.9); card(-150,4.6,.5,(1.7,1.7),18); rf=tall(.80); g=ice_m(); rn=random.Random(3)
    for i,(x,y,z) in enumerate([(-.13,-.15,-.02),(.14,-.13,-.01),(.0,.15,-.02),(-.20,.05,-.01)]): ice(g,(x,y,.80+z),(rn.uniform(-.25,.25),rn.uniform(-.25,.25),rn.uniform(0,3)),.22,i)
    f=foam('#CE9352',bump=.22,scale=20,sss=.35); fill(rf,.86,1.06,f,base=0,dome=.02)
    fn=lambda x,y,q:(.05*abs(sin(10*q+math.atan2(y,x)+.5*nz.noise((x*4,y*4,1))))**.8*min(1,q*4)+.03*nz.noise((x*7,y*7,3)))*(1-q**4)
    disc(f,rf(1.06)-.002,1.055,.17,.006,16,f=fn,n=130)
    spoon(1.7,.20,.32,.085,loc=(.16,-.04,1.36),rot=(0,radians(-34),radians(14)),hw=.046); o=spoonload(f,.20,.32,.17,.006,loc=(.16,-.04,1.37),rot=(0,radians(-34),radians(14)),freq=8)
    view((.10,0,.86),az=-6,el=25,dist=12,width=2.1,at=(178,276))
def only(light,*names):
    c=bpy.data.collections.new('rx'); [c.objects.link(o) for o in bpy.data.objects if o.name.split('.')[0] in names]; light.light_linking.receiver_collection=c
def inlight(k): only(area((.1,-.9,4.6),(0,0,.8),(1.2,1.2),k,'#FFE2BE',gloss=False,spread=50),'disc','jug')
SETS=dict(crank=crank,grind=grind,measure=measure,sugar=sugar,cremina=cremina,cool=cool,again=again,chill=chill,blend=blend,milk=milk,froth=froth,whip=whip,spoons=spoons,glass=glass_,creamtop=creamtop)
