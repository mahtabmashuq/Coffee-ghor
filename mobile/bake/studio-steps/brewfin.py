"""24 levels laid into one still. python brewfin.py  (raw/brew-0.npy, raw/brew-1.npy full; raw/brew-LV.npy patches)"""
import json,sys
from finish import *
B=[float(v) for v in open(f'{ROOT}/brew.border').read().split(',')]  # min_x,min_y,max_x,max_y, y up
def lv(i): return i/23
def name(i): return 'brew-%s'%(('%.4f'%lv(i)) if 0<i<23 else str(int(lv(i))))
if __name__=='__main__':
    base=np.load(f'{ROOT}/raw/brew-0.npy')[...,:3]; h,w=base.shape[:2]
    x0,x1=int(np.ceil(B[0]*w)),int(np.floor(B[2]*w)); y0,y1=int(np.ceil((1-B[3])*h)),int(np.floor((1-B[1])*h)); f=w/W*7
    from PIL import ImageDraw, ImageFilter
    P=json.load(open(f'{ROOT}/brew.poly')); k=w/W; im=Image.new('L',(w*4,h*4),0); ImageDraw.Draw(im).polygon([(x*k*4,y*k*4) for x,y in P],fill=255)
    m=np.asarray(im.resize((w,h),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7)),np.float32)[...,None]/255
    xs=[p[0]*k for p in P]; ys=[p[1]*k for p in P]; x0,x1,y0,y1=min(xs)-5,max(xs)+5,min(ys)-5,max(ys)+5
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
