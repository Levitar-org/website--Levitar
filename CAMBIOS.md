# Levitar: versión nueva (skills de Emil Kowalski + Apple Design)

La web original (`../website--Levitar-main`) quedó intacta. Esta carpeta es la versión nueva.
Para verla: abrir `index.html` en el navegador (o servir la carpeta con `python -m http.server`).

## Qué se agregó

(Los ejemplos de trabajos con marcas se quitaron a pedido: no hay sección de portfolio ni imágenes de esos proyectos.)

- **Plan interactivo**: el bloque de "Ejemplo de inversión mensual" ahora es una calculadora con interruptores y un control segmentado. El botón "Pedir esta propuesta" completa el formulario con el plan elegido.
- **Menú en celular**: la web original escondía la navegación en pantallas chicas y no ofrecía menú.
- **Navegación que marca la sección actual**, header translúcido con borde solo al hacer scroll.
- **Formulario con validación en línea** y mensajes claros.
- **Más liviana**: el HTML ya no lleva imágenes en base64 (pesaba 426 KB); el cubo se sirve en WebP.

## Revisión de la web original

| Antes | Después | Por qué |
| --- | --- | --- |
| Cubo flotando en bucle de 6 s (`float`, `pulse`, `shadow`) | Cubo quieto que se inclina siguiendo al mouse con resortes independientes en X e Y | Apple: evitar oscilaciones lentas en bucle (~0,2 Hz); el movimiento decorativo con resorte se siente vivo |
| `.btn:hover { translateY(-3px) }` sin `:active` | `:active { scale(0.97) }` en 160 ms + hover solo con mouse | El botón tiene que responder al presionar; el hover en táctil queda "pegado" |
| `.card:hover { translateY(-6px) }` 400 ms | Solo cambia el borde, 200 ms | Hover se ve decenas de veces: reducir; UI por debajo de 300 ms |
| Revelado de 900 ms con delays uniformes `(i%3)*90ms` en toda la página | Una entrada por contenedor, 600 ms, delays decrecientes (0/60/100/130 ms) y menos recorrido en los secundarios | Choreograph: stagger uniforme se ve mecánico; el principal se mueve más |
| `cubic-bezier(.2,.8,.2,1)` genérica | `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` y familia | Curvas fuertes de la casa, nada inventado |
| `prefers-reduced-motion` apaga todo (`animation:none`) | Se mantienen fundidos de opacidad, se quita el movimiento | Menos movimiento no es cero feedback |
| Botón de tema que gira 25° al hover; cambio de tema instantáneo | Íconos sol/luna con fundido + blur; cambio de tema con View Transition | Evitar saltos bruscos de brillo |
| Sin `theme-color`, sin `tap-highlight` transparente, inputs heredando tamaño | `theme-color` por esquema, `touch-action: manipulation`, inputs a 16 px, `user-select: none` en controles | Mobile-native: sin destello gris, sin zoom al escribir, sin demora al tocar |
| Borde fijo bajo el header | Borde que aparece solo cuando el contenido pasa por debajo | Apple: scroll edge en vez de divisor duro |
| Precios que cambian de ancho | `font-variant-numeric: tabular-nums` | Las cifras no saltan |
| Departamento "Diseño" con borde violeta y punto rosa | Cada área con su color | Consistencia |

## Para revisar en un celular de verdad

Lo que no se puede confirmar desde la computadora: la sensación al tocar botones e interruptores y que la barra de estado tome el color del tema. Conviene probarlo en el teléfono.

## Pendiente de tu lado

- El correo del formulario sigue siendo `hola@levitar.com` (igual que la original): cámbialo en `js/site.js` si no es el real.
