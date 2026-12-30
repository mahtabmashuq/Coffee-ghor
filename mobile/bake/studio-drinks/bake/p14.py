g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
G("return mesh('floor',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],m)\n# ---------- the hero","return mesh('floor',[(-60,-20,0),(60,-20,0),(60,90,0),(-60,90,0)],[(0,1,2,3)],m)\n# ---------- the hero")
G("rough=.42,ang=.25,spec=.5)","rough=.45,ang=.25,spec=.35)"); G("(1.2,3.0),70,'#FFD0A0')","(1.2,3.0),45,'#FFD0A0')"); G("(.26,0,.24),90); shoot('learn')","(.34,0,.22),104); shoot('learn')")
i=g.index("    bottle((.42,.55,0),1.06)"); j=g.index("    m=grainy('#FFF6EA',.5,70.,.5,.4); [box(m,(.21")
g=g[:i]+"    bottle((.36,.50,0),1.06); jar(.44,.86,lambda R,a,b_:beans_in(R,a,b_,110,.20,bm),loc=(1.02,.06,0),z1=.84,lid='#B4521E')\n"+g[j:]
G("((1.36,-.30,.107,.3),(1.62,-.18,.107,-.4),(1.48,-.24,.318,.9))","((1.40,-.52,.107,.3),(1.66,-.40,.107,-.4),(1.52,-.46,.318,.9))"); G("((.30,-.42,.6),(.12,-.16,2.2),(.46,-.62,1.4))","((.26,-.46,.6),(.02,-.24,2.2),(.52,-.70,1.4))")
G("bpy.data.objects['sweep'].visible_glossy=False; b=set","bpy.data.objects['sweep'].visible_glossy=False; b=set")
open('stage.py','w').write(g)
