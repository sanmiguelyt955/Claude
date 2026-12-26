import json,sys,numpy as np
r=json.load(open(sys.argv[1]));t=np.array([x['t'] for x in r]);q=lambda n:np.degrees([x['q'][n] for x in r]);p=np.array([x['pel'] for x in r]);cx=np.array([x['caja'][0] for x in r]);cz=np.array([x['caja'][2] for x in r])
w=np.array([x['caja'][3:] for x in r]);inc=np.degrees(2*np.arctan2(w[:,2],w[:,0]))
for i in range(0,len(t),7):print(f"{t[i]:.2f} cadera {p[i]:.2f} caja x {cx[i]:.2f} giro {inc[i]:.0f} tronco {np.degrees(r[i]['q']['rp']+r[i]['q']['lum']):.0f} rod {q('rod_d')[i]:.0f} hom {q('hom_d')[i]:.0f}/{q('hom_i')[i]:.0f} codo {q('cod_d')[i]:.0f} mano {r[i]['mano']:.2f}")
v=np.gradient(p,t);print('cadera baja max',v.min().round(2),'sube max',v.max().round(2),'mano max',max(x['mano'] for x in r))
