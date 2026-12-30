import sys; sys.path.insert(0,sys.path[0])
from objects import *; import film,time
t=time.time(); which=sys.argv[1]
if which=='moka':
    reset(480,600,48); world('#2A1208',.35)
    sweep([(0,'#F3B45E'),(.12,'#E88A33'),(.3,'#A9431A'),(.6,'#3A150A'),(1,'#140805')],'#5A2410')
    moka(rot=radians(35)); area((-3.2,-2.5,3.6),(0,0,1),(1.6,3.0),260,'#FFE9CC'); area((2.6,1.6,2.2),(0,0,1),(.4,3),120,'#FF9A4A'); area((0,-5,.2),(0,0,1.2),(3,.5),20,'#FFD9B0')
    camera((0,-9,2.3),(0,0,1.15),95)
if which=='cap':
    reset(480,600,48); world('#2A1208',.35)
    sweep([(0,'#F3B45E'),(.12,'#E88A33'),(.3,'#A9431A'),(.6,'#3A150A'),(1,'#140805')],'#5A2410')
    rf=tumbler(); fill(rf,.10,.72,liquid([(0,'#1D0A04'),(.22,'#2E1107'),(.42,'#8A4A20'),(.62,'#C98E54'),(1,'#DDB07A')],.10,.72,.22)); fill(rf,.715,.945,foam(dust=('#E8CFA8',.36,.04,-.02)),dome=.07)
    area((-3.2,-2.5,3.6),(0,0,.5),(1.6,3.0),200,'#FFE9CC'); area((2.6,1.6,2.2),(0,0,.5),(.4,3),120,'#FF9A4A')
    camera((0,-7,2.0),(0.05,0,.5),150)
a=render('t_'+which); film.save(film.develop(a,scale=2),f'{ROOT}/wip/t_{which}.png'); print('TIME',time.time()-t, a[...,:3].mean(), np.percentile(a[...,:3],[5,50,95]))
