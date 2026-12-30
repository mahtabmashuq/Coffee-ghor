"""home:<drink> recipe:<drink> cup:<drink> ... at a fraction Q of 2x size."""
from cups import *
Q=float(os.environ.get('Q','1')); SPP=int(os.environ.get('SPP','64'))
FQ=float(os.environ.get('FQ','0')); Q=FQ or Q; SEEN=set()
def rnd(name,w,h,spp=None): render(('p_' if Q<1 and not FQ else '')+name,round(w*2*Q),round(h*2*Q),spp or SPP)
FLOOR=(.17,.030,.0065)
def dramp(h,k): return [(-1 if z==-1 else z*k,tuple(max(a,b) for a,b in zip(c,FLOOR))) for z,c in door_ramp(h)]
HS={'moka':2.05,'italian':1.95,'americano':1.5,'cappuccino':1.62,'latte':1.42,'flatwhite':1.58,'mocha':1.36,'doodh':1.56}
def home(kind):
    reset(); plaster=principled('wall',(.26,.14,.075),rough=.92,bump=.3,bscale=.25); table=principled('table',(.20,.10,.05),rough=.38,bump=.04,bscale=.5)
    wallwith('wall',arch(23,36),140,160,16,3.2,plaster); box('table',-140,140,-19,80,-40,0,table,bevel=.5)
    k=.62 if kind=='dalgona' else .80 if kind in PALE else 1.0
    r=face('room',[(-80,-1),(-80,90),(80,90),(80,-1)],60,glow('room',None,2.0,ramp=dramp(46,k))); r.visible_shadow=False
    sun((3,60,27),(0,0,0),(1,.60,.27),9,ang=2.2)
    s=HS.get(kind,1.40 if kind in FR else 1.55); hdl=V[kind][0] in('cup','mug','belly'); x=-1.2 if hdl else 0
    if kind=='italian': x=4.6; moka((-2.2,8,0),turn=0,scale=1.12)
    drink(kind,(x,1,0),turn=math.radians(-16),emit=1.35,scale=s)
    area((-22,2,30),(0,1,6),4,4,(1,.5,.2),45); area((-20,-30,34),(0,0,9),8,8,(1,.62,.34),420,70)
    camera((0,-64,16),(0,3,8),lens=36.5); rnd('home-'+kind,390,560)
RS={'moka':2.25,'italian':2.1,'americano':1.70,'cappuccino':1.66,'latte':1.6,'flatwhite':1.76,'mocha':1.52,'doodh':1.68}
def recipe(kind):
    reset(); plaster=principled('wall',(.26,.13,.065),rough=.95,bump=.3,bscale=.2); table=principled('table',(.20,.095,.045),rough=.36,bump=.04,bscale=.5)
    wallwith('wall',[(x+7.5,z) for x,z in arch(23,33)],160,160,20,3.4,plaster); box('table',-140,140,-140,80,-4,0,table)
    r=face('room',[(-90,-1),(-90,90),(90,90),(90,-1)],70,glow('room',None,2.0,ramp=dramp(46,.80 if kind in PALE else .95))); r.visible_shadow=False
    sun((26,60,34),(0,0,0),(1,.58,.25),9,ang=2.4); s=RS.get(kind,1.40 if kind in FR else 1.60); hd=V[kind][0] in('cup','mug','belly')
    drink(kind,(4.4 if hd else 6.0,1,0),turn=math.radians(-20),emit=1.35,scale=s)
    if kind=='italian': moka((-7.0,10,0),turn=math.radians(8),scale=1.28)
    else: drink(kind,(-9.8 if hd else -8.2,9,0),turn=math.radians(204),emit=.62,scale=s)
    area((-30,6,20),(0,0,7),3,20,(1,.50,.20),1500,70); area((-14,-40,34),(4,0,9),8,8,(1,.62,.34),420,70)
    camera((0,-62,15),(0,0,7.4),lens=50,shift=(0,.045),fstop=1.0,focus=61); rnd('recipe-'+kind,390,440)
CS={'cup':1.04,'mug':1.06,'belly':1.18,'glass':.94,'soda':.86}
def cup_(kind):
    reset(); table=principled('table',(.22,.11,.05),rough=.4,bump=.04,bscale=.5); box('table',-60,60,-30,18,-4,0,table)
    r=face('room',[(-60,-20),(-60,90),(60,90),(60,-20)],40,glow('room',None,1.9,ramp=dramp(44,.27 if kind=='dalgona' else .36 if kind in PALE else .55))); r.visible_shadow=False
    sun((6,60,30),(0,0,0),(1,.60,.27),8,ang=2.4); sh=V[kind][0]; s={'moka':1.2,'italian':1.22}.get(kind,CS[sh])
    drink(kind,(-.9 if sh in('cup','mug','belly') else 0,0,0),turn=math.radians(-16),emit=1.3,scale=s)
    area((-22,-8,20),(0,0,6),3,14,(1,.52,.22),260,70); area((-10,-40,30),(0,0,8),8,8,(1,.62,.34),300,70)
    camera((0,-60,11),(0,0,7.0),lens=98); rnd('cup-'+kind,168,219)
if __name__=='__main__':
    for a in sys.argv[1:]:
        s,k=a.split(':')
        if a in SEEN: continue
        SEEN.add(a)
        if (os.environ.get('SKIP') and os.path.exists(os.path.join(RAW,s+'-'+k+'.exr'))): continue
        try: {'home':home,'recipe':recipe,'cup':cup_}[s](k)
        except Exception as ex: import traceback; traceback.print_exc()
