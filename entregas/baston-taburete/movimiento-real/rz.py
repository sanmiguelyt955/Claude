import urllib.request,io,zipfile
class R(io.RawIOBase):
    def __init__(s,u):
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'Range':'bytes=0-0'}),timeout=60);s.u=r.geturl();s.n=int(r.headers['Content-Range'].split('/')[1]);s.p=0
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else (s.p+o if w==1 else s.n+o);return s.p
    def readinto(s,b):
        if s.p>=s.n:return 0
        e=min(s.p+len(b),s.n)-1
        d=urllib.request.urlopen(urllib.request.Request(s.u,headers={'Range':f'bytes={s.p}-{e}'}),timeout=120).read();b[:len(d)]=d;s.p+=len(d);return len(d)
def abrir():return zipfile.ZipFile(io.BufferedReader(R('https://ndownloader.figshare.com/files/49174882'),1<<20))
