"""raw scene linear -> app assets at 3x. python compose.py [name...]"""
import sys,os,glob,numpy as np
from PIL import Image
import film,color
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A=ROOT+'/assets/'
PAPER='#F6E8D1'; NIGHT='#170B07'
def up(a,w,h):
    if a.shape[1]==w: return a
    a=np.log1p(np.maximum(a,0)*8)  # resample in a soft log space, no ringing round highlights
    o=np.stack([np.asarray(Image.fromarray(a[...,c]).resize((w,h),Image.LANCZOS)) for c in range(a.shape[2])],-1); return np.expm1(np.maximum(o,0))/8
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def photo(name,w,h,fade=None,exp=1.,amt=.062,top=None,out=None,con=1.):
    a=np.load(f'{ROOT}/raw/{name}.npy')[...,:3]; a=up(a,w*3,h*3); 
    y=film.develop(a,exp=exp,scale=3,amt=0,contrast=con)
    Y=np.linspace(0,h,h*3)[:,None,None]
    if top: k=1-top[1]*(1-ss(Y,0,top[0])); y=y*k+np.array(film_black)*(1-k)
    if fade: k=ss(Y,fade[0],fade[1]); y=y*(1-k)+color.h2(fade[2])*k
    y=film.grain(y.astype(np.float32),3,amt,seed=len(name)); 
    if fade: soft(y,1-ss(np.arange(h*3)/3.,fade[1]-34,h-1),A+(out or name))
    else: film.save(y,A+(out or name)+'.webp',quality=82,method=6)
    return y
def soft(y,al,path):
    im=np.concatenate([y,np.broadcast_to(al.astype(np.float32)[:,None,None],y.shape[:2]+(1,))],-1); Image.fromarray((im*255+.5).astype(np.uint8)).save(path+'.webp',quality=82,method=6)
film_black=(.05,.026,.016)
def cut(name,w,h,out,edge=8,amt=.045,exp=.86):
    """object on paper. Its shadow is divided out against a clean plate and becomes alpha on the page colour"""
    kind=name.split('-')[0]; nt=name.endswith('-n'); d=lambda n:film.develop(up(np.load(f'{ROOT}/raw/{n}.npy')[...,:3],w*3,h*3),exp=exp if not nt else 1.25,scale=3,amt=0)
    a=d(name); p=film.blur(d(kind+'-plate'+('-n' if nt else '')),12); bg=color.h2(NIGHT if nt else PAPER)
    M=np.load(f'{ROOT}/raw/{name}-m.npy')[...,3]; M=np.clip(np.asarray(Image.fromarray(M).resize((w*3,h*3),Image.BICUBIC)),0,1)[...,None]
    obj=a*(1+.35*(bg/np.maximum(p,.02)-1)) if not nt else a; obj=film.grain(np.clip(obj,0,1).astype(np.float32),3,amt,seed=7)
    X=np.arange(w*3)[None,:,None]/3; Y=np.arange(h*3)[:,None,None]/3; e=ss(X,0,edge)*ss(w-X,0,edge)*ss(h-Y,0,edge)*ss(Y,0,edge)
    if nt: # night: the floor holds a reflection, added light
        dl=np.clip(a-p,-.05,1); L_=film.blur(np.clip(dl.max(-1,keepdims=True)-.012,0,1),3); al0=np.clip(L_*3.2,0,.6)*ss(Y,h-34,h-22); fl=np.clip(bg+dl*2.4,0,1)
    else:
        r=np.clip(film.blur((a/np.maximum(p,.02)).mean(-1,keepdims=True),4),0,1); al0=np.clip((1-r-.035)*1.3,0,.8); fl=np.broadcast_to(np.array((.24,.10,.04)),a.shape)*1.
    al0=al0*e; al=M+al0*(1-M); y=(obj*M+fl*al0*(1-M))/np.maximum(al,1e-4); im=np.concatenate([np.clip(y,0,1),np.where(al<.01,0,al)],-1)
    Image.fromarray((im*255+.5).astype(np.uint8)).save(A+out+'.webp',quality=84,method=6)
def tile(n=384):
    """paper grain: seamless, dark (or light) specks in alpha, so it needs no blend mode"""
    r=np.random.default_rng(3); w=lambda s:np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*np.exp(-2*(np.pi*s)**2*(np.fft.fftfreq(n)[:,None]**2+np.fft.fftfreq(n)[None]**2)))); u=lambda g:g/g.std()
    t=u(u(w(.5))*.85+u(w(1.1))*.45)
    for nm,col,s in (('grain-dark',(64,28,12),.030),('grain-light',(255,214,160),.036)):
        a=np.clip(t*s,0,.3); im=np.dstack([np.full((n,n),c,np.uint8) for c in col]+[(a*255+r.random((n,n))).astype(np.uint8)]); Image.fromarray(im).save(A+nm+'.png',optimize=True)
def band(name,w,h,stops,ang=0,amt=.062,bulge=.0,cx=.5,up=False):
    """flat screens: the same light with nothing standing in it"""
    y,x=np.mgrid[0:h*3,0:w*3].astype(np.float32); t=y/(h*3)+bulge*((x/(w*3)-cx)**2)+ang*(x/(w*3)-.5)
    Y=np.arange(h*3)/3.; soft(film.grain(color.paint(stops,t).astype(np.float32),3,amt,seed=9),ss(Y,0,46) if name.startswith('foot') else 1-ss(Y,h-40,h-1),A+name)
JOBS={
 'home-day':lambda:photo('home-day',390,560,(440,540,PAPER),con=1.09), 'home-night':lambda:photo('home-night',390,560,(440,540,NIGHT)),
 'recipe':lambda:photo('recipe',390,330,top=(96,.4),exp=1.28,con=1.05),
 'brew':lambda:photo('brew',390,400,top=(110,.4),exp=1.1), 'finish-day':lambda:photo('finish-day',390,420,(296,396,PAPER)), 'finish-night':lambda:photo('finish-night',390,420,(318,396,NIGHT)),
 'step-kettle':lambda:photo('step-kettle',390,400,top=(130,.5)), 'step-froth':lambda:photo('step-froth',390,400,top=(130,.5)), 'step-basket':lambda:photo('step-basket',390,400,top=(130,.5)),
 'tile':tile,
 'shelf-day':lambda:band('foot-shelf-day',390,330,[(0,PAPER),(.095,'#F4DDB8'),(.16,'#E2A765'),(.23,'#B9622A'),(.34,'#74300F'),(.49,'#381509'),(.68,'#1C0C07'),(1,'#170B07')],bulge=.16,cx=.75,amt=.052),
 'foot-day':lambda:band('foot-day',390,190,[(0,PAPER),(.35,'#F3DBB6'),(.62,'#E7B47A'),(.84,'#C97F43'),(1,'#A9562A')],bulge=.30,cx=.8),
 'foot-night':lambda:band('foot-night',390,190,[(0,NIGHT),(.35,'#220F09'),(.65,'#4A1C0E'),(.86,'#7E3516'),(1,'#A04A1E')],bulge=.30,cx=.8),
 'pantry-day':lambda:band('pantry-day',390,230,[(0,'#120805'),(.22,'#29100A'),(.42,'#5E2410'),(.60,'#A8501F'),(.76,'#D9914F'),(.90,'#EBC594'),(1,PAPER)],bulge=.34,cx=.25),
 'pantry-night':lambda:band('pantry-night',390,230,[(0,'#120805'),(.28,'#29100A'),(.52,'#6A2A12'),(.70,'#A8501F'),(.84,'#4A1C0E'),(1,NIGHT)],bulge=.3,cx=.25),
}
if __name__=='__main__':
    w=sys.argv[1:] or list(JOBS)+['cups','ings']
    for k in w:
        try:
            if k in('cups',): [cut(os.path.basename(f)[:-4],124,186,os.path.basename(f)[:-4]) for f in glob.glob(ROOT+'/raw/cup-*.npy') if 'plate' not in f and '-m.' not in f]
            elif k=='ings': [photo(os.path.basename(f)[:-4],60,60,amt=.045) for f in glob.glob(ROOT+'/raw/ing-*.npy')]
            elif k=='ings_old': [cut(os.path.basename(f)[:-4],72,72,os.path.basename(f)[:-4],amt=.035,exp=.80) for f in glob.glob(ROOT+'/raw/ing-*.npy') if 'plate' not in f and '-m.' not in f]
            else: JOBS[k]()
        except FileNotFoundError as e: print('missing',k)
