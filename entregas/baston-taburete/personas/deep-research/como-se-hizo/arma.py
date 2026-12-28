import sys,re,json
sys.path.insert(0,'.');import limpia as Z
from collections import defaultdict
L,_=Z.carga();L=[d for d in L if d['id'] not in('E37','E53')]
X={}
import glob
for f in glob.glob(Z.D+"[A-F]*.jsonl"):
    for i,l in enumerate(open(f),1):X[f.split('/')[-1][0]+str(i)]=json.loads(l)
t=open('informe.md').read()
def c(m):
    d=X[m[1]];q=(d.get('trad') or d['frase']).strip().replace('|','/');s=' (trad.)' if d.get('trad') else ''
    return f"«{q}»{s} [{m[1]}]"
us=set(re.findall(r'\{\{(\w+)\}\}',t));t=re.sub(r'\{\{(\w+)\}\}',c,t)
R={'N':len(L),'P':len({d['pag'] for d in L}),'ES':sum(1 for d in L if not d.get('trad')),'NEG':sum(1 for d in L if str(d.get('estrellas')) in('1','2','3') or d.get('no_compro'))}
for k,v in R.items():t=t.replace(f'@@{k}@@',str(v))
g=defaultdict(set)
for d in L:
    if d['fuerza']=='miedo' and d.get('producto') in('mismo','parecido'):g[d['amplio']].add(d['pag'])
E=[("inestable-o-caida","Que se mueva o se caiga","A45","Enseñar mango delante, piso firme y sentarse sin prisa"),("se-rompe-o-peso-maximo","Que no aguante su peso","D3","Persona real sentada y su peso dicho"),("bajo-o-levantarse","Que sea bajo y no se pueda levantar","D5","Levantarse completo, sin corte"),("confianza-tienda","Que la tienda o el video no sean de fiar","D97","Producto real, plazos y devolución claros"),("pesa-o-estorba","Que pese o estorbe","A4","Peso en báscula; no decir «ligero» sin prueba"),("asiento-chico-o-incomodo","Que el asiento sea chico o incómodo","A10","Decir que es para descansos cortos"),("verguenza","Que lo haga ver viejo","C114","Cerrado se ve como un bastón común")]
m="| Freno | Nº | Lo dicen así | Qué lo contesta |\n|---|---|---|---|\n"
for k,n,i,r in E:m+=f"| {n} | {len(g[k])} | {c(re.match(r'(.*)',i))} | {r} |\n"
t=t.replace('@@MIEDOS@@',m.strip());assert '@@' not in t and '{{' not in t
B="/home/user/Claude/entregas/baston-taburete/personas/deep-research/";import os;os.makedirs(B,exist_ok=True)
open(B+"informe.md",'w').write(t)
with open(B+"banco-de-frases.jsonl",'w') as f:
    for d in L:
        k={x:d[x] for x in('id','frase','trad','url','tipo','quien','pais','estrellas','no_compro','producto','fuerza','amplio','tema','fuerte') if d.get(x) not in(None,'')};f.write(json.dumps(k,ensure_ascii=False)+"\n")
print(R,{k:len(v) for k,v in g.items()})
for u in sorted(us|{e[2] for e in E}):print(c(re.match(r'(.*)',u)),'|',X[u].get('quien'),X[u].get('producto'),X[u]['url'][:60])
