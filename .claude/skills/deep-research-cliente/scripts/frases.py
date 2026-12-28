#!/usr/bin/env python3
"""Banco de frases reales. Uso: frases.py validar|contar|saturacion|muestra archivo.jsonl [mas.jsonl]"""
import json,sys,random,re
from urllib.parse import urlsplit,parse_qsl,urlencode
from collections import defaultdict,Counter
F={"empuje","atraccion","miedo","costumbre","disparador","identidad","justificacion","resultado"}
T={"reseña","foro","comentario","pregunta","entrevista","estudio"}
def pagina(u):
    # el video o el hilo pueden ir en la parte «?v=», asi que solo se quitan rastreo, orden y numero de pagina
    p=urlsplit(u);h=re.sub(r"^(www|m)\.","",p.netloc.lower());r=p.path.rstrip("/");q=dict(parse_qsl(p.query))
    if h=="youtube.com" and (q.get("v") or r.startswith("/shorts/")):h,r,q="youtu.be","/"+(q.get("v") or r.split("/")[2]),{}
    q={k:x for k,x in q.items() if k in("v","t","id","f","p","fbid","story_fbid","topic","showtopic","tid")} if h!="youtu.be" else {}
    return h+r+("?"+urlencode(sorted(q.items())) if q else "")
def leer(fs):
    ok=[];mal=[];vis=set()
    for f in fs:
        for n,l in enumerate(open(f,encoding="utf-8"),1):
            if not l.strip():continue
            try:d=json.loads(l)
            except Exception as e:mal.append((f,n,"no es JSON"));continue
            k=re.sub(r"\W+","",d.get("frase","").lower())
            m=None
            if len(k)<8:m="frase vacia"
            elif not str(d.get("url","")).startswith("http"):m="sin enlace"
            elif d.get("fuerza") not in F:m="fuerza desconocida: %s"%d.get("fuerza")
            elif d.get("tipo") not in T:m="tipo desconocido: %s"%d.get("tipo")
            elif not d.get("tema"):m="sin tema"
            elif k in vis:m="repetida"
            if m:mal.append((f,n,m));continue
            vis.add(k);d["_f"]=f;ok.append(d)
    return ok,mal
def validar(ok,mal):
    pg={pagina(d["url"]) for d in ok};tp=Counter(d["tipo"] for d in ok)
    bajas=sum(1 for d in ok if str(d.get("estrellas")) in("1","2","3") or d.get("no_compro"))
    es=sum(1 for d in ok if not d.get("trad"))
    for m in mal:print("FUERA",*m)
    R=[("frases >=200",len(ok),200),("paginas >=25",len(pg),25),("tipos >=5",len(tp),5),("1-3 estrellas o no compro >=40",bajas,40),("en español >=60",es,60)]
    for n,v,m in R:print(("SI " if v>=m else "NO "),n,"->",v)
    print("por tipo:",dict(tp));print("por quien:",dict(Counter(d.get("quien") for d in ok)));print("por pais:",dict(Counter(d.get("pais") for d in ok)))
    return 0 if all(v>=m for _,v,m in R) else 1
def contar(ok):
    g=defaultdict(lambda:[set(),0,0])
    for d in ok:
        x=g[(d["fuerza"],d["tema"])];x[0].add(pagina(d["url"]));x[1]+=1;x[2]+=int(d.get("fuerte") or 1)
    for (f,t),(p,n,s) in sorted(g.items(),key=lambda z:(-len(z[1][0]),-z[1][1])):print(f"{len(p):3} fuentes {n:3} frases emocion {s/n:.1f} | {f} | {t}")
def saturacion(ok,base=5,run=3):
    # cada pagina es una «entrevista»; se barajan para que el orden no engañe (Guest 2020)
    g=defaultdict(set)
    for d in ok:g[pagina(d["url"])].add((d["fuerza"],d["tema"]))
    P=list(g);r=random.Random(7);C=defaultdict(list)
    for _ in range(200):
        r.shuffle(P);v=set().union(*[g[p] for p in P[:base]]);b=len(v) or 1
        for i in range(base,len(P)-run+1,run):
            n=set().union(*[g[p] for p in P[i:i+run]])-v;v|=n;C[i+run].append(len(n)/b)
    u=None
    for k in sorted(C):u=sum(C[k])/len(C[k]);print(f"{k:3} paginas: {u:.0%} temas nuevos")
    print("SATURADO" if u is not None and u<=.05 else "SIN SATURAR: seguir buscando");return 0 if u is not None and u<=.05 else 1
def muestra(ok):
    for d in random.Random(3).sample(ok,max(1,round(len(ok)*.1))):print(json.dumps({"url":d["url"],"frase":d["frase"]},ensure_ascii=False))
if __name__=="__main__":
    if len(sys.argv)<3:sys.exit(__doc__)
    ok,mal=leer(sys.argv[2:]);c=sys.argv[1]
    r=validar(ok,mal) if c=="validar" else {"contar":contar,"saturacion":saturacion,"muestra":muestra}[c](ok)
    sys.exit(r or 0)
