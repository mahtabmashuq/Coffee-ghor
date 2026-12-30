"""python steps.py <key> <scale> <spp> [state]   renders raw/<key>[-end].npy and a quick look in wip/"""
from kit import *
key=sys.argv[1]; S=float(sys.argv[2]); SPP=int(sys.argv[3]); ST=sys.argv[4] if len(sys.argv)>4 else ''
END=ST=='end'; frame(S,SPP); world('#5A3018',.45); random.seed(3); OUT=key+(f'-{ST}' if ST else '')
def kettle_():
    floor(); z=burner(R=1.02); kettle((.16,0,z)); lights(1.2)
    for sd,dx in((1,-1.32),): steam((dx,-.02,z+1.10),.8,1.25,.75,sd,lean=-.1)
    view((-.20,0,1.28),az=-10,el=22,dist=12,width=3.55,at=(195,262))
def heat():
    floor(); z=burner(); moka(lid=float(os.environ.get("LID","138")),rot=radians(float(os.environ.get("ROT","32"))),loc=(0,0,z),level=1.05,brew=False); lathe('col',fillet([(.13,1.02+z),(.085,1.12+z),(.062,1.55+z),(.062,1.60+z),(.05,1.625+z),(0,1.632+z)],.012),steel(.2),64); lights(1.8); card(-150,4.4,.7,(1.5,1.6),70); card(-62,4.4,.5,(1.6,1.0),14,'#FFC58E')
    view((.16,0,1.72),az=-8,el=33,dist=12,width=4.0,at=(190,290))
SETS=dict(kettle=kettle_,heat=heat)
if __name__=='__main__':
    import sets; SETS.update(sets.SETS)
    t=time.time()
    if os.environ.get('BORDER'):
        r=bpy.context.scene.render; r.use_border=True; r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=[float(v) for v in os.environ['BORDER'].split(',')]
    SETS[key](); a=render(OUT if S>1.4 else 'pv-'+OUT)
    if os.environ.get('BORDER') or S>1.4: print('TIME',OUT,round(time.time()-t,1)); sys.exit()
    y=film.develop(a,exp=1.05,scale=S,amt=0); Y=np.linspace(0,H,y.shape[0])[:,None,None]; k=1-.45*(1-ss(Y,0,120)); y=y*k+np.array((.05,.026,.016))*(1-k); film.save(film.grain(y.astype(np.float32),S,.05),f'{ROOT}/wip/{OUT}.png'); print('TIME',OUT,round(time.time()-t,1))
