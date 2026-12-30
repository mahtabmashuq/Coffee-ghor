"""raw -> app files. python finish.py name...   grain is painted at 3x and never resampled"""
import sys,os,io,json,numpy as np
from PIL import Image
import film,color
from compose import up,ss
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A='/home/user/Coffee-ghor/mobile/assets/art/studio/'; PAGE='#F6E8D1'
PRE=os.environ.get('PRE',''); 
def load(n): return np.load(f'{ROOT}/raw/{PRE}{n}.npy')[...,:3]
def dev(a,exp=1.,con=1.,hal=.35,sat=1.10,milk=1.):
    y=film.develop(a,exp=exp,scale=3,amt=0,contrast=con,hal=hal,sat=sat); L=(y@np.array([.3,.59,.11],np.float32))[...,None]
    k=ss(L,.36,.10)*.8; w=np.stack([np.maximum(y[...,0],L[...,0]*1.18+.006),np.minimum(y[...,1],L[...,0]*.92),np.minimum(y[...,2],L[...,0]*.72)],-1); y=y*(1-k)+w*k   # blacks stay coffee
    c=color.h2('#F9EBD8').astype(np.float32); hue=c/(c@np.array([.3,.59,.11],np.float32)); Yb=film.blur(y,5); h=ss(L,.40,.66)*ss(.52-(Yb[...,0:1]-Yb[...,2:3]),0,.34)*.75*milk
    return np.clip(y*(1-h)+L*hue*h,0,1)   # milk stays milk, never green, never pink
def webp(im,path,limit,q0=90,alpha=False,qmin=40):
    im=Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)); lo,hi=qmin,q0; best=None
    while lo<=hi:
        q=(lo+hi)//2; b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6,alpha_quality=100)
        if b.tell()<=limit*1024: best=(q,b.getvalue()); lo=q+1
        else: hi=q-1
    if best is None: best=(q,b.getvalue())
    os.makedirs(os.path.dirname(path),exist_ok=True); t=path+f'.{os.getpid()}'; open(t,'wb').write(best[1]); os.replace(t,path); print(os.path.basename(path),im.size,f'{len(best[1])/1024:.0f}KB q{best[0]}',flush=True)
def cup(k,out=None,w=120,h=160):
    a=up(load(f'cup-{k}-A'),w*3,h*3); b=up(load(f'cup-{k}-B'),w*3,h*3); P=color.h2(PAGE).astype(np.float32); lp=color.undo(color.h2(PAGE)).astype(np.float32)
    t=np.clip(((a-b)/lp).mean(-1,keepdims=True),0,1); t=np.where(t>.985,1,t)
    ex=float(os.environ.get('EXP','1.28')); fg=dev(b+t*lp/ex,ex,hal=.12,sat=1.20,milk=0); mk=ss(1-t,0,.02)
    full=fg*mk+P*(1-mk); full=film.grain(full.astype(np.float32),3,.034,seed=7)*mk+P*(1-mk)
    al=1-t; al=np.clip(al*1.0,0,1); need=np.maximum((P-full)/P,(full-P)/.4).max(-1,keepdims=True); al=np.maximum(al,np.clip(need,0,1)*mk); al=np.where(al>.90,1,al); y=(full-(1-al)*P)/np.maximum(al,1e-3)
    s=load(f'cup-{k}-S').mean(-1,keepdims=True); p=load('cup-plate').mean(-1,keepdims=True); r=np.clip(up(film.blur(s/np.maximum(p,1e-4),1),w*3,h*3),0,1); r=film.blur(r,3); X=np.arange(w*3)[None,:,None]/3; Y=np.arange(h*3)[:,None,None]/3
    sh=np.clip((1-r-.10)*.66,0,.44)*ss(X,0,6)*ss(w-X,2,30)*ss(h-Y,0,4)*ss(Y,h-60,h-36); sc=np.array((.30,.13,.055),np.float32)
    A2=al+sh*(1-al); y=(y*al+sc*sh*(1-al))/np.maximum(A2,1e-4); im=np.concatenate([np.clip(y,0,1),np.where(A2<.006,0,A2)],-1); webp(im,(out or A)+f'cup-{k}.webp',24.4,92,qmin=30)
def hero(n,w,h,fade=None,exp=1.,con=1.05,amt=.055,limit=150,top=None,out=None,sat=1.,q0=88):
    y=dev(up(load(n),w*3,h*3),exp,con); Y=np.linspace(0,h,h*3)[:,None,None]
    if top: k=1-top[1]*(1-ss(Y,0,top[0])); y=y*k+np.array((.05,.026,.016))*(1-k)
    if fade: k=ss(Y,*fade); y=y*(1-k)+color.h2(PAGE)*k
    y=film.grain(y.astype(np.float32),3,amt,seed=len(n)); webp(y,(out or A)+n+'.webp',limit,q0,qmin=20); return y
def home(k): hero('home-'+k,390,560,(446,548),1.,1.08,limit=165)
def recipe(k): hero('recipe-'+k,390,440,None,1.18,1.05,top=(96,.35),limit=165)
def finish(k): hero('finish-'+k,390,500,(392,492),1.05,1.05,top=(90,.35),limit=165)
def ing(k): hero('ing-'+k,56,56,None,1.08,1.03,.024,12)
def pantry(): hero('pantry',390,300,(262,300),1.05,1.05,limit=120)
def learn(): hero('learn',390,300,(262,300),1.05,1.05,limit=120)
def level(): hero('level',390,300,None,1.05,1.05,limit=120)
def grain():
    """256 px paper grain. seamless, warm dark specks in alpha, so it needs no blend mode"""
    n=256; r=np.random.default_rng(3); w=lambda s:np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(n)[:,None]**2+np.fft.fftfreq(n)[None]**2)))); u=lambda g:g/g.std()
    t=u(u(w(.5))*.85+u(w(1.1))*.45); a=np.clip(t*.030,0,.3); im=np.dstack([np.full((n,n),c,np.uint8) for c in (64,28,12)]+[(a*255+r.random((n,n))).astype(np.uint8)]); Image.fromarray(im).save(A+'grain.webp',lossless=True,method=6,exact=True); print('grain',os.path.getsize(A+'grain.webp'))
def look(n):
    a=load(n); film.save(film.grain(dev(a,1.,1.06).astype(np.float32),max(1,a.shape[1]/390),.05),f'{ROOT}/wip/{PRE}{n}.png')
if __name__=='__main__':
    if sys.argv[1]=='look': [look(n) for n in sys.argv[2:]]; sys.exit()
    for n in sys.argv[1:]:
        s,_,k=n.partition('-')
        (globals().get(n) or (lambda:globals()[s](k)))()
