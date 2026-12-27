"""Esfuerzo de rodillas (N m, las dos juntas) por equilibrio: fuerza del suelo por su distancia a la rodilla. Limite estimado a los 72-75 anos: 190."""
import json,sys,numpy as np
from scipy.ndimage import gaussian_filter1d as gf
D=json.load(open(sys.argv[1]));Q,M=sys.argv[2],float(sys.argv[3]);R=float(sys.argv[4]);g=lambda n:np.array([d[Q+' '+n][:3] for d in D]);U=np.array([np.sin(R),np.cos(R)])
hip=gf((g('thigh_l')+g('thigh_r'))/2,1.2,axis=0);ne=(g('upperarm_l')+g('upperarm_r'))/2;kn=(g('calf_l')+g('calf_r'))/2
c=gf(hip*.45+ne*.55,1.2,axis=0)*.68+gf(kn,1.2,axis=0)*.32;a=np.gradient(np.gradient(c,1/24,axis=0),1/24,axis=0);F=M*(9.81+a[:,1]);fx=M*(a[:,[0,2]]@U)
cop=(c[:,[0,2]]@U)-c[:,1]*fx/F;t=F*((kn[:,[0,2]]@U)-cop)-fx*kn[:,1];print(sys.argv[1],Q,'esfuerzo max %.0f N m en %.2f s'%(t[2:-2].max(),(t[2:-2].argmax()+2)/24),'peso max %.2f veces'%(F.max()/M/9.81))
