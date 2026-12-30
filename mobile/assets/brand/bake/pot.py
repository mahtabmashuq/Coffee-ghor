"""The moka house, built for an icon: chunky, few parts, one door. Units are cm here and dm in the Studio kit it borrows from."""
import sys, os
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,os.path.join(HERE,'../../../bake/studio-steps'))
import lib; from lib import *
lib.ROOT=os.environ.get('WORK',HERE)   # renders go to $WORK/raw
K=.1
A8=[radians(a) for a in (-120,-60,-16,16,60,120,164,196)]   # the front face is wider than the rest: it holds the door
def ring(r,z): return [(r*cos(a)*K,r*sin(a)*K,z*K) for a in A8]
def solid(name,prof,m,bv=.10,seg=4,ang=12):
    o=loft(name,[ring(r,z) for r,z in prof],m); return bevel(o,bv*K,seg,ang) if bv else o
def prismy(name,poly,y0,y1,m,bv=0):
    n=len(poly); V=[(x*K,y*K,z*K) for y in (y0,y1) for x,z in poly]
    F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    o=mesh(name,V,F,m,False)
    import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()
    return bevel(o,bv*K,5,35) if bv else o
def arch(w,h,n=40): r=w/2; return [(-r,0)]+[(-r*cos(pi*i/n),h-r+r*sin(pi*i/n)) for i in range(n+1)]+[(r,0)]
def shine(name,stops,z0,z1,gain=1.):
    """Light by height. stops: (0..1, linear rgb)."""
    m,n,out=mat(name); z=n('ShaderNodeSeparateXYZ',i={0:n('ShaderNodeNewGeometry').outputs['Position']}).outputs[2]
    f=n.math('DIVIDE',n.math('SUBTRACT',z,z0*K),(z1-z0)*K,True); mx=max(max(c) for _,c in stops)
    e=n('ShaderNodeEmission'); n.l.new(n.ramp(f,[(p,tuple(x/mx for x in c)+(1,)) for p,c in stops],'EASE'),e.inputs[0]); e.inputs[1].default_value=gain*mx
    n.l.new(e.outputs[0],out.inputs[0]); return m
DOOR=[(0,(2.2,1.75,1.0)),(.30,(2.0,1.25,.46)),(.65,(1.5,.60,.11)),(1,(.95,.24,.03))]
def pot(body,trim,door=1.,dw=3.0,dh=5.0,sill=.75,doorstops=DOOR,cap=None):
    cap=cap or trim
    # base: a house with its door cut in
    b=solid('base',[(5.35,0),(5.45,.12),(5.45,.55),(5.25,.75),(3.75,6.7)],body,.10)
    c=prismy('cut',[(x,z+sill) for x,z in arch(dw,dh)],-9,-2.2,body); m=b.modifiers.new('cut','BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'; c.hide_render=True
    if door:
        prismy('door',[(x*1.02,z*1.02+sill-.03) for x,z in arch(dw,dh)],-2.35,-2.2,shine('door',doorstops,sill,sill+dh,door))
    # waist
    solid('waist',[(3.6,6.6),(4.45,6.95),(4.65,7.25),(4.65,7.85),(4.45,8.15),(3.6,8.5)],body,.08)
    # top, flaring
    solid('top',[(3.75,8.3),(5.35,14.6)],body,.10)
    solid('rim',[(5.45,14.5),(5.62,14.65),(5.62,15.15),(5.4,15.3)],body,.06)
    # spout: a folded wedge
    t=15.15; V=[(-3.6,-2.5,t),(-3.6,2.5,t),(-8.7,0,t+.25),(-3.0,-1.9,9.6),(-3.0,1.9,9.6),(-8.3,0,t-.55)]
    s=mesh('spout',[(x*K,y*K,z*K) for x,y,z in V],[(0,2,1),(0,3,5,2),(1,2,5,4),(3,4,5),(0,1,4,3)],body,False); bevel(s,.12*K,4,10)
    # lid and chimney
    solid('lid',[(5.5,15.35),(5.6,15.5),(5.5,15.75),(1.55,18.1),(1.2,18.15)],body,.10)
    solid('knob',[(1.05,18.0),(1.0,18.9),(1.65,19.25),(1.7,20.6),(1.45,20.95),(0.1,21.0)],cap,.14)
    # handle: out, then down
    P=[(4.6,15.5),(10.1,15.5),(10.95,14.7),(9.95,7.4),(9.6,7.05),(8.1,7.05),(7.75,7.45),(8.35,12.9),(4.2,12.0)]
    prismy('handle',fillet(P,[0,.9,.9,.5,.5,.5,.5,.7,0],6),-1.05,1.05,trim,.38)
TOP=21.0
def cam(w=1.0,fill=.70,elev=7,mid=(.115,10.2),lens=140,dx=0,dy=0):
    """fill: the part of the picture's height the pot takes."""
    span=TOP*K/fill; s=36; d=lens/s*span; e=radians(elev); t=Vector((mid[0]+dx,0,mid[1]*K+dy))
    return camera((t.x,-d*cos(e),t.z+d*sin(e)),t,lens,sensor=s)
