import sys; from lib import *
W,H,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])
reset()
table=principled('table',(.075,.026,.010),rough=.45,bump=.12,bscale=.35); box('t',-90,90,-90,90,-3,0,table)
g=glassmat(); R=6.1; Hh=6
o=lathe('gl',fillet([(0,0),(4.4,0),(R+.35,Hh)],.6,8)+[(R+.30,Hh+.12),(R+.14,Hh+.16),(R,Hh+.1)]+fillet([(R,Hh),(4.1,.5),(0,.5)],.5,8),g,256)
m=mat('foam'); nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.7; b.inputs['Subsurface Weight'].default_value=.0
tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.34; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=1.6
ln=nt.nodes.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; nt.links.new(tc.outputs['Object'],n.inputs[0]); 
sep=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sep.inputs[0]); cb=nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(sep.outputs[0],cb.inputs[0]); nt.links.new(sep.outputs[1],cb.inputs[1]); nt.links.new(cb.outputs[0],ln.inputs[0])
ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=3.4; nt.links.new(n.outputs[0],ad.inputs[0]); nt.links.new(ln.outputs['Value'],ad.inputs[2])
mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=1.3; mr.inputs[2].default_value=R+1.3; nt.links.new(ad.outputs[0],mr.inputs[0])
cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(mr.outputs[0],cr.inputs[0]); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(1,.86,.62,1); e[1].position=1; e[1].color=(.16,.03,.006,1)
for p,c in ((.60,(1,.78,.48,1)),(.74,(.95,.52,.18,1)),(.87,(.62,.20,.04,1))): k=e.new(p); k.color=c
nt.links.new(cr.outputs[0],b.inputs['Base Color'])
A=math.radians(-50); cc,ss=math.cos(A),math.sin(A)
tube('hd',[(q*cc-w*ss,q*ss+w*cc,z) for q,w,z in ((5.9,.0,5.2),(7.2,.0,5.6),(9.0,.0,5.3),(9.6,0,3.8),(8.4,0,2.2),(5.0,0,1.6))],.5,g,flat=1.0)
# bubbles
vn=nt.nodes.new('ShaderNodeTexVoronoi'); vn.inputs['Scale'].default_value=5; nt.links.new(tc.outputs['Object'],vn.inputs['Vector']); bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.12; bp.inputs['Distance'].default_value=.05; nt.links.new(vn.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
prof=[(0,Hh-.05),(2,Hh-.08),(4,Hh-.20),(5.3,Hh-.42),(R-.02,Hh-.75),(R-.1,1),(0,.8)]
lathe('foam',prof,m,256)
sun((-30,34,15),(0,0,0),(1,.66,.34),10,ang=2.0)
area((-15,17,17),(-3,3,5),8,8,(1,.70,.40),3400,120)
point((0,0,3),(1,.3,.05),260,2)
c=bpy.data.cameras.new('c'); c.lens=62; c.sensor_fit='HORIZONTAL'; c.sensor_width=24; o=link(bpy.data.objects.new('c',c)); o.location=(0,0.25,33); o.rotation_euler=(0,0,0); bpy.context.scene.camera=o
render('finish',W,H,SPP)
