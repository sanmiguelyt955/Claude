# Pasar el movimiento de un video real al 3D, con manos (27 dic 2026)

## Lo que funcionó
MediaPipe (Google, Apache 2.0) en CPU + largo real de los huesos para la profundidad + el objeto sujeto entre las dos manos. Código: `entregas/baston-taburete/movimiento-real/desde-video/`.

## Herramientas (licencia leída en el repositorio oficial)
| Herramienta | Cuerpo/manos | Licencia | Para nosotros |
|---|---|---|---|
| MediaPipe | los dos | Apache 2.0 | **Elegida**: corre aquí. Floja en profundidad |
| rtmlib / RTMPose | los dos, 2D | código Apache; pesos según los datos de entrenamiento | alternativa, revisar pesos |
| SAM 3D Body (Meta) | los dos | SAM License; acceso con solicitud | la más prometedora si MediaPipe no basta; sin probar |
| GVHMR | cuerpo | licencia propia: no licencia usos comerciales como producir animación | no, y sin manos |
| WHAM | cuerpo | código MIT; modelo corporal aparte | sin manos |
| WiLoR | manos | CC BY-NC-ND | no: prohíbe uso comercial |
| Dyn-HaMR, SMPLer-X | manos / cuerpo entero | no comercial | no |
| FreeMoCap | los dos | AGPL | pide varias cámaras para buen 3D |
| Uthana | los dos | de pago, 0,06 USD/s (dato del vendedor) | reserva |
| Rokoko Vision 3.0 | sin dedos (dato de Rokoko) | de pago | no |

## Reglas
1. Video de persona REAL. Casi todos los anuncios de bastones con asiento en Facebook y TikTok que vimos (8 de 8) parecen hechos con IA: sus manos no enseñan nada.
2. Una toma sin cortes, cámara fija, cuerpo entero y las dos manos visibles.
3. Filtrar el temblor antes de pasar al 3D.
4. El objeto manda en la distancia entre manos; el video manda en su recorrido.
5. Buscar la posición midiendo muchas combinaciones sin dibujar y luego MIRAR la imagen.
6. Comparar el recorrido del codo con el de la persona real, cuadro por cuadro. Ángulo y temblor pueden salir bien con el codo entrando y saliendo.

## Fuentes de video real
Páginas de fabricantes (Ta-Da Chair / step2gold.com) y Bilibili se descargan. YouTube, no. Google/fabricantes chinos: Bilibili av977350998 (producto parecido, plano cortado).

## Hilos
Agotados: licencias de las herramientas conocidas y anuncios en Facebook/TikTok. **Abiertos:** probar SAM 3D Body; video real de una persona de 70 años abriendo el bastón; video real que incluya apoyarlo en el piso y sentarse sin cortes (Ta-Da Series 1, 9,7-12,3 s, sirve en parte).
