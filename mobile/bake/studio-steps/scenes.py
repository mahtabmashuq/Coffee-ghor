"""python scenes.py <name> <scale px per pt> <spp> [variant]"""
import sys,time
from objects import *; import film
name=sys.argv[1]; S=float(sys.argv[2]); SPP=int(sys.argv[3]); VAR=sys.argv[4] if len(sys.argv)>4 else ''
DAY=[(0,"#C8743A"),(.05,"#B4591F"),(.12,"#8A3616"),(.20,"#54200F"),(.30,"#2A100A"),(.42,"#180B06"),(1,"#120805")]
NIGHT=[(0,'#5A2411'),(.04,'#9A4419'),(.085,'#C46A2C'),(.14,'#9A4219'),(.21,'#56200F'),(.31,'#27100A'),(.45,'#160906'),(1,'#100705')]
def frame(w,h,**k): return reset(int(w*S),int(h*S),SPP,**k)
CAPL=[(0,'#160703'),(.20,'#260D05'),(.40,'#743A17'),(.60,'#BE8148'),(1,'#DDAF78')]
def cappuccino(loc=(0,0,0),g=None,foamm=None):
    rf=tumbler(g=g,loc=loc); fill(rf,.10,.705,liquid(CAPL,.10,.70,.24),loc); fill(rf,.70,.945,foamm or foam('#F9EEDC',dust=('#F1DEC0',.34,loc[0]+.05,loc[1]-.02)),loc,dome=.075)
def only(light,*names):
    c=bpy.data.collections.new('rx'); [c.objects.link(o) for o in bpy.data.objects if o.name.split('.')[0] in names]; light.light_linking.receiver_collection=c
def keylights(day=True,k=1.):
    area((-3.0,.6,2.8),(0,0,.5),(.9,3.0),(155 if day else 105)*k,'#FFE8CC' if day else '#FFE2BC'); area((-1.5,-4,2.5),(0,0,.5),(2,2),(88 if day else 45)*k,'#FFE6C8' if day else '#FFDDB0'); area((2.3,1.6,1.8),(0,0,.5),(.35,2.8),90*k,'#FFA45C' if day else '#FF8A38')
    if day: # the paper gets its own lamp, so the glass keeps its blacks
        only(area((-2.2,-3.4,5.5),(0,0,0),(2.6,2.6),270*k,'#FFF1DE',gloss=False),'sweep')
def plane(stops,y0,y1,rough=.6,spec=.3,ang=0,spot=None):
    m,n,out=mat('pl'); g=n('ShaderNodeNewGeometry').outputs['Position']; xy=n('ShaderNodeSeparateXYZ',i={0:g}); y=n.math('ADD',xy.outputs[1],n.math('MULTIPLY',xy.outputs[0],ang))
    t=n.math('DIVIDE',n.math('SUBTRACT',y,y0),y1-y0,True); p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Roughness',rough); n.set(p,'Specular IOR Level',spec); n.set(p,'Base Color',n.ramp(t,stops,'EASE')); n.l.new(p.outputs[0],out.inputs[0])
    return mesh('floor',[(-40,-40,0),(40,-40,0),(40,40,0),(-40,40,0)],[(0,1,2,3)],m)
def catcher():
    o=mesh('floor',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],pbr('f','#C9A880',.6)[0]); o.is_shadow_catcher=True
if name in('home-day','home-night'):
    day=name=='home-day'; frame(390,560); world('#2A1208',.25)
    sweep(DAY if day else NIGHT,[(0,'#F0DFC6'),(.16,'#EDD5B0'),(.36,'#D9995C'),(.56,'#AE5A24'),(.8,'#7E3414')] if day else '#1E0D07',top=6.2,back=4.2,rad=2.2,rough=.55 if day else .30,fz=(.0,1.0),glow=(.75,1.0,1.15,'#C0662A',.45) if day else None)
    cappuccino(); keylights(day); camera((-.35,-7.3,1.55),(.095,0,.655),166)
if name=='recipe':
    frame(390,330); world('#4A2412',.4)
    plane([(0,'#E3B27A'),(.22,'#B9682F'),(.42,'#7A3214'),(.62,'#36150B'),(1,'#120705')],-1.1,2.6,ang=-.10)
    cappuccino(foamm=foam('#FBF2E2',dust=('#F3E2C6',.30,-.05,.0),bump=.45)); keylights(True,.0); 
    area((-2.6,2.4,2.7),(0,0,.7),(1.1,2.8),170,'#FFF3E2'); area((2.4,.9,1.9),(0,0,.6),(.4,2.4),60,'#FFB072'); area((-1.2,-4,4.6),(0,0,.3),(3,2.4),150,'#FFF0DC',gloss=False)
    camera((-1.5,-6.4,3.3),(-.17,0,.57),232,fstop=9,focus=(-.1,-.25,.95))
if name=='brew':
    frame(390,400); world('#5A3018',.45)
    plane([(0,'#9A5226'),(.25,'#74340F'),(.5,'#42190B'),(.75,'#200D07'),(1,'#110705')],-1.6,3.4,rough=.5,ang=.25)
    lv=1.08+.60*float(VAR or .44)**.8
    moka(lid=118,level=lv,brew=True,rot=radians(40))
    area((-3.2,.8,4.6),(0,0,1.5),(1.6,3.0),215,'#FFF1DE'); area((2.8,1.0,3.0),(0,0,1.4),(.4,2.6),110,'#FF9A4A'); area((-.4,-4.2,6.4),(0,0,1.0),(4.2,2.4),230,'#FFEBD0'); area((-2.6,-5,.9),(0,0,1.2),(.9,2.5),60,'#FFD9B0')
    camera((-.6,-7.0,8.6),(.17,0,1.56),182)
if name in('finish-day','finish-night'):
    day=name=='finish-day'; frame(390,420); world('#8A4A22' if day else '#2A1208',.5 if day else .25)
    V=4.; m,n,out=mat('fl'); g=n('ShaderNodeNewGeometry').outputs['Position']; y=n('ShaderNodeSeparateXYZ',i={0:g}).outputs[1]
    t=n.math('DIVIDE',n.math('ADD',y,1.02),2.3,True); st=[(0,'#EBD2AC'),(.13,'#DFAA70'),(.32,'#AE5C2A'),(.55,'#5E2611'),(.8,'#2A0F08'),(1,'#170905')] if day else [(0,'#140906'),(.2,'#5A2110'),(.38,'#A34A1C'),(.6,'#4E1B0C'),(1,'#140805')]
    p=n('ShaderNodeBsdfPrincipled'); n.set(p,'Roughness',.6); n.set(p,'Base Color',n.ramp(t,st,'EASE')); n.l.new(p.outputs[0],out.inputs[0])
    mesh('floor',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],m)
    f,n,p=pbr('foamtop','#F9EEDC',.42); g=n('ShaderNodeNewGeometry').outputs['Position']; mp=n('ShaderNodeMapping',i={0:g}); mp.inputs['Location'].default_value=(.02,-.035,0)
    xy=n('ShaderNodeSeparateXYZ',i={0:mp.outputs[0]}); r=n.math('SQRT',n.math('ADD',n.math('POWER',xyz.outputs[0],2.) if False else n.math('POWER',xy.outputs[0],2.),n.math('POWER',xy.outputs[1],2.)))
    no=n('ShaderNodeTexNoise',i={'Vector':g,'Scale':5.5,'Detail':7.,'Distortion':1.2,'Roughness':.6}).outputs[0]; k=n.math('ADD',n.math('DIVIDE',r,.40),n.math('MULTIPLY',n.math('SUBTRACT',no,.5),.34))
    col=n.ramp(k,[(0,'#FBF3E4'),(.50,'#F7E8CF'),(.62,'#D9A368'),(.74,'#A65A24'),(.90,'#7A3812'),(1,'#5A260C')])
    sp=n('ShaderNodeTexNoise',i={'Vector':g,'Scale':42.,'Detail':5.,'Roughness':.75}).outputs[0]
    dx=n.math('SUBTRACT',xy.outputs[0],-.05); dy=n.math('SUBTRACT',xy.outputs[1],.06); rr=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',dx,dx),n.math('MULTIPLY',dy,dy)))
    d=n.math('MULTIPLY',n.math('ADD',n.math('SUBTRACT',sp,.62),n.math('MULTIPLY',n.math('SUBTRACT',1.,n.math('DIVIDE',rr,.26),True),.26)),9.,True)
    mx=n('ShaderNodeMix',data_type='RGBA'); n.set(mx,0,d); n.l.new(col,mx.inputs[6]); mx.inputs[7].default_value=srgb('#5E260D'); n.set(p,'Base Color',mx.outputs[2])
    v=n('ShaderNodeTexVoronoi',i={'Vector':g,'Scale':44.}).outputs[0]; v2=n('ShaderNodeTexVoronoi',i={'Vector':g,'Scale':110.}).outputs[0]
    n.set(p,'Normal',n('ShaderNodeBump',i={'Height':n.math('ADD',n.math('MULTIPLY',no,.5),n.math('ADD',n.math('MULTIPLY',v,.35),n.math('MULTIPLY',v2,.2))),'Strength':.3,'Distance':.02}).outputs[0]); n.set(p,'Subsurface Weight',.5); n.set(p,'Subsurface Scale',.08)
    rf=tumbler(R0=.30,R1=.44,H=.80); fill(rf,.10,.60,liquid(CAPL,.10,.70,.2)); fill(rf,.59,.755,f,dome=.03)
    area((-2.6,2.2,2.6),(0,0,.6),(1.0,2.6),150,'#FFF1DE'); area((2.4,1.2,1.4),(0,0,.6),(.4,2.),45,'#FFB072'); area((0,-3.5,5),(0,0,0),(4,3),110 if day else 30,'#FFF0DC',gloss=False)
    camera((0,-2.6,8.),(.02,-.30,.6),246)
DRINKS={ # R0,R1,H, layers[(z0,z1,kind,stops/colour)], dome
 'espresso':(.20,.25,.48,[(0,'#140602'),(.62,'#2A0E05'),(.80,'#8A4516'),(1,'#D9964A')],.40,None,0),
 'moka':(.22,.28,.56,[(0,'#140602'),(.62,'#2A0E05'),(.82,'#9A5420'),(1,'#E3AE6C')],.46,('#EBC08A',.05),.02),
 'americano':(.27,.35,.98,[(0,'#120502'),(.80,'#210A04'),(.93,'#5A250C'),(1,'#C27C38')],.86,None,0),
 'latte':(.25,.34,1.18,[(0,'#2A0F06'),(.12,'#4E230E'),(.32,'#B87A44'),(.6,'#D9AC78'),(1,'#E4C093')],.98,('#F9EEDC',.09),.03),
 'cappuccino':(.30,.40,.95,CAPL,.705,('#F9EEDC',.24),.075),
 'flatwhite':(.28,.36,.72,[(0,'#5A2A12'),(.3,'#8E532A'),(.7,'#B87C48'),(1,'#CC9258')],.60,('#EED2A8',.05),.015),
 'mocha':(.27,.36,1.02,[(0,'#120402'),(.26,'#2A0C06'),(.42,'#6A3018'),(.7,'#935230'),(1,'#A9683F')],.80,('#F6E6CC',.14),.06),
 'aulait':(.31,.41,.80,[(0,'#8E5228'),(.5,'#B87844'),(1,'#C98C54')],.68,('#E9C695',.035),.01)}
COLD={ # R0,R1,H, stops, top, ice, topping
 'icedlatte':(.27,.345,1.10,[(0,'#F3E4CC'),(.35,'#EBD3AE'),(.55,'#C08A54'),(.76,'#5E2C12'),(1,'#260D05')],.88,3,None),
 'icedmocha':(.27,.345,1.10,[(0,'#2A0C06'),(.16,'#4E2212'),(.34,'#B07A50'),(.60,'#A06A42'),(.80,'#4A2010'),(1,'#260D05')],.88,3,None),
 'dalgona':(.27,.345,1.10,[(0,'#F6EBD8'),(1,'#F1DFC2')],.74,2,'whip'),
 'butterscotch':(.24,.36,1.22,[(0,'#A8601F'),(.12,'#C98A48'),(.4,'#D9A868'),(1,'#E2B884')],1.12,0,'cream'),
 'darkchoc':(.24,.36,1.22,[(0,'#2A0D06'),(.2,'#4E2112'),(.6,'#6E3A22'),(1,'#804A2E')],1.12,0,'cream'),
 'cookies':(.24,.36,1.22,[(0,'#A07A58'),(.3,'#C9A882'),(1,'#D9BC98')],1.12,0,'cream')}
def coldglass(k):
    R0,R1,H,st,top,ni,tp=COLD[k]; rf=tumbler(R0,R1,H,.024,.09,handle=False); fill(rf,.09,top,liquid(st,.09,top,.34 if ni else .42,seed=len(k)+2),base=.09)
    if ni:
        g=glass((.99,.985,.97,1),.02,1.31)
        for i,(x,y,z,r) in enumerate([(-.13,-.07,top+.05,.3),(.12,.02,top+.07,-.5),(-.02,.12,top+.19,.9)][:ni] if tp is None else []): ice(g,(x,y,z),(.25*i-.2,.2-.15*i,r),.215,i)
    if tp=='whip':
        f=foam('#CB8A47',bump=.5,scale=18,sss=.35); rr=rf(top+.1); random.seed(2)
        fill(rf,top-.004,top+.17,f,dome=.03); tube('sw',[(rr*.62*(1-i/26)*cos(i*.62),rr*.62*(1-i/26)*sin(i*.62),top+.20+.10*(i/26)**.8) for i in range(26)],[.085*(1-i/40) for i in range(26)],f)
    if tp=='cream':
        f=foam('#FFF6E8',bump=.18,scale=16,sss=.6); rr=rf(H-.02)-.05
        tube('sw',[(rr*(1-(i/44)**1.25)*cos(i*.55),rr*(1-(i/44)**1.25)*sin(i*.55),top+.05+.40*(i/44)) for i in range(44)],[.10*(1-.62*i/44) for i in range(44)],f)
        if k=='cookies':
            m=grainy('#1E0D08',.6,40.,.5)
            for x,r in ((.10,.5),(-.13,-.35)):
                for dz,mm in ((-.028,m),(0,f),(.028,m)):
                    o=lathe('ck',fillet([(0,-.014),(.135,-.014),(.135,.014),(0,.014)],.008),mm,64); o.matrix_world=Matrix.Translation((x,-.03,top+.34))@Matrix.Rotation(r,4,'Y')@Matrix.Rotation(pi/2-.35,4,'X')@Matrix.Translation((0,0,dz))
        else:
            c=pbr('sauce','#8A4210' if k=='butterscotch' else '#2A0D06',.08,**{'Subsurface_Weight':.3,'Subsurface_Scale':.04})[0]
            for j in range(5):
                a0=-2.6+j*.62; P=[]
                for i in range(7):
                    u=i/6; q=int(44*(1-u*.92))-1; rad=rr*(1-(q/44)**1.25)+.10*(1-.62*q/44)*.93; P.append(((rad)*cos(a0+.25*sin(u*4+j)),(rad)*sin(a0+.25*sin(u*4+j)),top+.05+.40*(q/44)+.05*(1-u)))
                tube('dr',P,[.016]*6+[.022],c)
if name=='cup':
    nt=VAR.endswith('-n'); k=VAR.replace('-n',''); frame(124,186); world('#EAC79A' if not nt else '#4A2412',.6 if not nt else .34); plane([(0,'#E9D3B2' if not nt else '#2A130A'),(1,'#E9D3B2' if not nt else '#2A130A')],0,1,.5)
    R0,R1,H,st,top,fm,dome=DRINKS.get(k,DRINKS['espresso'])
    if k in COLD: coldglass(k); fm=None
    else: rf=tumbler(R0,R1,H); fill(rf,.10,top,liquid(st,.10,top,.20,seed=len(k)))
    if fm: fill(rf,top-.004,top+fm[1],foam(fm[0],dust=('#E6CBA2',R1*.8,.03,-.02) if k in('mocha',) else None,dustc='#3E1708'),dome=dome)
    if k=='plate': [o.data.materials.clear() or bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type in('MESH','CURVE') and not o.name.startswith('floor')]
    keylights(not nt); nt and (area((-2.2,-5,2.2),(0,0,.5),(1.6,2.4),55,'#FFE6C6'), area((.6,3.2,1.6),(0,0,.4),(2.6,1.2),40,'#E88A3C')); camera((-.6,-9.0,3.0),(.105,0,.69),9.55*36/(124/108)*1.0)
if name=='ing':
    frame(60,60); VAR_=VAR; world('#6A3A1C',.45); plane([(0,'#D9A066'),(.30,'#B8662C'),(.55,'#7A3214'),(.80,'#35140A'),(1,'#190A06')],-1.0,1.9,.55,ang=-.12); random.seed(4); cam=1.5
    if VAR=='beans':
        b=beanmat()
        for x,y,z,rx,ry,rz in [(-.42,.1,.2,.1,.1,.4),(.12,.32,.2,.2,0,2.2),(.48,-.05,.2,-.1,.2,1.2),(-.05,-.22,.2,.15,-.1,-.3),(.02,.12,.5,.35,.2,.7),(-.62,-.32,.2,2.6,.1,.9),(.55,-.48,.18,.2,.1,2.7)]: bean(b,(x,y,z),(rx,ry,rz),.62)
    if VAR=='ground': heap(grainy('#3A1709',.75,46.,.8,col2='#6B3418'),.80,.62,amp=.05)
    if VAR=='instant':
        rf=tumbler(.34,.35,.92,.03,.06,handle=False); fill(rf,.06,.66,grainy('#6E3414',.55,24.,1.,col2='#B0662C'),base=.06); l=lathe('lid',fillet([(0,.93),(.375,.93),(.375,1.10),(0,1.10)],.02),pbr('l','#1B0B06',.35)[0],96)
    if VAR=='milk':
        g=glass(); pr=[(0,.02),(.24,0),(.31,.03),(.32,.75),(.30,.92),(.17,1.12),(.155,1.30),(.175,1.32),(.175,1.36),(.13,1.36),(.13,1.12),(.265,.90),(.285,.74),(.28,.08),(0,.06)]; lathe('b',fillet(pr,.05),g,128)
        lathe('m',fillet([(0,.055),(.284,.075),(.289,.74),(.268,.90),(.15,1.08),(0,1.08)],.05),pbr('milk','#FBF3E6',.3,**{'Subsurface_Weight':.6,'Subsurface_Scale':.1})[0],128); lathe('c',fillet([(0,1.35),(.195,1.35),(.195,1.44),(0,1.44)],.02),pbr('cp','#B4521E',.35)[0],96); cam=1.75
    if VAR=='sugar':
        s=grainy('#FFF8EC',.5,70.,.5,.4)
        for x,y,z,r in [(-.28,.05,.17,.2),(.16,.2,.17,-.3),(-.03,.12,.51,.62)]: box(s,(.34,.34,.34),(x,y,z),(0,0,r),.025)
    if VAR=='cocoa':
        c=pbr('ch','#34140A',.28,**{'Coat_Weight':.3,'Coat_Roughness':.2})[0]
        for a in range(3):
            for b_ in range(2): 
                o=box(c,(.40,.40,.17),(0,0,0),bv=.045); o.matrix_world=Matrix.Translation((.05,.05,.13))@Matrix.Rotation(.45,4,'Z')@Matrix.Rotation(radians(6),4,'X')@Matrix.Translation((-.41+a*.41,-.205+b_*.41,0))
        o=box(c,(.40,.40,.17),(-.42,-.42,.36),(.5,-.35,.9),bv=.045)
    if VAR=='ice':
        g=glass((.97,.985,1,1),.02,1.31)
        for i,(x,y,z,r) in enumerate([(-.27,.02,.22,.25),(.26,.16,.22,-.35),(.02,.10,.63,.8)]): ice(g,(x,y,z),(.05*i,.04,r),.44,i)
    if VAR=='condensed':
        lathe('can',fillet([(0,0),(.36,0),(.36,.025),(.345,.04),(.345,.80),(.36,.815),(.36,.84),(.33,.84),(.325,.815),(0,.815)],.008),aluminium(.25),128); lathe('lab',[(.347,.10),(.349,.105),(.349,.735),(.347,.74)],pbr('p','#F4E2C2',.45)[0],128); lathe('lab2',[(.3495,.30),(.3505,.302),(.3505,.44),(.3495,.442)],pbr('p','#B4521E',.45)[0],128)
    area((-2.6,1.6,2.9),(0,0,.4),(1.2,2.4),120,'#FFF1DE'); area((2.3,1.0,1.6),(0,0,.4),(.4,2.),55,'#FFA860'); area((-1.,-4.2,4.),(0,0,.3),(3,2),120,'#FFEBD0'); camera((-.5,-6.6,4.2),(0,0,.30 if cam<1.6 else .62),7.8*36/cam/(1.06 if cam<1.6 else 1.02))
if name=='step':
    frame(390,400); world('#5A3018',.45); random.seed(3)
    plane([(0,'#9A5226'),(.25,'#74340F'),(.5,'#42190B'),(.75,'#200D07'),(1,'#110705')],-1.6,3.4,rough=.5,ang=.25)
    st=aluminium(.16)
    if VAR=='kettle':
        body=[(0,.0),(.70,0),(.80,.05),(.86,.22),(.84,.50),(.70,.80),(.47,.98),(.44,1.0),(.44,1.03),(.40,1.05),(.20,1.13),(0,1.15)]; lathe('k',fillet(body,.12,8),st,160)
        bk=bakelite(); lathe('kn',fillet([(0,1.14),(.05,1.14),(.045,1.2),(.10,1.24),(.10,1.31),(0,1.33)],.02),bk,64)
        tube('sp',[(-.72,0,.28),(-1.02,0,.42),(-1.16,0,.78),(-1.30,0,1.06),(-1.46,0,1.10)],[.15,.10,.075,.062,.058],st)
        tube('hd',[(.62,0,.90),(.62,0,1.45),(.28,0,1.80),(-.22,0,1.82),(-.55,0,1.55)],[.045,.06,.075,.075,.05],bk); tube('ha',[(.60,0,.88),(.62,0,1.05)],[.05,.05],st); tube('hb',[(-.55,0,1.55),(-.60,0,1.2),(-.56,0,.90)],[.05,.04,.04],st)
        cam=((-2.4,-8.6,4.6),(-.36,0,.98),150)
    if VAR=='froth':
        R=lambda z:.56-.13*min(1,max(0,(z-.55)/.6))+.05*max(0,(z-1.12)/.2)
        n_=128; zs=list(np.linspace(.03,1.32,30))
        def ring(z,off): 
            r=R(z)-off; k=max(0,(z-1.0)/.32)**1.6
            return [((r+.20*k*max(0,-cos(a))**10)*cos(a),(r+.20*k*max(0,-cos(a))**10)*sin(a),z+.04*k*max(0,-cos(a))**8) for a in [2*pi*i/n_ for i in range(n_)]]
        loft('jug',[[(x*.9,y*.9,0) for x,y,_ in ring(.03,0)]]+[ring(z,0) for z in zs]+[ring(z,.022) for z in zs[::-1]],st,True,True,True)
        m=liquid([(0,'#F7EAD4'),(1,'#FBF3E4')],0,1,.1,.22,.6); f=foam('#FBF1DF',bump=.22,scale=34)
        lathe('mk',[(R(1.0)-.015,.98),(R(1.0)-.03,.965),(R(1.0)*.75,.95),(.16,.93),(.05,.90),(0,.89)],f,128)
        tube('wh',[(.02,.06,.86),(.10,.35,1.75),(.16,.62,2.6)],[.018,.018,.018],st); q=tube('coil',[(.10*cos(t),.10*sin(t)*.8+.03,.925+.02*cos(t)) for t in np.linspace(0,2*pi,9)[:-1]],.016,st,cyclic=True)
        tube('h',[(.44,0,1.16),(.72,0,1.20),(.82,0,.86),(.74,0,.46),(.55,0,.32)],[.05,.055,.055,.05,.045],st)
        cam=((-.9,-6.6,8.2),(.10,0,.86),205)
    if VAR=='basket':
        lathe('b',fillet([(.10,-.0),(.10,.55),(.46,.62),(.47,1.05),(.56,1.06),(.56,1.09),(.44,1.09),(.435,.68),(0,.66)],.02),st,160).location=(0,0,.0)
        gm=grainy('#2E1107',.85,52.,1.,col2='#6E3A1A'); from mathutils import noise as nz; rr=[.434*(i/70)**.8 for i in range(71)]; loft('fillc',[[(r*cos(t),r*sin(t),1.045+.035*(1-(r/.434)**2)+(.022*nz.noise((r*cos(t)*15,r*sin(t)*15,1))+.016*nz.noise((r*cos(t)*36,r*sin(t)*36,4)))) for t in [2*pi*k/220 for k in range(220)]] for r in [max(x,1e-3) for x in rr]],gm,False,False,True)
        b=beanmat(); [bean(b,(x,y,.13),(random.uniform(-.3,.3),random.uniform(-.3,.3),random.uniform(0,6)),.42) for x,y in ((-.78,-.42),(-.98,-.10),(.74,-.50))]
        cam=((-.6,-6.8,5.6),(.0,0,.66),205)
    area((-3.2,.8,4.6),(0,0,.9),(1.6,3.0),215,'#FFF1DE'); area((2.8,1.0,2.6),(0,0,.9),(.4,2.6),110,'#FF9A4A'); area((-.4,-4.2,6.4),(0,0,.6),(4.2,2.4),200,'#FFEBD0'); area((-2.6,-5,.9),(0,0,.8),(.9,2.5),60,'#FFD9B0')
    camera(*cam)
def mask(out):
    sc=bpy.context.scene
    for o in list(bpy.data.objects):
        if o.name.startswith('floor'): bpy.data.objects.remove(o)
    sc.render.film_transparent=True; sc.cycles.film_transparent_glass=False; sc.cycles.samples=12; sc.cycles.use_denoising=False; sc.cycles.use_adaptive_sampling=False; sc.cycles.max_bounces=0
    render(out+'-m')
t=time.time(); out=name+(f'-{VAR}' if VAR else ''); a=render(out)
if name=='cup' and 'plate' not in VAR: mask(out)
if a[...,3].min()<.99:
    al=a[...,3:]; rgb=film.develop(a/np.maximum(al,1e-4),scale=S,amt=0); g=np.array(color.h2('#F1DEBF')); rgb=rgb*al+g*(1-al); film.save(rgb,f'{ROOT}/wip/{out}.png')
else: film.save(film.develop(a,scale=S,amt=.05),f'{ROOT}/wip/{out}.png')
print('TIME',out,round(time.time()-t,1))
