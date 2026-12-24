# unir_persona.sh <toma-persona> <escena-abrir> <salida>: 4 tramos; la voz del grito se adelanta 0,7 s
ffmpeg -v error -y -i "$1" -i "$2" -filter_complex "
[0:v]split=3[a][b][c];[a]trim=0.45:2.70,setpts=PTS-STARTPTS[v1];[1:v]trim=0.10:3.55,setpts=PTS-STARTPTS[v2];
[b]trim=6.2917:8.50,setpts=PTS-STARTPTS[v3];[c]trim=8.7917:13,setpts=PTS-STARTPTS[v4];[v1][v2][v3][v4]concat=n=4:v=1:a=0,fps=24[v];
[0:a]aresample=48000,asplit=5[g][h][i][j][k];
[g]atrim=0.45:1.72,asetpts=PTS-STARTPTS,afade=t=out:st=1.15:d=0.12,apad,atrim=0:2.25[base];
[h]atrim=1.76:2.86,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=1.02:d=0.08,adelay=610:all=1,apad,atrim=0:2.25[voz];
[i]atrim=0.05:0.75,asetpts=PTS-STARTPTS,aloop=loop=4:size=33600,atrim=0:2.25[amb];
[base][voz][amb]amix=inputs=3:normalize=0,atrim=0:2.25[a1];
[1:a]aresample=48000,atrim=0.10:3.55,asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=3.40:d=0.05[a2];
[j]atrim=6.2917:8.50,asetpts=PTS-STARTPTS,afade=t=out:st=2.1:d=0.1[a3];[k]atrim=8.7917:13,asetpts=PTS-STARTPTS,afade=t=in:d=0.04[a4];
[a1][a2][a3][a4]concat=n=4:v=0:a=1[w]" -map "[v]" -map "[w]" -c:v libx264 -crf 13 -preset veryfast -c:a aac -b:a 256k "$3"
