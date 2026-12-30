"""24 levels, one camera. python brewseq.py width spp suffix [i,j,..]. ref = the full plate; b00..b23 = the changing rectangle."""
import scenes; from scenes import *
X0,Y0,X1,Y1=45,54,345,354   # points on the 390 x 430 plate
LV=lambda k:0 if k==0 else .92*(k/23)**.96
WK=lambda k:{0:0,1:.42,2:.75}.get(k,1)
REF=.15
def shot(name,lv,wk,w,spp,crop=True):
    reset(); brewset(lv,wk); r=bpy.context.scene.render; r.use_border=crop; r.use_crop_to_border=crop
    r.border_min_x,r.border_max_x=X0/390,X1/390; r.border_min_y,r.border_max_y=1-Y1/430,1-Y0/430
    render(name,w,round(w*430/390),spp)
if __name__=='__main__':
    w,spp,sf=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; ks=[int(i) for i in sys.argv[4].split(',')] if len(sys.argv)>4 else range(-1,24)
    for k in ks:
        n='bref' if k<0 else 'b%02d'%k
        if os.path.exists(os.path.join(RAW,n+sf+'.exr')) and not os.environ.get('AGAIN'): continue
        shot(n+sf,REF if k<0 else LV(k),1 if k<0 else WK(k),w,spp,k>=0)
