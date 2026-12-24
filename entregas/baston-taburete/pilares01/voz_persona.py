"""Coloca el grito de la escena 1 justo cuando el hijo abre la boca. Uso: voz_persona.py <toma-persona> <persona unida> <salida> [segundo del grito en el video final]"""
import subprocess,sys,numpy as np
TOMA,UNI,OUT=sys.argv[1:4];T=float(sys.argv[4]) if len(sys.argv)>4 else .57
SR=48000;INI=.45;L1=2.25
def lee(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def f(x,a,b):
    n,m=int(a*SR),int(b*SR);x=x.copy();x[:n]*=np.linspace(0,1,n)[:,None];x[-m:]*=np.linspace(1,0,m)[:,None];return x
t,u=lee(TOMA),lee(UNI);s=lambda a,b:t[int(a*SR):int(b*SR)]
N=int(L1*SR);e=np.zeros((N,2),np.float32)
amb=s(.1,.7);amb=np.concatenate([amb,amb[::-1]]*3)[:N];e+=amb
b=f(s(INI,1.74),.01,.15);e[:len(b)]+=b
ONSET=1.79;v=f(s(ONSET-.03,2.85),.015,.08);i=int((T-.03)*SR);v=v[:N-i];e[i:i+len(v)]+=v
u[:N]=e
subprocess.run(['ffmpeg','-v','error','-y','-i',UNI,'-f','f32le','-ar',str(SR),'-ac','2','-i','-','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest',OUT],input=u.tobytes(),check=True)
