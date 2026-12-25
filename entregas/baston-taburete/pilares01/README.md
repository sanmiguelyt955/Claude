# Pilares del video 01 (24 dic 2026)
Gastado: 6,495 creditos = 4,935 (3 fotos y 3 tomas) + 1,56 (rehacer escenas). Las dos partes, con el si de Sanmi.
| Version | Archivo | Estado |
|---|---|---|
| Fondo (feria de noche) | `fondo-feria-de-noche.mp4`, 12,4 s | Lista. 1,645 creditos |
| Persona (papa e hijo) | `persona-papa-e-hijo.mp4`, 12,1 s | Lista. 2,125 creditos |
| Texto | `texto-feria-manana.mp4`, 12,4 s | Lista para el 25: toma de la feria espejada con otro gancho. Segundo y ultimo uso de esa toma |
Texto original (`toma-texto.mp4`): descartada. La repeticion de 1,08 creditos salio mal por el prompt (ver SKILL de muse-video-2).
Para el pilar Musica usar la toma de Persona, no la de la feria.

## Cambio de rumbo (24 dic, tarde): manda workflowoe
Los pilares se hacen sobre el video 01 real (`video3/toma1-13s.mp4`) cambiando UNA cosa. `01-pilar-texto.mp4` = mismo video, solo cambia el primer texto. Gratis.
`texto-feria-manana.mp4`: no se usa como pilar (cambia texto y fondo a la vez). `persona-papa-e-hijo.mp4` y `fondo-feria-de-noche.mp4`: escenas nuevas, no aislan un pilar; quedan como «hermanos» para despues.
Persona y Fondo se rehacen con Wan 3.0 480P sobre la toma original: falta el si de Sanmi.

## Revision de Sanmi (24 dic)
- `fondo-feria-de-noche.mp4` y `texto-feria-manana.mp4`: DESCARTADOS. La silla se desintegra (0,42-0,63 s) y sobresale un tubo de mas al abrir. No se arregla editando.
- `persona-papa-e-hijo.mp4` (v3): silla se rompe 0,45 s, boca 0,50, grito 0,60-1,55. Antes el grito sonaba en 0,10. Montaje: `unir_persona.sh` -> `voz_persona.py` -> `montar.py`.

## Escenas rehechas (24 dic, 1,44 creditos; total del dia 7,935)
- `escena-fondo-abrir.mp4`: APROBADA en revision (un mango, tres patas plateadas).
- `escena-persona-caida-v1.mp4` y `escena-fondo-caida-v1.mp4`: silla y labios bien, pero gritan mirando a la camara; en Persona un nino del fondo se desvanece (0,6-0,9 s). No listas.
- Prompt corregido en `rehacer_v2.py`. Montaje: `unir_v2.py` (sin mover voces) -> `montar.py`.

## Veredicto con critico-nitorelo.md (24 dic)
- `01-pilar-texto.mp4`: NO publicar. Pata negra y mango detras de la espalda (escenas 2 y 3 del video 01 original).
- Persona y Fondo: CORREGIR la caida (miran a la camara).

## LISTOS PARA PUBLICAR (24 dic, tarde)
- `persona-papa-e-hijo.mp4` (v5, 12,0 s): silla 0,45 s, grito 0,70-1,60 con labios, mira al papa. 3,085 creditos.
- `fondo-feria-de-noche.mp4` (v5, 11,5 s): silla 0,60 s, susto de la hija 0,85-1,20. Sin «¡Cuidado, mama!»: Muse la puso en 1,80, con la mama ya en el suelo, y se corto. Primer texto hasta 2,4 s (`T1=2.4`). 3,085 creditos.
- Gasto del dia: 8,895 creditos.

## Segunda critica (24 dic)
- Fondo, escena 4 (7,5 s al final): el mango no se ve, aunque deberia asomar delante. En Persona si asoma. Rehacerla: 4 s = 0,48.
- Persona, escena 4: solo se ven dos patas; la tercera queda detras de su pierna.
- Descripciones cambiadas al angulo «vuelvan a salir juntos» y sin «adultos mayores» en la frase.
- `oir_mezcla.py` no termino en 170 s con los dos videos a la vez: sin esa comprobacion.

## Tercer video del 24 dic: `juntos-papa-e-hijo.mp4` (9,75 s, 0 creditos)
- Tomas de Persona sin la caida, en espejo y otro orden: baile, abre el baston, se sienta, abrazo. Script `montar_juntos.py`.
- Cancion: «La vida es un carnaval» (Celia Cruz), golpe 20,8 s en el corte 7,25. Cortes 1,67/5,04/7,25. -14,7 LUFS.
- Prueba: abrir con el momento juntos contra abrir con la caida. No subir a TikTok (repite tomas). Es el 2.o uso de la toma: no habra 3.o.
- Defecto: se ven los restos de la silla rota detras del papa sin que se vea la caida.

## Publicados el 24 dic 2026 (en la hoja: 07 Persona, 08 Fondo, 09 Juntos; 04-06 eran los rechazados)
| N. | TikTok | Instagram | YouTube | Facebook |
|---|---|---|---|---|
| 07 | 17:56 `7723023717269343506` | 17:57 `DhWbzWExBK-` | 18:03 `FS68yoLLEG0` | 17:59 `1230217702997528` |
| 08 | 18:05 `7723025841034251538` | 18:05 `DhWcwPGxNM_` | 18:08 `SMc0owb5aVw` | 18:05 `1201340582316074` |
| 09 | 18:09 `7723026934346550535` | 18:09 `DhWdNiFRAS4` | `NWnrG4-2_8Y` (sin hora) | 18:10 `1235901018764499` |
- La hora de Instagram sale del codigo del enlace: aproximada.
- Los tres salieron en unos 15 minutos y en Nochebuena: comparar con cuidado.
