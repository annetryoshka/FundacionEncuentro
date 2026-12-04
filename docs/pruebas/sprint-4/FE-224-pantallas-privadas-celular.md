# FE-224 · Ajustar las pantallas privadas para celular

- **Historia:** FE-216, utilizar las pantallas principales desde celular.
- **Responsable:** Jorge Calizaya (frontend). Las páginas públicas son de Gemina; la verificación en celular y escritorio, de Emilia.
- **Base:** `main` en `07a37b4`, rama `feature/FE-224-FE-230-front`.
- **Fecha:** 2026-12-04 (America/La_Paz). API simulada y datos ficticios.
- **Herramienta:** Chromium con emulación de celular (`isMobile`, táctil, escala 2), mediante `frontend/scripts/auditar-celular.mjs`.
- **Resultado:** 32 pantallas privadas × 2 anchos = **64 recorridos**. **0** con desplazamiento horizontal de la página, **0** elementos fuera de la pantalla y **0** errores de JavaScript. Se corrigieron 4 problemas de uso que la medición sola no detectaba.

## 1. Qué se midió

En cada pantalla, a 360 × 780 y 390 × 780 px:

- **Desplazamiento horizontal de la página:** `scrollWidth` del documento comparado con el ancho de la ventana.
- **Elementos fuera de la pantalla:** que no estén dentro de un contenedor con desplazamiento propio. Así, una tabla ancha dentro de su caja no cuenta como falla, porque es lo que pide FE-216.
- **Errores de JavaScript.**
- **Revisión visual** de la captura completa de cada pantalla: superposiciones, botones fuera de alcance y textos cortados.

## 2. Problemas encontrados y corregidos

| # | Problema | Dónde | Corrección |
|---|---|---|---|
| 1 | El menú principal se deslizaba de lado y a 360 px solo se veían 3 de las 8 secciones de dirección (Inicio, Carpetas, Investigación), sin ninguna señal de que había más | `componentes/Plantilla.tsx` | En celular, un botón **Menú** muestra la sección actual y cuántas hay, y abre la lista completa en vertical. Se cierra al elegir una sección. En pantallas desde 640 px el menú sigue horizontal, como antes. |
| 2 | Las pestañas de la carpeta (Familia, Genograma, Diagnóstico…) también se deslizaban sin señal, y la pestaña activa podía quedar cortada («Diagnóst…») | `features/expediente/SeccionCarpeta.tsx` | La pestaña activa se centra al abrir la pantalla y el borde se difumina donde hay más pestañas escondidas. Mismo comportamiento para el menú en tabletas (`componentes/useDesplazamientoHorizontal.ts`). |
| 3 | En Gastos, el botón «mes siguiente» bajaba solo a la segunda línea, separado de «mes anterior» | `features/gastos/PaginaGastos.tsx` | Las dos flechas y el selector de mes quedan en una fila; el nombre del mes va debajo. |
| 4 | Los enlaces «Volver a…» tenían 20 px de alto para tocar | `componentes/ui.tsx` (`EnlaceVolver`) | Área táctil de 32 px sin mover el diseño. |

Lo que ya estaba bien y se mantuvo: la tabla de indicadores por ciudad se reemplaza por tarjetas en celular, la tabla de revisión de importación tiene su propio desplazamiento, y los diálogos (genograma y recorridos guiados) ocupan el ancho disponible.

## 3. Resultados por pantalla (después de las correcciones)

✅ = sin desplazamiento horizontal de la página ni elementos fuera de la pantalla.

| Rol | Pantalla | 360 px | 390 px |
|---|---|---|---|
| direccion | `/inicio` | ✅ | ✅ |
| direccion | `/carpetas` | ✅ | ✅ |
| direccion | `/carpetas/nueva` | ✅ | ✅ |
| direccion | `/carpetas/:id` | ✅ | ✅ |
| direccion | `/carpetas/:id/familia` | ✅ | ✅ |
| direccion | `/carpetas/:id/genograma` | ✅ | ✅ |
| direccion | `/carpetas/:id/historial` | ✅ | ✅ |
| direccion | `/carpetas/:id/constancia` | ✅ | ✅ |
| direccion | `/carpetas/:id/diagnostico` | ✅ | ✅ |
| direccion | `/carpetas/:id/sesiones` | ✅ | ✅ |
| direccion | `/carpetas/:id/sesiones/nueva` | ✅ | ✅ |
| direccion | `/carpetas/:id/sesiones/:sesion` | ✅ | ✅ |
| direccion | `/carpetas/:id/pagos` | ✅ | ✅ |
| direccion | `/carpetas/:id/investigacion` | ✅ | ✅ |
| direccion | `/importaciones` | ✅ | ✅ |
| direccion | `/investigacion` | ✅ | ✅ |
| direccion | `/indicadores` | ✅ | ✅ |
| direccion | `/gastos` | ✅ | ✅ |
| direccion | `/usuarios` | ✅ | ✅ |
| direccion | `/difusion` | ✅ | ✅ |
| direccion | `/difusion/nueva` | ✅ | ✅ |
| direccion | `/difusion/:pub` | ✅ | ✅ |
| direccion | `/articulos` | ✅ | ✅ |
| direccion | `/articulos/nuevo` | ✅ | ✅ |
| direccion | `/articulos/:art` | ✅ | ✅ |
| sofia | `/inicio` | ✅ | ✅ |
| sofia | `/carpetas` | ✅ | ✅ |
| sofia | `/carpetas/:id` | ✅ | ✅ |
| sofia | `/carpetas/:id/informes` | ✅ | ✅ |
| sofia | `/carpetas/:id/diagnostico` | ✅ | ✅ |
| apoyo | `/inicio` | ✅ | ✅ |
| apoyo | `/difusion` | ✅ | ✅ |

## 4. Evidencia

Capturas en `docs/pruebas/sprint-4/FE-224/`:

- `360-menu-cerrado.png`, `360-menu-abierto.png`, `390-menu-cerrado.png`, `390-menu-abierto.png`: el menú nuevo.
- `360-apartados-diagnostico.png`, `390-apartados-diagnostico.png`, `360-apartados-pagos.png`, `390-apartados-pagos.png`: la pestaña activa centrada y el borde difuminado.
- `360-gastos-mes.png`: el selector de mes en una fila.
- `1280-escritorio-diagnostico.png`: en escritorio el menú y las pestañas siguen como antes.

Prueba automática nueva en `componentes/Plantilla.test.tsx`: el botón Menú abre las 8 secciones, cambia `aria-expanded` y se cierra al elegir Gastos. Suite completa: 367/367 en 44 archivos; lint, tipos y build sin errores.

## 5. Cómo repetir

```bash
cd frontend
npm run dev:simulado                         # en una terminal
npm install --no-save playwright             # una vez; no cambia package.json
npx playwright install chromium              # una vez
node scripts/auditar-celular.mjs             # en otra terminal
```

El script deja las capturas y `resultado.json` en `frontend/auditoria-celular/`, carpeta ignorada por Git.

## 6. Límites

- Emulación de Chromium, no un celular físico. Falta comprobar Safari en iPhone y el teclado en pantalla, que pueden tapar campos (le corresponde a Emilia en la verificación de FE-216).
- Los selectores de fecha y mes muestran el formato del idioma del navegador (por ejemplo «December 2026» en un Chrome en inglés); no depende de la aplicación.
- El botón de ayuda «?» flota abajo a la derecha y, mientras se desplaza la página, puede tapar por un momento el final de una fila. Al llegar al final de la página no tapa contenido, porque queda sobre el pie.
