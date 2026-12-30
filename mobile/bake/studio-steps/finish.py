"""raw -> finished webp. python finish.py key[-end] ..."""
import sys,os,io,json,numpy as np
from PIL import Image
import film,color
from compose import up
ROOT=os.path.dirname(os.path.abspath(__file__)); OUT='/home/user/Coffee-ghor/mobile/assets/art/studio/'; W,H=390,430
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
EXP={}
def develop(a,key):
    if a.shape[1]!=W*3: a=up(a[...,:3],W*3,H*3)
    y=film.develop(a[...,:3],exp=EXP.get(key,1.05),scale=3,amt=0); Y=np.linspace(0,H,H*3)[:,None,None]; k=1-.45*(1-ss(Y,0,120)); return (y*k+np.array((.05,.026,.016))*(1-k)).astype(np.float32)
def grain(y,seed=11): return film.grain(y,3,.055,seed=seed)
def webp(y,name,cap,q0=80):
    im=Image.fromarray((np.clip(y,0,1)*255+.5).astype(np.uint8)); q=q0
    while True:
        b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6)
        if b.tell()<=cap or q<=40: break
        q-=4
    os.makedirs(OUT,exist_ok=True); open(OUT+'.'+name+'.tmp','wb').write(b.getvalue()); os.replace(OUT+'.'+name+'.tmp',OUT+name+'.webp'); print(name,im.size,b.tell()//1024,'KB q',q)
if __name__=='__main__':
    for k in sys.argv[1:]: webp(grain(develop(np.load(f'{ROOT}/raw/{k}.npy'),k)),'scene-'+k,150*1024)
