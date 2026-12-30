s=open('kit.py').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
R("img=(art or ART['tulip']","img=(art or ART['heart']")
R("k=n.math('ADD',n.math('MULTIPLY',e,.34),n.math('ADD',n.math('MULTIPLY',c,.22),.07),True)","k=n.math('ADD',n.math('MULTIPLY',e,.38),n.math('MULTIPLY',c,.16),True)")
R("grainy('#1C0A05',.65,60.,.6,col2='#321409')","grainy('#2A120A',.55,60.,.6,col2='#47210F')")
open('kit.py','w').write(s)
