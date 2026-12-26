import json,sys,glob
for k in sys.argv[1:]:
    M=sorted(sum([json.load(open(f)) for f in glob.glob(k+'/med*.json')],[]))
    for i,n in enumerate(['izq','der']):
        c=[(x[0],x[1][1][i]) for x in M];m=min(c,key=lambda v:v[1][0]);d=[t for t,v in c if v[1]>0.005 and v[0]>12]
        print(k,n,'flexion minima %.0f grados a %.1f s, alcance max %.2f, cuadros con codo hacia delante %d de %d'%(m[1][0],m[0],max(v[2] for _,v in c),len(d),len(c)))
