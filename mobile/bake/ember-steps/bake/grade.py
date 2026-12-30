"""EXR -> bloom -> tone -> one ember ramp -> film grain in the light -> PNG/WebP. Grain is added to exposure before colour, so it is made of the picture's own colours."""
import numpy as np, bpy, os, sys
from scipy.ndimage import gaussian_filter as gf
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def h(x): return [int(x[i:i+2],16)/255 for i in (1,3,5)]
NIGHT=[(0,'#0B0403'),(.10,'#1A0705'),(.22,'#3D0E07'),(.36,'#842209'),(.50,'#C84C11'),(.64,'#EE852C'),(.78,'#FBB968'),(.90,'#FFE2B4'),(1,'#FFF7E9')]
DAY=[(0,'#160703'),(.14,'#3A1407'),(.28,'#74300E'),(.42,'#B45A18'),(.56,'#DF9440'),(.70,'#F1C27C'),(.84,'#FADFB2'),(.94,'#FEF1DA'),(1,'#FFFAF0')]
def ramp(t,stops):
    p=[s[0] for s in stops]; c=np.array([h(s[1]) for s in stops]); return np.stack([np.interp(t,p,c[:,i]) for i in range(3)],-1)
def load(n):
    im=bpy.data.images.load(os.path.join(ROOT,'raw',n+'.exr')); w,hh=im.size; a=np.empty(w*hh*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(hh,w,4)[::-1].copy()
def noise(shape,s,rng):
    n=gf(rng.standard_normal(shape).astype(np.float32),s,mode='wrap'); return n/n.std()
def lum(a): return a[...,0]*.30+a[...,1]*.55+a[...,2]*.15
def tone(L,ev=.2,k=.30):
    """Log-ish film curve to 0..1 with a long shoulder."""
    x=np.maximum(L*2**ev,0); t=x/(x+k); return t
def grain(shape,scale,seed=7):
    rng=np.random.default_rng(seed); return noise(shape,.55*scale/1.5,rng),noise(shape,1.15*scale/1.5,rng)
def grade(rgb,scale=3,ev=.2,k=.30,stops=NIGHT,own=.36,bloom=.10,amt=1.0,seed=7,floor=0.0,lift=None):
    """scale is pixels per point"""
    if bloom:
        g=sum(np.stack([gf(rgb[...,i],s*scale) for i in range(3)],-1)*w for s,w in ((5,.35),(22,.35),(70,.30))); rgb=rgb*(1-bloom)+g*bloom*1.6
    t=tone(lum(rgb),ev,k)
    if lift is not None: t=lift(t)
    f,c=grain(t.shape,scale,seed)
    a=np.interp(t,[0,.12,.35,.6,.85,1],[.020,.050,.070,.060,.034,.014])*amt; cw=np.interp(t,[0,.3,.7],[.8,.5,.15])
    tg=np.clip(t+a*(f*(1-cw)+c*cw),0,1)
    m=ramp(tg,stops)
    if own:
        o=np.stack([tone(rgb[...,i],ev,k) for i in range(3)],-1)**1.15; o=o*(np.clip(tg/np.maximum(t,1e-3),0,2)[...,None]); m=m*(1-own)+np.clip(o,0,1)*own
    return np.clip(m+floor,0,1)
def save(img,name,alpha=None,q=None):
    a=(np.clip(img,0,1)*255+.5).astype(np.uint8)
    if alpha is not None: a=np.dstack([a,(np.clip(alpha,0,1)*255+.5).astype(np.uint8)])
    p=os.path.join(ROOT,name); im=Image.fromarray(a); im.save(p,**(dict(quality=q,method=6) if q else {})); print(name,im.size,os.path.getsize(p)//1024,'KB'); return p
