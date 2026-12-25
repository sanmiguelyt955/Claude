"""Blender: construye las piezas (tubos, union, mango, conteras, herrajes), exporta baston.glb y hace fotos fieles con Cycles.
Uso: python modelo.py datos.json salida [glb|foto:<cuadro>:<nombre>:<ancho>:<alto>:<muestras> ...]"""
import bpy,sys,json,numpy as np,bmesh
from mathutils import Matrix,Vector
sys.path.insert(0,__file__.rsplit('/',1)[0]);from geometria import *
Dt=json.load(open(sys.argv[1]));OUT=sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(n,c,met,ro):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=met;b.inputs['Roughness'].default_value=ro;return m
ACERO=mat('acero',(.72,.70,.67),1,.27);NEGRO=mat('plastico',(.012,.012,.013),0,.42);GOMA=mat('goma',(.13,.17,.22),0,.6);LONA=mat('lona',(.010,.010,.012),0,.95);PIEL=mat('muneco',(.62,.60,.57),0,.8);TORN=mat('tornillo',(.55,.6,.66),1,.3)
def malla(n,secs,m,seg=28,suave=True):
    """secs: lista de (centro, ejeU, ejeV) -> tubo de secciones elipticas cerrado"""
    me=bpy.data.meshes.new(n);bm=bmesh.new();an=[]
    for c,u,v in secs:an.append([bm.verts.new(Vector(c)+Vector(u)*cos(2*np.pi*k/seg)+Vector(v)*sin(2*np.pi*k/seg)) for k in range(seg)])
    for a,b in zip(an,an[1:]):
        for k in range(seg):bm.faces.new((a[k],a[(k+1)%seg],b[(k+1)%seg],b[k]))
    bm.faces.new(an[0][::-1]);bm.faces.new(an[-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.materials.append(m)
    if suave:
        for p in me.polygons:p.use_smooth=len(p.vertices)<5
    return me
def torno(n,perf,m,seg=32):return malla(n,[((0,0,z),(r,0,0),(0,r,0)) for r,z in perf],m,seg)
def une(n,ms):
    obs=[bpy.data.objects.new('x',q) for q in ms]
    for o in obs:sc.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    if len(obs)>1:bpy.ops.object.join()
    o=bpy.context.object if len(obs)>1 else obs[0];o.name=n;o.data.name=n;return o
def caja(c,d,m):
    me=bpy.data.meshes.new('c');bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=d,verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(d)*.22,segments=3,affect='EDGES');bmesh.ops.translate(bm,vec=c,verts=bm.verts);bm.to_mesh(me);bm.free();me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    return me
# Cada pata: eje Z local = direccion, X local = hacia afuera, punta en z=0
def pata(n,mango):
    ms=[torno(n,[(R,.02),(R,LARGO-.035 if mango else PATA)],ACERO),torno('p',[(.0145,0),(.0185,.002),(.0175,.008),(.0135,.014),(.0125,.038),(.0105,.040)],GOMA)]
    ms+=[caja((-.004,0,ESQ-.03 if mango else PATA+.0),(.030,.026,.055),NEGRO)]
    for dz in (-.012,.010):ms.append(malla('s',[((-.004,y,ESQ-.03*mango+dz-(0 if mango else .035)),(.0042,0,0),(0,0,.0042)) for y in (-.0142,.0142)],TORN,14))
    if mango:
        ms.append(torno('m',[(.0118,LARGO-.050),(.0135,LARGO-.036),(.0175,LARGO-.018)],NEGRO))
        s=[]   # T: lado corto y redondo hacia la camara (-Y del mundo), lado largo con marcas de dedos al fondo
        for u in np.linspace(0,1,40):
            y=-.038+.124*u;r=.0165+.0022*np.sin(np.pi*min(1,u*1.15))+.00035*np.sin(u*30)*(u>.45)+.0015*(u<.12);r*=min(1,(1-abs(2*u-1)**14)**.5+.35*(u<.03)) if 0<u<1 else .45
            s.append(((0,-y*-1,LARGO-.018+.004*np.sin(u*3)),(r*.92,0,0),(0,0,r*1.08)))
        # mango horizontal (eje Y): la parte larga va a +Y
        ms.append(malla('t',s,NEGRO,28))
    return une(n,ms)
patas=[pata('pata_mango',True),pata('pata_2',False),pata('pata_3',False)]
un=[]
me=bpy.data.meshes.new('u');bm=bmesh.new();seg=48;pr=[(.0265,-.013),(.0315,-.013),(.0325,-.010),(.0325,.010),(.0315,.013),(.0265,.013)]
rs=[[bm.verts.new((r*cos(2*np.pi*k/seg),r*sin(2*np.pi*k/seg),z)) for r,z in pr] for k in range(seg)]
for k in range(seg):
    for q in range(len(pr)):bm.faces.new((rs[k][q],rs[(k+1)%seg][q],rs[(k+1)%seg][(q+1)%len(pr)],rs[k][(q+1)%len(pr)]))
bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.materials.append(NEGRO)
for p in me.polygons:p.use_smooth=True
un=[me]
for d,t in zip(D,T):
    q=t*.0262;un.append(caja((0,0,0),(.004,.012,.034),NEGRO));un[-1].transform(Matrix.Translation(Vector(q))@Matrix.Rotation(np.arctan2(t[1],t[0]),4,'Z'))
a=rad(-90);un.append(malla('s',[((r*cos(a),r*sin(a),0),(.0045,0,0),(0,0,.0045)) for r in (.030,.0337)],TORN,14))
union=une('union',un)
ob=[*patas,union]
if 'glb' in sys.argv:
    for o in ob:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT+'/baston.glb',export_yup=False,use_selection=True,export_apply=True);print('glb listo')
def interp(L,u):u=min(max(u,0),1)*(len(L)-1);i=min(int(u),len(L)-2);return np.array(L[i])*(1-u+i)+np.array(L[i+1])*(u-i)
def tela(q):
    v=interp(Dt['abrir'],q['th']/Dt['TH'])
    if q['peso']>0:v=interp(Dt['peso'],q['peso'])
    M=np.array(q['M']);h=np.array(q['h']);return v@M.T+h
def marco(p,u,M,d):
    z=np.array(u);x=np.array(M)@d;x=x-z*(x@z);x/=np.linalg.norm(x);y=np.cross(z,x);return Matrix(((x[0],y[0],z[0],p[0]),(x[1],y[1],z[1],p[1]),(x[2],y[2],z[2],p[2]),(0,0,0,1)))
def poner(q):
    for o,(p,u),d in zip(patas,q['patas'],D):o.matrix_world=marco(p,u,q['M'],d)
    M=q['M'];h=q['h'];union.matrix_world=Matrix([[*M[i],h[i]] for i in range(3)]+[[0,0,0,1]])
    for n in ('lona',):
        if n in bpy.data.objects:bpy.data.objects.remove(bpy.data.objects[n])
    me=bpy.data.meshes.new('lona');me.from_pydata(tela(q).tolist(),[],Dt['caras']);me.materials.append(LONA)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new('lona',me);sc.collection.objects.link(o);m=o.modifiers.new('s','SUBSURF');m.render_levels=2;m=o.modifiers.new('g','SOLIDIFY');m.thickness=.0035
fotos=[a for a in sys.argv if a.startswith('foto:')]
if fotos:
    sc.render.engine='CYCLES';sc.cycles.use_denoising=True;sc.view_settings.view_transform='Standard'
    bpy.ops.mesh.primitive_plane_add(size=60);s=bpy.context.object;s.data.materials.append(mat('suelo',(.92,.92,.92),0,.8))
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
    nt=w.node_tree;N=nt.nodes;K=nt.links;tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');at=N.new('ShaderNodeMath');at.operation='ARCTAN2';wv=N.new('ShaderNodeMath');wv.operation='SINE';mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=5
    cr=N.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.35;cr.color_ramp.elements[0].color=(.05,.05,.055,1);cr.color_ramp.elements[1].position=.8;cr.color_ramp.elements[1].color=(1,.99,.97,1);mp=N.new('ShaderNodeMapRange');mp.inputs[1].default_value=-1
    b2=N.new('ShaderNodeBackground');lp=N.new('ShaderNodeLightPath');mx=N.new('ShaderNodeMixShader')   # solo los reflejos ven franjas claras y oscuras
    K.new(tc.outputs['Generated'],sp.inputs[0]);K.new(sp.outputs[0],at.inputs[0]);K.new(sp.outputs[1],at.inputs[1]);K.new(at.outputs[0],mu.inputs[0]);K.new(mu.outputs[0],wv.inputs[0]);K.new(wv.outputs[0],mp.inputs[0]);K.new(mp.outputs[0],cr.inputs[0]);K.new(cr.outputs[0],b2.inputs[0])
    K.new(lp.outputs['Is Glossy Ray'],mx.inputs[0]);K.new(N['Background'].outputs[0],mx.inputs[1]);K.new(b2.outputs[0],mx.inputs[2]);K.new(mx.outputs[0],N['World Output'].inputs[0]);s.visible_glossy=False
    for loc,e,z in (((-1.6,-1.6,2.2),45,1.4),((1.8,-.6,1.5),16,.5),((.3,2,1.8),22,.7)):
        l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=z;o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector((0,0,.4))-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
    for x,y,g in ((-2.6,.6,.4),(1.2,-2.8,1.3),(2.6,1.6,2.4)):   # paneles oscuros: dan contraste al acero
        bpy.ops.mesh.primitive_plane_add(size=1.5,location=(x,y,.9),rotation=(rad(90),0,g));o=bpy.context.object;o.scale=(.45,1.3,1);o.data.materials.append(mat('neg',(.01,.01,.01),0,1));o.visible_camera=False;o.hide_render=True;o.visible_shadow=False;o.visible_diffuse=False
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.sensor_fit='VERTICAL'
    for f in fotos:
        _,k,n,W,H,mu=f.split(':');q=Dt['cuadros'][int(k)];poner(q);sc.render.resolution_x=int(W);sc.render.resolution_y=int(H);sc.cycles.samples=int(mu)
        sub=max(0,q['h'][2]-.30);ob0=np.array([0.02,0,(.36 if q['th']>.6 else .44)+sub]);co.location=(ob0[0]+2.3*cos(rad(-124)),2.3*sin(rad(-124)),.80+sub);co.rotation_euler=(Vector(ob0)-co.location).to_track_quat('-Z','Y').to_euler();c.angle=rad(25)
        if q['th']<.3:
            off=np.array(q['h']);co.location.x+=off[0];co.location.y+=off[1];
        sc.render.filepath=f'{OUT}/{n}.png';bpy.ops.render.render(write_still=True)
