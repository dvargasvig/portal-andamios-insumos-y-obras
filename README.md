# Portal de andamios – Insumos y Obras

Prototipo navegable del portal interno para el alquiler de andamios de Insumos y Obras. Sirve para mostrarlo a gerencia y validar el flujo antes de construir la versión final.

## Qué incluye

| Rol | Pantallas | Qué puede hacer |
| --- | --- | --- |
| Ingeniero de obra | `pedido.html`, `cotizar.html` | Hacer pedidos de entrega o devolución, cotizar un andamio por medidas (largo, ancho, altura, días) y convertir la cotización en pedido |
| Gerente | `control.html` | Ver, sin editar, qué tiene cada obra, el costo diario, el acumulado del mes, los pedidos pendientes y los movimientos |
| Administración | `liquidacion.html`, `admin.html`, `notificacion.html` | Aprobar o rechazar pedidos, liquidar por periodo, ver el estado de cuenta, agregar obras, cambiar precios y configurar los avisos al celular |

`index.html` es la entrada: desde ahí se elige el rol.

## Cómo verlo

- **En línea:** con GitHub Pages activado (Settings → Pages → Deploy from a branch → `main` / root), queda en `https://<usuario>.github.io/<repositorio>/`.
- **En el computador:** descarga el repositorio y abre `index.html` en el navegador.

## Cómo probarlo

1. Entra como **Ingeniero** → *Cotizar andamio*, cambia las medidas y pulsa *Convertir en pedido*.
2. Revisa las cantidades y pulsa *Enviar pedido*.
3. Entra como **Administración** → *Liquidación*: el pedido aparece arriba para aprobarlo o rechazarlo.
4. En *Admin*, cambia un precio y guarda: la cotización y la liquidación se recalculan con el nuevo valor.

## Datos y reglas del prototipo

- Precios de lista de los 11 elementos (valor diario por elemento) y movimientos reales de la obra 1234 Wellnest de noviembre de 2026.
- Cobro por valor diario por elemento; se cobra el día de entrega y el de devolución. IVA 19 %.
- El cotizador arma el despiece con tramos de 3,00 m y 1,40 m, cuerpos de 2,00 m, plataformas de 32 cm de ancho y una diagonal por cara en cada cuerpo; avisa si la altura supera 3 veces el lado menor (requiere anclaje).
- Los nombres entre corchetes (`[Obra 2]`, `[Residente]`, `[Nombre del gerente]`…) son espacios por completar.

## Límites (es un prototipo)

- No hay servidor ni base de datos: lo que se guarda (pedidos, obras, precios) queda solo en el navegador de quien lo prueba. *Admin → Restaurar datos de ejemplo* vuelve al estado inicial.
- No hay inicio de sesión: el rol se elige en la página de inicio.
- Los avisos al celular, el envío por correo y el PDF del estado de cuenta se muestran como serían, pero no se envían ni generan de verdad.

## Siguiente paso para la versión final

Base de datos con obras, elementos, precios por obra y movimientos; usuarios con rol (administrador, gerente, ingeniero); notificaciones por WhatsApp o push; generación de remisiones y estados de cuenta en PDF con el logo y la firma *Att: Administración Insumos y Obras*.

## Estructura

```
index.html            Entrada y selección de rol
pedido.html           Ingeniero · Nuevo pedido
cotizar.html          Ingeniero · Cotizar andamio
control.html          Gerente · Control de andamios
liquidacion.html      Administración · Liquidación y estado de cuenta
admin.html            Administración · Obras, precios y usuarios
notificacion.html     Administración · Así llega el aviso al celular
assets/styles.css     Estilos
assets/app.js         Datos de ejemplo, cálculo del despiece y lógica de las pantallas
assets/logo.png       Logo de Insumos y Obras
```
