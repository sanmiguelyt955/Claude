"""Prueba del corrector de minutos: si YTAPI cambia el formato del SRT, esto falla en vez de dar tiempos malos.
    python3 -m pytest .claude/skills/video-claude/scripts/tests -q"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import corregir_tiempos as ct

SRT = """1
00:00:01,000 --> 00:00:04,000
hola a todos bienvenidos al canal

2
00:01:05,500 --> 00:01:09,000
hoy vamos a conectar n8n con la nube

3
01:02:03.000 --> 01:02:06.000
y al final les doy el regalo prometido
"""


def test_srt_con_comas_y_puntos():
    p = ct.parse_srt(SRT)
    assert p[0] == (1.0, "hola")
    assert p[-1][0] == 3723.0          # 1:02:03 con punto en vez de coma


def test_busca_la_frase_en_su_segundo():
    p = ct.parse_srt(SRT)
    idx = ct.indexar(p)
    r = ct.buscar("vamos a conectar n8n con la nube", p, idx)
    assert r["seg"] == 65.5 and r["confianza"] >= 0.8
    assert ct.buscar("esto nunca se dijo en el video", p, idx) is None


def test_formatos_de_tiempo():
    assert ct.a_seg("1:02:03") == 3723 and ct.a_seg("2:05") == 125
    assert ct.fmt(3723) == "1:02:03" and ct.fmt(65) == "1:05"
