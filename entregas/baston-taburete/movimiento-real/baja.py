from rz import abrir
import re,os,sys
from concurrent.futures import ThreadPoolExecutor
def f(t):
    z=abrir()
    for i in z.infolist():
        if i.filename.endswith('.bvh') and f'task-{t}_' in i.filename:
            m=re.search(r'(sub-\w+?)_.*run-(\d+)',i.filename);o=f'bvh/{t}_{m[1]}_{m[2]}.bvh'
            if not os.path.exists(o):open(o,'wb').write(z.read(i))
    print(t,flush=True)
with ThreadPoolExecutor(8) as e:list(e.map(f,['s01','h01','g01','u01','r02','e04','w01','r06']))
