# Auditoría de seguridad de los Workers con REA (29 nov 2026)

`npx -y rea-agents@6.10.1 audit-release-exposure` sobre el paquete exacto que se publica (`wrangler deploy --dry-run --outdir`) de obsidian-2-0, vidiq-cuentas y buzon-videos.

| Worker | Expuesto | Severidad más alta | Claves escritas en el código (búsqueda propia) |
|---|---|---|---|
| obsidian-2-0 | 0 | — | 0 |
| vidiq-cuentas | 0 | — | 0 |
| buzon-videos | 0 | — | 0 |

- «unknown»: `javascript.source_maps` y `source_map_sources`. Wrangler genera el `.map` en local, pero no lo sube: `upload_source_maps` no está activado, así que no se publica.
- En obsidian-2-0, `text.credential_markers` también quedó en «unknown»: el código tiene nombres de variables como CLAVE o Authorization, no valores de claves. La búsqueda propia no encontró ninguna clave escrita.
- «not_assessed»: revisiones de binarios nativos, macOS y Android, que no aplican a un Worker.
- Permiso agregado en `.claude/settings.json`: `Bash(npx -y rea-agents …)`, pedido por Sanmi (opción A).
