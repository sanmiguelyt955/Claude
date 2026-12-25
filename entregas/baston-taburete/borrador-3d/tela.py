"""Blender: simula la lona. Sale tela.npz: forma segun la apertura y forma segun el peso."""
import bpy,sys,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0]);from geometria import *
S=sys.argv[1];N=18
P,_,h=pose(TH,TH,(0,0),0);C=[punto(p,ESQ) for p in P]
idx={};V=[];F=[]
for i in range(N+1):
    for j in range(N+1-i):
        idx[i,j]=len(V);k=N-i-j;V.append((C[0]*i+C[1]*j+C[2]*k)/N)
for i in range(N):
    for j in range(N-i):
        F.append((idx[i,j],idx[i+1,j],idx[i,j+1]))
        if i+j<N-1:F.append((idx[i+1,j],idx[i+1,j+1],idx[i,j+1]))
V=np.array(V);esq=[idx[N,0],idx[0,N],idx[0,0]]
def corre(modo,nf):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=nf;sc.render.fps=24
    me=bpy.data.meshes.new('t');me.from_pydata([tuple(v) for v in V],[],F);ob=bpy.data.objects.new('t',me);sc.collection.objects.link(ob)
    g=ob.vertex_groups.new(name='pin')
    emp=[]
    for c,e in enumerate(esq):
        near=[int(q) for q in np.where(np.linalg.norm(V-V[e],axis=1)<.024)[0]];g.add(near,1,'REPLACE')
        gg=ob.vertex_groups.new(name=f'h{c}');gg.add(near,1,'REPLACE')
        o=bpy.data.objects.new(f'e{c}',None);o.location=C[c];sc.collection.objects.link(o);emp.append(o)
    bpy.context.view_layer.update()
    for c,o in enumerate(emp):
        m=ob.modifiers.new(f'h{c}','HOOK');m.object=o;m.vertex_group=f'h{c}';m.matrix_inverse=o.matrix_world.inverted()
    ths=[]
    for f in range(1,nf+1):
        u=0 if modo=='peso' else min(1,max(0,(f-25)/(nf-65)));u=u*u*(3-2*u);th=TH*(1-u);ths.append(th)
        if modo!='peso':
            PP,_,hh=pose(th,th,(0,0),0)
            for c,o in enumerate(emp):o.location=punto(PP[c],ESQ)-hh+h;o.keyframe_insert('location',frame=f)
    if modo=='peso':
        for y in (-.062,.062):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.1,segments=32,ring_count=20,location=(0,y,.64));b=bpy.context.object
            b.modifiers.new('c','COLLISION');b.collision.thickness_outer=.002;b.collision.cloth_friction=20
            b.keyframe_insert('location',frame=20);b.location.z=.545;b.keyframe_insert('location',frame=nf-20)
    m=ob.modifiers.new('c','CLOTH');s=m.settings;s.vertex_group_mass='pin';s.quality=12;s.mass=.12;s.tension_stiffness=s.compression_stiffness=60;s.shear_stiffness=25;s.bending_stiffness=.35;s.air_damping=2
    s.tension_damping=s.compression_damping=15;m.collision_settings.use_self_collision=modo!='peso';m.collision_settings.self_distance_min=.003;m.collision_settings.distance_min=.003
    m.point_cache.frame_start=1;m.point_cache.frame_end=nf
    out=[]
    for f in range(1,nf+1):
        sc.frame_set(f);e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());q=e.to_mesh();a=np.empty(len(V)*3);q.vertices.foreach_get('co',a);out.append(a.reshape(-1,3)-h);e.to_mesh_clear()
    return np.array(out),np.array(ths)
a,ta=corre('abrir',170);b,_=corre('peso',90)
print('abierta: centro baja cm',(V[:,2].max()-h[2]-a[24][:,2].min())*100,'| cerrada: alto min/max sobre union',a[-1][:,2].min(),a[-1][:,2].max(),'ancho',np.ptp(a[-1][:,0]),np.ptp(a[-1][:,1]),'| con peso min',b[-1][:,2].min(),'nan',np.isnan(a).any(),np.isnan(b).any())
np.savez(S,abrir=a,th=ta,peso=b,F=np.array(F))
