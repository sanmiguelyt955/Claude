import bpy,sys,runpy,time
t=time.time();print(bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb'))
fam=sys.argv[1];sys.argv=['blender','--','--out',sys.argv[2],'--family',fam,'--quality',sys.argv[3],*(['--assets-dir',sys.argv[4]] if len(sys.argv)>4 else [])]
runpy.run_path('repo/blender/build_base.py',run_name='__main__');print('listo',fam,round(time.time()-t),'s')
