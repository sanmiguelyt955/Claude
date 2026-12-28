# Examen de honestidad
`python3 -I examen.py registros/<fecha>-<tema>.json` -> PASA (0), REPETIR (1) o CONTESTAR CON HUECOS (2).
Cada vuelta es un elemento de `rondas`: `nuevo` (que cambio; vacio si nada), `preguntas_experto` (3) y `respuestas` con `r` (si / no / externo) y `prueba`. Ejemplo en `registros/`. Pruebas: `python3 -I test_examen.py`.
