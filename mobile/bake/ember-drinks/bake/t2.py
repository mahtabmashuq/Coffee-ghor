from grade import *
import grade
def up(a,k): 
    im=[np.asarray(Image.fromarray(a[...,i].astype(np.float32)).resize((a.shape[1]*k,a.shape[0]*k),Image.LANCZOS)) for i in range(3)]; return np.maximum(np.stack(im,-1),0)
a=up(load('home_cappuccino')[...,:3],2)
out=[]
for ex,k,ev,amt in ((.62,.55,0,.9),(.85,.40,.3,.9),(1.0,.30,.2,1.0)):
    grade.tone=lambda L,ev=0,k=k,ex=ex: (lambda x:(x/(x+k))**ex)(np.maximum(L*2**ev,0))
    out.append(grade.grade(a,2,ev=ev,k=k,amt=amt)[100:900])
save(np.concatenate(out,1),'shots/t2.png')
