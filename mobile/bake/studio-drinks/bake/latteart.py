"""latte art in plan, drawn as an ink of milk pulled through crema"""
import numpy as np, film
from PIL import Image
N=900; Y,X=np.mgrid[0:N,0:N]; x=(X/N*2-1).astype(np.float32); y=(1-Y/N*2).astype(np.float32); r=np.random.default_rng(5)
def nz(s,seed): g=film.blur(np.random.default_rng(seed).standard_normal((N,N)).astype(np.float32),s); return g/g.std()
def ss(a,b,v): t=np.clip((v-a)/(b-a),0,1); return t*t*(3-2*t)
wx=nz(60,1)*.018+nz(16,2)*.006; wy=nz(60,3)*.018+nz(16,4)*.006
def heart(px,py,s):
    px=np.abs(px)/s; py=py/s; a=px; b=py+.22-.62*np.sqrt(np.clip(px,0,1.3)); return np.sqrt((a*1.02)**2+(b*1.12)**2)-.72
def paint(m,name,ringd=.0):
    R=np.sqrt(x*x+y*y); cr=np.array([.74,.42,.17])*(1+.10*nz(5,7)[...,None]*.6+.12*nz(40,8)[...,None]); dk=ss(.62,1.0,R)[...,None]*.55; cr=cr*(1-dk)+np.array([.42,.17,.05])*dk
    fl=np.clip(nz(3,11)*.5+nz(9,12)*.5-.9,0,1)[...,None]*.5; cr=cr*(1-fl)+np.array([.50,.21,.07])*fl
    mk=np.array([.995,.945,.86])*(1+.012*nz(12,9)[...,None]); m=film.blur(m.astype(np.float32),2)[...,None]; m=np.clip(m,0,1)
    rim=film.blur(m[...,0],7)[...,None]; edge=np.clip(rim*(1-m)*1.2,0,.5); c=cr*(1-m)+mk*m; c=c*(1-edge)+np.array([.86,.60,.32])*edge
    Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'../wip/art-{name}.png')
px,py=x+wx,y+wy

# heart, with the ripples of the pour under it
d=heart(px,py-.10,.80); m=ss(.012,-.012,d)
for k,w in((.075,.016),(.155,.013),(.23,.010)):
    m=m*(1-ss(w+.012,w,np.abs(d+k))*ss(.35,-.05,py)*ss(.02,.09,np.abs(px)))
for k,w in((.10,.022),(.20,.016)): m=np.maximum(m,ss(w+.012,w-.004,np.abs(d-k))*ss(.10,-.25,py)*.95)
paint(m,'heart')
# rosetta: leaves swept up and out, one line pulled through
ax=np.abs(px); v=np.clip((py+.74)/1.20,0,1); env=.70*np.maximum(np.sin(np.pi*v**.85),0)**.62
sw=1.5*ax-1.15*ax**2; ph=(py-sw*.62)*6.6; st=ss(-.30,.05,np.sin(2*np.pi*ph)); m=ss(.03,-.03,ax-env)*st
m=m*ss(.006,.020,ax*(1-.5*v)); hh=heart(px,py-.52,.36); m=np.maximum(m*ss(.03,.07,hh),ss(.012,-.012,hh)); m=np.maximum(m,ss(.018,.006,ax)*ss(-.86,-.72,py)*ss(-.5,-.62,py)); paint(m,'rosetta')
m=np.zeros_like(x)
for cy,s_ in((-.20,.74),(.03,.62),(.25,.49)):
    d=heart(px,py-cy,s_); m=np.where(d<.045,0,m); m=np.maximum(m,ss(.010,-.010,d))
# heart, with the ripples of the pour under it
d=heart(px,py-.10,.80); m=ss(.012,-.012,d)
for k,w in((.075,.016),(.155,.013),(.23,.010)):
    m=m*(1-ss(w+.012,w,np.abs(d+k))*ss(.35,-.05,py)*ss(.02,.09,np.abs(px)))
for k,w in((.10,.022),(.20,.016)): m=np.maximum(m,ss(w+.012,w-.004,np.abs(d-k))*ss(.10,-.25,py)*.95)
paint(m,'heart')
# rosetta: leaves swept up and out, one line pulled through
ax=np.abs(px); v=np.clip((py+.74)/1.20,0,1); env=.70*np.maximum(np.sin(np.pi*v**.85),0)**.62
sw=1.5*ax-1.15*ax**2; ph=(py-sw*.62)*6.6; st=ss(-.30,.05,np.sin(2*np.pi*ph)); m=ss(.03,-.03,ax-env)*st
m=m*ss(.006,.020,ax*(1-.5*v)); hh=heart(px,py-.52,.36); m=np.maximum(m*ss(.03,.07,hh),ss(.012,-.012,hh)); m=np.maximum(m,ss(.018,.006,ax)*ss(-.86,-.72,py)*ss(-.5,-.62,py)); paint(m,'rosetta')
m=np.zeros_like(x)
for cy,s_ in((-.20,.74),(.03,.62),(.25,.49)):
    d=heart(px,py-cy,s_); m=np.where(d<.045,0,m); m=np.maximum(m,ss(.010,-.010,d))
d=heart(px,py-.46,.34); m=np.where(d<.045,0,m); m=np.maximum(m,ss(.01,-.01,d)); paint(m,'tulip')
