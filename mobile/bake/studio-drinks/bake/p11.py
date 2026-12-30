g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
G("[(-.34,.20,.22,.55,.05,.45),(.36,.24,.22,.60,-.10,-.35),(.04,-.26,.23,.62,.12,.12)]: bean(m,(x,y,zz),(rx,ry,rz),.98)","[(-.40,.30,.18,.55,.05,.75),(.40,.26,.18,.60,-.10,-.55),(.02,-.34,.19,.62,.10,.22)]: bean(m,(x,y,zz),(rx,ry,rz),.80)")
i=g.index("cookie((-.08,.10,.075),0"); j=g.index("c=1.55; z=.32",i); g=g[:i]+"[cookie((x,y,.075+.150*q),.0 if q<3 else .30,q*.9,ck,f,.54,0) for q,(x,y) in enumerate([(-.05,.04),(.05,.0),(-.03,.05)])]; cookie((.42,-.52,.34),.0,.2,ck,f,.0001,0) if 0 else None; "+g[j:]
i=g.index("if __name__"); g=g[:i]+'''# ---------- wide calm pictures, words on the left and below
def table(w,h,ang=.30):
    frame(w,h); world('#5A3018',.45); f=plane([(0,'#B4602A'),(.22,'#8A3F18'),(.45,'#54200E'),(.70,'#2A0F08'),(1,'#120705')],-1.9,3.2,rough=.5,ang=ang); return f
def tablelight(k=1.):
    area((-3.2,.8,4.0),(.6,0,.6),(1.6,3.0),205*k,'#FFF1DE'); area((3.6,1.0,2.6),(.6,0,.7),(.4,2.6),110*k,'#FF9A4A'); area((-.4,-4.2,6.0),(.4,0,.4),(4.2,2.4),200*k,'#FFEBD0')
def pantry(k=''):
    table(390,300); bm=beanmat(); random.seed(2)
    bottle((.42,.55,0),1.06); jar(.42,.92,lambda R,a,b_:beans_in(R,a,b_,120,.19,bm),loc=(1.14,.42,0),z1=.86); jar(.33,.66,lambda R,a,b_:lathe('g',[(0,a),(R,a),(R,b_),(0,b_+.03)],grainy('#4A2210',.7,40.,.9,col2='#7E4322'),128),loc=(.80,-.22,0),z1=.80)
    m=grainy('#FFF6EA',.5,70.,.5,.4); [box(m,(.21,.21,.21),(x,y,z),(0,0,r),.018) for x,y,z,r in((1.36,-.30,.107,.3),(1.62,-.18,.107,-.4),(1.48,-.24,.318,.9))]
    for x,y,r in((.30,-.42,.6),(.12,-.16,2.2),(.46,-.62,1.4)): bean(bm,(x,y,.075),(.3,.1,r),.26)
    tablelight(); camera((-.9,-7.6,3.7),(-.02,0,.40),135); shoot('pantry')
def learn(k=''):
    table(390,300); random.seed(3)
    def roast(a,b_,c): 
        m,n,p=pbr('bean',a,.36,**{'Coat_Weight':.2,'Coat_Roughness':.25}); g=tex(n); oi=n('ShaderNodeObjectInfo').outputs['Random']; no=noise(n,g,9.,5); n.set(p,'Base Color',n.ramp(n.math('ADD',n.math('MULTIPLY',no,.7),n.math('MULTIPLY',oi,.35)),[(.2,a),(.55,b_),(.9,c)])); n.set(p,'Normal',n('ShaderNodeBump',i={'Height':no,'Strength':.2,'Distance':.04}).outputs[0]); return m
    for q,(cols,cx,cy) in enumerate(((('#8A4A1E','#B06A32','#CC8A4C'),.02,.62),(('#50240F','#743819','#92502A'),.72,.22),(('#1C0A04','#33140A','#4A2010'),1.46,-.18))):
        m=roast(*cols); pts=[]
        for z,R,nb in((.085,.40,17),(.215,.25,8),(.33,.08,2)):
            for i in range(nb):
                a=i*2.39996+q; rr=R*((i+.5)/nb)**.5; pts.append((cx+rr*cos(a),cy+rr*sin(a),z+random.uniform(-.02,.03)))
        for x,y,z in pts: bean(m,(x,y,z),(random.uniform(-.2,1.1),random.uniform(-.4,.4),random.uniform(0,6)),.245)
    tablelight(); camera((-.9,-7.0,4.6),(-.02,0,.16),135); shoot('learn')
def level(k=''):
    frame(390,300); world('#3A1A0C',.30)
    plane([(0,'#8A3F18'),(.25,'#5E2610'),(.5,'#33130A'),(.75,'#1A0906'),(1,'#0E0503')],-1.9,3.2,rough=.42,ang=.25,spec=.5)
    moka(lid=0,rot=radians(22.5+4),alu=aluminium(.20,(.93,.90,.86,1)))
    M0=Matrix.Rotation(radians(4),4,'Z'); em,n,out=mat('lamp'); z=sep(n,tex(n))[2]; e=n('ShaderNodeEmission'); n.l.new(n.ramp(n.math('DIVIDE',z,.42),[(0,'#FF8A1E'),(.45,'#FFC05A'),(1,'#FFE3A0')]),e.inputs[0]); e.inputs[1].default_value=7.; n.l.new(e.outputs[0],out.inputs[0])
    ap=lambda z:(.60+(.475-.60)*(z-.10)/.70)*cos(pi/8)
    def arch(w,h,d,z0): 
        P=[(-w,z0),(w,z0)]+[(w*cos(t),h-w+w*sin(t)) for t in np.linspace(0,pi,24)]; return [(x,-(ap(z)+d),z) for x,z in P]
    o=mesh('door',arch(.098,.42,.010,.115),[tuple(range(26))],em,False); o.matrix_world=M0
    br=pbr('brass','#7A3416',.35)[0]; P=arch(.115,.44,.014,.105); P=[P[1]]+P[2:]+[P[0]]; f=sweepstar('fr',P,lambda t:.017,br,1,0,n=16); f.matrix_world=M0
    s=box(STEEL(),(.34,.12,.035),(0,0,0),bv=.01); s.matrix_world=M0@Matrix.Translation((0,-.64,.018))
    for x in(0,1):
        k_=lathe('kn',fillet([(0,0),(.012,0),(.012,.012),(0,.012)],.003),br,16) if x==0 else None
    l=area((0,-(ap(.25)+.05),.26),(0,-3,.0),(.18,.30),9,'#FFA23E'); l.location=M0@l.location
    area((-3.0,1.6,3.0),(0,0,.9),(1.0,3.0),95,'#FFD9B0'); area((2.8,1.0,2.4),(0,0,1.),(.35,2.6),95,'#FF8A38'); area((-1.4,-4.4,4.4),(0,0,.9),(2.4,2.4),48,'#FFE0BC')
    camera((-.7,-7.6,2.5),(-.42,0,.93),122); shoot('level')
'''+g[i:]
open('stage.py','w').write(g)
