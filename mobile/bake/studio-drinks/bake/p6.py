s=open('kit.py').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
R("t=.945; fill","t=.985; fill"); R("t=.535; fill","t=.585; fill"); R("t=.585; fill(rf,b,t,drinkmat([(0,'#BA7A44')","t=.625; fill(rf,b,t,drinkmat([(0,'#BA7A44')"); R("t=.815; fill","t=.855; fill")
R("GLASS=None","GLASS=None; HGLASS=None"); R("if hnd: handle(xw,H,g,**hnd)","if hnd: handle(xw,H,HGLASS or g,**hnd)")
open('kit.py','w').write(s)
g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
G("world('#3A1A0C',.5)\n    b=set(bpy.data.objects); build(k)","world('#3A1A0C',.5)\n    kit.HGLASS=glass((.86,.70,.54,1)); b=set(bpy.data.objects); build(k); kit.HGLASS=None")
G("(.35,2.8),70,'#FFB478')","(.35,2.8),40,'#FFB478')")
G("area((-2.6,.2,4.2),(0,0,0),(2.2,2.2),200,'#FFFFFF'); area((0,-1.,5),(0,0,0),(5,5),160,'#FFFFFF')","area((-1.5,.5,4.6),(0,0,0),(1.6,1.6),200,'#FFFFFF'); area((0,-.5,5),(0,0,0),(6,6),200,'#FFFFFF')")
open('stage.py','w').write(g)
f=open('finish.py').read()
def F(a,b):
    global f
    assert a in f,a; f=f.replace(a,b)
F("need=np.maximum((P-full)/P,(full-P)/(1-P+1e-3)).max(-1,keepdims=True)","need=np.maximum((P-full)/P,(full-P)/.4).max(-1,keepdims=True)"); F("np.clip(need,0,1)*mk);","np.clip(need,0,1)*mk); al=np.where(al>.90,1,al);")
F("1-r-.05)*.80,0,.62)*ss(X,0,7)*ss(w-X,0,16)*ss(h-Y,0,5)*ss(Y,h-62,h-40)","1-r-.06)*.85,0,.60)*ss(X,0,6)*ss(w-X,0,12)*ss(h-Y,0,4)*ss(Y,h-60,h-36)")
F("alpha_quality=90","alpha_quality=60"); F(".042,seed=7",".034,seed=7")
open('finish.py','w').write(f)
