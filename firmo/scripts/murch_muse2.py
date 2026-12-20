import subprocess, sys
SRC='/home/user/Claude/firmo/videos/muse/muse2_murch_crudo.mp4'
SONG='/tmp/claude-0/s/158292683066/scratchpad/firmo/web/goldenhour.wav'
OUT=sys.argv[1]
W,H=1280,720; cw=round(H*9/16/2)*2  # 405->406
# (src_in, src_out, speed, crop_center_x, zoom, zoom_cy)
segs=[(0.259,2.958,1,0.36,1,0.5),
      (3.59,4.94,1,0.52,1,0.5),
      (4.94,6.292,1,0.53,1.15,0.62),
      (6.292,7.40,1,0.47,1,0.5),
      (7.40,8.48,0.6,0.47,1,0.5),
      (8.48,8.946,1,0.47,1,0.5),
      (9.176,11.875,1,0.42,1,0.5),
      (11.875,15.0,1,0.55,1,0.5)]
f=[]; t=0; bounds=[]
for i,(a,b,sp,cx,z,cy) in enumerate(segs):
    ch=H/z; cwz=cw/z
    x=min(max(cx*W-cwz/2,0),W-cwz); y=min(max(cy*H-ch/2,0),H-ch)
    f.append(f"[0:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{sp},crop={cwz:.2f}:{ch:.2f}:{x:.2f}:{y:.2f},scale=720:1280:flags=lanczos,setsar=1,fps=30[v{i}]")
    d=(b-a)/sp; bounds.append((t,t+d)); t+=d
f.append(''.join(f'[v{i}]' for i in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=0[vc]")
T=t
def cut(k): return bounds[k][0]
textos=[(0,cut(1),'¿Te duele la espalda cada vez\\nque bañas a tu bebé?'),
        (cut(1),cut(3),'Lo pones en su asiento\\ny se queda de pie, seguro'),
        (cut(3),cut(6),'Tu bebé, feliz chapoteando…'),
        (cut(6),cut(7),'…y tú, sentada y con\\nlas manos libres'),
        (cut(7),T,'Tu espalda te lo agradece\\nInfo en mi perfil')]
v='[vc]'
for j,(a,b,tx) in enumerate(textos):
    tf=f'/tmp/claude-0/s/158292683066/scratchpad/murch/txt{j}.txt'; open(tf,'w').write(tx.replace('\\n','\n'))
    f.append(f"{v}drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:textfile={tf}:text_align=C:fontsize=29:fontcolor=white:borderw=3:bordercolor=black:line_spacing=8:x=(w-text_w)/2:y=h*0.12:enable='between(t,{a:.3f},{b-0.001:.3f})'[t{j}]")
    v=f'[t{j}]'
off=49.163-cut(3)
f.append(f"[1:a]atrim={off:.3f}:{off+T:.3f},asetpts=PTS-STARTPTS,volume='if(lt(t,{cut(1):.3f}),0.45,1)':eval=frame,afade=t=out:st={T-0.9:.3f}:d=0.9,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
cmd=['ffmpeg','-v','error','-y','-i',SRC,'-i',SONG,'-filter_complex',';'.join(f),'-map',v,'-map','[a]','-c:v','libx264','-crf','17','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-t',f'{T:.3f}','-movflags','+faststart',OUT]
subprocess.run(cmd,check=True)
print('duración',round(T,3),'cortes',[round(b[0],3) for b in bounds],'offset canción',round(off,3))
