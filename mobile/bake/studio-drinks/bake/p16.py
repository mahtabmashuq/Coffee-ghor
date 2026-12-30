g=open('stage.py').read()
a="    camera((-.7,-7.2,3.5)"; assert a in g
g=g.replace(a,"    l=area((-1.0,-2.3,.02),(-1.0,-2.3,3),(1.0,1.9),2.6,'#FFE9CF'); l.rotation_euler=(pi,0,-.35); l.visible_diffuse=False\n    l=area((.75,-2.1,.02),(.75,-2.1,3),(.35,1.9),1.4,'#FFB060'); l.rotation_euler=(pi,0,.25); l.visible_diffuse=False\n"+a)
open('stage.py','w').write(g)
