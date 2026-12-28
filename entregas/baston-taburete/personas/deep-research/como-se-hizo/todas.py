import sys,json,glob,re,os
sys.path.insert(0,'.');import limpia as Z
L,_=Z.carga();T="/tmp/claude-0/-home-user-Claude/01af63ff-cbea-5d7e-a056-c957b0d6b7d1/tasks/"
IDS="a8dbe1fd7b2766ed8 aa8dd7ff044625a6c a6b129e4c32397c9e a85b24059c868b305 aedaa0bc7b1f47e92 a0bd1527c95553038".split()
txt=[]
def rec(o,nombre):
    if isinstance(o,str):txt.append(o)
    elif isinstance(o,list):[rec(x,nombre) for x in o]
    elif isinstance(o,dict):[rec(x,nombre) for x in o.values()]
nom={}
for i in IDS:
    for l in open(T+i+".output",errors='ignore'):
        try:d=json.loads(l)
        except:continue
        c=(d.get('message') or {}).get('content')
        if not isinstance(c,list):continue
        for b in c:
            if b.get('type')=='tool_use':nom[b['id']]=b['name']
            # solo resultados de herramientas de internet: Bash puede imprimir lo que escribio el propio agente
            if b.get('type')=='tool_result' and re.match(r'mcp__|Web',nom.get(b['tool_use_id'],'')):rec(b['content'],0)
from collections import Counter
base=" ".join(txt)
# resultados largos guardados en archivo
arch=set(re.findall(r'(/root/\.claude/projects/\S+?/tool-results/[\w.\-]+)',base))
for f in arch:
    if os.path.exists(f):base+=" "+open(f,errors='ignore').read()
print(len(arch),'archivos',len(base)//1000,'KB')
base=base.replace('\\n',' ').replace('\\"','"');base=re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m[1],16)),base)
import html;B=Z.n(re.sub(r'<[^>]+>',' ',html.unescape(base)));B2=Z.n(re.sub(r'\]\([^)]*\)',' ',html.unescape(base)))
no=[]
for d in L:
    tr=[x for x in (Z.n(y) for y in re.split(r'…|\[[^\]]*\]|\.\.\.|\(sic\)',d['frase'])) if len(x)>3]
    if not(tr and all(x in B or x in B2 for x in tr)):no.append(d)
print('confirmadas',len(L)-len(no),'de',len(L));print(Counter(d['id'][0] for d in no))
json.dump([d['id'] for d in no],open('no.json','w'))
for d in no:print(d['id'],d['tipo'],d['url'][:70],'|',d['frase'][:110])
