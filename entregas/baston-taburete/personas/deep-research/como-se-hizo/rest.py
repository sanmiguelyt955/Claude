import sys,json,os,re,subprocess,html,glob
sys.path.insert(0,'.');import limpia as Z
from concurrent.futures import ThreadPoolExecutor as T
L,_=Z.carga();no=set(json.load(open('no.json')));R=[d for d in L if d['id'] in no]
def txt(b):
    if b[:4]==b'%PDF':return subprocess.run(['pdftotext','-','-'],input=b,capture_output=True).stdout.decode('utf8','ignore')
    return re.sub(r'<[^>]+>',' ',html.unescape(b.decode('utf8','ignore')))
def baja(u):
    r=subprocess.run(['curl','-sL','-m','30','--compressed','-A','Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140 Safari/537.36',u.split('#')[0]],capture_output=True).stdout
    return Z.n(txt(r))
us=sorted({d['url'] for d in R})
with T(8) as e:P=dict(zip(us,e.map(baja,us)))
# paginas que los investigadores dejaron guardadas en esta sesion (solo html/txt/pdf, no sus jsonl)
fs=[f for f in subprocess.run("find /tmp/claude-0 -type f -newermt '2026-12-28 21:50' -size +3k \( -name '*.html' -o -name '*.htm' -o -name '*.txt' -o -name '*.pdf' -o -name '*.md' \)",shell=True,capture_output=True,text=True).stdout.split('\n') if f and '/dr/' not in f and 'frases.txt' not in f]
print(len(fs),'paginas guardadas');G=" ".join(Z.n(txt(open(f,'rb').read())) for f in fs)
ok1=ok2=0;q=[]
for d in R:
    tr=[x for x in (Z.n(y) for y in re.split(r'…|\[[^\]]*\]|\.\.\.|\. \. \.|\(sic\)',d['frase'])) if len(x)>3] or [d['n'] or 'zzzz']
    if all(x in P[d['url']] for x in tr):ok1+=1
    elif all(x in G for x in tr):ok2+=1
    else:q.append(d)
print('en la pagina abierta por mi',ok1,'en la copia guardada',ok2,'sin confirmar',len(q))
for d in q:print(d['id'],len(P[d['url']]),d['url'][:80],'|',d['frase'][:70])
json.dump([d['id'] for d in q],open('q.json','w'))
