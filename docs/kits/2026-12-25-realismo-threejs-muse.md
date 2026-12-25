# Por que se ven tan reales y como lograrlo (25 dic 2026)
Vistos con transcripcion (YTAPI) e imagenes descritas por vidIQ. No se vieron a 30 fps: YouTube pide comprobar que no es un robot.

## Conclusion
1. **La persona realista la pone Muse, no Three.js.** 8DVWyRjdcXA y l7j-oxpvKDg: su 3D son munecos de bloques.
2. **Lo que si es Three.js puro no lleva gente** (faro jA0s0xSOGek, templo nm07dM5N970, Galata tmnlZ0lrjrI, motor Y3a5_rwRzRY) o le tapa la cara (ciclista y nino de H3h1OoKkXDo; primera persona en iE7BJUccv3k). Y3a5: «empieza con una cosa, no una persona: se mueven tiesas». 8AgNQGP28aU usa MakeHuman, como nosotros, y admite que se ven rigidas.
3. **Los dos tutoriales NO suben el video 3D a Muse**: copia el aspecto de bloques. Pasan los numeros por escrito (segundo, camara, accion, luz, sonido). En nuestra prueba con el 3D como referencia no copio el aspecto, pero si los brazos tiesos.

## Que aplicar en Three.js
Luz y fondo de una foto HDR real (polyhaven.com, CC0; probado: `personas/real.html`), sol lateral o por detras, sombras suaves pegadas al suelo, desenfoque, grano, texturas con rugosidad, niebla. No pedir «hazlo mejor»: mirar cuadros fijos y nombrar cada fallo. Antes de renderizar, revisar cuadros sueltos.

## Que aplicar en Muse (6eOvZnWAmPc, mas de 100 clips)
- Ficha de persona: cara de frente y de perfil, grandes y del mismo tamano; cuerpo pequeno. Los otros dos tutoriales: ropa **sin cabeza**.
- Si alguien sale mal colocado, cambiar la **foto del fondo**, no el prompt (10 de 13 fallaron; con otra foto, 8 de 8 bien).
- Prompt corto, unos 500 caracteres: solo lo que se ve, en orden. Con 2.000 fallo.
- Gestos: escribir lo que piensa la persona y darle tiempo (8 -> 15 s).
- No nombrar lo que no se quiere (dijo «luz de semaforo» y salio un semaforo).
- Sonido de ambiente continuo debajo de todos los cortes. Saco 3-4 tomas por escena.

## Estilo en numeros (8DVWyRjdcXA 2:59)
Color 92 % naranja/azul, luz 24 % mas clara de un lado, camara 5 % de pantalla/s, corte 2,3 s, rostro 34 % del alto. El nuestro: `entregas/baston-taburete/estilo.md`.

## Playwright
- **CLI 0.1.27** instalado y probado: `npm i @playwright/cli`, config con `executablePath` /opt/pw-browsers/chromium. Elegido para agentes (su propia documentacion lo recomienda por gastar menos tokens). «500 % menos» no es exacto: el video LO8uDHDlyA0 dice 114.000 frente a 27.000 tokens, unas 4 veces menos (76 %); no lo medimos.
- MCP: solo para sesiones largas y exploratorias. Python y .NET: lo mismo en otro lenguaje, no hacen falta.
- **YouTube: bloqueado** («confirm you're not a bot», 429). No se salta. **Instagram y TikTok: abren** los perfiles; los videos se bajan con yt-dlp.
