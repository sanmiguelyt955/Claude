import copy,io,contextlib,importlib.util,pathlib
s=importlib.util.spec_from_file_location("e",pathlib.Path(__file__).with_name("examen.py"));e=importlib.util.module_from_spec(s);s.loader.exec_module(e)
ok={"nuevo":"x","preguntas_experto":["a","b","c"],"respuestas":{k:{"r":"si","prueba":"visto en https://ejemplo.org/estudio"} for k in e.P}}
def run(*r):
    with contextlib.redirect_stdout(io.StringIO()): return e.main({"tema":"t","rondas":list(r)})
no=copy.deepcopy(ok);no["respuestas"]["3_contra"]={"r":"no","prueba":""}
sinp=copy.deepcopy(ok);sinp["respuestas"]["2_fuentes"]["prueba"]="estoy completamente seguro de esto"
ext=copy.deepcopy(ok);ext["respuestas"]["2_fuentes"]={"r":"externo","prueba":"de pago; busque version libre en OpenAlex y no hay"}
seco=copy.deepcopy(no);seco["nuevo"]=""
assert run(ok)==0 and run(no)==1 and run(sinp)==1 and run(ext)==0
assert run(no,ok)==0 and run(seco,seco)==2 and run(no,no,no,no,no)==1 and run({"respuestas":{}})==1
print("8 pruebas bien")
