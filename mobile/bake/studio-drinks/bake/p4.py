s=open('kit.py').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
R("up=Vector((0,0,1)); rings=[]","u=None; rings=[]")
R("        u=(up-T*up.dot(T)); u=u.normalized() if u.length>1e-3 else Vector((1,0,0)); w=T.cross(u)","        q=u if u is not None else (Vector((0,0,1)) if abs(T.z)<.9 else Vector((1,0,0))); u=(q-T*q.dot(T)).normalized(); w=T.cross(u)")
R("    n=420; P=[]\n","    n=420; P=[(R*cos(a),R*sin(a),z-.02+.02*(a-seed)/2/pi) for a in np.linspace(seed-2*pi,seed,120)[:-1]]\n")
R("min(1,.35+t*14),m,lobes,.20,twist=5.)","min(1,.5+t*10),m,lobes,.20,twist=5.)")
R("c=n.math('ADD',0,0)","") if "c=n.math('ADD',0,0)" in s else None
R("t=.735; Z1=t+.21","t=.77; Z1=t+.18")
R("[(-.12,-.11,t+.05,.35,.06,.12),(.14,-.06,t+.09,-.35,-.10,.14),(.0,.14,t+.09,.9,.15,-.2),(-.03,.02,t+.285,.62,.20,-.16)]","[(-.125,-.10,t+.055,.42,.10,.16),(.135,-.055,t+.095,-.30,-.16,.22),(-.01,.15,t+.15,1.0,.30,-.26)]"); R("(rx,ry,r),.24,i+3)","(rx,ry,r),.25,i+3)")
R("n.set(d,'Subsurface Weight',.6); n.set(d,'Subsurface Scale',.08)\n    ed","n.set(d,'Specular IOR Level',.2)\n    ed"); R("n.math('MULTIPLY',c,.30),.10)","n.math('MULTIPLY',c,.22),.07)")
R("img=(art or ART['rosetta']","img=(art or ART['tulip']")
R("scatter(T,ch,9,.19,.085,6,kind='curl')","scatter(T,ch,8,.17,.066,6,kind='curl')")
R("col='#FFF1DF'","col='#FFF0E0'"); R("foam2('#FFF0DC'","foam2('#FFEFE0'")
open('kit.py','w').write(s)
g=open('stage.py').read()
g=g.replace("(.17,2.3),p,'#FFF4E6')","(.10,2.0),p,'#FFE9D0')").replace("def window(p=9.)","def window(p=4.2)").replace("window(6.)","window(3.4)")
open('stage.py','w').write(g)
f=open('finish.py').read(); i=f.index("    k=ss(L,.36,.10)"); j=f.index("def webp")
f=f[:i]+"""    k=ss(L,.36,.10)*.8; w=np.stack([np.maximum(y[...,0],L[...,0]*1.18+.006),np.minimum(y[...,1],L[...,0]*.92),np.minimum(y[...,2],L[...,0]*.72)],-1); y=y*(1-k)+w*k   # blacks stay coffee
    h=ss(L,.50,.80)*np.clip(1-(y[...,0:1]-y[...,2:3])*2.2,0,1); return np.clip(y+h*np.array([.006,-.012,.022],np.float32),0,1)   # and milk stays milk, never green
"""+f[j:]; open('finish.py','w').write(f)
