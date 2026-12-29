# Actuacion y gestos creibles en video con IA (27 dic 2026)
General, para cualquier producto. [L] leido en la fuente · [S] resumen · [I] deduccion. Cuello de botella: que una cara cambie de emocion sin hablar y se crea.

## Lo que funciona en Muse Video 2 (pruebas publicadas por Atlas Cloud, vendedor de la API) [L]
1. **Acciones fisicas, no adjetivos.** En vez de «triste»: baja la mirada, aprieta los labios, suelta el aire. Otra guia, de Seedance, dice lo mismo: las palabras abstractas dan mala actuacion [S].
2. **Una intencion escondida:** que quiere la persona y que intenta ocultar. «Quiere que se vayan tranquilos y esconde que queria ir». Eso da sentido al gesto.
3. **Tiempo:** pedida a los 4 s, la sonrisa tardo unos 2 s mas en llegar. → 2 a 2,5 s de clip para UN cambio, y no cortar antes de que termine.
4. **La cara de partida tiene que ser la contraria:** si ha de sonreir, empieza neutra; si se le ha de borrar la sonrisa, empieza sonriendo. Por eso la foto de arranque decide.
5. **Lo que cuenta la decepcion es como DESAPARECE la sonrisa** y los labios que se juntan despues. Se entiende sin sonido.
6. **Cara congelada:** pedir un parpadeo, un cambio de mirada, una respiracion o un movimiento leve de hombros. **Cara exagerada:** «restrained, subtle, natural» y un solo cambio.
7. **Si el gesto esta en las manos, que se vean:** en su prueba el primer plano dejo fuera la taza.
8. Aunque pidas «no music», puede meter piano: revisar y quitar.
9. **Corregir una sola cosa por toma.** Revisar primero sin sonido y pedirle a alguien que no leyo el prompt que diga que siente la persona.

## Lo que dicen los estudios de caras
- Que tan de verdad parece una sonrisa depende de **como se va**, mas que de como llega (Horic-Asselin 2020, de 0,2 a 1 s) [L]. Las reales duran mas al irse, son mas lentas y menos simetricas (Guo 2018) [S].
- Ver una emocion en movimiento provoca un reflejo en la cara de quien mira (Sato 2007) [S]; que ese reflejo cause el contagio esta en discusion (Olszanowski 2020) [S].
- Las partes de la cara desincronizadas dan mala espina (Diel 2023, 64 personas) [S]. Los fallos visibles de IA suben la incomodidad y bajan la confianza (408 personas) [S].
- **Una sonrisa que se cree falsa pierde casi todo su efecto; una cara negativa, no** (30 personas) [S]. → Lo mas delicado de revisar son las risas del final, no la tristeza del principio.

## Plantilla
```
@Image1 is the exact first frame. [Persona] wants [que quiere que crean los demas] and hides [lo que siente].
0-1.5s: [gesto visible que ya empezo].
1.5-4s: [la otra persona sale de su atencion]. The smile fades slowly and unevenly, over about two seconds; lips come together; eyes stay on [a quien mira]; one slow blink; a small breath out, shoulders drop slightly. Hold.
Restrained, everyday acting. No tears, no exaggerated sadness. Nobody speaks, mouth closed. Nobody looks at the camera. The person filming moves smoothly with the action; steady, no shake.
```

## Hilos
**Agotados:** acciones fisicas en vez de adjetivos, tiempo por gesto, cara de partida. **Sin cerrar:** como lo hace Muse desde NUESTRA foto y en 4 s (todas sus pruebas eran de 8-10 s y desde texto) y con una persona de 70 años. Solo se sabe probando.
Fuentes: https://www.atlascloud.ai/blog/tips/muse-video-2-cinematic-close-up · https://www.atlascloud.ai/blog/tips/muse-video-2-ai-acting · https://imagepromptshub.com/blog/seedance-2-6-prompts/ · https://pubmed.ncbi.nlm.nih.gov/32596774/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC5826373/ · https://pubmed.ncbi.nlm.nih.gov/16780824/ · https://pubmed.ncbi.nlm.nih.gov/31072246/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC10714471/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC13067884/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC10522659/
