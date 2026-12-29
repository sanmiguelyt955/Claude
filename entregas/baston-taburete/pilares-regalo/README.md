# Pilares de «El regalo envuelto» (28 dic 2026, noche; SIN publicar; 0 creditos)
Ganador: 36.000 en YouTube a ~22 h (>5.000). Un solo cambio por video: `otra cancion` (Volare; texto igual, conserva «Comenta ASIENTO» para que la prueba sea limpia) y `otro texto` (misma cancion).
Repiten las mismas tomas: no subirlos a TikTok; no usar esas tomas una tercera vez.
**Pilar emocion/velocidad, PROPUESTO, sin generar:** mismas fotos y guion con la camara en movimiento suave. 3 clips = 1,44; empezar por el clip 2 (se abre) = 0,48. Es la prueba limpia de si el movimiento sube las visitas.

## Clip 2/3 con camara en movimiento (28 dic, 0,48, aprobado). NO SIRVE para publicar
- **Movimiento: conseguido.** 85 % de la imagen en movimiento (antes 16 %; reels de Sanmi 38 %). Sin temblor: 0,07 px de mediana sobre 360, casi como la camara fija (0,04).
- Actuacion viva: la hija se sorprende y rie, la mama palmea el asiento, la fila camina.
- **FALLO GRAVE: cuatro patas** desde ~0,75 s. El tubo del mango baja recto aparte y no cruza la union. Producto falso.
- Tambien: corta las cabezas desde ~3 s.
- Causa probable: demasiado a la vez (transformacion + camara + acercamiento) y mi prompt no decia que el tubo del mango ES una de las tres patas.
**Repeticion propuesta (0,48, falta su si):** arrancar de `arranque-medio-abierto.png` (cuadro 36 del clip bueno, tres tubos ya cruzados), camara que rodea sin acercarse tanto, cabezas dentro.

## Clip 2/3, version RAPIDA (29 dic): propuesta, sin generar (0,48; falta el si de Sanmi)
`clip2-rapido.prompt.txt` + `arranque-medio-abierto.png`. Sustituye a la repeticion anterior, que seguia siendo lenta. Abre en 0,4 s, medio segundo claro, se sienta en 1,2 s, brazos arriba. Es el pilar emocion/velocidad del ganador.
Se rechaza si: mas de tres patas, corta cabezas, apoya su peso en el mango, tiembla, o mide menos de 16 de accion y 40 de golpe (`medir_ritmo.py`).
Riesgo: sentarse tan rapido y girar es dificil para Muse. Si falla, separar en dos planos (abrir / sentarse).
Acelerar los clips viejos a 1,5x no sirve: accion 5,3 / 7,9 / 2,8 contra 16.

### Resultado (29 dic, 0,48): RECHAZADO por Sanmi: rapido pero sin logica (celebran que alguien abra un asiento). No usar
`clip2-rapido.mp4` (original) y `clip2-rapido-corte.mp4` (el que se usa, 3,5 s).
| | Clip viejo | Rapido con corte | Reels |
|---|---|---|---|
| Accion | (video entero 3,4) | 24 | 16 |
| Golpes | 11 | 40 | 48 |
| Rato quieto | 3,8 s | 0,4 s | 1,2 s |
- Tres patas en todos los cuadros revisados, un mango, cabezas enteras, hija y fila reaccionan.
- Fallo: de 1,5 a 1,9 s el mango gira solo al centro mientras ella se monta. Quitado con corte de salto (gratis).
- Las manos rozan el borde izquierdo con los brazos en alto.
- **Que funciono:** arrancar con el baston ya medio abierto y bien, decir que son tres tubos y que el del mango es una pata, acciones de medio segundo, sin «calm».
Creditos del video: 0,96. Faltan clip 1 (abre el regalo) y clip 3 (final): 0,96 -> 1,92. Primero, su boceto 3D para que Sanmi lo apruebe.
**Rechazado el 29 dic:** los numeros eran buenos y el video no. El fallo estaba en el guion de Claude (brazos en alto, salto, aplausos), no en Muse. Ver `docs/psicologia/filtro-logica.md`. Nueva historia: `../fui-por-una-silla/guion.md`. No se generan los clips 1 y 3.
