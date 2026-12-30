"""quick graded contact sheet of raw names"""
import sys; from grade import *; from PIL import ImageDraw
out,cw,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[]
for n in sys.argv[4:]:
    a=load(n)[...,:3]; im=Image.fromarray((grade(a,a.shape[1]/float(os.environ.get('PT','390')),amt=.8)*255).astype(np.uint8)); ims.append(im.resize((cw,round(cw*im.height/im.width)),Image.LANCZOS))
h_=max(i.height for i in ims); rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(cw+10)+10,rows*(h_+10)+10),(40,30,30))
for i,im in enumerate(ims): S.paste(im,(10+i%cols*(cw+10),10+i//cols*(h_+10)))
S.save('../prev/'+out)
