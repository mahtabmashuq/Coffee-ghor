# ---------- the shelf: 120 x 160, foot at 150, 100 px to the unit. Three exposures: on a light card, on black, and the shadow alone
CS={'moka':1.12,'italian':1.12,'americano':1.05,'cappuccino':1.,'latte':1.05,'flatwhite':1.02,'mocha':1.05,'doodh':1.02,'icedlatte':1.02,'icedmocha':1.02,'dalgona':1.03,'fbutterscotch':1.,'fdarkchoc':1.,'fcookies':1.}
def cup(k):
    t=time.time(); frame(120,160); s=CS[k]; world('#3A1A0C',.5)
    b=set(bpy.data.objects); build(k); a,c=width(k); saucers(k,s,-(a+c)/2*s); rootall(b,s,(-(a+c)/2*s,0,0)) if k!='moka' else None
    if k=='moka':
        r=rootall({o for o in bpy.data.objects if o in b or (o.parent and o.parent.name.startswith('root'))},s,(-(a+c)/2*s,0,.026*s))
    objs=[o for o in bpy.data.objects if o.type in('MESH','CURVE')]
    fl=plane([(0,'#EBD5B4'),(1,'#EBD5B4')],0,1); fl.visible_camera=False; fl.visible_transmission=False; fl.visible_glossy=False
    # the light card behind and under the cup, seen only by the lens and through the glass
    prof=[(-2.2,-.004),(1.6,-.004)]+[(1.6+.8*sin(u),.796-.8*cos(u)) for u in np.linspace(0,pi/2,16)[1:]]+[(2.4,5.)]; W=1.05; V=[];F=[]
    for y,z in prof: V+=[(-W,y,z),(W,y,z)]
    for i in range(len(prof)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))
    m,n,out=mat('card'); e=n('ShaderNodeEmission'); n.l.new(e.outputs[0],out.inputs[0]); cd=mesh('card',V,F,m); cd.visible_diffuse=cd.visible_glossy=cd.visible_shadow=False
    area((-3.0,.6,2.8),(0,0,.5),(.9,3.0),150,'#FFF0DE'); area((-1.5,-4,3.0),(0,0,.5),(2.4,2.4),150,'#FFEFDC',gloss=False); area((2.3,1.6,1.8),(0,0,.5),(.35,2.8),70,'#FFB478'); area((-3.6,-3.4,1.6),(0,0,.6),(.28,2.4),26,'#FFF3E2')
    camera((0,-9.0,2.6),(0,0,.66),9.28*36/1.2,shift=(0,.0)); pr='p-' if PRE else ''
    P=color.undo(color.h2(PAGE)); e.inputs[0].default_value=tuple(P)+(1,)
    render(f'{pr}cup-{k}-A'); e.inputs[0].default_value=(0,0,0,1); render(f'{pr}cup-{k}-B')
    # shadow: a soft top light and the window side, on white
    for o in objs: o.visible_camera=False
    cd.hide_render=True; fl.visible_camera=True
    for o in list(bpy.data.objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    area((-2.6,.2,4.2),(0,0,0),(2.2,2.2),200,'#FFFFFF'); area((0,-1.,5),(0,0,0),(5,5),160,'#FFFFFF'); sc=bpy.context.scene; sc.render.resolution_percentage=50
    render(f'{pr}cup-{k}-S')
    for o in objs: o.hide_render=True
    if not os.path.exists(f'{ROOT}/raw/{pr}cup-plate.npy') or k=='moka': render(f'{pr}cup-plate')
    print('TIME cup',k,round(time.time()-t,1),flush=True)
PAGE='#F6E8D1'
