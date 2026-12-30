from PIL import Image,ImageDraw,ImageFont
K=[('espresso','Espresso'),('italian','Italian Moka'),('americano','Americano'),('cappuccino','Cappuccino'),('latte','Latte'),('flatwhite','Flat White'),('mocha','Mocha'),('cafeaulait','Café au Lait'),('icedlatte','Iced Latte'),('icedmocha','Iced Mocha'),('dalgona','Whipped Coffee'),('butterscotch','Butterscotch'),('darkchoc','Dark Chocolate'),('cookies','Cookies & Creme')]
s=Image.new('RGB',(7*250+30,2*400+40),(11,4,3)); d=ImageDraw.Draw(s); f=ImageFont.truetype('../ui/fonts/AtkinsonHyperlegibleNext_600SemiBold.ttf',26)
for i,(k,n) in enumerate(K):
    im=Image.open('../art/w-%s.webp'%k).convert('RGB').resize((224,292)); m=Image.new('L',(896,1168),0); q=ImageDraw.Draw(m); q.pieslice((0,0,895,895),180,360,fill=255); q.rectangle((0,448,896,1168),fill=255); m=m.resize((224,292))
    x,y=30+(i%7)*250,30+(i//7)*400; d.text((x,y),n,font=f,fill=(255,239,214)); s.paste(im,(x,y+44),m)
s.save('../drinks.png')
