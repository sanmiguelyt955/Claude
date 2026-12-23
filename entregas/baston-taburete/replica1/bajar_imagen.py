"""Baja la imagen de un clip y prolonga el fondo de arriba, para que el texto quepa sin tapar caras.
Uso: python3 bajar_imagen.py entrada.mp4 salida.mp4 <pixeles> <modo: techo|fondo>"""
import sys, subprocess, numpy as np, cv2
E, O, s, modo = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
c = cv2.VideoCapture(E); W, H = int(c.get(3)), int(c.get(4)); fps = c.get(5)
p = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(fps),"-i","-","-i",E,"-map","0:v","-map","1:a","-c:v","libx264","-crf","12","-preset","veryfast","-pix_fmt","yuv420p","-c:a","copy",O], stdin=subprocess.PIPE)
xs = np.arange(W); rng = np.random.default_rng(1); ant = None
while True:
    ok, f = c.read()
    if not ok: break
    if modo == "techo":
        fila = f[:5].mean(0); g = fila.mean(1); osc = g < 105
        osc = cv2.dilate(osc.astype(np.uint8).reshape(1, -1), np.ones((1, 25)))[0] > 0
        if osc.any() and (~osc).sum() > 60:
            for k in range(3): fila[osc, k] = np.interp(xs[osc], xs[~osc], fila[~osc, k])
        tira = np.repeat(fila[None], s, 0)
        tono = np.percentile(np.minimum(fila, 228), 70, axis=0)
        ant = tono if ant is None else ant * .85 + tono * .15  # sin parpadeo
        liso = np.repeat(ant[None, None], W, 1)
        w = np.clip((s - np.arange(s)) / 45, 0, 1)[:, None, None]  # del borde hacia arriba se vuelve techo liso
        tira = tira * (1 - w) + liso * w
        tira = cv2.GaussianBlur(tira, (0, 0), 3) + rng.normal(0, 1.5, (s, W, 1))
        out = np.vstack([tira.clip(0, 255).astype(np.uint8), f[:H - s]])
    else:  # estira suave la franja de arriba, sin costura
        K = 90; y = np.arange(H, dtype=np.float32); m = y - s
        z = y < s + K; u = y[z] / (s + K); a = K / (s + K)
        m[z] = K * (a * 0 + u * (1 - (1 / a - 1) * (1 - u) * 0.75).clip(.15)) if a < 1 else y[z]
        m = np.maximum.accumulate(m)
        out = cv2.remap(f, np.tile(xs.astype(np.float32), (H, 1)), np.tile(m[:, None], (1, W)), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    p.stdin.write(out.tobytes())
p.stdin.close(); p.wait()
