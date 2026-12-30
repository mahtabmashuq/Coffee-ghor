s=open('kit.py').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
R("z=zc+hh*(abs(s)**.92)*(1 if s>0 else -1)","z=zc+hh*s")
i=s.index("def icemat():"); j=s.index("def sweepstar("); s=s[:i]+'''def icemat():
    """clear cube, clouded in the heart, frosted along its edges"""
    m,n,out=mat('ice'); v=tex(n); g=n('ShaderNodeBsdfGlass',i={'Color':(1,.99,.965,1),'Roughness':.015,'IOR':1.25}); d=n('ShaderNodeBsdfPrincipled'); n.set(d,'Base Color',srgb('#FFF6EA')); n.set(d,'Roughness',.3); n.set(d,'Subsurface Weight',.6); n.set(d,'Subsurface Scale',.08)
    ed=n.math('ABSOLUTE',sep(n,v)[0]); x,y,z=sep(n,v); far=n.math('MAXIMUM',n.math('ABSOLUTE',x),n.math('MAXIMUM',n.math('ABSOLUTE',y),n.math('ABSOLUTE',z))); sm=n.math('ADD',n.math('ADD',n.math('ABSOLUTE',x),n.math('ABSOLUTE',y)),n.math('ABSOLUTE',z)); mn=n.math('SUBTRACT',sm,far)
    e=smooth(n,mn,.115,.20); c=smooth(n,noise(n,v,8.,4,.55,1.2,(1,1,.4)),.50,.75); k=n.math('ADD',n.math('MULTIPLY',e,.34),n.math('ADD',n.math('MULTIPLY',c,.30),.10),True); mx=n('ShaderNodeMixShader'); n.set(mx,0,k); n.l.new(g.outputs[0],mx.inputs[1]); n.l.new(d.outputs[0],mx.inputs[2])
    n.set(g,'Normal',n('ShaderNodeBump',i={'Height':noise(n,v,5.,1),'Strength':.10,'Distance':.05}).outputs[0]); n.l.new(mx.outputs[0],out.inputs[0]); return m
'''+s[j:]
R("c=t.outputs[0]\n    if dust","c=mix(n,smooth(n,z,img[2]-.010,img[2]-.003),col,t.outputs[0])\n    if dust")
R("rf(t+.075)),bump=.10),dome=.012","rf(t+.075),t+.075),bump=.10)"); R("rf(t+.03)),bump=.06)","rf(t+.03),t+.03),bump=.06)")
R("shade='#EBCDA4'","shade='#F5DFBF'")
R("elif kind=='curl':","elif kind=='curl0':")
R("        else:\n            V=[(x*random.uniform(.6,1.1)*s/2","""        elif kind=='curl':
            q=random.uniform(3.2,5.2); w=s*random.uniform(.5,.9); rg=[]
            for t in np.linspace(0,q,26):
                rr_=s*(.30+.05*t); c_,s_=cos(t),sin(t); th=s*.05*min(1,.3+min(t,q-t)*2); rg.append([(rr_*c_,-w,rr_*s_),((rr_+th)*c_,-w,(rr_+th)*s_),((rr_+th)*c_+.2*s,w,(rr_+th)*s_),(rr_*c_+.2*s,w,rr_*s_)])
            o=loft('cl',rg,m,True,True,True); bevel(o,s*.02,2,40)
        else:
            V=[(x*random.uniform(.6,1.1)*s/2""")
R("d=np.minimum(d,(top-band-z)*0+(top-band)-z+0*u)","d=np.minimum(d,(top-band)-z+0*u) if band is not None else d")
R("t+.19,11,.10,.50)","t+.20,11,.12,.52,band=None)")
R("fill(rf,t-.004,t+.020,foam2(crema","fill(rf,t-.004,t+.038,foam2(crema")
R("[(0,'#4A1E0A'),(.3,'#7E421C'),(.7,'#A9683A'),(1,'#BE8250')]","[(0,'#5E280E'),(.25,'#91501F'),(.65,'#BC7A42'),(1,'#CB8F58')]"); R("[(0,'#A5683A'),(.4,'#BC7F4C'),(1,'#CC9460')]","[(0,'#BA7A44'),(.4,'#CF955C'),(1,'#DBA771')]")
R("'latte':(.26,.335,","'latte':(.275,.355,"); R("'americano':(.27,.335,","'americano':(.28,.35,")
R("foam2('#D08C44',shade='#A8642A'","foam2('#CF8850',shade='#AE6630'"); R("'#8E3F08'","'#A2500E'"); R("'#9A4A0C' if","'#AC560E' if")
# crumbs: broken, not dotted
R("d=n('ShaderNodeTexVoronoi',i={'Vector':n('ShaderNodeVectorMath',operation='ADD',i={0:v,1:(sd,sd,sd)}).outputs[0]","jn=n('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc*1.6,'Detail':3.}).outputs[1]; ds=n('ShaderNodeVectorMath',operation='SCALE',i={0:jn}); ds.inputs[3].default_value=.9/sc; d=n('ShaderNodeTexVoronoi',i={'Vector':n('ShaderNodeVectorMath',operation='ADD',i={0:n('ShaderNodeVectorMath',operation='ADD',i={0:v,1:ds.outputs[0]}).outputs[0],1:(sd,sd,sd)}).outputs[0]")
# frappe: the cream sits in the mouth of the glass
R("t=H-.10; c={","t=H-.055; c={"); R("fill(rf,b,t+.02,c,base=b,dome=.03)","fill(rf,b,t,c,base=b,dome=.03)"); R("fill(rf,t+.01,H-.02,f,base=0)\n","pass\n"); R("cr=cream(R1-.150,H+.005,.27,f,2.4,.150,.6,8)","cr=cream(R1-.155,H+.015,.27,f,2.4,.150,.6,8)")
R("scatter(T,ch,26,.27,.06,4); scatter(T,ch,12,.20,.12,6,kind='curl')","scatter(T,ch,34,.30,.05,4); scatter(T,ch,9,.19,.085,6,kind='curl')"); R("scatter(T,ch,7,.13,.10,8,.01,0,'curl')","scatter(T,ch,7,.14,.075,8,.01,0,'curl')")
R("[(-.115,-.115,t+.045,.35,.10,.25),(.135,-.055,t+.075,-.45,-.12,.2),(.0,.13,t+.09,.9,.15,-.2),(-.05,.0,t+.255,.15,.42,.30),(.12,.10,t+.27,1.2,-.35,.2)]","[(-.12,-.11,t+.05,.35,.06,.12),(.14,-.06,t+.09,-.35,-.10,.14),(.0,.14,t+.09,.9,.15,-.2),(-.03,.02,t+.285,.62,.20,-.16)]"); R("ice(g,(x,y,z),(rx,ry,r),.225,i+3)","ice(g,(x,y,z),(rx,ry,r),.24,i+3)")
open('kit.py','w').write(s)
g=open('stage.py').read()
g=g.replace("""    area((-3.6,-3.4,1.6),(0,0,.6),(.28,2.4),26,'#FFF3E2')   # the window: one tall clean line down the glass
""","""    window()
""",1).replace("def lamps():","""def window(p=9.):
    # flared glass looks down at the table: the window is a strip of light lying on it. gloss only
    l=area((-1.15,-1.45,.03),(-1.15,-1.45,3),(.17,2.3),p,'#FFF4E6'); l.rotation_euler=(pi,0,-.62); l.visible_diffuse=False; return l
def lamps():""",1).replace("area((-3.6,-3.4,1.6),(0,0,.6),(.28,2.4),26,'#FFF3E2')\n    camera((0,-9","window(6.)\n    camera((0,-9")
g=g.replace("    b=set(bpy.data.objects); build(k); s=HS[k]","    bpy.data.objects['sweep'].visible_glossy=False; b=set(bpy.data.objects); build(k); s=HS[k]",1).replace("camera((-.35,-7.3,1.55),(.055,0,.655),166,shift=(0,.022))","camera((-.35,-7.2,2.0),(.055,0,.655),166,shift=(0,.022))")
open('stage.py','w').write(g)
