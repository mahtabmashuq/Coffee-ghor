import sys
from PIL import Image
o=sys.argv[1];H=int(sys.argv[2]);I=[]
for x in sys.argv[3:]:
    i=Image.open(x).convert('RGB'); I.append(i.resize((int(i.width*H/i.height),H),Image.LANCZOS) if H else i)
s=Image.new('RGB',(sum(i.width+8 for i in I),max(i.height for i in I)));x=0
for i in I: s.paste(i,(x,0));x+=i.width+8
s.save(o)
