"""Grade every raw render into app assets at 3x."""
from grade import *
ALL='espresso,italian,americano,cappuccino,latte,flatwhite,mocha,cafeaulait,icedlatte,icedmocha,dalgona,butterscotch,darkchoc,cookies'.split(',')
def up(a,w):
    k=w/a.shape[1]
    if abs(k-1)<1e-3: return a
    H=round(a.shape[0]*k); return np.maximum(np.stack([np.asarray(Image.fromarray(a[...,i].astype(np.float32)).resize((w,H),Image.LANCZOS)) for i in range(3)],-1),0)
def art(raw,out,w=1170,scale=3,q=80,melt=None,**k):
    """melt=(y0,y1) in points: the picture dissolves into the page through its own grain."""
    if not os.path.exists(os.path.join(ROOT,'raw',raw+'.exr')): print('missing',raw); return
    im=grade(up(load(raw)[...,:3],w),scale,**k); al=None
    if melt:
        H,W=im.shape[:2]; y=(np.arange(H)+.5)/scale; e=np.clip((melt[1]-y)/(melt[1]-melt[0]),0,1); e=e*e*(3-2*e); f,_=grain((H,W),scale,21); al=np.clip(e[:,None]+f*.16*(e*(1-e)*4)[:,None],0,1)
    save(im,'art/'+out+'.webp',al,q=q)
def tile(name,rgb,amax,seed=11,n=600):
    f,c=grain((n,n),3,seed); g=f*.85+c*.15; a=np.clip(g,0,3)/3*amax; save(np.ones((n,n,3))*np.array(h(rgb)),'art/%s.png'%name,alpha=a)
def lit(name,w,hh,fx,scale=3,stops=NIGHT,seed=5,amt=1.0,alpha=None):
    """Plain light with grain: buttons and rows."""
    W,H=w*scale,hh*scale; y,x=np.mgrid[0:H,0:W]; t=fx((x+.5)/W,(y+.5)/H); f,c=grain((H,W),scale,seed); a=np.interp(t,[0,.12,.35,.6,.85,1],[.02,.05,.07,.055,.034,.02])*amt
    tt=np.clip(t+a*(f*.75+c*.25),0,1); save(ramp(tt,stops),'art/'+name,alpha=alpha(x/W,y/H) if alpha else None,q=82 if name.endswith('webp') else None)
AMBER=[(0,'#8A3A0C'),(.4,'#D9751D'),(.6,'#F09A36'),(.8,'#FDC069'),(1,'#FFE9BE')]
if __name__=='__main__':
    only=sys.argv[1:] 
    go=lambda k:not only or k in only
    if go('home'): art('home_cappuccino','home',melt=(458,606))
    if go('recipe'): art('recipe_cappuccino','recipe',melt=(300,436))
    if go('brew'): art('brew','brew',melt=(396,506))
    if go('steps'): art('brew_a','brew-a',melt=(396,506)); art('brew_c','brew-c',melt=(396,506))
    if go('kettle'): art('kettle','kettle',melt=(396,506))
    if go('finish'): art('finish','finish',melt=(452,556))
    D=dict(stops=DAY,own=.28,ev=.30,k=.42,bloom=.05,amt=.9,lift=lambda t:np.clip((t-.10)/.88,0,1)**1.12)
    if go('home-day'): art('home_cappuccino_day','home-day',melt=(452,606),**D)
    if go('brew-day'): art('brew_day','brew-day',melt=(388,512),**D)
    if go('recipe-day'): art('recipe_cappuccino_day','recipe-day',melt=(300,436),**D)
    if go('win'):
        for k in ALL:
            art('w_'+k,'w-'+k,w=312)
            art('w_'+k+'_day','w-'+k+'-day',w=312,**D)
    if go('ui'):
        tile('grain-night','#C06A2C',.20); tile('grain-day','#8A4A18',.13)
        lit('btn.png',350,64,lambda x,y:.80-.20*y+.05*np.cos((x-.5)*3),stops=AMBER)
        lit('btn-round.png',62,62,lambda x,y:.83-.23*y,stops=AMBER)
        # pantry: a door ajar at the right edge. One tall band of light; what you do not have leaves a gap in it.
        H,W=844*3,270*3; y,x=np.mgrid[0:H,0:W]; u=(x+.5)/W; v=(y+.5)/H
        t0=(np.clip(u,0,1)**2.6)*(.62+.10*np.sin(v*3.1))*np.clip(v*9-.9,0,1)**.7; f,c=grain((H,W),3,9); g=f*.65+c*.45
        t=np.clip(t0+g*np.interp(t0,[0,.05,.2,.5,.8],[0,.035,.075,.07,.05]),0,1); save(ramp(t,NIGHT),'art/band.webp',alpha=np.clip(t0*14,0,1),q=78)
        td=np.clip(t0*1.35,0,1)*.62; save(ramp(np.clip(.93-td*.62+g*.030*np.clip(u*3,0,1),0,1),DAY),'art/band-day.webp',alpha=np.clip(u*1.6-.1,0,1)*np.clip(v*9-.9,0,1),q=78)
        H,W=101*3,270*3; y,x=np.mgrid[0:H,0:W]; v=np.abs((y+.5)/H-.5)*2; e=1/(1+np.exp((v-.735)*20))*np.clip((x/W-.02)*4,0,1); g2=noise((H,W),1.1,np.random.default_rng(3))
        save(np.ones((H,W,3))*np.array(h('#0B0403')),'art/gap.png',alpha=np.clip(e*.95+g2*.05*e*(1-e)*4,0,1)); save(np.ones((H,W,3))*np.array(h('#F5E0BA')),'art/gap-day.png',alpha=np.clip(e*.95+g2*.05*e*(1-e)*4,0,1))
