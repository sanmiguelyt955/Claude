# Cómo se mueve la gente según su edad y su sexo (26 dic 2026)
**[D]** leído en la fuente · **[M]** medido por Claude sobre grabaciones reales · **[I]** decisión nuestra.

## La fuente principal: movimientos grabados, no inventados
**CeTI-Age-Kinematics** (Pogrzeba y otros, *Scientific Data* 2025, doi 10.1038/s41597-025-04818-y; datos doi 10.6084/m9.figshare.26983645).
- 32 personas: 20 de 66-75 años (10 mujeres, 10 hombres) y 12 de 19-28 (7 y 5). Cuerpo y dedos, 100 cuadros por segundo, 30 tareas, archivos BVH.
- Licencia **CC BY 4.0**: uso comercial permitido **con crédito**.
- Límites: personas sanas de Alemania, sin bastón. No hay nadie de 40-60 años ni nadie que casi se caiga.
- Otras: CMU (libre, casi todo jóvenes), Leeds 1521 (137 personas con prótesis de cadera, 1 GB), 100STYLE (caminar «Old», CC BY 4.0).

## Números
| Acción | Mayores | Jóvenes | De dónde sale |
|---|---|---|---|
| Sentarse, a su ritmo | 1,97 s de media (grupo de 20 a 78 años) | igual grupo | [D] Kerr 1997, 50 personas |
| Levantarse, a su ritmo | 1,91 s (los mayores, distintos al subir) | igual grupo | [D] Kerr 1997 |
| Sentarse **lo más rápido posible** | mujer 0,70 s · hombre 0,67 s | 0,58 · 0,57 s | [M] 64 grabaciones; es el límite, no lo normal |
| Levantarse **lo más rápido posible** | mujer 0,63 s · hombre 0,60 s | 0,51 · 0,55 s | [M] |
| Agacharse a dejar algo a la altura de la rodilla | 1,02 s (los dos) | mujer 1,24 · hombre 1,00 s | [M] 31 personas |
| Enderezarse | 0,86-0,87 s | 0,92 s | [M] |
| Inclinación del tronco en eso | mujer 45° · hombre 40° | 49° · 57° | [M] |
| Tronco al sentarse | unos 10° menos que un joven | — | [D] Dubost 2005 |
| Mano más rápida moviendo un objeto en una mesa | 1,1-1,4 m/s | 1,0-1,35 m/s | [M] pico, no media |
| Caminar normal | de 1,43 m/s (hombre de 40-49) a 0,94 m/s (mujer de 80+) | | [D] Bohannon 2011, 23.111 personas |
| Recuperarse de una caída hacia delante con un paso | hombre de 73: hasta 23,9° · mujer de 74: 16,2°, y 5 de 10 no pudieron | 32,5° · 30,7° | [D] Thelen 1997, Wojcik 1999 |

## Lo que cambia con la edad y el sexo
1. **Moviendo objetos con calma, un mayor sano no es mucho más lento con las manos.** La regla «máximo 0,8 m/s» era demasiado estricta.
2. Sí cambia el **cuerpo entero**: se inclinan menos, se sientan con el tronco más recto y tardan más cuando van deprisa.
3. **Se frenan al final** de sentarse, como quien apunta (Mourey 1998): no caen sobre el asiento.
4. Una mujer mayor recupera el equilibrio **peor** que un hombre de su edad: con ella, el «casi se cae» tiene que ser pequeño y con apoyo.
5. **El cuerpo no se queda recto cuando las manos bajan:** cadera, espalda y cabeza bajan juntas. Eso faltaba en nuestro 3D y por eso se veía falso.

## Reglas para el 3D y para Muse
- Tronco, cadera, piernas y cabeza: **siempre de una grabación real**, de alguien del mismo sexo y la edad más cercana. Las manos se llevan al objeto con cinemática inversa.
- Sentarse o levantarse: 1,6-2,2 s. Menos de 1 s, solo si es una carrera.
- Una persona mayor que se levanta sin silla **apoya las manos en los muslos**.
- La mirada va a lo que hace con las manos; al final, a la otra persona o al objeto, nunca hacia la cámara.
- Guion: `entregas/baston-taburete/movimiento-real/`.

## Fallo encontrado
En el clip 1 del Video 5, el señor se sentaba en 0,6 s (más rápido que el límite medido) y se levantaba en menos de 1 s, sin manos, desde una sentadilla.

## Fuentes
Kerr: pubmed 11415728 · Mourey: 16296673 · Dubost: 15842189 · Thelen: 9008663 · Wojcik: 10026662 · Bohannon: 21820535 · Revisión de 17 estudios (Sadeh 2023): 37639862

## Codo, alcance y mirada (ampliacion del 26 dic 2026)
**Fallo corregido:** en el 3D el codo llegaba a 0 grados y parecia doblado al reves. Causa: el punto de agarre quedaba al 111-123 % del largo del brazo.
| Dato | Fuente |
|---|---|
| Gente real, al llegar abajo: codo a 11-21 grados en mayores y 15-30 en jovenes; minimo de toda la toma, 5-10. **El brazo real si se estira casi por completo**; lo falso era el 0 exacto y el codo hacia fuera | [M] CeTI, 64 tomas, `codo.py` |
| La mayoria de tareas diarias usan de 30 a 130 grados de flexion; atarse el zapato, 15 | [D] 1981, pmid 7240327 |
| La gente deja 15-20 grados sin usar aunque pueda estirar mas | [D] 1994, pmid 8053798 (levantarse de una silla) |
| Los mayores alcanzan 4,8 % menos (sentados) y usan menos el tronco cuando pueden | [D] 2008, pmid 18516833 |
| La mano acelera y frena suave, como una campana; los tirones gastan mas energia | [D] 2021, pmid 34927584 |
| **Los ojos llegan antes que la mano** al punto que va a tocar | [D] Johansson 2001, pmid 11517279 |
| Al sentarse tardan mas que al levantarse y frenan justo antes del asiento; los mayores se inclinan unos 10 grados menos | [D] pmid 16296673 y 15842189 |
| Al perder el equilibrio usan mas los brazos que los jovenes, pero agarran mas lento | [D] 2006, pmid 16926197 |
| La gente nota si un salto no respeta la gravedad y cree que algo va a caer antes de que fisicamente caiga | [D] pmid 39288810; juicio de equilibrio (resumen) |

**Regla del 3D:** minimo 24 grados (mas que lo real, a proposito: Muse exagera el brazo recto), codo atras, agarre a no mas del 90-95 % del brazo, mirada primero y mano despues.
