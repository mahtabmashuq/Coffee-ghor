from kit import *
import sys
END=len(sys.argv)>4 and sys.argv[4]=='end'
F0=22.5
def walnut(col=('#2A1108','#5A2A12','#8A4A22')):
    m,n,p=pbr('wood','#5A2A12',.38,**{'Coat_Weight':.35,'Coat_Roughness':.2}); g=n('ShaderNodeTexCoord').outputs['Object']; mp=n('ShaderNodeMapping',i={0:g}); mp.inputs['Scale'].default_value=(1.2,9.,11.); mp.inputs['Rotation'].default_value=(0,.06,.05)
    a=n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':1.6,'Detail':6.,'Roughness':.6,'Distortion':.8}).outputs[0]
    n.set(p,'Base Color',n.ramp(a,[(.28,col[0]),(.5,col[1]),(.75,col[2])])); n.set(p,'Normal',n('ShaderNodeBump',i={'Height':a,'Strength':.12,'Distance':.02}).outputs[0]); return m
def crumbs(g,cx,cy,rx,ry,n=70,seed=5,s0=.006,s1=.015):
    rn=random.Random(seed)
    for i in range(n):
        a=rn.uniform(0,6.28); r=rn.random()**.6; s=rn.uniform(s0,s1); ice(g,(cx+rx*r*cos(a),cy+ry*r*sin(a),s*.6),(rn.random()*3,rn.random()*3,rn.random()*3),s*2,i)
def beans(m,spots,s=.40,seed=2,tilt=.85):
    """most of them turn the crease to the camera: that is what makes a bean a bean"""
    rn=random.Random(seed)
    for x,y,z in spots:
        flip=pi if rn.random()<.15 else 0; M=Matrix.Rotation(tilt*rn.uniform(.7,1.2),4,'X')@Matrix.Rotation(rn.uniform(0,6.28),4,'Z')@Matrix.Rotation(rn.uniform(-.25,.25),4,'Y')@Matrix.Rotation(rn.uniform(-.25,.25)+flip,4,'X')
        bean(m,(x,y,z),tuple(M.to_euler()),s*rn.uniform(.92,1.06))
def pile(R,z,n,seed,s,rise=.0):
    rn=random.Random(seed); P=[]; t=0
    while len(P)<n and t<6000:
        t+=1; a=rn.uniform(0,6.28); r=R*rn.random()**.5; x,y=r*cos(a),r*sin(a)
        if all((x-q[0])**2+(y-q[1])**2>(s*.74)**2 for q in P): P.append((x,y,z+rise*(1-(r/R)**2)+rn.uniform(-.02,.02)))
    return P
def smallcup(loc=(0,0,0)): return tumbler(.27,.335,.52,.028,.085,loc=loc)
# ---------- grinders
def crank():
    floor(); lights(.9); card(-150,4.6,.5,(1.7,1.7),42); card(-60,4.6,.4,(1.6,1.0),14,'#FFC58E')
    w=walnut(); br=brass(.2); al=steel(.16); bk=bakelite(); a=radians(-24); R=bpy.data.objects.new('mill',None); link(R); O=[]
    def A(o): O.append(o); return o
    A(box(w,(1.02,1.02,.80),(0,0,.46),bv=.03)); A(box(w,(1.16,1.16,.09),(0,0,.045),bv=.03)); A(box(w,(1.16,1.16,.08),(0,0,.90),bv=.03))
    # drawer, half open, full of ground coffee
    A(box(w,(.70,.05,.36),(0,-.98,.36),bv=.02)); [A(box(w,(.03,.62,.30),(sx*.32,-.68,.35),bv=.006)) for sx in(-1,1)]; A(box(w,(.64,.62,.03),(0,-.68,.21),bv=.004))
    g=grounds_m(46.); d=disc(g,.42,.44,.14,.024,18); d.scale=(.72,.56,1); d.location=(0,-.73,0); A(d)
    A(lathe('kn',fillet([(0,0),(.035,0),(.03,.05),(.07,.09),(.07,.13),(0,.15)],.02),br,48)); O[-1].rotation_euler=(pi/2,0,0); O[-1].location=(0,-1.0,.36)
    # hopper: brass bowl heaped with beans
    A(lathe('hop',fillet([(.20,.92),(.22,.96),(.44,1.16),(.52,1.34),(.545,1.35),(.545,1.375),(.50,1.375),(.42,1.18),(.20,1.0),(0,.98)],.02),br,160))
    n0=len(bpy.data.objects); beans(beanmat(),pile(.31,1.36,26,4,.27,.08)+pile(.22,1.24,12,9,.27),.30,3)
    bs=[o for o in bpy.data.objects if o.name.startswith('bean')]; O.extend(bs)
    # post, arm, knob
    A(lathe('post',fillet([(0,1.0),(.05,1.0),(.05,1.58),(.075,1.58),(.075,1.66),(0,1.68)],.01),al,48))
    A(tube('arm',[(0,0,1.62),(.30,0,1.64),(.62,0,1.70),(.86,0,1.70)],[.034,.034,.034,.034],al)); A(lathe('knob',fillet([(0,1.69),(.05,1.69),(.045,1.76),(.105,1.86),(.11,1.98),(.07,2.06),(0,2.07)],.03),w,64)); O[-1].location=(.84,0,0)
    arm=O[-2]; arm.rotation_euler=(0,0,radians(6)); O[-1].location=(.84*cos(radians(6)),.84*sin(radians(6)),0)
    for o in O: o.parent=R
    R.rotation_euler=(0,0,a)
    beans(beanmat(),[(-.98,-.62,.12),(-1.10,-.26,.12),(-.72,-.98,.12),(.98,-.62,.12)],.32,7)
    view((.0,-.1,.98),az=-4,el=31,dist=12,width=2.65,at=(186,258))
def dish(loc,R=.42,H=.20,m=None):
    x,y,z=loc; m=m or ceramic('#E9D6B8'); lathe('dish',fillet([(0,.02),(R*.5,.02),(R*.52,0),(R*.62,0),(R*.64,.03),(R*.92,H*.55),(R,H),(R-.03,H),(R*.86,H*.60),(R*.55,.055),(0,.05)],.015),m,160,off=loc)
def grind():
    floor(); lights(1.); card(-150,4.6,.5,(1.7,1.7),46); card(-60,4.6,.4,(1.6,1.0),14,'#FFC58E'); X=-.22
    st=steel(.17); bk=bakelite(); g=glass()
    L=lambda nm,p,m,r=.02:lathe(nm,fillet(p,r),m,160,off=(X,0,0))
    L('b',[(0,0),(.50,0),(.54,.04),(.50,.80),(.50,.84),(0,.84)],st,.03); L('foot',[(.40,-.0),(.545,-.0),(.555,.05),(.535,.08),(.4,.08)],bk); L('col',[(.40,.82),(.525,.82),(.525,.93),(.40,.93)],bk)
    L('dome',[(.485,.93),(.485,1.42),(.43,1.60),(.20,1.68),(0,1.69),(0,1.655),(.19,1.645),(.41,1.57),(.455,1.41),(.455,.93)],g,.10)
    disc(grounds_m(46.),.45,.98,.02,.03,17,(X,0)); beans(beanmat(),[(x+X,y,z) for x,y,z in pile(.33,1.06,14,3,.30)+pile(.30,1.19,9,8,.30)],.30,5)
    o=lathe('btn',fillet([(0,0),(.10,0),(.10,.03),(0,.045)],.012),brass(.2),64); o.rotation_euler=(pi/2+.05,0,0); o.location=(X,-.505,.62)
    dish((.72,-.52,0),.44); disc(grounds_m(46.),.36,.13,.17,.03,17,(.72,-.52)); crumbs(grainy('#2E1107',.8,30.),.72,-.52,.62,.55,40)
    beans(beanmat(),[(-.98,-.40,.11),(-.78,-.80,.11),(-1.12,-.74,.11)],.30,9)
    view((.10,-.1,.80),az=-4,el=25,dist=12,width=2.5,at=(195,268))
# ---------- measuring
def bag(loc,rot=0,w=.92,d=.50,h=1.35):
    pa=pbr('kraft','#EAD8B8',.62)[0]; rings=[]; N=64
    def rr(a,b,z,p=5.):
        return [((abs(cos(t))**(2/p))*math.copysign(1,cos(t))*a,(abs(sin(t))**(2/p))*math.copysign(1,sin(t))*b,z) for t in [2*pi*k/N+pi/N for k in range(N)]]
    for z,a,b in [(0,w/2-.03,d/2-.03),(.02,w/2,d/2),(.35,w/2+.015,d/2+.03),(.75,w/2+.01,d/2+.015),(1.0,w/2,d/2*.72),(1.18,w/2,d/2*.30),(1.26,w/2,.035),(h+.12,w/2,.028)]: rings.append(rr(a,b,z))
    o=loft('bag',rings,pa,True,True,True); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1
    f=box(pa,(w*1.0,.085,.17),(0,-.02,1.36),bv=.025); tin=box(brass(.25),(w*1.06,.10,.035),(0,-.022,1.315),bv=.012)
    lab=mesh('label',[],[],None) if False else None
    c=pbr('lb','#A8481A',.55)[0]; V=[];F=[]
    for i in range(25):
        for j in range(25):
            x=(i/24-.5)*w*.56; z=.30+.52*j/24; V.append((x,-(d/2+.034+.012*0)-0.004-.012*(1-(2*x/w)**2),z))
    F=[(i*25+j,(i+1)*25+j,(i+1)*25+j+1,i*25+j+1) for i in range(24) for j in range(24)]; l=mesh('label',V,F,c); y0=-(d/2+.052); k=.0105; cr=pbr('mk','#F4E3C4',.5)[0]
    pts=[[(-9,-14),(9,-14),(6,-1),(-6,-1)],[(-6,1),(6,1),(10,14),(-15,14),(-8,8)],[(-9,16),(9,16),(2,21),(-2,21)],[(-1.6,22),(1.6,22),(1.6,25),(-1.6,25)],[(9,12),(16,12),(16,0),(13,0),(13,9),(9,9)]]
    marks=[mesh('mark',[(a*k,y0,.56+(b-5)*k) for a,b in P],[tuple(range(len(P)))],cr,False) for P in pts]
    e=bpy.data.objects.new('bag',None); link(e)
    for x in [o,f,tin,l]+marks: x.parent=e
    e.location=loc; e.rotation_euler=(0,0,rot); return e
def measure():
    floor(); lights(.8); card(-150,4.6,.5,(1.7,1.7),30); g=grounds_m(46.)
    bag((-.52,.55,0),radians(10)); dish((.52,.05,0),.62,.30,ceramic('#4A1E0E',.22)); disc(g,.53,.20,.24,.035,14,(.52,.05))
    spoon(1.75,.27,.40,.12,loc=(-.62,-.86,.135),rot=(0,0,radians(2))); spoonload(g,.27,.40,.17,.026,loc=(-.62,-.86,.14),rot=(0,0,radians(2)))
    crumbs(grainy('#2E1107',.8,30.),-.55,-.86,.62,.34,60)
    view((.06,-.16,.52),az=-5,el=33,dist=12,width=2.85,at=(195,275))
# ---------- sugar and cremina
def sugar():
    floor(); lights(.6); s=sugar_m(); smallcup((.16,-.12,0)); rf=lambda z:float(np.interp(z,[0,.52],[.27,.335]))-.024
    o=lathe('sg',[(0,.088),(.20,.088),(rf(.12)-.002,.12),(rf(.23)-.002,.23)],s,128,off=(.16,-.12,0)); disc(s,rf(.23)-.002,.23,.09,.014,20,(.16,-.12))
    # jar behind
    before=set(o.name for o in bpy.data.objects)
    J=(-.56,.52,0); lathe('jar',fillet([(0,.03),(.34,.0),(.40,.04),(.40,.74),(.34,.84),(.34,.90),(.31,.90),(.31,.83),(.37,.73),(.37,.07),(0,.06)],.04),glass(),160,off=J); jr=lathe('js',fillet([(0,.065),(.366,.075),(.366,.50)],.04),s,128,off=J); disc(s,.366,.50,.05,.02,12,J[:2])
    JO=set(o.name for o in bpy.data.objects)-before
    spoon(1.15,.155,.25,.07,loc=(.16,-.12,.565),rot=(0,radians(1),radians(-24)),hw=.040); spoonload(s,.155,.25,.11,.012,loc=(.16,-.12,.572),rot=(0,radians(1),radians(-24)),freq=24)
    crumbs(s,.1,-.42,.6,.22,50,s0=.004,s1=.009)
    [setattr(o,'scale',(.8,.8,.8)) or setattr(o,'location',(J[0]*.2,J[1]*.2,0)) for o in bpy.data.objects if o.name in JO]; view((-.02,-.06,.36),az=-6,el=33,dist=12,width=1.68,at=(195,272))
def cremina():
    floor(); lights(.6); rf=smallcup(); 
    top=.40 if END else .24
    if END:
        lm=liquid([(0,'#8E5426'),(.35,'#C08048'),(.8,'#DDAA6C'),(1,'#E8BE84')],.085,top,.25); f=foam('#E6B87C',bump=.12,scale=30,sss=.45)
        fn=lambda x,y,r:.020*sin(26*r+math.atan2(y,x)*1.0)*(1-r)**.3*min(1,r*4)+.035*(1-r)
        fill(rf,.085,top,lm,base=.085); disc(f,rf(top)-.006,top-.004,.02,.006,14,f=fn,n=140)
    else:
        lm=liquid([(0,'#B07A4A'),(.22,'#6A3214'),(.5,'#2A0E05'),(1,'#1C0803')],.085,top,.3); fill(rf,.085,top,lm,base=.085)
        m,n,p=pbr('wet','#2A0E05',.10); g=n('ShaderNodeNewGeometry').outputs['Position']; a=n('ShaderNodeTexNoise',i={'Vector':g,'Scale':7.,'Detail':6.,'Distortion':1.5}).outputs[0]; n.set(p,'Base Color',n.ramp(a,[(.40,'#1C0803'),(.60,'#4E210C'),(.78,'#A8683A')])); n.set(p,'Roughness',n.ramp(a,[(.5,.06),(.75,.5)])); disc(m,rf(top)-.004,top+.004,.0,.007,20)
    spoon(1.15,.15,.24,.06,loc=(-.04,-.02,top-.02),rot=(0,radians(-52),radians(28)),hw=.040)
    view((.03,.0,.34),az=-6,el=47,dist=12,width=1.62,at=(188,272))
SETS=dict(crank=crank,grind=grind,measure=measure,sugar=sugar,cremina=cremina)
