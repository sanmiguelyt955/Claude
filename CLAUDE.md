# Instrucciones permanentes

## Guardar todo en GitHub

- Al terminar el trabajo de cada conversación (Claude Code o Claude Cowork), sube todo a este repositorio (`sanmiguelyt955/claude`): código, mods, documentos, notas y resultados.
- Objetivo: no perder nunca información. Nada debe quedar solo en el contenedor de la sesión, porque se borra al terminar.
- Haz commit con un mensaje claro y push a la rama designada de la sesión. No crees Pull Request salvo que el usuario lo pida.
- Si algo no cabe en el repo (secretos, claves, tokens), no lo subas: avisa al usuario.
- El usuario habla español: responde en español.

## Reglas para crear apps (todas las apps)

- **Actualizaciones desde la app** (como Play Store / App Store), obligatorio en toda app:
  - `release.json` con versión, fecha, novedades y SHA-256 + tamaño de cada archivo; se genera con `tools/make-release.mjs <versión> "novedad"…`.
  - `lib/update.js`: compara versiones (semver), descarga solo los archivos que cambiaron, verifica el SHA-256, guarda copia de la versión anterior en `data/backup/<versión>` y reinicia si hace falta. Las páginas abiertas se recargan solas.
  - Botón «Actualizar a X» que solo aparece si la versión publicada es MÁS NUEVA, con las novedades y un clic para instalar.
  - La ventana muestra siempre **«Versión actual: X»** y **«Versión de la actualización: Y»** (o «Versión publicada» si son iguales, con «✔ Son la misma… no hay nada que actualizar»), para no ofrecer una actualización que es la misma versión.
  - Botón manual «Buscar actualizaciones» y la versión instalada visible. Comprueba al abrir y cada 6 h.
  - Publicar = `make-release` + pruebas + commit y push a `main` del repo de la app (de ahí descargan las instalaciones). Nunca reutilizar un número de versión ya publicado.
- **Instalador .exe de Windows** (NSIS, por usuario, sin permisos de administrador) con Node incluido, accesos directos y desinstalador; cierra la app abierta antes de reemplazar archivos.
- **Modo rendimiento activado por defecto**, pensado para computadoras modestas (sin animaciones ni sombras, menos memoria); opciones de calidad más alta para quien pueda.
- **Diseño bonito y propio** de cada app y **muy intuitivo**: textos sencillos que entienda alguien que no sabe nada, cada botón dice lo que hace, ayuda al pasar el ratón.
- Probar de verdad (Playwright + capturas) antes de publicar, y responder siempre en español.
