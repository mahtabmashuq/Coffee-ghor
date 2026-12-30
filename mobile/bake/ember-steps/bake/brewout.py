"""Composite the levels into the plate in light, then one grain for all."""
from done import *
from brewseq import X0,Y0,X1,Y1
def mask(hh,w,s):
    y,x=np.mgrid[0:hh,0:w]; x=(x+.5)/s; y=(y+.5)/s
    e=lambda d,f:(lambda t:t*t*(3-2*t))(np.clip(d/f,0,1))
    return e(x-X0,62)*e(X1-x,62)*e(y-Y0,52)*e(Y1-y,40)
def comp(k,sf=''):
    ref=load('bref'+sf)[...,:3]; s=ref.shape[1]/390; f=load('b%02d'%k+sf)[...,:3]; x=int(round(X0*s)); y=int(round(Y0*s)); hh,w=f.shape[:2]
    o=ref.copy(); m=mask(*ref.shape[:2],s)[y:y+hh,x:x+w,None]; o[y:y+hh,x:x+w]=ref[y:y+hh,x:x+w]*(1-m)+f*m; return o
if __name__=='__main__':
    os.makedirs(APP,exist_ok=True); T=sys.argv[1:]; ks=range(24) if not T else [int(i) for i in T]; kb=int(os.environ.get('KB','40')); D=os.environ.get('OUT',APP)
    for k in ks:
        im=plate(comp(k))
        if k in (0,23): print('scene',k,*webp(im,D+('scene-brew' if k==0 else 'scene-brew-end')+'.webp',125))
        print('brew',k,*webp(im[Y0*3:Y1*3,X0*3:X1*3],D+'brew-%02d.webp'%k,kb,44,44),flush=True)
