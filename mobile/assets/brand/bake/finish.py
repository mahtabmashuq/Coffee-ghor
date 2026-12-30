"""Raw light to finished files. Grain is laid at the size of each file and never resampled, except in the small favicon.
   python finish.py            needs numpy, scipy and Pillow, and the renders in $WORK/raw. bake.sh runs both."""
import os, sys, importlib.util, numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); APP=os.environ.get('APP',os.path.abspath(os.path.join(HERE,'../../..')))
RAW=os.path.join(os.environ.get('WORK',HERE),'raw'); OUT=os.environ.get('OUT',os.path.join(APP,'assets'))
sys.path.insert(0,os.path.join(APP,'bake/studio-steps')); import film
sys.modules.setdefault('bpy',type(sys)('bpy'))   # the Ember grade only needs Blender to open its own files
s=importlib.util.spec_from_file_location('grade',os.path.join(APP,'bake/ember-drinks/bake/grade.py')); grade=importlib.util.module_from_spec(s); s.loader.exec_module(grade)
def raw(name,n):
    a=np.load(f'{RAW}/{name}.npy').astype(np.float32)
    return a if len(a)==n else np.stack([np.asarray(Image.fromarray(a[...,i]).resize((n,n),Image.LANCZOS)) for i in range(4)],-1)
def studio(a,amt=.04): return film.develop(a,1.,3,amt,.35,3)
def ember(a,amt=.65): return grade.grade(a[...,:3],3,own=.36,amt=amt,seed=7)
def cutout(a):
    al=np.clip(a[...,3],0,1); return np.where(al[...,None]>.004,a[...,:3]/np.maximum(al[...,None],.004),0),al
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grid(n): y,x=(np.mgrid[0:n,0:n]+.5)/n; return x,y
def img(y,al=None):
    y=(np.clip(y,0,1)*255+.5).astype(np.uint8)
    if al is None: return Image.fromarray(y)
    al=(np.clip(al,0,1)*255+.5).astype(np.uint8); y=np.where(al[...,None]>0,y,0); return Image.fromarray(np.dstack([y,al]))
def palette(im,n):
    """n colours, chosen by k-means, with the rounding error handed on to the next pixel. Pillow cannot do this with alpha."""
    if im.mode!='RGBA':
        q=im.quantize(n,method=Image.Quantize.MEDIANCUT,kmeans=4); return im.quantize(palette=q,dither=Image.Dither.FLOYDSTEINBERG)
    from scipy.cluster.vq import kmeans2
    a=np.asarray(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; h,w,_=a.shape; on=a[...,3]>0   # premultiplied: what the eye gets
    some=a[on][np.random.default_rng(1).permutation(on.sum())[:20000]]; P=np.clip(kmeans2(some,n-1,iter=20,minit='++',seed=1)[0],0,255); P=np.round(np.vstack([[0,0,0,0],P])).astype(np.float32)
    ix=np.zeros((h,w),np.uint8); e=np.zeros((h+1,w+2,4),np.float32)
    for y in range(h):
        for x in np.flatnonzero(on[y]):
            v=a[y,x]+e[y,x+1]; k=1+int(((P[1:]-v)**2).sum(1).argmin()); ix[y,x]=k; d=v-P[k]
            e[y,x+2]+=d*.4375; e[y+1,x]+=d*.1875; e[y+1,x+1]+=d*.3125; e[y+1,x+2]+=d*.0625
    q=Image.fromarray(ix,'P'); al=np.round(P[:,3]).astype(int); rgb=np.clip(np.round(P[:,:3]*255/np.maximum(P[:,3:],1)),0,255).astype(int)
    q.putpalette(rgb.ravel().tolist()); q.info['transparency']=bytes(al.tolist()); return q
def save(im,name,colours=0):
    """Grain hides the steps of a palette, and the file is a third of the size."""
    p=os.path.join(OUT,name)
    if colours: im=palette(im,colours)
    im.save(p,optimize=True); print(name,im.size,im.mode,os.path.getsize(p)//1024,'KB')
def shadow(n,x0,y0,rx,ry,k): x,y=grid(n); return k*np.exp(-(((x-x0)/rx)**2+((y-y0)/ry)**2))
def under(top,al,col,al2):
    """top over a flat colour with its own alpha"""
    o=al+al2*(1-al); return (top*al[...,None]+np.array(col)*(al2*(1-al))[...,None])/np.maximum(o,1e-4)[...,None],o
UMBER=(.20,.075,.03)

def icon(): im=img(studio(raw('studio_full',1024))); save(im,'icon.png',256); return im
def dark(): im=img(ember(raw('ember_full',1024))); save(im,'icon-dark.png',256); return im
def tinted():
    # iOS colours this one by its brightness: grey, on black, and no grain where there is no pot
    a=raw('tinted_full',1024); g=studio(a,.0)@np.array([.3,.59,.11],np.float32); g=np.clip((g-g.min())/(g.max()-g.min()),0,1)
    r=film.noise(1024,1024,3,3); g=np.clip(g+(r[0]*.3+r[1]*.7)*.022*np.clip(a[...,3],0,1),0,1); im=Image.fromarray((g*255+.5).astype(np.uint8)); save(im,'icon-tinted.png'); return im
def android():
    # 108 by 108, and only a circle 66 wide is safe. .755 brings the camera of studio to the camera of table.
    n=round(1024*.755); c,al=cutout(raw('studio_cut',n)); y=studio(c); al=al*.999
    sh=shadow(n,.455,.878,.20,.016,.62); y,al=under(y,al,UMBER,np.where(sh>.01,sh,0))
    f=Image.new('RGBA',(1024,1024)); cx,cy=.4795*n,.5138*n; f.paste(img(y,al),(round(512-cx),round(512-cy))); save(f,'android-icon-foreground.png',256)
    b=img(studio(raw('table_full',1024),.045)); save(b,'android-icon-background.png',128); return f,b
def favicon(im):
    m=1024; k=60; x,y=grid(256); u,v=abs(x*2-1),abs(y*2-1); a=Image.fromarray(((u**5+v**5<=1)*255).astype(np.uint8))
    s=im.crop((k,k,m-k,m-k)).resize((256,256),Image.LANCZOS).convert('RGBA'); s.putalpha(a); save(s.resize((48,48),Image.LANCZOS),'favicon.png')
def splash():
    # 192 points at 3x. Android shows a circle as wide as the picture, so every glow is gone before its edge.
    n=576; x,y=grid(n); r=np.hypot(x-.5,y-.5); g=film.noise(n,n,3,5); g=g[0]*.3+g[1]*.7
    c,al=cutout(raw('studio_cut',n)); p=studio(c); fade=1-smooth(r,.05,.49)
    glow=np.clip(fade*.80+g*.045*np.minimum(1,fade*3),0,1)*(fade>0)
    spill=shadow(n,.462,.915,.075,.038,.55); lit=np.clip(glow+spill,0,1); col=(np.array((.89,.52,.20))*glow[...,None]+np.array((1.,.74,.32))*spill[...,None])/np.maximum(glow+spill,1e-4)[...,None]
    sh=shadow(n,.455,.883,.19,.016,.60); o=sh+lit*(1-sh); base=(np.array(UMBER)*sh[...,None]+col*(lit*(1-sh))[...,None])/np.maximum(o,1e-4)[...,None]
    o=np.where(o>.006,o,0); a=al+o*(1-al); y_=(p*al[...,None]+base*(o*(1-al))[...,None])/np.maximum(a,1e-4)[...,None]
    light=img(y_,a); save(light,'splash-icon.png',256)
    d=ember(raw('ember_full',n)); pa=np.clip(raw('ember_cut',n)[...,3],0,1); f=1-smooth(r,.22,.49); a=np.maximum(f,pa); night=img(d,a); save(night,'splash-icon-dark.png',256); return light,night
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); want=sys.argv[1:] or ['icon','dark','tinted','android','splash']
    for w in want:
        r=globals()[w]()
        if w=='icon': favicon(r)
