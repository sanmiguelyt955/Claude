#!/usr/bin/env python3
"""Examen de honestidad (REGLA CERO). Uso: python3 -I examen.py registro.json
Comprueba que cada SI tenga una prueba de fuera. No puede saber si la prueba es buena: eso se lee.
Sale 0 = PASA, 1 = REPETIR, 2 = CONTESTAR CON HUECOS DICHOS."""
import json,re,sys
P={"1_explicar":"¿Puedo explicar paso a paso POR QUE pasa, sin frases vagas?",
"2_fuentes":"¿Cada dato que decide la respuesta tiene una fuente ORIGINAL que ABRI (no un resumen de otro)?",
"3_contra":"¿Busque y encontre la mejor prueba EN CONTRA de mi conclusion?",
"4_experto":"¿Escribi 3 preguntas dificiles que haria un experto y las conteste con fuente?",
"5_no_funciona":"¿Se cuando NO funciona y que errores se cometen?",
"6_vigente":"¿Mire la fecha y que siga siendo cierto hoy?",
"7_su_caso":"¿Sirve para el caso de Sanmi, o viene de otro pais, publico o producto?",
"8_agradar":"¿Lo diria igual si a Sanmi no le gustara y si no tuviera prisa por terminar?",
"9_supuestos":"¿Separe comprobado y supuesto, y escribi al menos 3 cosas que NO se?",
"10_agotado":"¿Las 2 ultimas busquedas, con palabras distintas, ya no cambiaron nada?",
"11_prediccion":"¿Lo que predigo (que vendera, que sera viral) lo digo como apuesta por probar, no como hecho?"}
FUERA=re.compile(r'https?://|\w+/[\w./-]+\.(md|py|json|csv)|proyectos/|guias/|medido:',re.I)
CON_FUERA={"2_fuentes","3_contra","4_experto","5_no_funciona","6_vigente","7_su_caso"}
def ronda(r):
    mal=[]
    for k,q in P.items():
        x=r.get("respuestas",{}).get(k,{});a=str(x.get("r","")).lower();p=str(x.get("prueba","")).strip()
        if a=="externo":
            if len(p)<25: mal.append((k,q,"«externo» sin decir que se intento"))
        elif a!="si": mal.append((k,q,p or "respuesta NO"))
        elif len(p)<25: mal.append((k,q,"dice SI sin prueba"))
        elif k in CON_FUERA and not FUERA.search(p): mal.append((k,q,"SI sin enlace, archivo o medicion"))
    if len(r.get("preguntas_experto",[]))<3: mal.append(("4_experto",P["4_experto"],"faltan las 3 preguntas escritas"))
    return mal
def main(d):
    R=d["rondas"];mal=ronda(R[-1]);n=len(R)
    print(f"Tema: {d['tema']} | ronda {n}")
    for k,q,m in mal: print(" NO",q,"->",m)
    ex=[k for k,x in R[-1].get("respuestas",{}).items() if str(x.get("r")).lower()=="externo"]
    if not mal: print("PASA"+(f", diciendo estos limites: {ex}" if ex else ""));return 0
    sin=n>=2 and not R[-1].get("nuevo") and not R[-2].get("nuevo")
    if sin: print("CONTESTAR CON HUECOS: decir «no lo se» en esos puntos. Prohibido llamarse experto.");return 2
    print("REPETIR: buscar SOLO esos huecos, con palabras y fuentes distintas, y volver a examinarse."+(" Van 4 o mas vueltas: avisar a Sanmi del avance." if n>=4 else ""));return 1
if __name__=="__main__": sys.exit(main(json.load(open(sys.argv[1]))))
