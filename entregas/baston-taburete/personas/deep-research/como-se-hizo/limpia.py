import json,glob,re,sys,unicodedata,difflib,random
from collections import defaultdict,Counter
import importlib.util as I
D="/home/user/Claude/research_notes/Cliente del baston asiento Nitorelo/"
s=I.spec_from_file_location("f","/home/user/Claude/.claude/skills/deep-research-cliente/scripts/frases.py");F=I.module_from_spec(s);s.loader.exec_module(F)
G={ # temas amplios
"verguenza":"verguenza-viejo verguenza-publica verguenza-sentarse-calle miradas burla no-soy-discapacitado no-necesito-baston disimular-cansancio andador-orgullo enfermedad-joven",
"inestable-o-caida":"inestable miedo-caida","se-rompe-o-peso-maximo":"se-rompe peso-maximo dudas-peso-maximo",
"pesa-o-estorba":"pesa andador-estorba no-practico cargar-cosas dolor-muneca scooter silla-ruedas",
"bajo-o-levantarse":"bajo levantarse-del-asiento altura-ajustable","asiento-chico-o-incomodo":"asiento-pequeno asiento-incomodo sentarse-a-horcajadas a-horcajadas",
"no-aguanta-de-pie":"dolor-de-pie dolor-rodilla falta-de-aire trabajo-de-pie de-pie-conversando dolor-invisible museo agotado cansancio-notado operacion-cirugia",
"no-hay-donde-sentarse":"no-hay-donde-sentarse nadie-cede-asiento alquilar-asiento suelo esperas esperar-a-alguien",
"fila-tramite":"fila cita-medica fila-como-salida","viaje":"viaje","salidas":"evento-concierto procesion-misa compras-mercado transporte-publico",
"deja-de-salir":"deja-de-salir dejar-de-caminar","ser-estorbo":"ser-estorbo pedir-ayuda preocupar-familia",
"independencia":"independencia","terquedad":"terquedad tratar-como-nino","familia":"tiempo-juntos culpa-hijo tranquilidad-hijo devolver-lo-recibido hijo-lejos hermanos-gastos hija-buena",
"regalo":"regalo regalo-guardado no-gastes","apoyarse-en-algo":"apoyarse-carrito carrito-super apoyarse-pared apoyarse-en-cosas apoyarse-persona baston-improvisado",
"otra-ayuda":"silla-plegable andador-mejor andador-asiento asiento-convence","confianza-tienda":"desconfianza-tienda pago-al-recibir foto-no-coincide comprar-desde-lejos precio envio-pais video-ia ver-uso-real dificil-abrir gomas-se-gastan",
"para-mi-o-cualquier-edad":"para-uno-mismo para-cualquier-edad","aceptar":"aceptar-ayuda cambiar-nombre recomendacion-medico personalizar aspecto-bonito","preguntan-donde":"preguntan-donde lo-prueba-otro comparar-modelos","no-lo-usa":"no-lo-usa","necesidad":"necesidad-usuario necesidad-familiar trato-amable"}
M={t:k for k,v in G.items() for t in v.split()}
def n(x):return re.sub(r"\W+"," ",unicodedata.normalize("NFKD",x.lower()).encode("ascii","ignore").decode() or x).strip()
def carga():
    L=[]
    for f in sorted(glob.glob(D+"[A-F]*.jsonl")):
        for i,l in enumerate(open(f),1):
            d=json.loads(l);d["id"]=f.split("/")[-1][0]+str(i);d["n"]=n(d["frase"]);d["pag"]=F.pagina(d["url"]);d["amplio"]=M.get(d["tema"],"?"+d["tema"]);L.append(d)
    out=[];rep=[]
    for d in L:
        r=next((e for e in out if e["n"]==d["n"] or (min(len(e["n"]),len(d["n"]))>25 and (e["n"] in d["n"] or d["n"] in e["n"])) or (e["pag"]==d["pag"] and difflib.SequenceMatcher(None,e["n"],d["n"]).ratio()>.75)),None)
        (rep.append((d["id"],r["id"])) if r else out.append(d))
    return out,rep
def sat(L,k,b=5,run=3):
    g=defaultdict(set)
    for d in L:g[d["pag"]].add((d["fuerza"],d[k]))
    P=list(g);r=random.Random(7);C=defaultdict(list)
    for _ in range(200):
        r.shuffle(P);v=set().union(*[g[p] for p in P[:b]]);B=len(v)
        for i in range(b,len(P)-run+1,run):
            m=set().union(*[g[p] for p in P[i:i+run]])-v;v|=m;C[i+run].append(len(m)/B)
    k=max(C);return k,sum(C[k])/len(C[k])
if __name__=="__main__":
    L,rep=carga();print(len(L),"frases",len({d['pag'] for d in L}),"paginas; repetidas",rep)
    print("sin tema amplio",{d['tema'] for d in L if d['amplio'][0]=='?'})
    print("saturacion fina",sat(L,"tema"),"amplia",sat(L,"amplio"))
    for d in L:d["solo"]=d["amplio"]
    g=defaultdict(lambda:[set(),0,0])
    for d in L:x=g[(d["fuerza"],d["amplio"])];x[0].add(d["pag"]);x[1]+=1;x[2]+=d.get("fuerte") or 1
    for (f,t),(p,c,e) in sorted(g.items(),key=lambda z:-len(z[1][0]))[:50]:print(f"{len(p):3} pag {c:3} fr {e/c:.1f} {f} | {t}")
    # miedos segun el producto
    m=[d for d in L if d["fuerza"]=="miedo"]
    for pr,q in(("baston asiento",("mismo","parecido")),("baston/andador/silla",("alternativa",))):
        c=defaultdict(set)
        for d in m:
            if d.get("producto") in q:c[d["amplio"]].add(d["pag"])
        print(pr,[(k,len(v)) for k,v in sorted(c.items(),key=lambda x:-len(x[1]))][:12])
    print(Counter(d.get("quien") for d in L),sum(1 for d in L if not d.get("trad")),sum(1 for d in L if str(d.get("estrellas")) in "123" or d.get("no_compro")))
