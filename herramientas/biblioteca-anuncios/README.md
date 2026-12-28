# Biblioteca de anuncios de Meta
Gratis y sin cuenta. Usa el Chromium de Playwright.
1. `node buscar.js salida.json "regex del producto" activos "MX:nombre" "US:name"`: lista los anuncios del producto, por dias encendidos.
2. `node buscar.js salida.json "regex" todos "ES:nombre"`: España tambien enseña los apagados del ultimo año.
3. `node detalle.js ID ID`: alcance en la UE por edad y sexo.
4. `node video.js ID ID`: texto, tienda y enlace del video. Los videos ajenos no se suben al repo.

Limites: 3-4 busquedas por minuto y no mas de 2 procesos. Si se va rapido, Meta contesta «no hay» siendo falso (28 dic 2026: 0 y despues 310); el buscador reintenta y lo marca «SIN RESPUESTA». No enseña gasto, clics ni ventas. Fuera de la UE y Reino Unido solo se ven los activos. Fuente: https://transparency.meta.com/en-us/researchtools/ad-library-tools/
El regex deja pasar historias largas que mencionan un baston: leer el texto antes de contarlas.
