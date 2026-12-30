"""python sheet2.py out cols w name... from finished files in the app (or OUT)."""
import sys,os; from PIL import Image
D=os.environ.get('OUT','/home/user/Coffee-ghor/mobile/assets/art/ember/'); out,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[Image.open(D+n+'.webp').convert('RGB') for n in sys.argv[4:]]; I=[i.resize((w,round(w*i.height/i.width)),Image.LANCZOS) for i in I]; h=max(i.height for i in I); r=-(-len(I)//c)
s=Image.new('RGB',(c*(w+8),r*(h+8)))
for k,i in enumerate(I): s.paste(i,((k%c)*(w+8),(k//c)*(h+8)))
s.save(out)
