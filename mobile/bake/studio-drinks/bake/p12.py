s=open('kit.py').read(); i=s.index("def cookie("); j=s.index("def bubble(")
s=s[:i]+'''def cookie(loc,ry,rz,ck,f,R=.172,rx=pi/2-.28):
    """two embossed biscuits and a thick white middle"""
    k=R/.172*(1 if R<.3 else .85); M_=Matrix.Translation(loc)@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')
    for dz in(-.036*k,.036*k):
        F_=M_@Matrix.Translation((0,0,dz))@(Matrix.Identity(4) if dz>0 else Matrix.Rotation(pi,4,'X')); o=lathe('ck',fillet([(0,-.014*k),(R,-.014*k),(R,.012*k),(R-.012*k,.018*k),(R-.030*k,.018*k),(R-.036*k,.009*k),(R*.62,.009*k),(R*.60,.018*k),(R*.53,.018*k),(R*.51,.009*k),(R*.2,.009*k),(R*.18,.018*k),(0,.018*k)],.003*k),ck,96); o.matrix_world=F_
        for i in range(24): 
            a=2*pi*i/24; q=box(ck,(.030*k,.011*k,.018*k),(0,0,0),bv=.003*k,seg=2); q.matrix_world=F_@Matrix.Rotation(a,4,'Z')@Matrix.Translation((R*.735,0,.010*k))
    o=lathe('ckf',fillet([(0,-.024*k),(R-.010*k,-.024*k),(R-.010*k,.024*k),(0,.024*k)],.008*k),f,96); o.matrix_world=M_
'''+s[j:]; open('kit.py','w').write(s)
g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
i=g.index("[cookie((x,y,.075+.150*q)"); j=g.index("c=1.55; z=.32",i); g=g[:i]+"[cookie((x,y,.135+.268*q),0,q*.9,ck,f,.50,0) for q,(x,y) in enumerate([(-.05,.10),(.05,.05)])]; cookie((.30,-.44,.40),.55,.2,ck,f,.44,pi/2-.55); "+g[j:]
G("(-.02,0,.40),135); shoot('pantry')","(.16,0,.62),88); shoot('pantry')"); G("(-.02,0,.16),135); shoot('learn')","(.08,0,.22),92); shoot('learn')"); G("(-.42,0,.93),122); shoot('level')","(-.50,0,1.10),62); shoot('level')")
G("area((-1.4,-4.4,4.4),(0,0,.9),(2.4,2.4),48,'#FFE0BC')","area((-1.8,-4.4,4.4),(0,0,.9),(2.6,2.6),110,'#FFE0BC')")
G("c.use_adaptive_sampling","c.use_adaptive_sampling") if "c.use_adaptive_sampling" in g else None
G("s.render.threads=2;","s.render.threads=2; s.cycles.adaptive_threshold=.035; s.cycles.adaptive_min_samples=12;")
open('stage.py','w').write(g)
