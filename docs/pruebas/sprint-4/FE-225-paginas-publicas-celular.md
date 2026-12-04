# FE-225 · Páginas públicas en celular

Responsable: Gemina Ponce · HU: FE-216 · Fecha: 03/12/2026 · Base: `main` en `fa0dc8a`.
Datos: solo los ficticios del modo simulado (`npm run dev:simulado`). No se probó con el portal desplegado.

## Cómo se midió

Chrome 158 sin ventana, con emulación de pantalla táctil en 360 y 390 px (celular) y sin ella en 768 y 1280 px. En cada página se comparó el ancho del contenido con el de la pantalla, se buscaron elementos que se salen por la derecha, enlaces y botones de menos de 44 px de alto o ancho, y errores en la consola.

Páginas revisadas: inicio (`/`, con servicios, actividades y contacto), `/publicaciones`, un detalle de publicación, `/investigaciones` y un detalle de investigación.

## Hallazgos y corrección

| # | Hallazgo (antes) | Corrección |
| --- | --- | --- |
| 1 | En 360 y 390 px **las cinco páginas se desplazaban de lado**: el contenido medía 404 px. Causa: el menú del encabezado no cabía y «Contacto» quedaba cortado («Conto…»). | `PlantillaPublica.tsx`: el menú puede pasar a una segunda línea y se reduce su relleno lateral en pantallas angostas. |
| 2 | El botón «Personal» caía a una fila propia debajo del logo. | Menos separación entre logo y botón en celular; ambos caben en una fila. |
| 3 | Enlaces de 20 a 24 px de alto, difíciles de tocar con el dedo: logo, «Contactar» de cada tarjeta, «Cómo llegar», «Ver todas las publicaciones / investigaciones», enlaces del pie de página (y el teléfono). | Alto mínimo de 44 px (`min-h-11`). En el pie, solo en celular. `EnlaceVolver` recibe un parámetro opcional `className`; las pantallas privadas no cambian. |

## Resultado después de la corrección

- 360 y 390 px: el ancho del contenido es igual al de la pantalla (360 y 390) en las cinco páginas. Sin elementos fuera de pantalla, sin imágenes rotas y sin errores en la consola.
- 768 y 1280 px: sin cambios de diseño. En el pie de página los enlaces conservan su altura habitual, a propósito.
- En 390 px el menú completo cabe en una fila. En 360 y 375 px «Contacto» pasa a la segunda fila, completo y tocable. En 412 px no se verificó el desborde, solo el encabezado.

## Pruebas automáticas

`npx vitest run src/features/publico src/features/recorridos src/componentes`: 6 archivos, 58 pruebas aprobadas. `oxlint` y `tsc -b` sin errores. No se corrió la suite completa del frontend ni el backend.

## Pendiente y fuera de alcance

- Textos de 12 px: las etiquetas «Curso», «Campaña» e «Investigación» (componente `Insignia`, compartido con pantallas privadas) y la línea de derechos del pie.
- Los enlaces «Conocer la Fundación» y «Ver campañas…» de la pantalla de ingreso miden 20 px de alto. Es una pantalla privada (FE-224).
- La verificación independiente en celular y escritorio es de FE-226 (Emilia); estas mediciones no la reemplazan.
- No se cambió el contenido institucional aprobado.
