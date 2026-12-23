"""Hace creible la caida: menos cuadros en el tramo lento, salto de camara y golpe grave. Uso: python3 acelerar_caida.py toma1-13s.mp4 toma1-caida.mp4"""
import subprocess as sp, sys, numpy as np
a, b = sys.argv[1:3]; W, H, F, R = 720, 1280, 24, 48000
v = np.frombuffer(sp.run(["ffmpeg","-v","error","-i",a,"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True,check=True).stdout,"u1").reshape(-1,H,W,3)
s = np.frombuffer(sp.run(["ffmpeg","-v","error","-i",a,"-f","f32le","-ac","2","-ar",str(R),"-"],capture_output=True,check=True).stdout,"f4").reshape(-1,2)
idx = [0,2,3,5,6,8,9,11,12,14,15,17] + [18,20,22,24,27,30,33] + list(range(36,len(v)))   # original: 0-35 = 1,5 s; ahora 0,79 s
salto = {15:9, 16:-7, 17:4, 18:-2}   # al tocar el suelo
p = sp.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(F),"-i","-","-c:v","libx264","-crf","10","-pix_fmt","yuv420p",b+".v.mp4"],stdin=sp.PIPE)
for n,i in enumerate(idx):
    q = v[i]
    if n in salto:
        d = salto[n]; q = np.roll(q,d,0).copy()
        if d>0: q[:d]=q[d]
        else: q[d:]=q[d-1]
    p.stdin.write(q.tobytes())
p.stdin.close(); p.wait()
t = lambda x:int(x*R); voz = 19/F                                   # el cuadro 36 (1,5 s) cae aqui
ini, cru, res = s[:t(.52)], s[t(.76):t(.76+voz-.52)], s[t(1.5):]
o = np.concatenate([ini,cru,res]).copy(); k=t(.01)
for c in (len(ini),len(ini)+len(cru)):                               # union sin chasquidos
    o[c-k:c]*=np.linspace(1,.3,k)[:,None]; o[c:c+k]*=np.linspace(.3,1,k)[:,None]
x = np.arange(t(.22))/R; g = .45*np.sin(2*np.pi*(75*x-90*x*x))*np.exp(-x*16)*np.minimum(x*400,1); c=t(15/F); o[c:c+len(g)]+=g[:,None]
sp.run(["ffmpeg","-v","error","-y","-i",b+".v.mp4","-f","f32le","-ac","2","-ar",str(R),"-i","-","-c:v","copy","-c:a","aac","-b:a","256k",b],input=np.clip(o,-1,1).astype("f4").tobytes(),check=True)
sp.run(["rm",b+".v.mp4"]); print(len(idx),"cuadros; se quitaron",(len(v)-len(idx))/F,"s")
