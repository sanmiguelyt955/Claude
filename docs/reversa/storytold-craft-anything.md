# Ingeniería inversa limpia: storytold/craft-anything

- **Tipo:** repo · **Estrellas:** 45353 · **Licencia:** Apache-2.0 · **Último cambio:** 2026-11-29
- **Regla:** se entiende y se construye lo nuestro desde cero. Su código tiene licencia Apache-2.0: si algún día se reutiliza una parte, se respeta esa licencia.

## Qué hace
Craft Anything es una herramienta que permite analizar cualquier software (sitios web, aplicaciones de escritorio, aplicaciones móviles, juegos) y construir una versión propia desde cero. Utiliza herramientas de inspección real para entender cómo funciona el software original y luego un agente de codificación construye una nueva versión basada en tus especificaciones.

## Entradas y salidas
- **Entradas:** Dirección del sitio web, aplicación o juego a recrear, descripción de lo que se quiere construir.
- **Salidas:** Proyecto nuevo construido en el lenguaje o framework especificado, comparaciones detalladas entre el original y la nueva versión, y opciones para refinar el resultado.

## Cómo funciona por dentro (pasos)
1. **Estudio:** Inspecciona el original (páginas a diferentes ancho, código, archivos, ejecución).
2. **Construcción:** Un agente de codificación construye un nuevo proyecto en el lenguaje o framework especificado.
3. **Verificación:** Compara la construcción con el original y lista las diferencias.
4. **Listo:** Permite abrir, jugar o previsualizar el resultado, o solicitar cambios para refinarlo.

## Lo que lo hace bueno
- **Inspección real:** Utiliza herramientas de inspección real para entender cómo funciona el software original.
- **Comparación detallada:** Cada construcción se compara con el original y se refina hasta que sea similar.
- **Flexibilidad:** Permite construir en diferentes lenguajes y frameworks.
- **Modos de operación:** Ofrece modos "Clean room" y "Deep" para diferentes niveles de inspección.

## Cómo haríamos la nuestra
1. **Estudio:**
   - Usar **vidIQ + YTAPI + Firecrawl** para analizar videos y páginas web.
   - Usar **RepoSommelier/MCPSommelier/SkillSommelier/apis.py** para buscar y analizar repositorios y habilidades.
   - Usar **REA** para analizar aplicaciones y páginas públicas.

2. **Construcción:**
   - Usar **Workers AI y Gemini con respaldo (ia_respaldo.py)** para generar código.
   - Usar **Python/ffmpeg/Playwright/Chromium en la nube de Claude** para automatizar tareas y generar contenido.
   - Usar **Remotion y Kubo Studio (Blender)** para crear videos.

3. **Verificación:**
   - Usar **Cloudflare Workers + R2** para almacenar y comparar versiones.
   - Usar **Obsidian 2.0** para gestionar notas, buzón, guardián y vigía.

4. **Listo:**
   - Permitir la previsualización y refinamiento del resultado utilizando las herramientas mencionadas.

## Límites y cuidados
- **Licencia:** Respetar la licencia Apache-2.0.
- **Términos:** No copiar código cerrado, imágenes, marcas ni saltarse pagos o bloqueos.
- **Qué NO copiar:** No copiar directamente el código o contenido del software original. Utilizar solo la información obtenida a través de la inspección y análisis para construir una versión propia.

_Ficha escrita por: Workers AI (mistral-small-3.1-24b-instruct, gratis)_

## Aprender a construirlo (build-your-own-x)
- [3D Renderer · How OpenGL works: software rendering in 500 lines of code (C++)](https://github.com/ssloy/tinyrenderer/wiki)

## APIs gratis que ya hacen una parte (public-apis)
- [Minecraft Server Status](https://api.mcsrvstat.us) — API to get Information about a Minecraft Server (llave: No)
- [QR Code Crafter](https://qrcodecrafter.com/qr-code-api) — Generate static QR codes in SVG, PNG, JPG, WebP, PDF, or EPS (llave: No)
