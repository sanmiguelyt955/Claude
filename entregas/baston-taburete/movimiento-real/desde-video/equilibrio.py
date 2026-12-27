"""Centro de presion necesario para no caerse (z adelante). Suela: talon -.07 a punta +.18 respecto al tobillo. de Leva 1996."""
import json,sys,numpy as np
from scipy.ndimage import gaussian_filter1d as gf
D=json.load(open(sys.argv[1]));Q=sys.argv[2] if len(sys.argv)>2 else 'A';g=lambda n:np.array([d[Q+' '+n][:3] for d in D]);m=0;c=0
def add(p,w):
    global m,c;m+=w;c=c+w*p
neck=(g('upperarm_l')+g('upperarm_r'))/2;hip=(g('thigh_l')+g('thigh_r'))/2
add(g('head')+[0,.05,.03],6.94);add(hip*.45+neck*.55+[0,0,.02],43.46)
for s in 'lr':
    S,E,W=g('upperarm_'+s),g('lowerarm_'+s),g('hand_'+s);H,K,F=g('thigh_'+s),g('calf_'+s),g('foot_'+s)
    add(S+(E-S)*.577,2.71);add(E+(W-E)*.457,1.62);add(W+(W-E)*.25,.61);add(H+(K-H)*.41,14.16);add(K+(F-K)*.446,4.33);add(F+[0,-.04,.06],1.37)
c=c/m;a=gf(c,1.2,axis=0);ac=np.gradient(np.gradient(a,1/24,axis=0),1/24,axis=0)
ROT=float(sys.argv[3]) if len(sys.argv)>3 else 0.;U=np.array([np.sin(ROT),np.cos(ROT)]);LA=np.array([np.cos(ROT),-np.sin(ROT)]);fp=(g('foot_l')+g('foot_r'))/2;P2=(a-a[:,1:2]*ac/(9.81+ac[:,1:2])-fp)[:,[0,2]];cop=P2@U;lat=P2@LA;an=abs(((g('foot_l')-g('foot_r'))[:,[0,2]]@LA)).mean()/2+.045;st=((c-fp)[:,[0,2]])@U
if '-r' in sys.argv:
    print(sys.argv[1],Q,'presion %.0f..%.0f cm (vale -7..18) lado %.0f..%.0f (vale +-%.0f) fuera en seg:'%(cop[1:-1].min()*100,cop[1:-1].max()*100,lat[1:-1].min()*100,lat[1:-1].max()*100,an*100),[round(i/24,2) for i in range(1,len(D)-1) if not(-.07<cop[i]<.18 and abs(lat[i])<an)])
else:
  for i in range(0,len(D),2):print(f'{i/24:.2f}s cadera y {hip[i,1]:.2f} z {hip[i,2]:.2f} | peso z {st[i]*100:+.0f} cm | presion {cop[i]*100:+.0f} cm',' FUERA' if not -.07<cop[i]<.18 else '')
