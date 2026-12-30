"""python done.py name... : EXR -> grain -> webp in the app. Quality is searched so a file stays under its limit."""
from grade import *
from assets import up
import io
APP='/home/user/Coffee-ghor/mobile/assets/art/ember/'
PAGE=np.array(h('#0B0403'))
def plate(a,w=1170):
    im=grade(up(a[...,:3],w),3); H=im.shape[0]; y=(np.arange(H)+.5)/3; e=np.clip((y-404)/24,0,1); e=(e*e*(3-2*e))[:,None,None]; return im*(1-e)+PAGE*e
def webp(im,path,kb,qmax=82,qmin=30):
    p=Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)); lo,hi=qmin,qmax; best=None
    while lo<=hi:
        q=(lo+hi)//2; b=io.BytesIO(); p.save(b,"WEBP",quality=q,method=4)
        if b.tell()<=kb*1024: best=(q,b.getvalue()); lo=q+1
        else: hi=q-1
    if best is None: b=io.BytesIO(); p.save(b,'WEBP',quality=qmin,method=6); best=(qmin,b.getvalue())
    t=path+'.tmp'; open(t,'wb').write(best[1]); os.replace(t,path); return best[0],len(best[1])//1024
if __name__=='__main__':
    os.makedirs(APP,exist_ok=True); kb=int(os.environ.get('KB','120'))
    for n in sys.argv[1:]:
        o=os.environ.get('OUT',APP); print(n,*webp(plate(load(n)),o+'scene-'+n+'.webp',kb),flush=True)
