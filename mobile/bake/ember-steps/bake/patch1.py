import re
s=open('sets.py').read()
def R(a,b,n=1):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b)
R("def gl(r=.02): return principled('glass',(1,.97,.93),rough=r,trans=1,ior=1.42)",'''def clearshadow(m,tint=.93):
    """Light passes through glass and ice instead of leaving a black shadow."""
    nt=m.node_tree; out=nt.nodes['Material Output']; src=out.inputs[0].links[0].from_socket; lp=nt.nodes.new('ShaderNodeLightPath'); t=nt.nodes.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(tint,tint*.98,tint*.95,1)
    mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); nt.links.new(src,mx.inputs[1]); nt.links.new(t.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs[0]); return m
def gl(r=.02): return clearshadow(principled('glass',(1,.97,.93),rough=r,trans=1,ior=1.42))''')
R("def icemat(): return principled('ice',(1,.97,.92),rough=.07,trans=1,ior=1.31,bump=.10,bscale=1.1)","def icemat(): return clearshadow(principled('ice',(1,.97,.92),rough=.07,trans=1,ior=1.31,bump=.10,bscale=1.1),.8)")
R('''def hob_stage(back=1.0):''','''def edgeshift(y,z,to,w,pt,edge):
    """Camera shift that puts the point pt=(y,z) on line `edge` of the 430 point plate."""
    f=(V(0,0,to)-V(0,y,z)).normalized(); u=V(1,0,0).cross(f); d=V(0,*pt)-V(0,y,z); return abs(y)/w*d.dot(u)/d.dot(f)-(215-edge)/390
def hob_stage(back=1.0,x=0):''')
R("    camera((0,-80*back,7.5),(0,0,8.4),lens=50.5,shift=(0,-.045+45/390-(1-1/back)*.33))","    w=24*80*back/50.5; view(7.5,8.4,w,shift=edgeshift(-80,7.5,8.4,w,(-13,-4.4),400),x=x)")
R("def table_stage(z=9.5,to=6.6,w=36,y=-80,shift=.055,front=-13,mat_=None):","def table_stage(z=9.5,to=6.6,w=36,y=-80,shift=0,front=-13,mat_=None,edge=402,x=0):")
R("return view(z,to,w,y,shift=shift)","return view(z,to,w,y,shift=edgeshift(y,z,to,w,(front,0),edge),x=x)")
R("for j,(ph,am,off) in enumerate(((seed*1.7,.34,-.13),(seed*1.7+2.1,.30,.12))):","for j,(ph,am,off) in enumerate(((seed*1.7,.26,0),(seed*1.7+.9,.42,0))):")
R("M('MULTIPLY',u,lean)","M('MULTIPLY',u,lean*w)"); R("wd=M('MULTIPLY_ADD',u,.17*w,.05*w)","wd=M('MULTIPLY_ADD',u,.24*w,.055*w)")
open('sets.py','w').write(s)
s=open('scenes.py').read()
s=re.sub(r"(table_stage\([^)]*?),shift=\.\d+\)",r"\1)",s)
R("hob_stage(1.17); moka(0,lid=118,stream_=0,backpane=False)","hob_stage(1.19,x=1.2); moka(0,lid=138,stream_=0,turn=math.radians(30))")
R("table_stage(z=11,to=9.2,w=38)","table_stage(z=11,to=9.2,w=37)"); R("table_stage(z=11,to=8.4,w=36)","table_stage(z=11,to=8.4,w=31)"); R("table_stage(z=20,to=6.2,w=33)","table_stage(z=20,to=6.2,w=32,edge=408,x=.6)")
R("table_stage(z=34,to=8.0,w=27)","table_stage(z=46,to=8.0,w=27,edge=425)"); R("table_stage(z=z,to=6.8,w=28)","table_stage(z=z,to=6.8,w=26,x=.8)")
R("table_stage(z=13,to=10.0,w=34)","table_stage(z=13,to=10.0,w=29,x=1.0)"); R("table_stage(z=46,to=5.0,w=32)","table_stage(z=62,to=0,w=31,front=-20,edge=424)")
R("table_stage(z=15,to=8.8,w=36)","table_stage(z=15,to=8.8,w=30,x=.4)"); R("table_stage(z=16,to=9.6,w=33)","table_stage(z=16,to=9.6,w=31)"); R("table_stage(z=20,to=7.4,w=34)","table_stage(z=20,to=7.4,w=30)"); R("table_stage(z=12,to=11.6,w=38)","table_stage(z=12,to=11.6,w=37,x=1.2)")
# water: darker at the foot, a bright line where it stops
R("(1,.90,.74),1.05,.62,.25,ramp=[(.8,(.46,.27,.13)),(level-.6,(.95,.72,.46)),(level,(1.15,1.0,.80))]","(1,.90,.74),1.05,.80,.2,ramp=[(.8,(.22,.11,.045)),(level*.55,(.52,.31,.15)),(level-.22,(.92,.68,.42)),(level-.02,(1.7,1.5,1.2))]")
R("(1,.62,.22),1.05,.62,.25,ramp=[(.8,(.50,.13,.02)),(level-.7,(1,.50,.13)),(level,(1.2,.86,.45))]","(1,.62,.22),1.05,.80,.2,ramp=[(.8,(.16,.030,.004)),(level*.55,(.48,.12,.018)),(level-.22,(.98,.44,.10)),(level-.02,(1.9,1.4,.75))]")
R("level=4.35):","level=4.45):"); s=s.replace("4.35*s","4.45*s")
# milk and foam
R("(L*.4,(1,.55,.22)),(L*.85,(1,.82,.55)),(L,(1.1,.95,.72))],emit=1.2","(L*.4,(.85,.40,.13)),(L*.85,(1,.70,.38)),(L,(1.1,.92,.66))],emit=.85")
R("[(.5,(.55,.17,.04)),(2.6,(.95,.46,.16)),(4.6,(1,.62,.28)),(5.3,(1.1,.92,.66)),(L,(1.2,1.06,.84))],emit=1.2,trans=.5,swirl=.8","[(.5,(.42,.11,.02)),(2.6,(.75,.27,.07)),(4.5,(.92,.42,.13)),(5.2,(1.15,.95,.70)),(L,(1.25,1.08,.86))],emit=.95,trans=.5,swirl=.7")
R("[(.5,(.72,.24,.05)),(3.5,(1,.46,.13)),(L,(1.05,.70,.34))],emit=1.2,trans=.5,swirl=.6","[(.5,(.42,.10,.014)),(3.5,(.78,.26,.05)),(L,(1.0,.50,.16))],emit=.95,trans=.5,swirl=.9")
R("cm=principled('cm',(1,.60,.26),rough=.45,emit=(1,.54,.20),est=.35); cream_top(4.22,L-.05,cm,amp=.6,seed=7,peak=.9)","cm=principled('cm',(1,.50,.17),rough=.42,emit=(1,.42,.11),est=.28); cream_top(4.22,L-.05,cm,amp=.75,seed=7,peak=1.2)")
R("[(.4,(.62,.20,.05)),(L*.35,(1,.52,.20)),(L*.8,(1,.82,.55)),(L,(1.1,.95,.72))],emit=1.15","[(.4,(.42,.10,.018)),(L*.35,(.80,.34,.10)),(L*.8,(1,.68,.36)),(L,(1.15,.98,.74))],emit=.85")
# glasses
R("[(.5,(.70,.34,.13)),(fill*.4,(1,.68,.38)),(fill,(1.1,.96,.74))]","[(.5,(.40,.13,.03)),(fill*.4,(.80,.42,.17)),(fill,(1.1,.90,.64))]"); R("emit=1.05,pokes=3","emit=.85,pokes=3")
R("im=icemat(); ice(3.0,(1.6,-7,1.45),(.0,.0,.5),im); ice(2.8,(-13.6,-5.5,1.35),(0,.0,1.1),im)","pass"); R("emit=.7); coldhalo(-1,11,1.1)","emit=.6); coldhalo(-1,11,1.1)")
# whipped coffee on top
R("[(10.0,(.80,.30,.07)),(12.0,(1,.50,.16)),(14.0,(1.05,.66,.30))],emit=1.1","[(10.0,(.62,.18,.03)),(12.0,(.90,.36,.08)),(15.0,(1.0,.52,.18))],emit=.95"); R("filling(TG,10.35,13.6,f,meniscus=0)","filling(TG,10.35,14.7,f,meniscus=0)"); R("cream_top(4.72,13.6,cm,amp=.7,seed=3,peak=1.9)","cream_top(4.80,14.65,cm,amp=.75,seed=3,peak=2.6)")
R("cm=principled('cm',(1,.58,.24),rough=.45,emit=(1,.52,.18),est=.32)","cm=principled('cm',(1,.48,.16),rough=.42,emit=(1,.40,.10),est=.26)")
a=s.index("    sp=spoon(steel(.22),L=12,scale=1.12,loc=(-.2,-.6,19.4)"); b=s.index("    coldhalo(-1.2,12.5,1.1)")
s=s[:a]+'''    spoon(steel(.22),L=12,scale=1.12,loc=(1.2,-.6,20.9),rot=(math.radians(16),math.radians(-20),math.radians(-8)))
    q=cream_top(2.1,0,cm,amp=.45,seed=6,peak=1.5); q.location=(1.0,-.7,20.9); q.rotation_euler=(math.radians(10),math.radians(-20),0); q.scale=(1.25,.9,1)
    lathe('drop',[(0,-1.6),(.35,-1.3),(.75,-.5),(.9,.2),(.7,.9),(.25,1.6),(0,1.9)],cm,48,loc=(-1.7,-.9,18.9))
'''+s[b:]
# the jug in ice water
R("[(.5,(.12,.014,.002)),(L*.5,(.30,.045,.006)),(L*.85,(.72,.20,.03)),(L,(1,.55,.18))]","[(.5,(.10,.010,.001)),(L*.5,(.26,.034,.004)),(L*.9,(.60,.13,.016)),(L-.12,(.95,.36,.07)),(L,(1,.62,.26))]"); R("emit=1.9 if not end else 1.0","emit=1.5 if not end else .75")
R("(L*.45,(.95,.50,.20)),(L*.85,(1.05,.70,.38)),(L*.9,(1.15,.95,.70)),(L,(1.2,1.0,.76))],emit=1.05","(L*.45,(.85,.38,.12)),(L*.80,(.98,.55,.24)),(L*.87,(1.15,.92,.66)),(L,(1.2,1.0,.76))],emit=.9")
# cool: the pot leans in the basin, its base under the stream
a=s.index("    moka(.80,door=0"); b=s.index("    halo(1.0,13,7600,4600); rims(8,1.0,2200); point((-8,-9,6)")
s=s[:a]+'''    phi=math.radians(22); moka(.80,door=0,lit=.5,loc=(-.6,.5,2.5),rot=(0,phi,0),lean=phi)
    tx=-3.4; zt=14.2; hit=8.3
    tube('tap',[(-22,0,-1),(-22,0,12),(-21.6,0,19.6),(-16,0,21.6),(-8,0,20.6),(tx-.05,0,18.4),(tx,0,15.4)],.9,st); lathe('noz',fillet([(0,0),(1.12,0,.1),(1.12,1.7,.2),(0,1.8)],.2,5),st,64,loc=(tx,0,zt))
    sm=seethru('st',wt,1.5,.70,.3); stream([(tx,0,zt+.2),(tx,0,zt-2),(tx+.02,0,hit+1.5),(tx+.1,-.1,hit-.3)],.62,sm,(1.0,.95,.9,1.05))
    sh=seethru('sh',wt,1.15,.60,.25)
    for y0,y1,k in ((-.5,-1.3,1.0),(.2,.2,.8),(-1.4,-3.3,.75)): stream([(tx+.1,-.2,hit),(tx-.35,(y0+y1)*.5,hit-1.6),(tx-1.35,y1,hit-3.4),(tx-1.75,y1,wl-.1)],.60*k,sh,(1.0,1.15,.8,1.2))
    bb=principled('bb',(1,.9,.7),rough=.1,emit=wt,est=1.1)
    for _ in range(80):
        a=rn.uniform(.5,3.6); d=rn.random()**.8*3.4; r=rn.uniform(.05,.16); q=lathe('dr',[(0,-r),(r*.8,-r*.5),(r,0),(r*.7,r*.7),(0,r)],bb,10); q.location=(tx+d*math.cos(a),-1.0+rn.gauss(0,.9),hit+.1+d*math.sin(a)*.75-d*d*.09)
    for _ in range(60): r=rn.uniform(.08,.26); q=lathe('fo',[(0,-r),(r*.8,-r*.5),(r,0),(r*.7,r*.7),(0,r)],bb,12); q.location=(tx-1.8+rn.gauss(0,1.2),-1.4+rn.gauss(0,1.6),wl+.03)
'''+s[b:]
R("table_stage(z=15,to=8.6,w=38)","table_stage(z=15,to=8.6,w=40,x=1.6)"); R("halo(1.0,13,7600,4600); rims(8,1.0,2200); point((-8,-9,6)","halo(3.0,13.5,8600,4600); rims(8,1.0,2200); point((-9,-9,8)")
# again: the pot works a second time while the first coffee waits, covered
a=s.index("@sc\ndef again():"); b=s.index("if __name__=='__main__':")
s=s[:a]+'''@sc
def again():
    hob_stage(1.10,x=-3.4); 
    lv=.30; moka(lv,stream_=1); flames(-3.25); lit(lv,1); rims(9)
    J=[(0,0),(4.3,0,.7),(4.5,8.5,3.0),(3.0,12.6)]; L=8.2
    P=glassware(J,12.6,t=.24)
    P.append(filling(J,.52,L,liquid('c',[(.5,(.11,.012,.0015)),(L*.5,(.28,.036,.005)),(L*.85,(.66,.15,.02)),(L-.2,(1,.38,.07)),(L,(1,.80,.42))],emit=2.0,trans=.5)))
    P.append(lathe('lid',fillet([(0,12.65),(3.5,12.65,.1),(3.5,13.5,.3),(1.0,14.0,.3),(.5,14.3,.1),(.95,15.1,.4),(0,15.5)],.2,6),bake(),96)); P.append(lathe('col',[(3.05,11.9),(3.22,11.9),(3.22,12.5),(3.05,12.5)],brass(),96,closed=True)); grp('jug',P,(-15.6,-2.0,-4.4))
    point((-15.6,9.5,7),AMB,4200,2); point((-16,6,0),(1,.28,.045),1500,2)
'''+s[b:]
open('scenes.py','w').write(s)
s=open('sets.py').read()
R("scale=1,glassy=None):","scale=1,lean=0):")
R("emit=4.6*lit,trans=.5),8,rot=R8,smooth=False))\n    else:","""emit=4.6*lit,trans=.5),8,rot=R8,smooth=False))
        if lean:  # a leaning pot, a level drink
            import bmesh
            o=P.pop(); bpy.data.objects.remove(o); o=lathe('coffee',[(0,Z0+.1),(LO-.3,Z0+.1),(rad(15.6)-.3,15.6),(0,15.6)],bpy.data.materials['brew'],8,rot=R8,smooth=False); b=bmesh.new(); b.from_mesh(o.data); T=Matrix.Rotation(lean,4,'Y'); b.transform(T); zc=(T@V(0,0,L)).z
            r=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,zc),plane_no=(0,0,1),clear_outer=True); bmesh.ops.holes_fill(b,edges=[e for e in r['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]); b.to_mesh(o.data); b.free(); o.rotation_euler=(0,-lean,0); P.append(o)
            nt=bpy.data.materials['brew'].node_tree
            for n in nt.nodes:
                if n.type=='MAP_RANGE': n.inputs[1].default_value+=zc-L; n.inputs[2].default_value+=zc-L
    else:""")
open('sets.py','w').write(s)
