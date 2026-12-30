"""24 levels laid into one still. python brewfin.py  (raw/brew-0.npy, raw/brew-1.npy full; raw/brew-LV.npy patches)"""
import json,sys
from finish import *
B=[float(v) for v in open(f'{ROOT}/brew.border').read().split(',')]  # min_x,min_y,max_x,max_y, y up
def lv(i): return i/23
def name(i): return 'brew-%s'%(('%.4f'%lv(i)) if 0<i<23 else str(int(lv(i))))
if __name__=='__main__':
    base=np.load(f'{ROOT}/raw/brew-0.npy')[...,:3]; h,w=base.shape[:2]
    x0,x1=int(np.ceil(B[0]*w)),int(np.floor(B[2]*w)); y0,y1=int(np.ceil((1-B[3])*h)),int(np.floor((1-B[1])*h)); f=w/W*7
    top=np.load(f'{ROOT}/raw/brew-1.npy')[...,:3]; d=np.abs(develop(base,'brew')-develop(top,'brew')).max(-1)[...,None]; d=np.asarray(Image.fromarray(film.blur(d,2)[...,0]).resize((w,h),Image.BILINEAR))
    g=d>.10; X=np.arange(w)[None]; Y=np.arange(h)[:,None]; g&=(X>x0+4)&(X<x1-4)&(Y>y0+4)&(Y<y1-4)
    from scipy import ndimage as nd
    lab,n=nd.label(g); big=np.argmax(nd.sum(g,lab,range(1,n+1)))+1; g=nd.binary_fill_holes(lab==big); g=nd.binary_dilation(nd.binary_opening(g,iterations=2),iterations=3)
    m=np.clip(film.blur(g.astype(np.float32)[...,None],1.2),0,1); m*=((X>x0+1)&(X<x1-1)&(Y>y0+1)&(Y<y1-1))[...,None]
    # crop in points, whole points, 3 pt inside nothing: the feather is already at zero on the edge
    cx,cy=int(np.floor(x0/w*W)),int(np.floor(y0/h*H)); cx2,cy2=int(np.ceil(x1/w*W)),int(np.ceil(y1/h*H))
    I=[int(a) for a in sys.argv[1:]] or range(24)
    for i in I:
        a=base if i==0 else base*(1-m)+np.load(f'{ROOT}/raw/{name(i)}.npy')[...,:3]*m
        y=grain(develop(a,'brew'),seed=11)
        if i==0: webp(y,'scene-brew',150*1024)
        if i==23: webp(y,'scene-brew-end',150*1024)
        webp(y[cy*3:cy2*3,cx*3:cx2*3],'brew-%02d'%i,48*1024)
    p=OUT+'art.json'
    try: j=json.load(open(p))
    except Exception: j={}
    j['brew']=dict(x=cx,y=cy,w=cx2-cx,h=cy2-cy); json.dump(j,open(p,'w'),indent=1); print(j)
