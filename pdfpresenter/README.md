# PDFPresenter

Presenta cualquier PDF **como si fuera un PowerPoint**, con dos pantallas:

- **En tu computadora** ves la consola del presentador: la página actual, la siguiente, un cronómetro, la hora y las herramientas.
- **En el proyector** el público ve solo la página limpia, con lo que señales o subrayes.

Está pensado para **computadoras modestas**: el **modo rendimiento viene activado** y la app no necesita instalar nada más que Node.js.

## ⬇ Descargar para Windows

**[Descargar PDFPresenter-Setup-1.2.1.exe](https://github.com/sanmiguelyt955/PDFPresenter/raw/main/instaladores/PDFPresenter-Setup-1.2.1.exe)** (23 MB) y ábrelo.
No pide permisos de administrador y **no hace falta instalar nada más** (trae su propio Node.js). Crea un acceso directo en el escritorio y en el menú Inicio.

> Windows puede mostrar «Windows protegió tu PC» porque el instalador no está firmado: pulsa **Más información → Ejecutar de todas formas**.

![Consola del presentador](docs/consola.png)

## Cómo se usa (3 pasos)

1. **Abre un PDF** con el botón «Abrir PDF…», o arrástralo a la ventana. Se prepara una sola vez y queda en «Mis PDF».
2. **Abre el proyector** con el botón de arriba a la derecha y lleva esa ventana a la pantalla grande. Pulsa **F** (o doble clic) para pantalla completa.
3. Pulsa **«Empezar a presentar»** y avanza con la **flecha derecha** o la **barra espaciadora**.

Si no sabes qué hace un botón, **pasa el ratón por encima**: la barra con el signo **?** te lo explica en palabras sencillas.

## Qué puedes hacer

| Botón | Qué hace |
|---|---|
| Página anterior / siguiente | Cambia de página (flechas o barra espaciadora) |
| Señalar | Un punto rojo que el público ve donde muevas el ratón |
| Subrayar o dibujar | Marcadores de colores y lápices; el público lo ve al instante |
| Borrar trazos · Deshacer · Rehacer · Limpiar página | Corrige lo que dibujaste |
| Acercar una parte | Dibuja un recuadro y el público lo ve ampliado |
| Pantalla negra | Apaga la imagen un momento sin cerrar el PDF |
| Ver todas las páginas | Todas en pequeño para saltar a la que quieras |
| Cambiar de pantalla | Si el proyector quedó en la pantalla equivocada |
| Cronómetro · «Mi charla dura» | Mide tu tiempo y cambia de color al acercarse el final |

Todas las teclas rápidas están en el botón **«Teclas rápidas»** (o pulsa **?**).

### Mis PDF
Los PDF quedan guardados para volver a abrirlos al instante. Si pasan **14 días sin abrirse**, se quitan solos para no llenar el disco (el archivo PDF original nunca se toca).

### Calidad de imagen: Rendimiento, 1080p o 2K
El botón de arriba («Modo rendimiento (720p)») abre el selector de calidad:

| Calidad | Páginas de hasta | Para qué |
|---|---|---|
| **Rendimiento** (por defecto) | 1280×720 | Computadoras modestas. Abre y cambia de página más rápido. |
| **Alta** | 1920×1080 | Texto nítido en proyectores y televisores Full HD. |
| **Máxima (2K)** | 2560×1440 | Pantallas o proyectores 2K. Necesita una computadora potente. |

- Cada página respeta su forma: un PDF 16:9 queda exactamente a ese tamaño; uno A4 apaisado, a esa altura.
- En modo rendimiento, además, se quitan animaciones, degradados y sombras, el puntero y los trazos se envían la mitad de veces y no se precarga la página siguiente.
![Selector de calidad](docs/calidad.png)

- La calidad se aplica a los PDF que abras desde ese momento. Para mejorar uno ya guardado, **ábrelo otra vez**: se vuelve a preparar con la nueva calidad y sustituye a la copia anterior. En «Mis PDF» se ve con qué calidad está cada uno (720p, 1080p o 2K).

### Actualizaciones desde la app
Como en la Play Store o la App Store: al abrir PDFPresenter (y cada 6 horas) se mira si hay una versión nueva. Si la hay, aparece arriba el botón verde **«Actualizar a X»** con las novedades; un clic y se instala sola, se reinicia y vuelve a abrirse. Se descargan solo los archivos que cambiaron (cada uno se comprueba con su huella SHA-256), tus PDF y ajustes no se tocan y se guarda una copia de la versión anterior. También puedes buscar a mano con **«Buscar actualizaciones»**, al pie de «Mis PDF».

> Si tienes la 1.0.0 o la 1.1.0, instala una vez la 1.2.1 con el instalador: a partir de ahí se actualiza sola.

## Instalar y abrir

En Windows lo más fácil es el **instalador** de arriba. Para desinstalar: menú Inicio → PDFPresenter → Desinstalar (tu historial «Mis PDF» se conserva).

Sin instalador (Windows, Linux o macOS) necesitas **Node.js 22 o más nuevo** (gratis, en https://nodejs.org). Descarga este proyecto (botón verde **Code → Download ZIP**) y descomprímelo.

- **Windows:** doble clic en **`Iniciar PDFPresenter.bat`**.
- **Linux / macOS:** ejecuta `./iniciar.sh`.

Se abre en su propia ventana (Edge, Chrome o Brave en modo aplicación). Los datos se guardan en tu carpeta de usuario (`%APPDATA%\PDFPresenter` en Windows, `~/.local/share/pdfpresenter` en Linux). La app se cierra sola al cerrar todas sus ventanas.

Para desarrollo: `npm start` (abre http://localhost:7800) y `npm test`.

Para publicar una versión nueva (las instalaciones la verán en «Actualizar a…»):
`node tools/make-release.mjs 1.3.0 "Novedad 1" "Novedad 2"` → `npm test` → commit y push a `main`.

Para generar el instalador: `node tools/build-installer.mjs` (necesita `makensis`; en Linux, `apt install nsis`). Descarga Node.js para Windows y comprueba su huella oficial.

> Con Chrome o Edge y dos pantallas, el navegador puede pedir permiso para «administrar ventanas»: acéptalo y el proyector se colocará solo en la segunda pantalla.

## Cómo está hecho

- JavaScript puro, sin dependencias. Servidor local (`server.js`) que solo escucha en este equipo (127.0.0.1).
- Las páginas del PDF se convierten a imagen en el navegador con [pdf.js](https://mozilla.github.io/pdf.js/) (Mozilla, Apache 2.0, en `public/vendor/pdfjs`).
- La consola y el proyector se sincronizan al instante (SSE). Sin servidor, también funciona en un mismo navegador con `BroadcastChannel` e IndexedDB.
- Funciones inspiradas en el presentador libre **pympress**; el código está escrito desde cero. Sale de la sección «Presentar PDF» de [Proclama](https://github.com/sanmiguelyt955/Proclama), ahora como app independiente y con diseño propio.

| Archivo | Para qué |
|---|---|
| `server.js` | Servidor local, guarda páginas y sincroniza las ventanas |
| `launcher.mjs` | Abre la app en su propia ventana |
| `tools/build-installer.mjs` · `tools/installer/` | Instalador de Windows (NSIS) |
| `lib/update.js` · `tools/make-release.mjs` · `release.json` | Actualizaciones desde la app |
| `public/js/presenter.js` | Consola del presentador |
| `public/js/screen.js` · `output.html` | Pantalla del proyector |
| `public/js/pdf-slides.js` | Convierte el PDF en imágenes |
| `public/js/overlay.js` | Puntero, trazos y lupa |
| `public/shared/model.js` | Estado de la presentación y modo rendimiento |

## Licencia
MIT. pdf.js: Apache 2.0.
