#!/usr/bin/env python3
"""Monta una hoja de vistas con fotos REALES del producto (gratis, sin IA).

Uso: python3 -I hoja_fotos_reales.py salida.png foto1.jpg foto2.jpg:x,y,ancho,alto ...
El recorte (:x,y,ancho,alto, en pixeles de la foto) sirve para quitar letras y manos.
De 2 a 6 vistas. Sin texto en la hoja: el modelo de video podria copiarlo.
"""
import re, sys
from PIL import Image, ImageOps

LADO, MARGEN = 700, 40

def abrir(arg):
    m = re.fullmatch(r"(.+):(\d+),(\d+),(\d+),(\d+)", arg)
    im = ImageOps.exif_transpose(Image.open(m[1] if m else arg))
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
        im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im)
    im = im.convert("RGB")
    if m:
        x, y, w, h = map(int, m.groups()[1:])
        if x + w > im.width or y + h > im.height:
            sys.exit(f"El recorte se sale de la foto {im.size}: {arg}")
        im = im.crop((x, y, x + w, y + h))
    if min(im.size) < 300:
        print(f"AVISO: vista pequena {im.size}, saldra borrosa: {arg}")
    return im

def main():
    if not 4 <= len(sys.argv) <= 8:
        sys.exit(__doc__)
    vistas = [abrir(a) for a in sys.argv[2:]]
    col = 2 if len(vistas) <= 4 else 3
    fil = -(-len(vistas) // col)
    hoja = Image.new("RGB", (col * LADO, fil * LADO), "white")
    for k, im in enumerate(vistas):
        im = ImageOps.contain(im, (LADO - 2 * MARGEN,) * 2, Image.LANCZOS)
        x, y = k % col * LADO, k // col * LADO
        hoja.paste(im, (x + (LADO - im.width) // 2, y + (LADO - im.height) // 2))
    hoja.save(sys.argv[1])
    print(sys.argv[1], hoja.size, len(vistas), "vistas")

main()
