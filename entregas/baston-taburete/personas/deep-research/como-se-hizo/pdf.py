import re,html,sys
t=open(sys.argv[1]).read().split('\n');o=[];ul=None;tb=[]
def i(s):
    s=html.escape(s,quote=False);s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s);return re.sub(r'\[([A-F]\d+)\]',r'<span class=c>\1</span>',s)
def cierra():
    global ul,tb
    if ul:o.append(f'</{ul}>');ul=None
    if tb:
        r=[[i(c.strip()) for c in x.strip().strip('|').split('|')] for x in tb if not re.match(r'^\|[-| ]+\|$',x)]
        o.append('<table><tr>'+''.join(f'<th>{c}</th>' for c in r[0])+'</tr>'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in x)+'</tr>' for x in r[1:])+'</table>');tb=[]
for l in t:
    if l.startswith('|'):
        if ul:cierra()
        tb.append(l);continue
    m=re.match(r'^(- |\d+\. )(.*)',l)
    if m:
        k='ul' if m[1]=='- ' else 'ol'
        if ul!=k:cierra();ul=k;o.append(f'<{k}>')
        o.append(f'<li>{i(m[2])}</li>');continue
    cierra();h=re.match(r'^(#+) (.*)',l)
    if h:o.append(f'<h{len(h[1])}>{i(h[2])}</h{len(h[1])}>')
    elif l.strip():o.append(f'<p>{i(l)}</p>')
cierra()
open(sys.argv[2],'w').write('''<!doctype html><html lang=es><meta charset=utf8><style>
body{font:12.5pt/1.5 system-ui,"DejaVu Sans","Noto Color Emoji",sans-serif;color:#23291d;margin:0}h1{color:#4F772D;font-size:25pt;line-height:1.15;margin:0}
h2{color:#4F772D;font-size:16pt;margin:22pt 0 6pt;border-bottom:1.5pt solid #d9d2b4;padding-bottom:3pt;break-after:avoid;break-inside:avoid}h3{font-size:13pt;margin:14pt 0 4pt;break-after:avoid}
li{margin:3.5pt 0;break-inside:avoid}ul,ol{padding-left:18pt;margin:5pt 0}table{border-collapse:collapse;width:100%;font-size:10.5pt;line-height:1.35;margin:8pt 0}
th{background:#F0EAD6;text-align:left}td,th{border:.7pt solid #d2cbb0;padding:5pt 6pt;vertical-align:top;overflow-wrap:break-word}tr{break-inside:avoid}.c{font-size:8pt;color:#5d6652}</style>'''+'\n'.join(o))
