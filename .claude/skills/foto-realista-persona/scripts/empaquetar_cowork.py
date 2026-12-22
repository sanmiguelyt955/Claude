#!/usr/bin/env python3
"""Mete revisar_prompt.py dentro de SKILL.md (sección «Revisor incluido») y arma el .zip para Cowork/claude.ai.

Uso: python3 scripts/empaquetar_cowork.py [carpeta_salida]   (por defecto: dist/ en la raíz del repo)
     Con --plugin <carpeta> arma además el plugin que se guarda en la cuenta de claude.ai (herramienta SavePlugin).
Por qué: la tarjeta de skill de Cowork a veces guarda solo SKILL.md; así la skill funciona aunque falten los scripts.
"""
import json, pathlib, sys, zipfile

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


def plugin(zip_skill: pathlib.Path, carpeta: pathlib.Path) -> pathlib.Path:
    """Carpeta de plugin: .claude-plugin/plugin.json + skills/<nombre>/ (los mismos archivos que el zip)."""
    (carpeta / ".claude-plugin").mkdir(parents=True, exist_ok=True)
    (carpeta / ".claude-plugin" / "plugin.json").write_text(json.dumps({
        "name": SKILL.name, "version": "1.0.0",
        "description": "Prompts de foto realista de una persona (12 piezas + revisor sin IA).",
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    with zipfile.ZipFile(zip_skill) as f:
        f.extractall(carpeta / "skills")
    # archivo <nombre>.plugin (un zip): en la app trae el botón «Save plugin»
    destino = zip_skill.with_suffix(".plugin")
    with zipfile.ZipFile(destino, "w", zipfile.ZIP_DEFLATED) as f:
        for p in sorted(carpeta.rglob("*")):
            if p.is_file():
                f.write(p, p.relative_to(carpeta))
    return destino


if __name__ == "__main__":
    args = sys.argv[1:]
    carpeta_plugin = None
    if "--plugin" in args:
        i = args.index("--plugin")
        carpeta_plugin = pathlib.Path(args[i + 1])
        del args[i : i + 2]
    incrustar()
    z = zipear(pathlib.Path(args[0]) if args else SKILL.parents[2] / "dist")
    print(z)
    if carpeta_plugin:
        print(plugin(z, carpeta_plugin))
