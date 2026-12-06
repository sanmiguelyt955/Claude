# Estudio de ProPresenter y qué se llevó a Proclama

Proclama 0.5.0 añade funciones que se inspiran en [ProPresenter](https://www.renewedvision.com/propresenter) (Renewed Vision),
el programa de presentación más usado en iglesias grandes. Este documento explica cómo se estudió, qué se hizo y qué no.

## 1. Postura legal: comportamiento documentado, código propio

- ProPresenter es **software propietario y de pago**. No se descargó, no se ejecutó, no se descompiló y no se copió nada de él
  (ni código, ni iconos, ni textos, ni diseños de pantalla).
- REA (morluto/rea), la herramienta de ingeniería inversa que se usó con pympress, rechaza expresamente reproducir software
  propietario. Por eso aquí **no se analizó el programa**: se estudió solo su comportamiento público, el que cualquiera puede leer
  en su manual y en sus tutoriales.
- Las funciones y los atajos de teclado no están protegidos por derechos de autor. Todo lo de Proclama está escrito desde cero
  en JavaScript, con la arquitectura y la interfaz que ya tenía.

## 2. Método

| Paso | Herramienta | Resultado |
|---|---|---|
| 1. ¿Se puede observar el programa con REA? | `rea capture-desktop-application` (REA 7.0.0) | **No.** ProPresenter solo existe para macOS y Windows, pide licencia, y REA no está pensado para estudiar software propietario. |
| 2. Capturar su documentación pública con REA | `rea capture-browser-scenario` sobre la página oficial de atajos de teclado (`support.renewedvision.com`, artículo 360042123293) | Funcionó (evidencia `ev_164584d8…`), pero REA solo registra la carga del navegador y la red, no el texto. Sirvió como constancia de la fuente, no para leerla. |
| 3. Leer la documentación | Página oficial de atajos de teclado y listas de tutoriales oficiales (Timers, Messages, Props, Stage, Looks) | Lista de funciones, atajos `F1`–`F7` y conceptos de capas |

## 3. Mapa de funciones

| Función de ProPresenter | En Proclama 0.5.0 |
|---|---|
| **Capas** (diapositiva, medios/fondo, props, mensajes, audio) que se quitan por separado: `F1` todo, `F2` diapositiva, `F3` medios, `F4` props, `F5` audio, `F6` mensaje | **Sí.** Fila «Quitar» en el panel En pantalla con los mismos atajos. Cada botón se marca cuando su capa tiene algo y se apaga cuando está vacía. También en el control remoto y en la API (`clear-all`, `clear-media`…). |
| **Capa de medios** independiente: un video o imagen de fondo que se queda mientras cambian las letras | **Sí.** Botón «De fondo» en Imágenes y videos. Sustituye el fondo del tema hasta que se quita con `F3`. |
| **Props**: gráficos encima de todo (logo de esquina, rótulos) | **Sí.** Pestaña Extras: imagen, video o rótulo de texto, en 7 posiciones (esquinas, franja inferior, centro, pantalla completa) y con tamaño ajustable. |
| **Mensajes con *tokens***: plantillas con campos que se rellenan al mostrarlas | **Sí.** Pestaña Extras, con campos `{así}`. Al mostrar el mensaje, Proclama pide cada dato y enseña cómo quedará. Usa la franja de alertas. |
| **Audio** (bin y listas de reproducción) | **Sí, sencillo.** Música que suena en la computadora del operador, con repetir, «seguir con la siguiente» y volumen. Sin fundidos ni varias listas. |
| **Temporizadores**: cuenta atrás, cuenta hasta una hora del día y cronómetro | **Sí.** Los tres modos se muestran en el proyector y en la pantalla del escenario. Solo hay uno a la vez (ProPresenter permite varios). |
| **Grupos** de canción con color y atajos de teclado | **Sí.** Fila de botones Verso 1, Coro, Puente… sobre las diapositivas en vivo. Atajos: `1`–`9` para el verso n y `Mayús` + inicial para los demás grupos. |
| **Línea de tiempo / avance automático** y presentaciones en bucle (anuncios) | **Sí.** «Avance automático» cada 5–60 s, con o sin repetición. Con servidor lo lleva el servidor, así no depende de una ventana. |
| Pantallas de escenario configurables | Parcial: la pantalla de escenario ya mostraba la diapositiva actual, la siguiente, la hora, el temporizador y los mensajes. No hay editor de diseño. |
| **Looks** (cada salida muestra capas distintas) | **No.** Proclama tiene una sola salida de proyector. |
| **Macros**, MIDI, edición de diapositivas con varias cajas | **No** (queda como pendiente). |

## 4. Diferencias a propósito

- **Todo a la vista y en español claro**: «Quitar: Todo · Texto · Fondo · Props · Audio · Mensaje», sin menús.
- **Equipos modestos**: props y fondo viajan como pequeños objetos en el estado en vivo. El audio se reproduce en una sola
  ventana, la del operador. En modo de bajo consumo, un prop de video se ve como imagen fija en el panel del operador.
- **El audio no sale por el proyector**: suena en la computadora del operador, que es la que suele estar conectada al sonido.

## 5. Límites conocidos

- Un solo temporizador a la vez y una sola franja de mensajes.
- El audio necesita que la ventana del operador esté abierta. Si el navegador bloquea el sonido automático, hay que tocar la
  página una vez.
- Sin servidor, el avance automático lo lleva la ventana del operador.
- No se probó contra ProPresenter real (no hay copia ni licencia). Se probó Proclama en Chromium: capas, `F1`–`F6`, props,
  mensajes, audio, temporizadores, avance automático y grupos.
