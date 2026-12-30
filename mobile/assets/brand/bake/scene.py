"""python scene.py <studio|ember|tinted|table> <pixels> <samples> [cut]   Renders one picture of the pot. cut: the pot alone, with alpha."""
from pot import *
which=sys.argv[1]; px=int(sys.argv[2]); spp=int(sys.argv[3]); mode=sys.argv[4] if len(sys.argv)>4 else 'full'
reset(px,px,spp,mode=='cut' or which=='tinted'); bpy.context.scene.render.threads_mode='FIXED'; bpy.context.scene.render.threads=2
bpy.context.scene.cycles.adaptive_threshold=.05
def room(lobes,amb=(.02,.01,.006)):
    """What the metal sees. lobes: (azimuth, elevation, width in degrees, linear rgb). Diffuse light does not come from here."""
    t=bpy.context.scene.world.node_tree; 
    class M: node_tree=t
    n=N(M); d=n('ShaderNodeTexCoord').outputs['Generated']; tot=n('ShaderNodeCombineXYZ',i={0:amb[0],1:amb[1],2:amb[2]}).outputs[0]
    for az,el,w,c in lobes:
        a,e=radians(az),radians(el); q=n('ShaderNodeVectorMath',operation='DOT_PRODUCT',i={0:d}); q.inputs[1].default_value=(cos(a)*cos(e),sin(a)*cos(e),sin(e))
        ang=n.math('ARCCOSINE',q.outputs['Value']); r=n.math('DIVIDE',ang,radians(w)); k=n.math('EXPONENT',n.math('MULTIPLY',n.math('POWER',r,2.),-1.))
        s=n('ShaderNodeVectorMath',operation='SCALE',i={'Scale':k}); s.inputs[0].default_value=c; tot=n('ShaderNodeVectorMath',operation='ADD',i={0:tot,1:s.outputs[0]}).outputs[0]
    lp=n('ShaderNodeLightPath').outputs['Is Glossy Ray']; b1=n('ShaderNodeBackground',i={0:srgb('#2A1208'),1:.2}); b2=n('ShaderNodeBackground',i={0:tot,1:1.})
    mx=n('ShaderNodeMixShader',i={0:lp,1:b1.outputs[0],2:b2.outputs[0]}); t.links.new(mx.outputs[0],[x for x in t.nodes if x.type=='OUTPUT_WORLD'][0].inputs[0])
GOLD=[(0,(2.6,1.75,.85)),(.28,(2.2,1.10,.27)),(.62,(1.5,.46,.05)),(1,(.80,.17,.012))]
if which=='table': # Android's back layer: the same table and wall without the pot, only the light from its door on the floor
    world('#2A1208',.22); h=2.75/4.6
    sweep([(p*h,c) for p,c in [(0,'#F4AC52'),(.18,'#E38A34'),(.40,'#BE5716'),(.62,'#8A3510'),(.82,'#47190A'),(1,'#260D06')]]+[(1,'#1E0A05')],'#B25E22',top=4.6,back=2.2,rad=.9,fz=(.02,.45))
    d=prismy('door',[(x*1.02,z*1.02+.72) for x,z in arch(3.4,5.6)],-4.6,-4.5,shine('door',GOLD,.75,6.35,1.55)); d.visible_camera=False
    area((-2.6,-3.4,2.2),(0,0,.9),(.7,2.6),34,'#FFF6EA',gloss=False); area((2.6,-2.2,1.6),(0,0,.9),(.3,2.8),16,'#FFE3C0',gloss=False); area((-1.4,1.8,3.4),(0,0,1.6),(2.4,.6),45,'#FFE0B8',gloss=False)
    cam(fill=.555,mid=(.0565,9.8))
elif which=='studio':   # Studio: polished aluminium on burnt caramel
    world('#2A1208',.22)
    if mode!='cut': sweep([(0,'#F4AC52'),(.18,'#E38A34'),(.40,'#BE5716'),(.62,'#8A3510'),(.82,'#47190A'),(1,'#260D06')],'#B25E22',top=2.75,back=2.2,rad=.9,fz=(.02,.45)).visible_glossy=False
    room([(168,-24,30,(1.15,1.05,.90)),(168,22,17,(.62,.53,.42)),(-96,17,14,(.075,.05,.034)),(-90,-40,17,(.30,.25,.20)),(14,-5,24,(.16,.07,.022)),(-90,104,40,(.42,.36,.29))])
    pot(aluminium(.20,(.95,.94,.925,1)),bakelite(),door=1.55,dw=3.4,dh=5.6,doorstops=GOLD)
    area((-2.6,-3.4,2.2),(0,0,.9),(.7,2.6),34,'#FFF6EA')
    area((2.6,-2.2,1.6),(0,0,.9),(.3,2.8),16,'#FFE3C0')
    area((3.0,1.2,1.8),(.6,0,1.2),(.6,2.6),60,'#FF9E50').visible_diffuse=False   # a gold edge on the metal, no red patch on the table
    area((-1.4,1.8,3.4),(0,0,1.6),(2.4,.6),45,'#FFE0B8')
    cam(fill=.735)
elif which=='ember': # Ember in dark mode: the same pot, the light turned down, only a glow behind it
    world('#120603',.06)
    if mode!='cut': sweep([(0,'#3D1409'),(.25,'#2A0D08'),(.6,'#170705'),(1,'#0F0504')],'#3E1808',top=2.9,back=2.2,rad=.9,fz=(.02,.4),glow=(.04,1.26,.80,'#FDB24E',1.0)).visible_glossy=False
    iron=pbr('iron','#1A0C07',.30,.6,**{'Coat_Weight':.3,'Coat_Roughness':.2})[0]
    pot(iron,iron,door=3.4,dw=3.5,dh=5.7)
    area((-2.4,2.0,2.4),(0,0,1.3),(1,2.6),70,'#FF9A45'); area((2.6,1.8,2.2),(0,0,1.2),(.8,2.6),70,'#FF9A45')
    area((-2.8,-2.4,2.4),(0,0,1.0),(.7,2.2),40,'#FFB873')
    room([(168,0,40,(1.6,.68,.21)),(-90,17,20,(.16,.055,.016)),(-90,-40,20,(.24,.09,.026)),(14,0,24,(.30,.10,.025)),(170,75,40,(1.6,.7,.22))])
    cam(fill=.735)
elif which=='tinted': # greys for the tinted icon: bright metal, paler handle, brightest door, black ground
    world('#000000',0.)
    satin=pbr('satin','#B4B4B4',.42,.7)[0]
    pot(aluminium(.20,(.95,.95,.95,1)),satin,door=4,dw=3.4,dh=5.6,doorstops=[(0,(1,1,1)),(1,(.9,.9,.9))])
    room([(168,-24,30,(.85,.85,.85)),(168,22,17,(.45,.45,.45)),(-96,17,14,(.02,.02,.02)),(-90,-40,17,(.22,.22,.22)),(14,-5,24,(.12,.12,.12)),(-90,104,40,(.36,.36,.36))])
    area((-2.6,-3.4,2.2),(0,0,.9),(.7,2.6),26,'#FFFFFF'); area((2.6,-2.2,1.6),(0,0,.9),(.6,2.8),26,'#FFFFFF'); area((-1.4,1.8,3.4),(0,0,1.6),(2.4,.6),45,'#FFFFFF')
    cam(fill=.735)
render(f'{which}_{mode}')
