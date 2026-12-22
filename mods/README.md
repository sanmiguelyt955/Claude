# Mods de Claude

- `notas`: panel de notas junto al chat (`/notas`, `/nota texto`), guardadas entre sesiones.
- `cache-timer`: cuenta regresiva de la caché del prompt (`/cache 5m|1h`).
- `modo-privado`: tapa llaves, correos, teléfonos, tarjetas, CURP y RFC en pantalla (`/privado on|off|auto`). Solo tapa lo que se ve; Claude recibe el texto real.
- `modelo-recomendado`: sugiere modelo y esfuerzo según la pregunta (`/modelo <pregunta>`).
- `autoguardado`: al terminar cada turno copia los mods a `mods/`, hace commit y push de todo a GitHub. No sube si detecta una llave secreta ni empuja directo a `main`/`master` (`/guardar`, `/autoguardar on|aviso|off`).
- `comandos`: panel lateral con todos los comandos de tus mods; al tocar uno se escribe en el cuadro de texto. Se muestra y esconde con el botón "📋 Comandos" o con `/comandos`.
- `proceso-producto`: recuerda el proceso de producto nuevo (skills 1, 2, 3, 3.1, 4 y 5), en qué paso vas, y avisa si te saltas uno (`/proceso`, `/proceso listo`, `/proceso ir 3.1`, `/proceso reiniciar`). Para tenerlo en todos los chats se sube el zip a la cuenta (Personalizar → Plugins).

## En el celular

La app móvil no dibuja la barra de arriba del cuadro de texto ni los campos de texto, y no acomoda paneles junto al chat. Por eso cada comando responde también en el chat:
`/comandos` (lista), `/proceso` (pasos del producto), `/notas` (tus notas), `/cache` (cuánto falta), `/privado` (estado), `/modelo <pregunta>`, `/guardar`.
