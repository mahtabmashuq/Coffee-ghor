s=open('kit.py').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
R("k=n.math('ADD',n.math('MULTIPLY',e,.38),n.math('MULTIPLY',c,.16),True)","k=n.math('ADD',n.math('MULTIPLY',e,.45),n.math('ADD',n.math('MULTIPLY',c,.28),.06),True)"); R("srgb('#FFF6EA')); n.set(d,'Roughness',.3)","srgb('#FFFAF3')); n.set(d,'Roughness',.3)")
R("grainy('#2A120A',.55,60.,.6,col2='#47210F')","grainy('#3E1C10',.5,60.,.5,col2='#5E301C')"); R("def cookie(loc,ry,rz,ck,f,R=.155,","def cookie(loc,ry,rz,ck,f,R=.172,"); R("(.13,-.02,H+.20,.42,.12)","(.135,-.06,H+.215,.38,.12)")
open('kit.py','w').write(s)
g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
G("z=max(top-.50,.20)","z=max(top-.50,.20)+.13"); G("window(3.6)","window(2.3)")
open('stage.py','w').write(g)
