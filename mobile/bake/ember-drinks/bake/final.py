"""raw -> graded, grained at 3x, webp under its weight. final.py name[=pageRaw] ..."""
import io,json; from grade import *
OUT='/home/user/Coffee-ghor/mobile/assets/art/ember/'
SIZE={'home':(390,560,125),'recipe':(390,440,118),'cup':(112,146,22),'finish':(390,500,140),'ing':(56,56,7),'pantry':(390,300,90),'learn':(390,300,90),'level':(390,300,90)}
def up(a,w,h_):
    if a.shape[1]==w: return a
    L=np.log2(np.maximum(a,0)+.004); return np.maximum(2**np.stack([np.asarray(Image.fromarray(L[...,i].astype(np.float32)).resize((w,h_),Image.LANCZOS)) for i in range(3)],-1)-.004,0)
def enc(im,kb):
    lo,hi,best=20,92,None
    while lo<=hi:
        q=(lo+hi)//2; b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6); n=len(b.getvalue())
        if n<=kb*1000: best=(q,b.getvalue()); lo=q+1
        else: hi=q-1
    return best
if __name__=='__main__':
    dry=os.environ.get('DRY')
    for n in sys.argv[1:]:
        kind=n.split('-')[0]; w,hh,kb=SIZE[kind]; raw={'pantry':'page-','learn':'page-','level':'page-'}.get(kind,'')+n
        a=up(load((dry or '')+raw)[...,:3],w*3,hh*3); small=kind in('cup','ing')
        im=grade(a,3,amt={'cup':.8,'ing':.55}.get(kind,.92),seed=7+sum(map(ord,n))%97,bloom=.10 if not small else .05)
        if kind in('home','recipe'):  # the foot is the page
            y=(np.arange(hh*3)+.5)/3; e=np.clip((y-(hh-(70 if kind=='home' else 64)))/(70 if kind=='home' else 64),0,1); e=(e*e*(3-2*e))[:,None,None]; im=im*(1-e)+np.array(h('#0B0403'))*e
        if n=='home-x': pass
        q,b=enc(Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)),kb); p=('../prev/' if dry else OUT)+n+'.webp'; open(p,'wb').write(b); print(n,q,len(b)//1000,'KB',flush=True)
