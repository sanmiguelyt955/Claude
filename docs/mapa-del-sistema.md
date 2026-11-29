# Mapa del sistema (29 nov 2026)

```mermaid
flowchart LR
  subgraph Tu["📱 Sanmi"]
    iPhone["Atajo «Bajar para IAs»"]
    App["App web de Obsidian"]
    ntfy["Avisos ntfy"]
  end
  subgraph CF["☁️ Cloudflare (gratis, siempre encendido)"]
    OB["Worker Obsidian 2.0<br/>notas + versiones + papelera"]
    G["🛡️ Guardián<br/>(cada recado)"]
    V["👁️ Vigía<br/>(cada 30 min)"]
    RC["⏰ Recordatorio<br/>(diario 8:00)"]
    BZ["Worker buzón de videos"]
    VQ["Worker vidIQ Cuentas<br/>(10 cuentas)"]
    R2[("R2: 10 GB<br/>notas + videos")]
    WAI["Workers AI<br/>(llama-4 / mistral / gemma)"]
  end
  subgraph Nube["🖥️ Nube de Claude (por sesión)"]
    C["Claude Code"]
    IA["ia_respaldo.py<br/>Gemini → Workers AI"]
    VC["skill video-claude<br/>combo · corregir_tiempos · Kubo"]
    SOM["3 Sommeliers<br/>kit · bottleneck · solutions · improve · reverse"]
    BIT["bitácora.py<br/>errores y aprendizajes"]
  end
  subgraph Fuera["🌐 Servicios"]
    YT["YTAPI (SRT, mapa de calor)"]
    VID["vidIQ (ve el video)"]
    GEM["Gemini"]
    FC["Firecrawl"]
    GH["GitHub"]
    Muses["Muses (Meta)"]
  end
  iPhone --> BZ --> R2
  App --> OB --> R2
  Muses -->|recados| OB
  OB --> G --> WAI
  G --> ntfy
  V --> ntfy
  RC --> ntfy
  OB --- V & RC
  C --> VC --> VID & YT
  VQ --> VID
  C --> SOM --> GH & FC
  C --> IA --> GEM & WAI
  BIT --> SOM
  C -->|guarda notas| OB
  C -->|baja videos| BZ
  C -->|commit y push| GH
```

**Cómo leerlo:** lo de la izquierda eres tú. Cloudflare es lo que trabaja aunque Claude esté apagado. La nube de Claude solo existe mientras hay una sesión abierta, por eso todo se sube a GitHub y a Obsidian.
**Arreglado (auditoría n.º 1):** R2 tiene 10 GB para notas y videos juntos; ahora el buzón topa en 8 GB y cada nota guarda máx. 30 versiones.
