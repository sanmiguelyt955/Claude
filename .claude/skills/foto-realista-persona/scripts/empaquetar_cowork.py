#!/usr/bin/env python3
"""Mete revisar_prompt.py dentro de SKILL.md (sección «Revisor incluido») y arma el .zip para Cowork/claude.ai.

Uso: python3 scripts/empaquetar_cowork.py [carpeta_salida]   (por defecto: dist/ en la raíz del repo)
Por qué: la tarjeta de skill de Cowork a veces guarda solo SKILL.md; así la skill funciona aunque falten los scripts.
"""
import pathlib, sys, zipfile

SKILL = pathlib.Path(__file__).resolve().parents[1]
MARCA_INI = "<!-- revisor-incluido:inicio (generado por scripts/empaquetar_cowork.py; no editar a mano) -->"
MARCA_FIN = "<!-- revisor-incluido:fin -->"


def bloque() -> str:
    codigo = (SKILL / "scripts" / "revisar_prompt.py").read_text(encoding="utf-8")
    return (f"{MARCA_INI}\n## Revisor incluido\nCopia exacta de `scripts/revisar_prompt.py` "
            f"(úsala solo si ese archivo no existe).\n\n```python\n{codigo.rstrip()}\n```\n{MARCA_FIN}\n")


def incrustar() -> str:
    md = (SKILL / "SKILL.md").read_text(encoding="utf-8")
    if MARCA_INI in md:
        md = md[: md.index(MARCA_INI)].rstrip() + "\n"
    md = md.rstrip() + "\n\n" + bloque()
    (SKILL / "SKILL.md").write_text(md, encoding="utf-8")
    return md


def zipear(salida: pathlib.Path) -> pathlib.Path:
    salida.mkdir(parents=True, exist_ok=True)
    z = salida / f"{SKILL.name}.zip"
    with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as f:
        for p in sorted(SKILL.rglob("*")):
            if p.is_file() and "__pycache__" not in p.parts and not p.name.startswith("test_"):
                f.write(p, pathlib.Path(SKILL.name) / p.relative_to(SKILL))
    return z


if __name__ == "__main__":
    incrustar()
    destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else SKILL.parents[2] / "dist"
    print(zipear(destino))
