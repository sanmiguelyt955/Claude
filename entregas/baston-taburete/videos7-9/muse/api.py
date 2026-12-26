import json,urllib.request,subprocess,re,sys,time,os
W='https://apimart-mcp.sanmiguelyt955.workers.dev/'
def usar(n,a):
    r=urllib.request.Request(W,json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":n,"arguments":a}}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    return json.load(urllib.request.urlopen(r,timeout=90))['result']['content'][0]['text']
def subir(f):
    e=json.loads(usar('preparar_subida',{}))['enlace'];t='video/mp4' if f.endswith('mp4') else 'image/png'
    return json.loads(subprocess.run(['curl','-s','-T',f,'-H','content-type: '+t,e],capture_output=True,text=True).stdout)['url']
def esperar(tid,out,tope=900):
    t0=time.time()
    while time.time()-t0<tope:
        t=usar('consultar_generacion',{'task_id':tid})
        u=re.findall(r'https://[^\s"\'\)\]]+\.(?:png|jpg|jpeg|webp|mp4)[^\s"\'\)\]]*',t)
        if u:
            subprocess.run(['curl','-s','-L','-o',out,u[-1]],check=True);return True
        if re.search(r'fail|fall[oó]|error',t,re.I):print(out,'FALLO',t[:600]);return False
        time.sleep(15)
    print(out,'sin terminar',tid);return False
