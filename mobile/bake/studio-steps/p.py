s=open('brewfin.py').read()
a=s.index("    X=np.arange(w)"); b=s.index("    # crop in points")
s=s[:a]+"""    top=np.load(f'{ROOT}/raw/brew-1.npy')[...,:3]; d=np.abs(develop(base,'brew')-develop(top,'brew')).max(-1)[...,None]; d=np.asarray(Image.fromarray(film.blur(d,2)[...,0]).resize((w,h),Image.BILINEAR))
    g=d>.10; X=np.arange(w)[None]; Y=np.arange(h)[:,None]; g&=(X>x0+4)&(X<x1-4)&(Y>y0+4)&(Y<y1-4)
    from scipy import ndimage as nd
    lab,n=nd.label(g); big=np.argmax(nd.sum(g,lab,range(1,n+1)))+1; g=nd.binary_fill_holes(lab==big); g=nd.binary_dilation(nd.binary_opening(g,iterations=2),iterations=3)
    m=np.clip(film.blur(g.astype(np.float32)[...,None],1.2),0,1); m*=((X>x0+1)&(X<x1-1)&(Y>y0+1)&(Y<y1-1))[...,None]
"""+s[b:]
open('brewfin.py','w').write(s)
