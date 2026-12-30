s=open('kit.py').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
R("def icemat():","def icemat(size=.25):"); R("e=smooth(n,mn,.115,.20)","e=smooth(n,mn,size*.44,size*.80)"); R("vec","vec") if "vec" in s else None
open('kit.py','w').write(s)
g=open('stage.py').read()
def G(a,b):
    global g
    assert a in g,a; g=g.replace(a,b)
G("g=icemat(); [ice","g=icemat(.48); [ice")
i=g.index("        for x,y,z,rx,ry,rz in [") if "        for x,y,z,rx,ry,rz in [" in g else g.index("        for x,y,zz,rx,ry,rz in [(-.42"); j=g.index("    if k=='ground'"); g=g[:i]+"""        for x,y,zz,rx,ry,rz in [(-.34,.20,.22,.55,.05,.45),(.36,.24,.22,.60,-.10,-.35),(.04,-.26,.23,.62,.12,.12)]: bean(m,(x,y,zz),(rx,ry,rz),.98)
"""+g[j:]
G("c=1.45; z=.22\n    if k=='vanilla'","c=1.72; z=.24\n    if k=='vanilla'")
G("cookie((.30,-.30,.42),.18,.2,ck,f,.50,pi/2-.62); c=1.5; z=.28","cookie((.22,-.34,.44),.62,.2,ck,f,.50,pi/2-.50); c=1.55; z=.32"); G("ck=grainy('#26100A',.6,60.,.6,col2='#3E1B0E')","ck=grainy('#4A2415',.42,60.,.4,col2='#6A361F')")
G("bk=pbr('b','#1E0D08',.35)[0]; o=box(bk,(1.24","bk=pbr('b','#F1DFC4',.35,**{'Coat_Weight':.3})[0]; o=box(bk,(1.24")
G("if k=='kettle': kettle_(); z,c=.84,2.65; yaw=.35","if k=='kettle': kettle_(); rootall(b,.56,(.09,0,0)); z,c=.47,1.5; yaw=.35")
G("[(.05+.62*t,.08+.18*t,.66+.62*t)","[(.05+.50*t,.10+.20*t,.66+.44*t)")
open('stage.py','w').write(g)
f=open('finish.py').read(); f=f.replace("1.05,1.03,.030,12)","1.08,1.03,.024,12)"); open('finish.py','w').write(f)
