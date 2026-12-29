import json,glob,os,math,sys
os.chdir(sys.argv[1])
for k in ('301','305','307','310'):
    fs=glob.glob(k+'/med*.json')
    if not fs: print(k,'sin medir');continue
    C=[x[1][1] for x in json.load(open(fs[0]))];w=[c[12] for c in C]
    j=[1000*math.dist([2*b for b in w[i]],[a+c for a,c in zip(w[i-1],w[i+1])]) for i in range(1,len(w)-1)]
    print(k,'codos min',[round(min(c[a] for c in C)) for a in (0,1)],'tiron mm',round(max(j)),'cuadro',j.index(max(j))+1,'holgura cm',round(min(c[15] for c in C)*100,1),'mano-pata cm',round(max(c[3] for c in C)*100,1))
for k in ('302','306','308'):
    fs=glob.glob(k+'/med*.json')
    if not fs: print(k,'sin medir');continue
    m=json.load(open(fs[0]));print(k,'codos min',round(min(min(x[1][1][0]) for x in m)),'holgura cm',round(100*min(min(x[1][1][13].values()) for x in m),1))
