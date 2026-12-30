import sys; from PIL import Image
out,names=sys.argv[1],sys.argv[2:]; g=48; W=sum(780 for _ in names)+g*(len(names)+1)
s=Image.new('RGB',(W,1688+2*g),(30,24,20))
for i,n in enumerate(names): s.paste(Image.open('../'+n+'.png').convert('RGB'),(g+i*(780+g),g))
s.save('../'+out)
