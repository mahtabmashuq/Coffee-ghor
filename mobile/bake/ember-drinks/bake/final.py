"""raw -> graded, grained at 3x, webp under its weight. final.py name[=pageRaw] ..."""
import io,json,math; from grade import *
OUT='/home/user/Coffee-ghor/mobile/assets/art/ember/'
SIZE={'home':(390,560,125),'recipe':(390,440,118),'cup':(112,146,22),'finish':(390,500,140),'ing':(56,56,7),'pantry':(390,300,90),'learn':(390,300,90),'level':(390,300,90)}
def up(a,w,h_):
    if a.shape[1]==w: return a
    L=np.log2(np.maximum(a,0)+.004); return np.maximum(2**np.stack([np.asarray(Image.fromarray(L[...,i].astype(np.float32)).resize((w,h_),Image.LANCZOS)) for i in range(3)],-1)-.004,0)
def enc(im,kb):
    # two sizes tell the slope of size against quality; land just under
    def go(q): b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=4); return b.getvalue()
    q,d=80,go(80); best=(q,d) if len(d)<=kb*1000 else None
    for _ in range(4):
        n=max(30,min(93,q+int(math.floor(22*math.log(kb*1000/len(d))))));
        if n==q: n=q-1 if len(d)>kb*1000 else q
        if n==q or (best and n<=best[0]): break
        q,d=n,go(n)
        if len(d)<=kb*1000 and (not best or q>best[0]): best=(q,d)
    return best or (q,d)
if __name__=='__main__':
    dry=os.environ.get('DRY')
    for n in sys.argv[1:]:
        kind=n.split('-')[0]; w,hh,kb=SIZE[kind]; raw={'pantry':'page-','learn':'page-','level':'page-'}.get(kind,'')+n
        a=up(load((dry or '')+raw)[...,:3],w*3,hh*3); small=kind in('cup','ing')
        a=a*(1-.62*np.clip((np.arange(hh*3)/3-185)/115,0,1)[:,None,None]**1.3) if kind in('pantry','learn') else a; im=grade(a,3,amt={'cup':.8,'ing':.55}.get(kind,.92),seed=7+sum(map(ord,n))%97,bloom=.10 if not small else .05)
        if kind in('home','recipe'):  # the foot is the page
            y=(np.arange(hh*3)+.5)/3; e=np.clip((y-(hh-(70 if kind=='home' else 64)))/(70 if kind=='home' else 64),0,1); e=(e*e*(3-2*e))[:,None,None]; im=im*(1-e)+np.array(h('#0B0403'))*e
        q,b=enc(Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)),kb); p=('../prev/' if dry else OUT)+n+'.webp'; open(p+'.tmp','wb').write(b); os.replace(p+'.tmp',p); print(n,q,len(b)//1000,'KB',flush=True)
