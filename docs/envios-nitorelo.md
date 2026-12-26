# Envios y precios de Nitorelo (26 dic 2026)
**Correccion:** la revision anterior decia que EE. UU. y España no podian comprar. Era falso. La tienda usa el envio **por mercados** (Shopify Markets) y el «perfil de envio» que se leyo no afecta al pago.

## Como quedo (comprobado con lectura y en la tienda publica)
- «Envío gratis y asegurado», 0, activo en Mexico, Chile e Internacional (EE. UU. lo hereda). Antes: «Envío Gratis y con Seguimiento» / «Envío Gratis y Asegurado».
- Probado con un carrito real, sin pagar: Estados Unidos, España, Mexico, Chile, Nicaragua y Colombia muestran esa tarifa a 0.
- En Mexico, «Estándar» y «Expreso» ya estaban apagados.
- El perfil viejo tambien se cambio (sin efecto en el pago): se borro «Estándar», se añadio la tarifa gratis y una zona «Resto del mundo».
- Para cambiar envios: `marketUpdate` > `delivery.shipping`, no `deliveryProfileUpdate`.

| Mercado | Antes | Ahora |
|---|---|---|
| Base, EE. UU. y paises en dolares | 60 USD | 59,99 USD |
| Mexico (fijo) | 1.192 MXN | 1.199 MXN |
| Chile (fijo) | 62.000 CLP | 61.999 CLP |
| España | 57,95 EUR | 57,95 EUR |

Las otras monedas las convierte y redondea Shopify (Peru 214 PEN, Guatemala 469 GTQ, Costa Rica 27.200 CRC, Rep. Dominicana 3.800 DOP…). Un .99 exacto ahi pide un mercado por pais.
Pendiente: que la politica diga que cubre «asegurado» y confirmar con el proveedor costo y destinos.
