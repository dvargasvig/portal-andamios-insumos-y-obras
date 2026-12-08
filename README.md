# Portal de andamios – Insumos y Obras

Prototipo navegable del portal interno para el alquiler de andamios de Insumos y Obras. Sirve para mostrarlo a gerencia y validar el flujo antes de construir la versión final.

## Qué incluye

Al entrar, `index.html` muestra dos accesos:

| Acceso | Pantallas | Qué puede hacer |
| --- | --- | --- |
| **ADMIN** (con contraseña) | `liquidacion.html`, `control.html`, `admin.html`, `notificacion.html` | Aprobar o rechazar pedidos, liquidar por periodo y ver estados de cuenta, ver el control de andamios por obra, agregar obras, cambiar precios y configurar los avisos al celular |
| **INGENIERO** | `cotizar.html`, `pedido.html`, `devolucion.html`, `incidente.html` | Cotizar un andamio por medidas y saber cuánto sale, pedir entregas o devoluciones, **anunciar una devolución** y **reportar un incidente** (estos dos abren WhatsApp con el mensaje listo para Administración) |

## Cómo verlo

- **En línea:** con GitHub Pages activado (Settings → Pages → Deploy from a branch → `main` / root), queda en `https://dvargasvig.github.io/portal-andamios-insumos-y-obras/`.
- **En el computador:** descarga el repositorio y abre `index.html` en el navegador.

## Cómo probarlo

1. Entra como **INGENIERO** → *Cotizar andamio*, cambia las medidas y pulsa *Convertir en pedido*.
2. Revisa las cantidades y pulsa *Enviar pedido*. Luego *Salir*.
3. Entra como **ADMIN** con la contraseña: el pedido aparece arriba en *Liquidación* para aprobarlo o rechazarlo.
4. En *Obras y precios*, cambia un precio y guarda: la cotización y la liquidación se recalculan con el nuevo valor.

## Contraseña de Admin

La contraseña se valida en el navegador comparando su huella SHA-256 con `ADMIN_HASH` en `assets/app.js`. En un sitio estático esto es solo una barrera para el prototipo, **no es seguridad real**: quien sepa revisar el código puede saltarla. La versión final debe validar el acceso en un servidor.

Para cambiarla, calcula el SHA-256 de la nueva contraseña (por ejemplo en una terminal: `printf 'NuevaClave' | shasum -a 256`) y reemplaza el valor de `ADMIN_HASH`.

## Datos

Los datos vienen del Excel de control (`Control_Andamios_2026.xlsx`) y están en `assets/data.js`: 7 obras, 14 elementos con precio e inventario, precios especiales de Surco y todos los movimientos de entregas y devoluciones. El portal recalcula existencias, costo diario, facturación y estados de cuenta con la misma regla del Excel (al 1–18 de diciembre de 2026 da $10.565.600 antes de IVA, igual que la hoja Facturación).

Para actualizarlo, se reemplaza `assets/data.js` con los datos nuevos del Excel. Los teléfonos de los residentes no se publican.

## WhatsApp de Administración

*Anunciar devolución* (verde) y *Reportar un incidente* (rojo) están en el menú del ingeniero. Arman el mensaje con la obra, la fecha y los detalles, y abren WhatsApp hacia el número de Administración (`WHATSAPP` en `assets/app.js`). El número queda visible en el código público.

## Recordatorio de vacaciones

La página de inicio muestra el aviso de vacaciones colectivas (19 de diciembre de 2026 al 11 de enero de 2027, regreso el 12 de enero) y desaparece solo después del regreso. Las fechas están en `VACACIONES`, en `assets/app.js`. Si un ingeniero pide para una fecha dentro de las vacaciones, el pedido le avisa que se atiende al regreso.

## Datos y reglas del prototipo

- Cobro por valor diario por elemento; se cobra el día de entrega y el de devolución. IVA 19 %.
- El cotizador arma el despiece con tramos de 3,00 m y 1,40 m, cuerpos de 2,00 m, plataformas de 32 cm de ancho y una diagonal por cara en cada cuerpo; avisa si la altura supera 3 veces el lado menor (requiere anclaje).
- Los nombres entre corchetes (`[Obra 2]`, `[Residente]`, `[Nombre del gerente]`…) son espacios por completar.

## Avisos al celular (ntfy)

Cada vez que un ingeniero envía un pedido, el portal publica una notificación en [ntfy.sh](https://ntfy.sh), un servicio gratuito de notificaciones push.

1. Instala la app **ntfy** (Android o iPhone).
2. Toca **+** y suscríbete al canal que aparece en *Admin → Obras y precios → Avisos al celular* (definido en `NTFY_TOPIC`, en `assets/app.js`).
3. Pulsa *Enviar aviso de prueba* para comprobarlo.

Como el repositorio es público, el nombre del canal es visible en el código y cualquiera que lo lea podría enviar mensajes a ese canal. Para el prototipo es aceptable; la versión final debe enviar los avisos desde un servidor (por ejemplo, por WhatsApp Business).

## Límites (es un prototipo)

- No hay servidor ni base de datos: lo que se guarda (pedidos, obras, precios) queda solo en el navegador de quien lo prueba. *Admin → Restaurar datos de ejemplo* vuelve al estado inicial.
- No hay usuarios reales: Admin usa una sola contraseña de prototipo y el acceso de Ingeniero es abierto.
- Los avisos al celular sí llegan, por la app ntfy (ver abajo). El envío por correo y el PDF del estado de cuenta se muestran como serían, pero no se envían ni generan de verdad.

## Siguiente paso para la versión final

Base de datos con obras, elementos, precios por obra y movimientos; usuarios con inicio de sesión real y rol (administrador, ingeniero); notificaciones por WhatsApp o push; generación de remisiones y estados de cuenta en PDF con el logo y la firma *Att: Administración Insumos y Obras*.

## Estructura

```
index.html            Entrada: ADMIN (contraseña) o INGENIERO
pedido.html           Ingeniero · Nuevo pedido
devolucion.html       Ingeniero · Anunciar devolución (WhatsApp)
incidente.html        Ingeniero · Reportar un incidente (WhatsApp)
cotizar.html          Ingeniero · Cotizar andamio
control.html          Admin · Control de andamios
liquidacion.html      Administración · Liquidación y estado de cuenta
admin.html            Administración · Obras, precios y usuarios
notificacion.html     Administración · Así llega el aviso al celular
assets/styles.css     Estilos
assets/data.js        Datos del Excel de control (obras, elementos, precios, movimientos)
assets/app.js         Cálculos (existencias, liquidación, despiece) y lógica de las pantallas
assets/logo.png       Logo de Insumos y Obras
```
