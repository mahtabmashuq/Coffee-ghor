from final import *
f,c=grain((256,256),3,11); g=np.clip(f*.85+c*.15,0,3)/3*.20; al=np.round(g*255/3)*3
im=Image.fromarray(np.dstack([np.tile(np.array([0xC0,0x6A,0x2C],np.uint8),(256,256,1)),al.astype(np.uint8)]))
b=io.BytesIO(); im.save(b,'WEBP',quality=60,alpha_quality=100,method=6); print(len(b.getvalue())); open(OUT+'grain.webp','wb').write(b.getvalue())
t=np.asarray(Image.open(OUT+'grain.webp').convert('RGBA')); print(t.shape,t[...,3].min(),t[...,3].max(),t[...,3].mean())
