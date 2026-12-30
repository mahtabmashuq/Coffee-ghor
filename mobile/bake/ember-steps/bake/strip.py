import sys; from PIL import Image
o=[Image.open('../art/%s.webp'%n).convert('RGB') for n in sys.argv[2:]]; o=[i.resize((i.width//2,i.height//2)) if i.width>400 else i for i in o]
s=Image.new('RGB',(sum(i.width+12 for i in o),max(i.height for i in o))); x=0
for i in o: s.paste(i,(x,0)); x+=i.width+12
s.save('../shots/'+sys.argv[1])
