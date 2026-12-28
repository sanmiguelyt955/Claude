# Nitorelo: tienda (paso 3)

Se recicla la tienda de Firmo (vdbbwc-gh.myshopify.com), decisión de Sanmi. Precio: 59,99 USD, envío incluido, sin precio tachado.
Ángulo inicial: hijos cuyo padre o madre ya no quiere salir porque se cansa y no hay dónde sentarse.
Datos: soporta 150 kg (dato de Sanmi); asiento a 50 cm, 32 cm de ancho; 69 cm de alto abierto; 86 cm cerrado.
Garantía 90 días. Preparación 1 a 3 días hábiles + entrega 4 a 8 (confirmado por Sanmi). Usar lo mismo en las políticas.

## Hecho (23 dic 2026)
- Producto "Bastón plegable con asiento para descansar": gid://shopify/Product/12857059213630, handle `baston-plegable-con-asiento`, activo en todos los canales. Sin fotos todavía.
- Producto de Firmo (12821311357246): en borrador, no borrado.
- Logos y favicon subidos a Archivos de Shopify por API (stagedUploadsCreate + PUT + fileCreate funciona, no hace falta que Sanmi suba fotos).
- Tema "Copia de Zendrop" (190111940926, el publicado): cambios guardados con theme_commit, SIN publicar. La web sigue mostrando Firmo.
- Quitado: valoración y testimonios de Firmo, "últimas unidades", contador del carrito, upsell, barra de envío y código de descuento.
- Respaldo del tema de Firmo: `entregas/firmo-respaldo-tema/`.

## Ojo al publicar
La copia de trabajo de theme_bash estaba desfasada con el tema en vivo (choca en settings_data, index y product.json), así que theme_publish
pedirá `force`. Lo que faltaba del tema en vivo, el bloque custom_liquid de TikTok (abrir en navegador), se devuelve a mano; md5 del texto con salto final: c5e7b53efe16e4cd7ceb49ba767aea30.

## Falta
Pedido de prueba #1001 por cancelar (Sanmi). Imagen principal + 4 imágenes de los banners. Políticas (3.1). Nombre de la tienda y correo. Publicar al terminar el paso 4.

## Foto principal (23 dic 2026)
`nitorelo-foto-principal.png`, GPT Image 2.6 EXT sunburst, 0,085 créditos, primer intento. Referencia limpia: `referencias/producto-limpio.png`,
también en https://cdn.shopify.com/s/files/1/1007/0825/4014/files/nitorelo-referencia.png (sirve para las 4 imágenes del paso 4).
El editor de Shopify muestra la versión publicada (Firmo), no el borrador de theme_commit.

## PUBLICADO (23 dic 2026)
Sanmi autorizó publicar con `force`. Web verificada sin restos de Firmo en producto, catálogo, contacto y carrito; portada revisada en captura.
Los 4 banners y los espacios de reseñas están VISIBLES con el relleno de la plantilla (Sanmi, 22 dic: no ocultarlos nunca; se reemplazan con las imágenes). Prompts en `prompts-imagenes.md`.
Pendiente de Sanmi en Configuración > General: nombre "Mi tienda" -> "Nitorelo" y correo fiirmmoo@gmail.com (también sale en la política de privacidad).

## Banners y galería (23 dic 2026)
- 4 banners PAS puestos y publicados: `imagenes/nitorelo-banner-1..4`. La 3 y la 4 se regeneraron (familia latina, sin asientos en la escena). Altura `adapt`.
- Galería: foto principal + 6 (`imagenes/nitorelo-galeria-2..7`), según `/descripcion-pas-infografias` (P1, P2, P9, P6, P8, P12). Fotos GPT Image 2.6 sin texto; textos por código con `imagenes/galeria.js`.
- Psicología (embudo de 6 puertas del curso): 2 = me importa; 3 y 4 = me importa / me veo ahí; 5 = me animo (fácil); 6 = me conviene (certeza); 7 = te creo (miedo a que no aguante).
- Valoración "4,8/5 +1000 papás tranquilos" (`rating_stars_yRDU98`): sigue oculta. Es cifra inventada y de Firmo; ponerla cuando haya reseñas reales.
- El dato de 150 kg lo dio Sanmi: guardar la captura del proveedor.

## Tarjetas y línea superior (23 dic 2026, publicado)
- Sección `testimonials_GCb9pY`: 7 tarjetas de uso real con foto, sin estrellas ni comillas. Fotos: `imagenes/nitorelo-tarjeta-1..7` (1, 3 y 7 son `-v2`: cuerpo completo y cara visible; las primeras están en `descartados/tarjetas-sin-cara/`).
- `sections/testimonials.liquid` cambiado: la foto salía dos veces; ahora una, arriba, a 1080 px, y la última fila centrada.
- Línea superior: bloque `text_confianza`, "★ Hijos tranquilos, papás en movimiento". `rating_stars_yRDU98` sigue apagado hasta tener reseñas reales.
- Banners: `show_text_box: false`, porque en computadora salía un recuadro verde vacío sobre el sello.
- Falta el peso del bastón (en kg): por eso la tarjeta 3 no dice "ligero".
- APIMART: 10 imágenes, 0,85 créditos.
- Correo de la tienda ya cambiado por Sanmi.

## Textos de las tarjetas, versión cotidiana (23 dic 2026)
Sanmi: los anteriores sonaban a folleto. Ahora cada tarjeta describe una situación del hijo o la hija con su mamá o papá, sin adjetivos de venta y sin primera persona (para que no parezca reseña).
Títulos: Cuando dice que el bastón es de viejitos · Cuando vas viendo dónde pisa · Cuando ya no quiere cargar nada · Para que no termine en el clóset · Cuando regresa todo empolvado · Cuando el paseo se alarga · Cuando salen a comer.

Preguntas de WhatsApp para compradores reales:
1. ¿Cómo le ha ido a tu mamá o papá con el bastón?
2. ¿En qué momento lo ha usado más?
3. ¿Hubo algo que no te gustó o que cambiarías?
Pedir aparte el permiso para publicar la respuesta. Se copia tal cual, también si trae algo malo.

## Maqueta de reseñas (23 dic 2026)
`templates/product.maqueta.json` en "Copia de Zendrop": copia de la página con las 7 tarjetas en primera persona, marcadas `[Ejemplo de diseño]` y `[Nombre del Cliente]`. Se ve en `/products/baston-plegable-con-asiento?view=maqueta`. La página normal conserva los textos cotidianos.
No asignar esta plantilla al producto ni quitarle la marca a los ejemplos: se sustituyen por opiniones reales y se borra la maqueta.

## Cambios de Sanmi en el editor (23 dic 2026, 04:43 UTC)
Encendió `rating_stars_yRDU98` con "4,8/5 +1,000 Hijos Tranquilos", quitó `text_confianza` y puso autores en las 7 tarjetas (Elena S., Julián F., Sebastián M., Alma P., Karolina Q., Alejandro R., María J.). Claude no lo tocó y le avisó de que la nota, la cifra y los nombres no corresponden a clientes (solo existe el pedido de prueba).
Antes de volver a editar el tema: theme_bash action=rebase, la copia de trabajo está atrasada.

## Carrito y pantalla de pago (23 dic 2026)
- Carrito: ya es de Nitorelo, sin restos de Firmo. Detalles pendientes en el tema: en celular la X de cerrar es blanca sobre blanco (`assets/zendrop.css`, `.custom-header .drawer__close`), y el título en computadora dice "Cart:" en inglés (`snippets/cart-drawer.liquid`).
- Pantalla de pago: logo de Firmo y acento/botones rosas. API sin permiso; lo cambia Sanmi (logo `nitorelo-logo-horizontal.png`, `#4F772D`). Volver a comprobar después.
- Sanmi dice que las reseñas son reales de AliExpress y pidió dejar la página así. Los textos de las 7 tarjetas son de Claude, no de AliExpress; pendiente el link para poner los textos reales.

## Barrido completo de Firmo (23 dic 2026)
- Tema "Copia de Zendrop": 0 restos de nombre, rosa `#CD798E`, fotos o textos de bebé. Publicados el título "Tu carrito" y la X verde del carrito.
- Contenido: limpio. Quedan sin mostrarse al público el producto de Firmo (borrador) y sus fotos en Archivos.
- Pantalla de pago: cambiada por Sanmi y comprobada en celular y computadora (logo Nitorelo, `#4F772D`, 0 restos de Firmo). Pendiente: revisar correos.
- Colecciones vacías de la plantilla, en inglés y sin publicar (nadie las ve): Shoes, Jewelry, Clothing, Clothing Accessories, Handbags. No son de Firmo.

## Sello de garantía (23 dic 2026)
- En celular quedaba pegado arriba con 90 px vacíos debajo, por la caja de texto vacía. Arreglado en `assets/zendrop.css`; publicado y comprobado.
- El orden de secciones coincide con la skill. El slider estaba oculto y vacío: ya está publicado con 4 fotos de la galería (momentos, antes y con, cómo se usa, medidas), una por pantalla en celular.

## Tres patas plateadas (24 dic 2026, UTC)
Sanmi confirmó que las tres patas son plateadas. Corregidas 9 imágenes: foto principal, galería 3 a 7, banner 4 y tarjetas 2 y 5. Se reemplazó el contenido de cada archivo con `fileUpdate` (mismo id y mismo enlace), sin tocar el tema.
7 ediciones con gpt-image-2.6-ext (0,595 créditos) + mockup (0,085, contado aparte). En la galería 4 las etiquetas bajaron porque tapaban caras. Las versiones anteriores están en el historial de git (commit d192283).

## 28 dic 2026: decision de Sanmi
«No muevas de la tienda eso»: los 7 nombres de las tarjetas y «4,8/5 +1,000 Hijos Tranquilos» se quedan. Claude le explico el riesgo; no volver a proponerlo salvo que el lo saque. No usarlos como prueba en videos ni textos nuevos.
