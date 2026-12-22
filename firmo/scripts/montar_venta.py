"""Montaje de venta: psicología (textos) + WorkflowOE (estructura) + Murch (cortes).
Uso: python3 montar_venta.py config.json
planos: [archivo, inicio, fin, beats, zoom, cx, cy, volumen_original]
textos: [texto, primer_plano, último_plano]   drop: segundo de la canción que cae al empezar plano_drop
bajo: volumen de la canción antes del drop.
risa: [archivo, inicio, fin, volumen] se oye justo ANTES del drop, sin verse (corte en J de Murch)."""
import json, subprocess, sys, os
C = json.load(open(sys.argv[1])); B = C['beat']; W, H = 720, 1280
F = '/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf'
JS = r"""
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const c=JSON.parse(process.argv[1]);const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1280}});
for(let i=0;i<c.t.length;i++){await p.setContent(`<style>@font-face{font-family:S;src:url(data:font/otf;base64,${fs.readFileSync(c.f).toString('base64')})}
*{margin:0}body{background:transparent}div{position:absolute;top:154px;left:0;width:720px;text-align:center;white-space:pre;font:44px/54px S,'Noto Color Emoji';color:#fff;-webkit-text-stroke:10px #000;paint-order:stroke fill;stroke-linejoin:round}span{display:inline}</style><div><span>${c.t[i]}</span></div>`);
await p.evaluate(()=>document.fonts.ready);const w=await p.evaluate(()=>document.querySelector('span').getBoundingClientRect().width);
if(w>640)throw new Error('texto ancho '+w+': '+c.t[i]);console.log('ancho',Math.round(w),JSON.stringify(c.t[i]));
await p.screenshot({path:`${c.o}_t${i}.png`,omitBackground:true});}await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})
"""
subprocess.run(['node', '-e', JS, json.dumps({'t': [t[0] for t in C['textos']], 'f': F, 'o': C['tmp']})], check=True)
files = []; f = []; P = [0.0]; aud = []
def idx(x):
    if x not in files: files.append(x)
    return files.index(x)
for i, (src, a, b, n, z, cx, cy, vol) in enumerate(C['planos']):
    d = n * B; cw, ch = W / z, H / z
    x = min(max(cx * W - cw / 2, 0), W - cw); y = min(max(cy * H - ch / 2, 0), H - ch); k = idx(src)
    lento = 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,' if d / (b - a) > 1.35 else ''
    f.append(f"[{k}:v]trim={a}:{b},setpts=(PTS-STARTPTS)*{d/(b-a):.5f},{lento}crop={cw:.1f}:{ch:.1f}:{x:.1f}:{y:.1f},scale={W}:{H}:flags=lanczos,"
             f"setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=0.1,trim=0:{d:.4f},setpts=PTS-STARTPTS[v{i}]")
    f.append(f"[{k}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={(b-a)/d:.5f},aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:{d:.4f},"
             f"volume={vol},afade=t=in:d=0.03,afade=t=out:st={d-0.05:.3f}:d=0.05[a{i}]")
    P.append(P[-1] + d)
T = P[-1]; k = len(C['planos'])
f.append(''.join(f'[v{i}][a{i}]' for i in range(k)) + f'concat=n={k}:v=1:a=1[c0][amb]')
for j, (t, p0, p1) in enumerate(C['textos']):
    f.append(f"[c{j}][{idx(C['tmp']+f'_t{j}.png')}:v]overlay=0:0:enable='between(t,{P[p0]:.3f},{P[p1+1]-0.001:.3f})'[c{j+1}]")
pd = P[C['plano_drop']]; off = C['drop'] - pd
assert off >= 0
f.append(f"[{idx(C['cancion'])}:a]atrim={off:.3f}:{off+T:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-14.5:TP=-1.5:LRA=20,aresample=48000,"
         f"volume='if(lt(t,{pd-0.03:.3f}),{C.get('bajo',0.45)},1)':eval=frame,afade=t=in:d=0.15,afade=t=out:st={T-0.8:.3f}:d=0.8[m]")
R = C.get('risa'); extra = ''
if R:
    dr = R[2] - R[1]; ms = int((pd - dr) * 1000); extra = '[risa]'
    f.append(f"[{idx(R[0])}:a]atrim={R[1]}:{R[2]},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={R[3]},"
             f"afade=t=in:d=0.12,adelay={ms}:all=1,apad[risa]")
f.append(f"[m][amb]{extra}amix=inputs={3 if R else 2}:duration=first:normalize=0,alimiter=limit=0.84:level=false,volume=1.0[a]")
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum((['-i', x] for x in files), []) + ['-filter_complex', ';'.join(f), '-map', f"[c{len(C['textos'])}]", '-map', '[a]',
       '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', f'{T:.3f}', '-movflags', '+faststart', C['out']]
subprocess.run(cmd, check=True)
print(os.path.basename(C['out']), 'dura', round(T, 2), 'cortes', [round(x, 2) for x in P], 'canción desde', round(off, 2))
