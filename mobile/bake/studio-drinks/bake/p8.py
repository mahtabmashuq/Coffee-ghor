g=open('stage.py').read()
g=g.replace("[(.25,'#FBF3E6'),(.62,'#E9CFA9'),(.95,'#8A5630')]","[(.06,'#FBF1E2'),(.34,'#E6C79C'),(.72,'#8A5228')]"); open('stage.py','w').write(g)
f=open('finish.py').read()
def F(a,b):
    global f
    assert a in f,a; f=f.replace(a,b)
F("def dev(a,exp=1.,con=1.,hal=.35):\n    y=film.develop(a,exp=exp,scale=3,amt=0,contrast=con,hal=hal)","def dev(a,exp=1.,con=1.,hal=.35,sat=1.10,milk=1.):\n    y=film.develop(a,exp=exp,scale=3,amt=0,contrast=con,hal=hal,sat=sat)")
F("*np.clip(1-(y[...,0:1]-y[...,2:3])*2.2,0,1)","*np.clip(1-(y[...,0:1]-y[...,2:3])*3.2,0,1)*milk")
F("'EXP','1.06'","'EXP','1.28'"); F("ex,hal=.12)","ex,hal=.12,sat=1.20,milk=0)"); F("ss(w-X,0,12)","ss(w-X,2,30)")
open('finish.py','w').write(f)
