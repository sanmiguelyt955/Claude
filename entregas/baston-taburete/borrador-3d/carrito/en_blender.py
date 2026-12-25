"""«El carrito» en Blender: mismo movimiento (datos.json), cuerpo y ropa de una pieza, luz de cielo y naranja con la fisica de Bullet.
python en_blender.py datos.json salida ini fin [paso] [muestras]"""
import sys,os,json,time
A=os.path.dirname(os.path.abspath(__file__));dat,out,a0,a1=sys.argv[1:5];PASO=int(sys.argv[5]) if len(sys.argv)>5 else 1;MU=int(sys.argv[6]) if len(sys.argv)>6 else 10
sys.argv=['modelo.py',dat,out];sys.path.insert(0,os.path.dirname(A));import modelo as B
from modelo import *
import random;from mathutils import Euler
random.seed(4);D0=json.load(open(dat));Q=D0['cuadros'];GI=rad(-34)
hexa=lambda h:tuple((int(h[i:i+2],16)/255)**2.2 for i in (1,3,5))
def mr(n,h,ro=.9,esc=0,var=.12):   # color con grano fino, para que nada sea plano
    m=mat(n,hexa(h),0,ro)
    if esc:
        N=m.node_tree.nodes;K=m.node_tree.links;ns=N.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=esc;ns.inputs['Detail'].default_value=6;tc=N.new('ShaderNodeTexCoord');K.new(tc.outputs['Object'],ns.inputs['Vector'])
        r=N.new('ShaderNodeValToRGB');c=np.array(hexa(h));r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=(*(c*(1-var*2)),1);r.color_ramp.elements[1].color=(*np.minimum(1,c*(1+var)),1)
        K.new(ns.outputs['Fac'],r.inputs[0]);b=N['Principled BSDF'];K.new(r.outputs[0],b.inputs['Base Color']);bu=N.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.25;bu.inputs['Distance'].default_value=.01;K.new(ns.outputs['Fac'],bu.inputs['Height']);K.new(bu.outputs[0],b.inputs['Normal'])
    return m
raiz=bpy.data.objects.new('lugar',None);sc.collection.objects.link(raiz);raiz.rotation_euler=(0,0,GI)
def pon(me,p=(0,0,0),r=(0,0,0),padre=raiz):
    o=bpy.data.objects.new(me.name,me);sc.collection.objects.link(o);o.location=p;o.rotation_euler=r;o.parent=padre;return o
def cj(w,d,h,x,y,z,m,padre=raiz,bis=.006):
    me=bpy.data.meshes.new('b');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    if bis:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bis,min(w,d,h)*.3),segments=2,affect='EDGES')
    bm.to_mesh(me);bm.free();me.materials.append(m);return pon(me,(x,y,z+h/2),padre=padre)
# lugar: mismas medidas que en Three.js
PIS=mr('piso','#a8a49b',.95,9,.10);FA=mr('fachada','#d9b98a',.95,5,.07);ZO=mr('zocalo','#8c5a44',.95,7);MAR=mr('marco','#efe9dd',.8);VI=mr('vidrio','#39464b',.15);RE=mr('reja','#2d2b2a',.5);PU=mr('puerta','#6b7f73',.6);JU=mr('junta','#6f6b63',1)
cj(14,8,.2,0,-.6,-.2,PIS,bis=0);cj(14,.3,4.2,0,3.45,0,FA,bis=0);cj(14,.34,.75,0,3.43,0,ZO)
for x in np.arange(-6,7,1.0):cj(.012,8,.002,x+.15,-.6,0,JU,bis=0)
for y in np.arange(-3.5,3.4,1.0):cj(14,.012,.002,0,y,0,JU,bis=0)
cj(1.5,.36,1.25,-1.35,3.42,1.15,MAR);cj(1.36,.38,1.11,-1.35,3.42,1.22,VI)
for q in range(7):cj(.022,.02,1.2,-1.98+q*.21,3.21,1.17,RE,bis=0)
cj(1.25,.36,2.2,1.55,3.42,0,MAR);cj(1.08,.38,2.08,1.55,3.42,0,PU)
for q in range(13):cj(1.08,.012,.012,1.55,3.225,.1+q*.155,RE,bis=0)
t_=cj(1.7,.8,.04,1.55,2.95,2.40,mr('toldo','#4F6F8A'));t_.rotation_euler=(.35,0,0)
HO=[mr('h1','#a9824f'),mr('h2','#8b6a42')]
for q in range(24):
    me=bpy.data.meshes.new('hoja');n=8;pts=[(.028*cos(2*np.pi*k/n)*(1+.5*(k==0)),.016*sin(2*np.pi*k/n),.004*cos(4*np.pi*k/n)) for k in range(n)];me.from_pydata(pts,[],[list(range(n))]);me.materials.append(HO[q%2]);pon(me,(-1.5+random.random()*3.6,-.7+random.random()*3.6,.008),(random.random()*.3,random.random()*.3,random.random()*6))
# carrito del mandado
car=bpy.data.objects.new('carrito',None);sc.collection.objects.link(car);car.parent=raiz;BO=mr('bolso','#5b7a5a',.95,60,.10);ME=mat('metal',(.5,.51,.53),1,.35);NE=mr('negro','#1c1c1c',.6);rued=[]
def c2(*a,m):return cj(*a[:5],a[5]-a[2]/2,m,car)
for y in (-.17,.17):c2(.30,.018,.62,.10,y,.45,m=BO)
for x in (-.05,.25):c2(.018,.34,.62,x,0,.45,m=BO)
c2(.30,.34,.02,.10,0,.15,m=BO)
for y in (-.16,.16):c2(.02,.02,.80,-.07,y,.50,m=ME);c2(.13,.02,.02,-.135,y,.90,m=ME);c2(.02,.02,.04,-.20,y,.915,m=ME)
pon(malla('barra',[((0,y,0),(.016,0,0),(0,0,.016)) for y in (-.2,.2)],NE),(-.2,0,.93),padre=car)
for x in (-.02,.22):
    for y in (-.15,.15):
        r_=pon(malla('rueda',[((0,yy,0),(rr,0,0),(0,0,rr)) for yy,rr in ((-.016,.05),(-.012,.06),(.012,.06),(.016,.05))],NE),(x,y,.06),padre=car);cj(.085,.036,.013,0,0,-.0065,ME,r_,0);rued.append(r_)
# naranja: Bullet. Va en el bolso hasta el tiron y despues la mueve solo la fisica
NA=mr('naranja','#e08a1e',.5,90,.08);bpy.ops.mesh.primitive_uv_sphere_add(radius=.038,segments=24,ring_count=16);nar=bpy.context.object;nar.data.materials.append(NA)
for p in nar.data.polygons:p.use_smooth=True
def naranja():
    F0=48;sc.render.fps=24;bpy.ops.rigidbody.world_add();w=sc.rigidbody_world;w.substeps_per_frame=20;w.solver_iterations=20;w.point_cache.frame_end=90
    def cu_(o,tipo,forma,**k):
        bpy.context.view_layer.objects.active=o;bpy.ops.rigidbody.object_add();b=o.rigid_body;b.type=tipo;b.collision_shape=forma
        for q,v in k.items():setattr(b,q,v)
    bpy.ops.mesh.primitive_cube_add(size=1);s=bpy.context.object;s.scale=(12,12,.2);s.location=(0,0,-.1);cu_(s,'PASSIVE','BOX',restitution=.55,friction=.7)
    cu_(nar,'ACTIVE','SPHERE',mass=.2,restitution=.7,friction=.6,linear_damping=.05,angular_damping=.25,kinematic=True);x0=Q[F0]['caj']['x']+.12
    for f,x,z in ((F0-2,x0-2*1.0/24,.80-2*1.1/24),(F0,x0,.80)):nar.location=(x,.22-.16*(f-F0+2)/24,z);nar.keyframe_insert('location',frame=f)
    for fc in B.curvas(nar) if hasattr(B,'curvas') else []:pass
    nar.rigid_body.kinematic=True;nar.rigid_body.keyframe_insert('kinematic',frame=F0);nar.rigid_body.kinematic=False;nar.rigid_body.keyframe_insert('kinematic',frame=F0+1)
    L=[]
    for f in range(1,91):sc.frame_set(f);L.append(np.array(nar.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world))
    nar.animation_data_clear();bpy.ops.rigidbody.world_remove();bpy.data.objects.remove(s);return L
NAR=naranja()
print('naranja Bullet (x,z):',' '.join(f"{NAR[f-1][0,3]:.2f},{NAR[f-1][2,3]:.2f}" for f in range(46,88,4)))
nar.parent=raiz
# personas: cada prenda es una sola pieza (se funden los volumenes y se suavizan)
ROPA=[dict(piel='#c08f6d',arr='#74405a',sue='#e6dccb',pan='#4c4d52',zap='#3a2c26',pelo='#b9b6b2',mono=1,k=.93),dict(piel='#a87a58',arr='#59636b',sue='#59636b',pan='#3b3a38',zap='#201f1f',pelo='#2a2320',k=1),dict(piel='#c79a78',arr='#8a9a86',sue='#8a9a86',pan='#6b5a4b',zap='#2b2523',pelo='#5b3d2a',largo=1,k=.95),dict(piel='#9a6d4c',arr='#a9a39a',sue='#a9a39a',pan='#2f3a4a',zap='#262424',pelo='#6f6c69',k=1)]
ESF=np.linspace(0,np.pi/2,6)
def caps(L):
    bm=bmesh.new();seg=14
    for a,b,ra,rb in L:
        a=np.array(a,float);b=np.array(b,float);d=b-a;n=np.linalg.norm(d);d=d/n if n>1e-5 else Z;u=np.cross(d,[.3,.9,.1]);u/=np.linalg.norm(u);v=np.cross(d,u);an=[]
        for c,r in [(a-d*ra*cos(q),max(ra*sin(q),.0008)) for q in ESF]+[(b+d*rb*sin(q),max(rb*cos(q),.0008)) for q in ESF]:an.append([bm.verts.new(c+(u*cos(2*np.pi*k/seg)+v*sin(2*np.pi*k/seg))*r) for k in range(seg)])
        for p,q in zip(an,an[1:]):
            for k in range(seg):bm.faces.new((p[k],p[(k+1)%seg],q[(k+1)%seg],q[k]))
        bm.faces.new(an[0][::-1]);bm.faces.new(an[-1])
    return bm
PR={}
def prenda(cl,L,m,vox,ite):
    if cl not in PR:
        me=bpy.data.meshes.new(cl);o=pon(me,padre=None);me.materials.append(m);r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=ite;PR[cl]=o
    bm=caps(L);bm.to_mesh(PR[cl].data);bm.free()
MT=[{k:mr(f'{k}{i}',c[k],.95 if k in('arr','pan','sue') else .6,(130 if k in ('arr','pan','sue') else 0),.10) for k in ('piel','arr','sue','pan','zap','pelo')} for i,c in enumerate(ROPA)]
def persona(i,p):
    c=ROPA[i];k=c['k'];m=MT[i];J={a:np.array(b) for a,b in p['J'].items()};un=lambda v:v/np.linalg.norm(v);de=dict(d=np.array(p['dedos'][0]),i=np.array(p['dedos'][1]))
    lado=un(J['hom_d']-J['hom_i']);tr=un(J['pecho']-J['hip']);fr=np.cross(tr,lado);cara=un(J['nariz']-J['cabeza']);up=un(J['cabeza']-J['cuello']);oj=np.cross(up,cara);vx=.013 if i==0 else .02
    A_,P_,S_,Z_=[],[],[],[];w=lambda a,*l:a+sum(e*q for e,q in l)
    for s,sg in (('d',1),('i',-1)):
        P_+=[(J['cad_'+s],J['rod_'+s],.088*k,.060*k),(J['rod_'+s],mix_(J['rod_'+s],J['tob_'+s],.35),.058*k,.060*k),(mix_(J['rod_'+s],J['tob_'+s],.35),J['tob_'+s],.060*k,.050*k)]
        z=J['pie_'+s]-J['tob_'+s];Z_+=[(J['tob_'+s]-Z*.02,J['tob_'+s]*[1,1,0]+Z*.04,.042,.042),(J['tob_'+s]*[1,1,0]+Z*.036,J['pie_'+s],.040,.036)]
        A_+=[(J['hom_'+s],J['codo_'+s],.060*k,.046*k),(J['codo_'+s],mix_(J['codo_'+s],J['mun_'+s],.95),.047*k,.036*k)]
        f=un(de[s]-J['mun_'+s]);pu=np.cross(f,Z);pu=un(pu) if np.linalg.norm(pu)>.1 else lado
        S_+=[(mix_(J['codo_'+s],J['mun_'+s],.85),J['mun_'+s],.026*k,.024*k),(J['mun_'+s],de[s],.026*k,.022*k)]+[(de[s]+pu*h,de[s]+pu*h+f*.030-Z*.012,.0095,.0085) for h in (-.018,-.006,.006,.018)]+[(J['mun_'+s]+f*.02,J['mun_'+s]+f*.045+pu*sg*.030,.011,.009)]
    P_+=[(J['cad_d'],J['cad_i'],.098*k,.098*k),(w(J['hip'],(fr,-.035)),w(J['hip'],(tr,.08)),.10*k,.105*k)]
    A_+=[(w(J['hip'],(lado,.045),(tr,-.01),(fr,-.012)),w(J['pecho'],(lado,.05),(tr,-.06)),.132*k,.110*k),(w(J['hip'],(lado,-.045),(tr,-.01),(fr,-.012)),w(J['pecho'],(lado,-.05),(tr,-.06)),.132*k,.110*k),(w(J['hom_d'],(lado,-.03)),w(J['hom_i'],(lado,.03)),.068*k,.068*k),(w(J['pecho'],(fr,-.02),(tr,-.08)),w(J['cuello'],(tr,-.03)),.095*k,.062*k)]
    h=J['cabeza'];S_+=[(J['pecho'],w(h,(up,-.03)),.052*k,.050*k),(w(h,(up,.030),(cara,-.012)),w(h,(up,-.018),(cara,.012)),.088,.078),(w(h,(up,-.055),(cara,.035)),w(h,(up,-.062),(cara,.052)),.046,.034),(w(h,(cara,.088),(up,.008)),w(h,(cara,.104),(up,-.018)),.010,.014)]+[(w(h,(oj,q*.086),(up,.0),(cara,-.005)),w(h,(oj,q*.090),(up,-.03),(cara,-.002)),.013,.011) for q in (1,-1)]
    H_=[(w(h,(cara,-.030),(up,.010)),w(h,(cara,-.018),(up,.055)),.092,.092),(w(h,(cara,.030),(up,.080)),w(h,(cara,-.05),(up,.075)),.045,.06)]
    if c.get('mono'):H_+=[(w(h,(cara,-.112),(up,.050)),w(h,(cara,-.130),(up,.045)),.044,.040)]
    if c.get('largo'):H_+=[(w(h,(cara,-.055),(up,-.01)),w(h,(cara,-.09),(up,-.19)),.075,.05)]
    prenda(f'pan{i}',P_,m['pan'],vx,6);prenda(f'arr{i}',A_,m['arr'],vx,6);prenda(f'piel{i}',S_,m['piel'],.0065 if i==0 else .012,3);prenda(f'zap{i}',Z_,m['zap'],.010,4);prenda(f'pelo{i}',H_,m['pelo'],.011,3)
    if i==0:prenda('sue0',[(w(J['hip'],(tr,.10),(fr,.052)),w(J['pecho'],(tr,.0),(fr,.030)),.074*k,.066*k)],m['sue'],vx,4)
mix_=lambda a,b,u:a*(1-u)+b*u
# luz de dia nublado: cielo + sol suave
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.80,.88,1,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.75
l=bpy.data.lights.new('sol','SUN');l.energy=2.4;l.angle=rad(9);l.color=(1,.95,.88);so=bpy.data.objects.new('sol',l);so.rotation_euler=Vector((1.6,1.5,-3)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(so)
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);sc.camera=co;cd.sensor_fit='VERTICAL'
sc.render.engine='CYCLES';sc.cycles.samples=MU;sc.cycles.use_denoising=True;sc.cycles.max_bounces=3;sc.render.use_persistent_data=True;sc.render.resolution_x,sc.render.resolution_y=540,960;sc.view_settings.view_transform='Standard';sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('HILOS','1'));sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=94
t0=time.time();n=0
for f in range(int(a0),int(a1),PASO):
    q=Q[f];poner(q);[persona(i,p) for i,p in enumerate(q['gente'])]
    car.location=(q['caj']['x'],q['caj']['y'],0)
    for r_ in rued:r_.rotation_euler=(0,q['caj']['x']/.06,0)
    if f<86:
        if f<48:nar.matrix_local=Matrix.Translation((q['caj']['x']+.12,.22,.80))
        else:nar.matrix_local=Matrix(NAR[f-1])
    else:nar.location=(0,0,-5)
    c=q['cam'];co.location=c['p'];co.rotation_euler=((Vector(c['o'])-Vector(c['p'])).to_track_quat('-Z','Y').to_matrix()@Euler((0,0,c['giro'])).to_matrix()).to_euler();cd.angle=rad(c['fov'])
    sc.render.filepath=f'{out}/{f:04d}.jpg';bpy.ops.render.render(write_still=True);n+=1
print(f'{n} cuadros, {(time.time()-t0)/n:.1f} s por cuadro')
