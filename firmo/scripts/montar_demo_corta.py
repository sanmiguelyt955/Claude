"""Monta una demo corta: 3 planos, 3 textos (WorkflowOE) y cortes al beat con criterio Murch.
Uso: python3 montar_demo_corta.py config.json
plano: [archivo, inicio, fin, beats, zoom, cx, cy]; "drop": segundo de la canción que cae en el corte del plano 3.
"clic": [archivo, segundo, plano, volumen] recupera el clic real del crudo."""
import json, subprocess, sys
from PIL import ImageFont
C = json.load(open(sys.argv[1])); B = C['beat']; W, H = 720, 1280
F = '/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf'
font = ImageFont.truetype(F, 44)
for t in C['textos']:
    for l in t.split('\n'):
        assert font.getlength(l) <= 620, (l, font.getlength(l))
files = []; f = []; P = [0.0]
def idx(x):
    if x not in files: files.append(x)
    return files.index(x)
for i, (src, a, b, n, z, cx, cy) in enumerate(C['planos']):
    d = n * B; cw, ch = W / z, H / z
    x = min(max(cx * W - cw / 2, 0), W - cw); y = min(max(cy * H - ch / 2, 0), H - ch)
    f.append(f"[{idx(src)}:v]trim={a}:{b},setpts=(PTS-STARTPTS)*{d/(b-a):.5f},crop={cw:.1f}:{ch:.1f}:{x:.1f}:{y:.1f},"
             f"scale={W}:{H}:flags=lanczos,setsar=1,fps=30,tpad=stop_mode=clone:stop_duration=0.1,trim=0:{d:.4f},setpts=PTS-STARTPTS[v{i}]")
    P.append(P[-1] + d)
T = P[-1]; k = len(C['planos'])
f.append(''.join(f'[v{i}]' for i in range(k)) + f'concat=n={k}:v=1:a=0[c0]')
for j, t in enumerate(C['textos']):
    tf = f"{C['tmp']}_t{j}.txt"; open(tf, 'w').write(t)
    f.append(f"[c{j}]drawtext=fontfile={F}:textfile={tf}:text_align=C:fontsize=44:fontcolor=white:borderw=5:bordercolor=black:"
             f"x=(w-text_w)/2:y=h*0.12:enable='between(t,{P[j]:.3f},{P[j+1]-0.001:.3f})'[c{j+1}]")
off = C['drop'] - P[2]
f.append(f"[{idx(C['cancion'])}:a]atrim={off:.3f}:{off+T:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,"
         f"volume='if(lt(t,{P[2]-0.05:.3f}),0.5,1)':eval=frame,afade=t=out:st={T-0.7:.3f}:d=0.7[m]")
s, seg, p, vol = C['clic']; _, a, b, n, *_ = C['planos'][p]
tc = P[p] + (seg - a) * n * B / (b - a)
f.append(f"[{idx(s)}:a]atrim={seg-0.06:.3f}:{seg+0.2:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,"
         f"volume={vol},afade=t=in:d=0.02,afade=t=out:st=0.18:d=0.08,adelay={int((tc-0.06)*1000)}:all=1[k]")
f.append(f"[m][k]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum((['-i', x] for x in files), []) + ['-filter_complex', ';'.join(f), '-map', f'[c{len(C["textos"])}]',
       '-map', '[a]', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
       '-t', f'{T:.3f}', '-movflags', '+faststart', C['out']]
subprocess.run(cmd, check=True)
print(C['out'].split('/')[-1], 'dura', round(T, 2), 'cortes', [round(x, 2) for x in P], 'clic', round(tc, 2), 'canción desde', round(off, 2))
