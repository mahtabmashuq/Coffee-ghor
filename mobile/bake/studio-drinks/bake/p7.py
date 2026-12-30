g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
G("kit.HGLASS=glass((.86,.70,.54,1))","kit.HGLASS=edgeglass()")
G("prof=[(-2.2,-.004),(1.6,-.004)]","prof=[(-7,-.004),(.9,-.004),(1.6,-.004)]"); G("for y,z in prof: V+=[(-W,y,z),(W,y,z)]\n    for i in range(len(prof)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))\n    m,n,out=mat('card')","for y,z in prof: w=W if y>1 or z>0 else 3.2; V+=[(-w,y,z),(w,y,z)]\n    for i in range(len(prof)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))\n    m,n,out=mat('card')")
G("def cup(k):","""def edgeglass():
    m,n,out=mat('eg'); f=n('ShaderNodeLayerWeight',i={0:.5}).outputs[1]; c=n.ramp(f,[(.25,'#FBF3E6'),(.62,'#E9CFA9'),(.95,'#8A5630')]); g=n('ShaderNodeBsdfGlass',i={'IOR':1.40,'Roughness':0.}); n.l.new(c,g.inputs[0]); n.l.new(g.outputs[0],out.inputs[0]); return m
def cup(k):""")
open('stage.py','w').write(g)
f=open('finish.py').read(); f=f.replace("alpha_quality=60","alpha_quality=100").replace("*.85,0,.60)","*.75,0,.55)"); open('finish.py','w').write(f)
