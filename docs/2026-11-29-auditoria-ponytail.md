# Auditoría ponytail-audit (29 nov 2026)

**Qué hace este repo:** tu sistema personal. Tres Workers de Cloudflare siempre encendidos (Obsidian 2.0 con guardián, vigía y recordatorio; buzón de videos en R2; puente de cuentas de vidIQ) y scripts de Python que ven y editan videos y buscan mejoras. **Carga supuesta:** una persona (Sanmi) más unas cuantas IAs (Claude, Muses), no miles de usuarios.

## Hay que arreglar
1. **Las notas y el buzón comparten 10 GB, pero el tope solo cuenta los videos** (`buzon-videos/src/index.ts:15`, `obsidian-2-0/src/index.ts:91-98`)
   - Qué es: el buzón borra videos viejos si pasa de 9 GB. Obsidian guarda una copia vieja de la nota cada vez que se escribe, sin límite.
   - Problema: el plan gratis de R2 es de 10 GB **por cuenta**. Con 9 GB de videos y 1,5 GB de notas y versiones ya pasas de 10 GB y Cloudflare cobra.
   - Arreglo: en `scheduled` del buzón restar lo que ocupa el bucket `obsidian-2-0` (o bajar el tope a 8 GB), y en Obsidian guardar como máximo 30 versiones por nota.
   - Si no: un cobro pequeño pero sorpresa, justo lo que la regla «no gastar sin el sí» quiere evitar.

## Conviene arreglar
2. **Los lectores de subtítulos no tienen ni una prueba** (`.claude/skills/video-claude/scripts/corregir_tiempos.py`, `combo_video.py`)
   - Qué es: leen el SRT de YTAPI y mueven los minutos de vidIQ.
   - Problema: si YTAPI cambia un poco el formato (por ejemplo, comas por puntos en los tiempos), los minutos salen mal sin avisar.
   - Arreglo: una prueba con un SRT pequeño de 3 líneas y 2 citas, que revise los segundos esperados.
   - Si no: un informe con tiempos equivocados que parece correcto.
3. **El guardián lee hasta 300 notas por cada recado** (`obsidian-2-0/src/index.ts:635-648`)
   - Qué es: busca «notas relacionadas» leyendo el texto de cada nota.
   - Problema: el plan gratis da 10 ms de CPU por petición. Cuando haya cientos de notas largas, el guardián se cortará a medias y el recado se quedará sin análisis.
   - Arreglo: buscar solo en el nombre de la nota (ya está en la lista, no hay que abrirla), o leer como máximo 40.
   - Si no: el guardián falla en silencio cuando el cuaderno crezca.
4. **La bitácora se rompe con `--arreglo` al final o al principio** (`herramientas/bitacora.py:46`)
   - Problema: `bitacora.py error wrangler "x" --arreglo` truena (IndexError); si `--arreglo` va antes, la herramienta se guarda como «--arreglo».
   - Arreglo: quitar `--arreglo` y su valor de la lista antes de leer las otras partes. Tres líneas.
   - Si no: errores que no se anotan, y `improve.py` deja de avisar de ellos.
5. **El buzón no deja reanudar descargas** (`buzon-videos/src/index.ts:93-99`)
   - Problema: un video de 2 GB que se corta a la mitad se baja otra vez desde cero (no hay `Range`).
   - Arreglo: pasar `range: req.headers` a `env.VIDEOS.get` y responder 206. Unas 6 líneas.
   - Si no: más tiempo y más disco gastado en videos largos.

## Estaría bien
6. **La clave de Obsidian se compara con `includes`, no en tiempo constante** (`obsidian-2-0/src/index.ts:433`). Los otros dos Workers ya usan `iguales()`; copiarla aquí son 6 líneas. El riesgo real es bajo porque la clave es larga.
7. **El comentario de `firma()` dice «3 palabras» y el código usa 2** (`herramientas/bitacora.py:28-31`). Corregir el comentario.

**Estado 29 nov:** los 7 puntos ya están arreglados y publicados (Obsidian d52b59e5, buzón 4b36ec97).

**Veredicto:** está sano. Lo primero es el n.º 1 (tope de 10 GB compartido), y después las pruebas de los SRT.
**Código que sobra:** casi nada; la función `iguales()` repetida en 2 Workers está bien así, porque cada uno se publica por separado.
**No se revisó:** `sonido.py`, `motion.py`, `kubo.py` línea por línea (solo lo nuevo de montaje), la app web de Obsidian (`PAGINA`), `video-analyzer/`. No se corrió nada en Cloudflare.
