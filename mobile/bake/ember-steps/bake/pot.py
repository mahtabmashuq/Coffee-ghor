from lib import *
R8=math.radians(22.5)
def pot(level=.44,loc=(0,0,0),door=9,lit=1.0,stream=True,turn=0,glass=True):
    """The mark, built: a house with a lit door below, a lantern above that fills with coffee."""
    e=bpy.data.objects.new('pot',None); link(e); P=[]
    iron=principled('iron',(.045,.026,.018),rough=.30,metal=.75,coat=.3)
    solid=principled('bake',(.02,.012,.009),rough=.42)
    # base with the door
    b=lathe('base',[(0,0),(5.2,0),(3.55,7.2),(0,7.2)],iron,8,rot=R8,smooth=False,bevel=.12); 
    c=prism('doorcut',arch(2.7,4.7),-8,-3.4,iron); c.location.z=.55; cut(b,c); P+=[b,c]
    if door:
        d=face('door',arch(2.7,4.7),-3.45,glow('door',None,door,ramp=[(0,(1.5,1.0,.42)),(2.0,(1.1,.52,.14)),(4.7,(.55,.12,.018))])); d.location.z=.55; P.append(d)
    # waist
    P.append(lathe('waist',[(0,7.2),(3.7,7.2),(4.1,7.6),(4.1,8.3),(3.7,8.7),(0,8.7)],iron,8,rot=R8,smooth=False,bevel=.08))
    lo,hi,z0,z1=3.45,5.25,8.7,16.0; r=lambda z:lo+(hi-lo)*(z-z0)/(z1-z0)
    for i in range(8):
        a=R8+i*math.pi/4; q=lambda R,z:(R*math.cos(a),R*math.sin(a),z); P.append(tube('rib',[q(lo,z0-.1),q(r(12),12),q(hi,z1)],.17,iron))
    P.append(lathe('sill',[(hi-.35,z1-.1),(hi+.18,z1-.1),(hi+.18,z1+.45),(hi-.35,z1+.45)],iron,8,rot=R8,smooth=False,closed=True,bevel=.06))
    if glass:
        g=glassmat(); P.append(lathe('pane',[(lo-.06,z0),(hi-.06,z1),(hi-.2,z1),(lo-.2,z0)],g,8,rot=R8,smooth=False,closed=True))
        bk=[i for i in range(8) if math.sin(i*math.pi/4)>-.1]
        v=[];f=[]
        for i in bk:
            k=len(v)
            for R,z in ((lo,z0),(hi,z1)):
                for a in (i*math.pi/4-math.pi/8,i*math.pi/4+math.pi/8): v.append((R*math.cos(a),R*math.sin(a),z))
            f.append((k,k+1,k+3,k+2))
        P.append(mesh('back',v,f,principled('inside',(.10,.045,.02),rough=.6)))
    # column and the coffee coming out of it
    P.append(lathe('col',[(.75,z0),(.62,13.6),(.62,14.0),(0,14.0)],solid,48))
    if level>0:
        L=z0+.12+(15.3-z0)*level
        ram=[(z0,(.10,.010,.001)),(z0+(L-z0)*.35,(.22,.026,.002)),(z0+(L-z0)*.72,(.62,.12,.012)),(L-.22,(1,.36,.06)),(L-.03,(1,.80,.42))]
        m=liquid('brew',ram,emit=4.6*lit,trans=.5); P.append(lathe('coffee',[(0,z0+.1),(lo-.3,z0+.1),(r(L)-.3,L),(0,L)],m,8,rot=R8,smooth=False))
        if stream:  # the coffee wells out of the column and runs down it, like a wick
            wk=glow('wick',None,1.5*lit/.55,ramp=[(L-.2,(.95,.26,.035)),(L+(14.1-L)*.6,(1,.42,.08)),(14.2,(1,.72,.30))])
            P.append(lathe('wick',[(.95,L-.2),(.80,L+.5),(.74,13.7),(.92,14.0),(.70,14.25),(0,14.32)],wk,48))
    # roof, chimney
    P.append(lathe('lid',[(0,z1+.4),(hi+.28,z1+.4),(hi+.28,z1+.75),(1.0,19.4),(0,19.4)],iron,8,rot=R8,smooth=False,bevel=.09))
    P.append(lathe('knob',[(0,19.3),(.75,19.3),(.75,20.3),(1.15,20.5),(1.15,21.5),(0,21.6)],solid,8,rot=R8,smooth=False,bevel=.12))
    # spout, left
    P.append(mesh('spout',[(-3.9,-1.7,z1+.42),(-3.9,1.7,z1+.42),(-8.3,0,z1+.55),(-3.4,-.7,11.6),(-3.4,.7,11.6),(-7.7,0,z1-.5)],[(0,1,2),(0,2,5,3),(1,4,5,2),(3,5,4),(0,3,4,1)],iron))
    # handle, right: out, then straight down, as in the mark
    poly=fillet([(4.4,z1+.75),(9.9,z1+.75,1.1),(9.15,7.0,.7),(7.75,7.0,.6),(8.3,14.1,.5),(4.4,13.2)],.5,8)
    hd=prism('handle',poly,-.62,.62,solid); bv=hd.modifiers.new('b','BEVEL'); bv.width=.22; bv.segments=4; bv.angle_limit=math.radians(40); P.append(hd)
    for p in P: p.parent=e
    e.location=loc; e.rotation_euler=(0,0,turn); return e
def flames(z=0,rad=3.5,n=18,h=2.35,st=2.6,seed=4):
    """Tongues of gas flame: a round foot, a leaning point that fades to ember."""
    import random; rn=random.Random(seed)
    for i in range(n):
        a=2*math.pi*(i+.5)/n; k=h*(.70+.50*rn.random()); N=22
        if math.sin(a)>.25: continue  # the back of the ring hides behind the front
        prof=[(0,0)]+[(.50*min(1,(u*4)**.5)*(1-u)**.80,k*u) for u in [(j+1)/N for j in range(N-1)]]+[(0,k)]
        m=glow('fl',None,st,ramp=[(0,(.35,.04,.006)),(k*.18,(.95,.26,.04)),(k*.42,(1.2,.72,.26)),(k*.72,(1,.36,.06)),(k,(.55,.09,.012))])
        o=lathe('flame',prof,m,20,loc=(rad*math.cos(a),rad*math.sin(a),z)); o.rotation_euler=(rn.uniform(-.12,.12),rn.uniform(-.14,.14),0)
def hob(z=0,w=46):
    """Grate top is at z."""
    iron=principled('grate',(.03,.02,.015),rough=.35,metal=.6); top=principled('hob',tops((.05,.03,.02)),rough=.24,metal=0 if DAY else .3)
    for x in (-7.2,7.2):
        prism('foot',fillet([(x*1.02-.35*(1 if x<0 else -1)*-1,z-.7),(x,z-.7),(x*1.16,z-4.4),(x*1.16+(.7 if x>0 else -.7),z-4.4),(x+(.7 if x>0 else -.7),z)],.1,3),-.4,.4,iron)
    box('bar',-8.6,8.6,-.45,.45,z-.75,z,iron,bevel=.12)
    for y in (-3.6,3.6): box('bar2',-8.0,8.0,y-.3,y+.3,z-.7,z-.05,iron,bevel=.12)
    lathe('burn',[(0,z-4.4),(3.9,z-4.4),(3.9,z-3.5),(3.6,z-3.2),(0,z-3.15)],iron,64)
    box('hobtop',-w,w,-13,16,z-9,z-4.4,top,bevel=.5)
