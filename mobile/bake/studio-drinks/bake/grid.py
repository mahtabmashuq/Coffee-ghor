import sys
from PIL import Image
o,H,C=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for x in sys.argv[4:]:
    i=Image.open(x); bg=Image.new('RGB',i.size,'#F6E8D1'); bg.paste(i,(0,0),i if i.mode=='RGBA' else None); I.append(bg.resize((int(i.width*H/i.height),H),Image.LANCZOS) if H!=i.height else bg)
W=I[0].width; R=(len(I)+C-1)//C; s=Image.new('RGB',((W+6)*C-6,(H+6)*R-6),'#F6E8D1')
for n,i in enumerate(I): s.paste(i,(n%C*(W+6),n//C*(H+6)))
s.save(o)
