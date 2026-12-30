s=open('kit.py').read()
s=s.replace("def build(k,art=None,hero=True,ice_=True):","""def build(k,art=None):
    b=set(bpy.data.objects); build_(k,art)
    if k=='moka': rootall(b,1,(0,0,.026)); saucer()
def build_(k,art=None):""")
open('kit.py','w').write(s)
g=open('stage.py').read()
i=g.index("def saucers("); j=g.index("def lamps("); g=g[:i]+g[j:]; g=g.replace("saucers(k,s,(.055-(a+c)/2*s)); ","")
i=g.index("saucers(k,s,-(a+c)/2*s)"); j=g.index("    objs=[o for o"); g=g[:i]+"rootall(b,s,(-(a+c)/2*s,0,0))\n"+g[j:]
open('stage.py','w').write(g)
