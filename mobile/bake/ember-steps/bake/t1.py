from grade import *
a=load(sys.argv[1])[...,:3]; sc=int(sys.argv[2]); save(grade(a,sc,ev=float(sys.argv[3]) if len(sys.argv)>3 else 0),'shots/t_%s.png'%sys.argv[1])
