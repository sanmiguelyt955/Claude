import json,tempfile,os,subprocess,sys
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),"frases.py")
def corre(c,L):
    f=tempfile.NamedTemporaryFile("w",suffix=".jsonl",delete=False);f.write("\n".join(json.dumps(x) if isinstance(x,dict) else x for x in L));f.close()
    r=subprocess.run([sys.executable,"-I",S,c,f.name],capture_output=True,text=True);os.unlink(f.name);return r.returncode,r.stdout
def q(i,p=0,t="a",**k):return {"frase":f"frase real numero {i}","url":f"https://x.com/{p}","tipo":"foro","fuerza":"miedo","tema":t,**k}
r,o=corre("validar",[q(1),q(1),q(2,url="nada"),q(3,fuerza="rara"),"{roto"]);assert r==1 and "repetida" in o and "sin enlace" in o and "desconocida" in o and "no es JSON" in o
T=["reseña","foro","comentario","pregunta","estudio"]
r,o=corre("validar",[q(i,i%30,tipo=T[i%5],estrellas=2 if i<50 else None) for i in range(210)]);assert r==0,o
assert corre("saturacion",[q(i,i) for i in range(30)])[0]==0           # siempre el mismo tema
assert corre("saturacion",[q(i,i,t=str(i)) for i in range(30)])[0]==1  # siempre tema nuevo
r,o=corre("contar",[q(1,1),q(2,1),q(3,2)]);assert "2 fuentes   3 frases" in o,o
import importlib.util as I
m=I.spec_from_file_location("f",S);f=I.module_from_spec(m);m.loader.exec_module(f)
assert f.pagina("https://www.youtube.com/watch?v=AAA&t=3")==f.pagina("https://youtu.be/AAA?si=x")!=f.pagina("https://youtube.com/watch?v=BBB")
assert f.pagina("https://www.amazon.es/dp/X/?ref=a#r")=="amazon.es/dp/X"
print("7 pruebas bien")
