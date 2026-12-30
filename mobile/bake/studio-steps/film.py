"""The film stock: exposure, warm split tone, halation, density dependent grain."""
import numpy as np
from PIL import Image
def blur(a,s):
    """gaussian by FFT-free separable box x3"""
    r=max(1,int(s*1.0)); 
    for _ in range(3):
        for ax in (0,1):
            p=[(0,0)]*a.ndim; p[ax]=(r+1,r); c=np.cumsum(np.pad(a,p,mode='edge'),axis=ax,dtype=np.float64)
            n=a.shape[ax]; hi=np.take(c,np.arange(n)+2*r+1,axis=ax); lo=np.take(c,np.arange(n),axis=ax); a=((hi-lo)/(2*r+1)).astype(np.float32)
    return a
def tone(x,exp=1.,toe=.004):
    """filmic shoulder per channel with a little hue preserving mix"""
    x=np.maximum(x*exp,0)
    f=lambda v:(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14)
    pc=f(x*.72); L=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]; hp=x*(f(L*.72)/np.maximum(L,1e-5))
    y=np.clip(pc*.62+np.clip(hp,0,1.2)*.38,0,1)
    return np.where(y<=.0031308,y*12.92,1.055*np.power(np.maximum(y,1e-8),1/2.4)-.055)
def noise(h,w,scale=3,seed=1):
    """three grain sizes, in px at the output scale (3x): fine, clumped, coarse"""
    r=np.random.default_rng(seed); out=[]
    for s in (1.,1.9,3.4):
        k=s*scale/3; hh,ww=int(h/k)+2,int(w/k)+2; g=r.standard_normal((hh,ww)).astype(np.float32)
        g=np.asarray(Image.fromarray(g).resize((int(ww*k)+1,int(hh*k)+1),Image.BICUBIC))[:h,:w]; out.append(g/g.std())
    return out
def grain(y,scale=3,amt=.075,seed=1,prot=0):
    h,w=y.shape[:2]; f,m,c=noise(h,w,scale,seed); L=(y@np.array([.3,.59,.11],np.float32))
    # coarser and stronger toward the shadows and mids, almost clean in the highlights
    sh=np.clip(1-L*1.25,0,1); g=f*.26+m*(.50+.18*sh)+c*(.40*sh)
    mid=np.exp(-((L-.36)/.30)**2)*.85+.30*np.exp(-((L-.06)/.10)**2)+.16
    k=(amt*g*mid)[...,None]; cw=np.array([1.05,1.0,.86],np.float32)
    return np.clip(y+k*cw,0,1)
def develop(a,exp=1.,scale=3,amt=.075,hal=.35,seed=1,sat=1.06,contrast=1.0,black=(.050,.026,.016)):
    x=np.maximum(a[...,:3],0).astype(np.float32); 
    hi=np.maximum(x*exp-.75,0); hi=np.minimum(hi,4); w=x.shape[1]
    H=blur(hi,w*.006)*np.array([1,.42,.12],np.float32)+blur(hi,w*.025)*np.array([.6,.2,.05],np.float32)
    y=tone(x+hal*H/exp,exp).astype(np.float32)
    L=(y@np.array([.3,.59,.11],np.float32))[...,None]; y=L+(y-L)*sat
    y[...,1]+=.030*y[...,0]*(1-y[...,0])*np.clip((y[...,0]-y[...,2])*1.6,0,1); y=(y-.5)*contrast+.5; b=np.array(black,np.float32); y=b+np.clip(y,0,1)*(1-b)  # printed blacks are espresso, never #000
    if amt: y=grain(y,scale,amt,seed)
    return np.clip(y,0,1)
def save(y,path,**k): 
    im=Image.fromarray((np.clip(y,0,1)*255+.5).astype(np.uint8)); im.save(path,**k); return im
