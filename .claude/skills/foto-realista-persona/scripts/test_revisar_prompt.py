"""Pruebas de revisar_prompt.py (sin pytest: `python3 test_revisar_prompt.py`)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from revisar_prompt import revisar

ORIGINAL = (Path(__file__).parent.parent / "references" / "prompt-original.txt").read_text(encoding="utf-8")


def test_original_pierde_el_pantalon_por_el_typo():
    # «leans» en vez de «jeans»: el modelo no recibe ninguna palabra de pantalón (P5 falla). Es un hallazgo real.
    r = revisar(ORIGINAL)
    assert [p["id"] for p in r["piezas"] if not p["ok"]] == ["P5"]
    assert r["typos"] and not r["pasa"]           # «leans» en vez de «jeans»
    assert r["imperfeccion"] >= 6
    assert any("16:9" in a for a in r["avisos"]) and any("4K" in a for a in r["avisos"])


def test_original_corregido_pasa():
    r = revisar(ORIGINAL.replace("dark-blue leans", "dark-blue jeans"))
    assert r["cubiertas"] == 12 and r["pasa"]


def test_prompt_de_anuncio_no_pasa():
    r = revisar("Hyperrealistic 8k masterpiece portrait of a beautiful woman with flawless skin, cinematic lighting")
    assert not r["pasa"] and len(r["prohibidas"]) >= 4 and r["cubiertas"] < 6


def test_skill_md_trae_copia_exacta_del_revisor():
    """El SKILL.md lleva el revisor dentro (para Cowork). Si cambias revisar_prompt.py, corre empaquetar_cowork.py."""
    import pathlib, re
    base = pathlib.Path(__file__).resolve().parents[1]
    md = (base / "SKILL.md").read_text(encoding="utf-8")
    m = re.search(r"revisor-incluido:inicio.*?```python\n(.*?)\n```", md, re.S)
    assert m, "falta la sección «Revisor incluido»: corre scripts/empaquetar_cowork.py"
    assert m.group(1) == (base / "scripts" / "revisar_prompt.py").read_text(encoding="utf-8").rstrip()


if __name__ == "__main__":
    for nombre, f in list(globals().items()):
        if nombre.startswith("test_"):
            f(); print("ok", nombre)
