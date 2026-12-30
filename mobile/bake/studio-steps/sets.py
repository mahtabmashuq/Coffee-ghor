from kit import *
from __main__ import END,ST,SPP,S
def cup_shell(loc=(0,0,0),R0=.36,R1=.47,H=.62): # small bowl like cup of cream stoneware
    m=ceramic(); p=[(0,.03),(R0*.6,.03),(R0*.62,0),(R0*.78,0),(R0*.82,.03),(R0*1.0,.07)]+[(R0+(R1-R0)*t**.7,.07+(H-.07)*t) for t in np.linspace(.12,1,10)]
    q=[(R1-.035,H)]+[(R0+(R1-R0)*t**.7-.035,.07+(H-.07)*t) for t in np.linspace(.95,.12,10)]+[(R0*.75,.10),(0,.09)]
    lathe('cup',p+q,m,160,off=loc); x,y,z=loc
    tube('ch',[(R1-.05+x,y,z+H*.80),(R1+.13+x,y,z+H*.80),(R1+.20+x,y,z+H*.52),(R1+.08+x,y,z+H*.28),(R0+.02+x,y,z+H*.26)],[.045,.038,.036,.038,.045],m)
    return lambda z:R0+(R1-R0)*max(0,(z-.07)/(H-.07))**.7-.035
# ---------- the table: water
def water(cold=False):
    floor(); lights(.9); facets(radians(6),-93,1.1,(26,7,10))
    mbase(rot=radians(6),window=(-.40,.17,.13,.70)); valve(radians(6-45),.605)
    w=lit_water('#DAEFF1' if cold else '#E6F2F3'); L=.335; f=falling_m()
    lathe('wat',[(0,.066),(.30,.066),(.448,.081),(.497,.135),(.500,.20),(rin_base(L)-.006,L-.004),(rin_base(L)-.022,L-.010)],w,128); disc(w,rin_base(L)-.02,L-.010,f=ripples(-.05,.0,.010,42,4),n=120,name='surf')
    area((.1,.1,1.6),(0,.2,.3),(.5,.5),5,'#FFF4E2'); area((-.12,-.30,.62),(-.08,.4,.15),(.35,.12),.7,'#FFF4E8')
    # the boiler is dull inside, so the water line is the only bright thing in the window
    dull=pbr('dull','#4A2E20',.75)[0]; zs=np.linspace(.09,.985,30); n_=60; A=np.linspace(radians(-32),radians(212),n_)
    mesh('liner',[((rin_base(z)-.003)*cos(a),(rin_base(z)-.003)*sin(a),z) for z in zs for a in A],[(i*n_+j,i*n_+j+1,(i+1)*n_+j+1,(i+1)*n_+j) for i in range(29) for j in range(n_-1)],dull)
    if cold: tap((-.05,.0,1.72),reach=1.0,rise=.5); stream((-.05,.0,1.73),(-.05,.0,L),.066,.050,f)
    else:
        pour_kettle((-.10,.0,1.52),40); stream((-.10,.0,1.53),(-.03,.0,L),.050,.036,f,vx=1); steam((.14,.1,1.0),.7,1.1,.55,2)
    view((-.02,0,.80),az=-3,el=13,dist=12,width=2.4,at=(195,286))
# ---------- basket in the base
def basket():
    floor(); lights(1.); facets(radians(8),-96,.15,(60,20,14)); skirt(0,0)
    mbase(rot=radians(8)); valve(radians(8-45),.50); funnel((0,0,1.0),dome=.0,amp=.020)
    rn=random.Random(5); g=grounds_m(30.); g2=grainy('#4A2210',.85,40.,1.,col2='#7A4522'); 
    for i in range(90):
        a=rn.uniform(0,6.28); r=rn.uniform(.62,1.5)*1.; s=rn.uniform(.004,.010); o=ice(g2,(r*cos(a)*.8-.2,r*sin(a)*.7-.25,s*.6),(rn.random()*3,rn.random()*3,rn.random()*3),s*2,i)
    spoon(1.55,loc=(-.40,-.90,.10),rot=(0,0,radians(-8))); spoonload(g,h=.10,loc=(-.40,-.90,.105),rot=(0,0,radians(-8)))
    view((.0,-.18,.72),az=-6,el=42,dist=12,width=2.55,at=(195,244))
# ---------- the collector, seen from above: the camera never moves
BREW=dict(rot=40,z0=1.045,z1=1.575)
def brew(lv=0.,border=None):
    floor(glow=(.80,.30,.40,.34,'#C4581C',.45)); z=burner(top=.60); t=lv; level=BREW['z0']+(BREW['z1']-BREW['z0'])*t**.92; R=radians(BREW['rot'])
    root=moka(lid=122,rot=R,loc=(0,0,z)); 
    def ad(o): o.location=(0,0,z); o.rotation_euler=(0,0,R); return o
    ad(lathe('col',fillet([(.13,1.02),(.085,1.12),(.062,1.58),(.062,1.66),(.05,1.69),(0,1.70)],.012),steel(.2),64))
    # coffee: dark and clear at first, crema gathers as it rises, blond at the end
    m,n,p=pbr('pool','#2A1008',.07); g=n('ShaderNodeTexCoord').outputs['Object']
    mp=n('ShaderNodeMapping',i={0:g}); mp.inputs['Location'].default_value=(3.1+t*.10,1.7-t*.08,t*.55)
    a=n('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':2.3,'Detail':7.,'Roughness':.55,'Distortion':1.9}).outputs[0]
    xyz=n('ShaderNodeSeparateXYZ',i={0:g}); r=n.math('SQRT',n.math('ADD',n.math('POWER',xyz.outputs[0],2.),n.math('POWER',xyz.outputs[1],2.)))
    f=n.math('ADD',n.math('ADD',a,n.math('MULTIPLY',n.math('SUBTRACT',r,.22),.50)),(-.10+.22*t),True)
    n.set(p,'Base Color',n.ramp(f,[(.30,'#1E0803'),(.46,'#451807'),(.58,'#8A3F15'),(.70,'#C47334'),(.90,'#E3A765')]))
    v=n('ShaderNodeTexVoronoi',i={'Vector':g,'Scale':34.}).outputs[0]; fo=n.ramp(f,[(.50,0.),(.66,1.)])
    n.set(p,'Normal',n('ShaderNodeBump',i={'Height':n.math('MULTIPLY',v,fo),'Strength':.35,'Distance':.02}).outputs[0]); n.set(p,'Roughness',n.math('ADD',.05,n.math('MULTIPLY',fo,.3))); n.set(p,'Subsurface Weight',.15); n.set(p,'Subsurface Scale',.04)
    ad(mesh('pool',octring(rin(level),level,sp(level)*.96)+[(0,0,level)],[(k,(k+1)%8,8) for k in range(8)],m,False))
    pale=ss(t,.55,1.); c=[int(a_+(b_-a_)*pale) for a_,b_ in zip((0x5E,0x22,0x08),(0xD2,0x8A,0x4A))]; dk=pbr('stream','#%02x%02x%02x'%tuple(c),.08,IOR=1.4,**{'Subsurface_Weight':.5*(1-float(pale)),'Subsurface_Scale':.05})[0]
    for a_ in (-3.55,-.95):
        d=(cos(a_),sin(a_)); q=lambda r,z:(r*d[0],r*d[1],z); lo=max(level-.03,1.02)
        ad(tube('st',[q(.04,1.655),q(.085,1.668),q(.13,1.61),q(.155,max(1.50,lo+.02)),q(.165,lo)],[.028,.034,.028,.023,.034],dk))
    lights(1.9,top=1.05); card(-150,4.4,.7,(1.5,1.6),50); card(-62,4.4,.5,(1.6,1.0),12,'#FFC58E')
    view((.10,0,2.02),az=-5,el=52,dist=12,width=2.2,at=(186,286))
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update(); sc=bpy.context.scene; P=[]
    for x,y,zz in octring(.60,1.82,.305,.022):
        q=wc(sc,sc.camera,Vector((x*cos(R)-y*sin(R),x*sin(R)+y*cos(R),zz+z))); P.append((q.x*W,(1-q.y)*H))
    import json; json.dump(P,open(ROOT+'/brew.poly','w'))
import sets3
SETS={**sets3.SETS,'water':water,'water-cold':lambda:water(True),'basket':basket,'brew':lambda:brew(float(ST) if ST and ST!='end' else (1. if END else 0.))}
