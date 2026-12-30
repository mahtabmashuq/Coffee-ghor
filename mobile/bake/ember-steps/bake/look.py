"""python look.py out.png name... : grade previews and lay them side by side."""
from grade import *
from assets import up
def lk(n,w=390):
    a=up(load(n)[...,:3],w*2); im=grade(a,2); return Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).resize((w,round(w*a.shape[0]/a.shape[1])),Image.LANCZOS)
if __name__=='__main__':
    I=[lk(n) for n in sys.argv[2:]]; c=min(4,len(I)); r=-(-len(I)//c); s=Image.new('RGB',(c*398,r*438))
    for i,m in enumerate(I): s.paste(m,((i%c)*398,(i//c)*438))
    s.save(os.path.join(ROOT,'prev',sys.argv[1]))
