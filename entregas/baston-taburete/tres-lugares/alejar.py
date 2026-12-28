"""Aleja el plano (escala .95, anclado abajo) y rellena estirando solo los bordes: hueco arriba para una linea de texto.
Uso: python3 alejar.py entrada.mp4 salida.mp4   (la cabeza debe quedar por debajo de K pixeles del original)"""
import sys,subprocess,numpy as np,cv2
E,O=sys.argv[1:3];c=cv2.VideoCapture(E);W,H=int(c.get(3)),int(c.get(4));fps=c.get(5);S=.95;K=76;B=95
def borde(n,k,ini,fin):
    # salida -> origen: tramo central a escala S, bordes estirados con pendiente continua
    x=np.arange(n,dtype=np.float64)
    if ini and not fin:
        a=n-(n-k)*S;m=n-(n-x)/S;z=x<a;u=x[z]/a;p=a/S/k   # hermite: m(0)=0, m(1)=k, pendiente final p
        q=.8;u2,u3=u*u,u**3
        m[z]=k*((u3-2*u2+u)*q+(-2*u3+3*u2)+(u3-u2)*p);m=np.maximum.accumulate(m);return m
    a=(n-(n-2*k)*S)/2;m=n/2+(x-n/2)/S
    z=x<a;m[z]=x[z]*k/a;z=x>n-a;m[z]=n-(n-x[z])*k/a;return m
my=borde(H,K,True,False).astype(np.float32);mx=borde(W,B,True,True).astype(np.float32)
MX,MY=np.meshgrid(mx,my)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-i',E,'-map','0:v','-map','1:a','-c:v','libx264','-crf','12','-preset','veryfast','-pix_fmt','yuv420p','-c:a','copy',O],stdin=subprocess.PIPE)
while True:
    ok,f=c.read()
    if not ok:break
    p.stdin.write(cv2.remap(f,MX,MY,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).tobytes())
p.stdin.close();p.wait()
