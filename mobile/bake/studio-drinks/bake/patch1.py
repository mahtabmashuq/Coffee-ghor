s=open('kit.py').read()
def R(a,b,c=1):
    global s
    assert s.count(a)>=1,a; s=s.replace(a,b)
# sauce by painted mask
i=s.index("    if sauce: # run"); j=s.index("    n.set(p,'Base Color',col); n.set(p,'Subsurface Weight',sss); n.set(p,'Subsurface Radius',(1,.5,.25))")
s=s[:i]+"""    if sauce: # (colour, painted mask, z0, z1)
        k=runmask(n,v,*sauce[1:]); col=mix(n,k,col,sauce[0]); n.set(p,'Roughness',n.math('SUBTRACT',rough,n.math('MULTIPLY',k,rough*.6)))
"""+s[j:]
i=s.index("def saucewall("); j=s.index("ART={"); 
s=s[:i]+'''def runs(seed,z0,z1,top,count,Lmin,Lmax,w=.030,R=.33,band=.015):
    """sauce run down the inside of a glass: capsules with a heavy end, wrapped round 360 degrees. saved as a mask"""
    f=f'{ROOT}/wip/runs-{seed}.png'; W,H=1600,700; r=np.random.default_rng(seed); u=np.arange(W)/W*2*pi*R; z=(z0+(z1-z0)*(1-np.arange(H)/H))[:,None]; d=np.full((H,W),9.,np.float32); per=2*pi*R
    for i in range(count):
        c=per*(i+r.uniform(-.28,.28))/count; L=r.uniform(Lmin,Lmax); b=w*r.uniform(.6,1.15); zb=top-L; hx=u-c+.012*np.sin(z*9+i); hx=np.abs((hx+per/2)%per-per/2); t=np.clip((top-z)/L,0,1); ww=b*(.55+.75*(1-t)**3+.35*np.exp(-((t-.95)/.12)**2))
        dd=np.sqrt(hx**2+np.maximum(zb-z,0)**2)-ww; d=-.012*np.log(np.exp(-np.clip(d,-1,1)/.012)+np.exp(-np.clip(dd,-1,1)/.012))
    d=np.minimum(d,(top-band-z)*0+(top-band)-z+0*u); d=np.where(z>top+.03,9,d); a=np.clip(.5-d/.006,0,1); from PIL import Image
    Image.fromarray((a*255).astype(np.uint8)).save(f); return f
def runmask(n,v,f,z0,z1):
    x,y,z=sep(n,v); a=n.math('ADD',n.math('DIVIDE',n.math('ARCTAN2',y,x),2*pi),.5); t=n('ShaderNodeTexImage',interpolation='Cubic'); t.image=bpy.data.images.load(f,check_existing=True); t.image.colorspace_settings.name='Non-Color'
    q=n('ShaderNodeCombineXYZ',i={0:a,1:n.math('DIVIDE',n.math('SUBTRACT',z,z0),z1-z0)}).outputs[0]; n.l.new(q,t.inputs[0]); return sep(n,t.outputs[0])[0]
def saucewall(col,f,z0,z1):
    """a skin that is only sauce, clear elsewhere"""
    m,n,p=pbr('sk',col,.10); out=[x for x in n.n if x.type=='OUTPUT_MATERIAL'][0]; v=tex(n); k=runmask(n,v,f,z0,z1); r=n.math('LESS_THAN',n.math('ABSOLUTE',sep(n,n('ShaderNodeNewGeometry').outputs['True Normal'])[2]),.6)
    t=n('ShaderNodeBsdfTransparent'); mx=n('ShaderNodeMixShader'); n.set(mx,0,n.math('MULTIPLY',k,r)); n.l.new(t.outputs[0],mx.inputs[1]); n.l.new(p.outputs[0],mx.inputs[2]); n.l.new(mx.outputs[0],out.inputs[0]); return m
def saucer(loc=(0,0,0),R=.40):
    m,n,p=pbr('china','#F3E3CB',.22,**{'Coat_Weight':.4,'Coat_Roughness':.08}); pr=[(0,.004),(R*.50,.004),(R*.52,0),(R*.60,0),(R*.62,.014),(R*.80,.035),(R,.078),(R+.006,.088),(R-.004,.094),(R*.80,.056),(R*.60,.034),(R*.56,.026),(0,.026)]
    return lathe('saucer',fillet(pr,.012),m,160,off=loc)
'''+s[j:]
# proportions
R("'moka':(.215,.265,.50,.25,.17)","'moka':(.205,.262,.47,.3,.165)"); R("'italian':(.215,.275,.56,.25,.17)","'italian':(.205,.27,.60,.1,.165)")
R("'icedlatte':(.285,.345,1.06,0,0),'icedmocha':(.285,.345,1.06,0,0)","'icedlatte':(.30,.36,.98,0,0),'icedmocha':(.30,.36,.98,0,0)"); R("'dalgona':(.30,.365,.92,.2,0)","'dalgona':(.31,.375,.86,.2,0)")
for k in('fbutterscotch','fdarkchoc','fcookies'): R(f"'{k}':(.265,.375,1.04,0,0)",f"'{k}':(.28,.39,.92,0,0)")
R(".026 if H>.6 else .022,b","(.026 if H>.61 else .032),b")
R("t=.385; fill(rf,b,t","t=.345; fill(rf,b,t"); R("fill(rf,t-.004,t+.052,foam2(crema=[(.30,'#7A3410'),(.45,'#A85A20'),(.60,'#CB8038'),(.8,'#E0A05A')]","fill(rf,t-.004,t+.062,foam2(crema=[(.32,'#7A3410'),(.46,'#A8591F'),(.60,'#CC8540'),(.8,'#E3A868')]")
R("b,t,.2,edge=('#6A2208',.8)),base=b)\n        fill(rf,t-.004,t+.062","b,t,.2,edge=('#8A2E0A',.9)),base=b)\n        fill(rf,t-.004,t+.062")
R("t=.335; fill(rf,b,t","t=.375; fill(rf,b,t")
R("t=.80; \n","t=.735; Z1=t+.21; \n")
R("sauce=('#1C0602',.42,.86,2.4),seed=5","sauce=('#1C0602',runs(5,.05,t+.19,t+.19,11,.10,.50),.05,t+.19),seed=5")
R("fill(lambda z:rf(z)+.0015,t+.0,t+.19,saucewall('#1C0602',.30,t+.19,2.4,5),base=0)","fill(lambda z:rf(z)+.0015,t+.0,t+.186,saucewall('#1C0602',ROOT+'/wip/runs-5.png',.05,t+.19),base=0)")
R("sauce=('#1A0602',.62,t+.02,2.5),seed=9","sauce=('#1A0602',runs(9,.05,Z1,Z1-.03,10,.22,.72),.05,Z1),seed=9")
R("fill(lambda z:rf(z)+.0015,t+.0,t+.19,saucewall('#1C0602',.10,t+.12,2.4,9),base=0)","lathe('sk',[(rf(z)-.004,z) for z in np.linspace(t-.01,Z1-.004,20)],saucewall('#1C0602',ROOT+'/wip/runs-9.png',.05,Z1),128)")
R("sauce=('#8E3F08',.70,t+.0,2.2),seed=11","sauce=('#8E3F08',runs(11,.05,t+.05,t+.03,10,.18,.66,.026),.05,t+.05),seed=11")
R("sauce=('#160502',.55,t,2.3),seed=13","sauce=('#140401',runs(13,.05,t+.05,t+.03,10,.18,.60,.026),.05,t+.05),seed=13")
R("cr=cream(R1-.135,H-.02,.33,f,2.55,.150,.6,8)","cr=cream(R1-.150,H+.005,.27,f,2.4,.150,.6,8)")
R("(.13,-.02,H+.22,.42,.12)","(.13,-.02,H+.20,.42,.12)")
open('kit.py','w').write(s)
l=open('latteart.py').read(); l=l.replace("np.sin(np.pi*v**.85)**.62","np.maximum(np.sin(np.pi*v**.85),0)**.62"); open('latteart.py','w').write(l)
g=open('stage.py').read()
g=g.replace("'moka':1.62,'italian':1.50","'moka':1.40,'italian':1.36").replace("'icedlatte':.80,'icedmocha':.80,'dalgona':.82,'fbutterscotch':.665,'fdarkchoc':.665,'fcookies':.65","'icedlatte':.87,'icedmocha':.87,'dalgona':.90,'fbutterscotch':.80,'fdarkchoc':.80,'fcookies':.78")
i=g.index("    area((-3.0,.6,2.8),(0,0,.5),(.9,3.0),165"); j=g.index("if __name__"); g=g[:i]+'''    saucers(k,s,(.055-(a+c)/2*s)); lamps()
    camera((-.35,-7.3,1.55),(.055,0,.655),166,shift=(0,.022)); shoot('home-'+k)
def saucers(k,s,x):
    if k=='moka':
        r=bpy.data.objects['root']; r.location.z+=.026*s; b=set(bpy.data.objects); saucer(); rootall(b,s,(x,0,0))
def lamps():
    area((-3.0,.6,2.8),(0,0,.5),(.9,3.0),165,'#FFEBD4'); area((-1.5,-4,2.5),(0,0,.5),(2,2),96,'#FFE9D0',gloss=False); area((2.3,1.6,1.8),(0,0,.5),(.35,2.8),95,'#FFA45C')
    area((-3.6,-3.4,1.6),(0,0,.6),(.28,2.4),26,'#FFF3E2')   # the window: one tall clean line down the glass
    only(area((-2.2,-3.4,5.5),(0,0,0),(2.6,2.6),270,'#FFF1DE',gloss=False),'sweep')
'''+g[j:]
open('stage.py','w').write(g)
