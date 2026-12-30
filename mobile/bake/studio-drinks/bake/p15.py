g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
G("camera((-.7,-7.6,2.5),(-.50,0,1.10),62)","camera((-.7,-7.2,3.5),(-.52,0,1.06),64)"); G("(1.2,3.0),45,'#FFD0A0')","(.5,2.4),26,'#FFD0A0')"); G("(.34,0,.22),104)","(.38,0,.20),100)")
open('stage.py','w').write(g)
