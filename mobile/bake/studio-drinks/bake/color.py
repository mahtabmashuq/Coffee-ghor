"""Pick the colour you want to SEE; get the light that prints it. Gradients are mixed in OKLab."""
import numpy as np, film
def h2(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float64)
def lin(s): return np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
def enc(l): return np.where(l<=.0031308,l*12.92,1.055*np.maximum(l,1e-9)**(1/2.4)-.055)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
def lab(h): return M2@np.cbrt(M1@lin(h2(h)))
def unlab(L): return np.clip(enc(np.clip(np.linalg.inv(M1)@(np.linalg.inv(M2)@L)**3,0,1)),0,1)
B=np.array((.050,.026,.016))
def undo(s):
    """display rgb -> scene linear, inverting film.develop's curve"""
    t=np.clip((s-B)/(1-B),.002,.985); L=(t@np.array([.3,.59,.11])); t=np.clip(L+(t-L)/1.06,.002,.985); tl=lin(t); x=tl.copy()
    for _ in range(300): x=np.clip(x*(np.maximum(tl,1e-5)/np.maximum(lin(film.tone(x[None])[0]),1e-5))**.6,1e-5,30)
    return x
def grad(stops,n=24):
    ps=[p for p,_ in stops]; Ls=np.array([lab(c) for _,c in stops]); out=[]
    for p in np.linspace(0,1,n):
        L=np.array([np.interp(p,ps,Ls[:,k]) for k in range(3)]); out.append((float(p),tuple(undo(unlab(L)))+(1,)))
    return out
def paint(stops,t):
    """same gradient straight to display rgb, for a 2D t map"""
    ps=[p for p,_ in stops]; Ls=np.array([lab(c) for _,c in stops]); g=np.array([unlab(np.array([np.interp(p,ps,Ls[:,k]) for k in range(3)])) for p in np.linspace(0,1,1024)],np.float32)
    f=np.clip(t,0,1)*1023; i=np.minimum(f.astype(int),1022); u=(f-i)[...,None]; return g[i]*(1-u)+g[i+1]*u
