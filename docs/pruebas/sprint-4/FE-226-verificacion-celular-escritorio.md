# FE-226 — Verificar la visualización en celular y escritorio

- **Historia:** FE-216, utilizar las pantallas principales desde celular.
- **Base probada:** rama `feature/FE-224-FE-230-front` (PR #109, commit `04ac666`, sobre `main` `07a37b4`). Incluye FE-224 (Jorge) y lo que hay en `main` de las páginas públicas (FE-225, Gemina).
- **Responsable QA:** Emilia Crespo.
- **Fecha de ejecución:** 2026-12-04 (America/La_Paz).
- **Entorno:** `npm run dev:simulado` (API simulada, datos ficticios) en el navegador integrado de Claude (Chromium). Cuenta ficticia de dirección.
- **Anchos:** 360 × 780 y 390 × 780 (celular) y 1366 (escritorio).
- **Resultado global:** 31 pantallas × 3 anchos = **93 mediciones**. La primera pasada encontró **2 defectos** de desplazamiento horizontal en celular (FE226-01 y FE226-02). **Se corrigieron y se volvió a medir: 93/93 sin desplazamiento horizontal**, 0 errores de JavaScript y 0 controles tapados que impidan operar. Interfaz 367/367; lint y tipos sin errores.

## 1. Cómo se midió

1. **Medición en lote.** Cada pantalla se cargó en un marco del ancho indicado. En cada una se midió:
   - cuánto más ancha que la ventana es la página;
   - qué elementos quedan fuera de la pantalla sin estar dentro de un contenedor con desplazamiento propio (una tabla ancha dentro de su caja no cuenta como falla);
   - qué controles quedan tapados por otro elemento;
   - los errores de JavaScript.
2. **Confirmación en ventana de celular real.** Todo lo que salió marcado se repitió con el navegador emulando un celular Android de 360 px (sin barra de desplazamiento de escritorio), con capturas.
3. **Formularios abiertos.** Diagnóstico («Editar ficha») y familia («Editar composición» + «Agregar integrante») a 360 px: se midió el desbordamiento y si «Guardar ficha» se puede tocar.

No se usó Playwright: la medición de Jorge (FE-224) lo requiere y no está instalado en el proyecto.

## 2. Resultados

✅ = sin desplazamiento horizontal de la página ni elementos fuera de la pantalla. ❌ → ✅ = defecto de la primera pasada (ver sección 3), corregido y vuelto a medir.

### Sin sesión (login y portal público)

| Pantalla | 360 | 390 | 1366 |
|---|---|---|---|
| `/login` | ✅ | ✅ | ✅ |
| `/` portada | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |
| `/#servicios` | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |
| `/#contacto` | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |
| `/publicaciones` | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |
| `/publicaciones/:id` (curso) | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |
| `/publicaciones/:id` (campaña) | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |
| `/investigaciones` | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |
| `/investigaciones/:id` | ❌ → ✅ FE226-01 | ❌ → ✅ FE226-01 | ✅ |

### Con sesión (dirección)

| Pantalla | 360 | 390 | 1366 |
|---|---|---|---|
| `/inicio` | ✅ | ✅ | ✅ |
| `/carpetas` (listado) | ❌ → ✅ FE226-02 | ✅ | ✅ |
| `/carpetas/nueva` | ✅ | ✅ | ✅ |
| `/carpetas/:id` (ficha) | ✅ | ✅ | ✅ |
| `/carpetas/:id/familia` | ✅ | ✅ | ✅ |
| `/carpetas/:id/genograma` | ✅ | ✅ | ✅ |
| `/carpetas/:id/diagnostico` | ✅ | ✅ | ✅ |
| `/carpetas/:id/historial` | ✅ | ✅ | ✅ |
| `/carpetas/:id/constancia` | ✅ | ✅ | ✅ |
| `/carpetas/:id/sesiones` | ✅ | ✅ | ✅ |
| `/carpetas/:id/sesiones/nueva` | ✅ | ✅ | ✅ |
| `/carpetas/:id/sesiones/:sesion` | ✅ | ✅ | ✅ |
| `/carpetas/:id/pagos` | ✅ | ✅ | ✅ |
| `/carpetas/:id/informes` (dirección no tiene acceso: mensaje) | ✅ | ✅ | ✅ |
| `/indicadores` | ✅ | ✅ | ✅ |
| `/gastos` | ✅ | ✅ | ✅ |
| `/usuarios` | ✅ | ✅ | ✅ |
| `/difusion` | ✅ | ✅ | ✅ |
| `/difusion/nueva` | ✅ | ✅ | ✅ |
| `/importaciones` | ✅ | ✅ | ✅ |
| `/investigacion` | ✅ | ✅ | ✅ |
| `/articulos/nuevo` | ✅ | ✅ | ✅ |

### Formularios abiertos (360 px, ventana de celular)

| Formulario | Resultado |
|---|---|
| Diagnóstico, «Editar ficha» | ✅ Página de 360 px, ningún campo fuera; «Guardar ficha» y «Cancelar» se pueden tocar |
| Familia, «Editar composición» + «Agregar integrante» (48 campos) | ✅ Página de 360 px, ningún campo fuera; los campos ocupan el ancho disponible |
| Menú de celular (FE-224) | ✅ El botón «Menú» muestra la sección actual y «8 secciones» |

## 3. Defectos

| ID | Dónde | Qué pasa | Evidencia | Gravedad | Corresponde a |
|---|---|---|---|---|---|
| FE226-01 | Encabezado del portal público (`features/publico/PlantillaPublica.tsx`, `<nav aria-label="Portal">`), en todas las páginas públicas | Los 4 enlaces (Inicio, Actividades, Investigaciones, Contacto) no caben en una fila por debajo de unos 404 px. El menú no se parte en dos líneas ni tiene desplazamiento propio, así que «Contacto» queda cortado («Conte…») y **toda la página** se desplaza de lado: 404 px de ancho en una ventana de 360. | Ventana de 360: enlace «Contacto» de 312 a 403 px; `scrollWidth` de la página = 404 | Media: el enlace se alcanza deslizando la página, pero se ve cortado y la página «baila» de lado | Gemina (FE-225). Ya estaba en `main`; no lo introduce el PR #109 |
| FE226-02 | Paginación del listado de carpetas (`features/carpetas/PaginaCarpetas.tsx`, `<nav aria-label="Paginación">`) | A 360 px, «Anterior», «Página 1 de 2» y «Siguiente» no caben: «Siguiente» llega hasta el píxel 367 y la página se desplaza 7 px de lado. A 390 px está bien. | Ventana de 360: botón de 223 a 367 px; `scrollWidth` = 367 | Baja: el botón se ve y se puede tocar | Jorge (FE-224) |

Ninguno impedía operar, pero FE-216 pide que no haya desplazamiento horizontal de la página.

### Corrección y nueva comprobación

| ID | Corrección | Nueva medición |
|---|---|---|
| FE226-01 | `PlantillaPublica.tsx`: en celular, los enlaces del menú usan letra de 13 px y menos relleno lateral, y el menú aprovecha los márgenes del encabezado. Si una pantalla fuera aún más angosta, los enlaces pasan a una segunda línea en vez de salirse. Desde 640 px el menú queda igual que antes. | Ventana de 360: los 4 enlaces en una fila (Contacto de 276 a 350 px), página de 360 px. Las 9 páginas sin sesión a 360, 390 y 1366: ancho sobrante 0, ningún elemento fuera y menú en 1 fila. Los enlaces conservan 44 px de alto para tocar. |
| FE226-02 | `PaginaCarpetas.tsx`: en celular, «Página 1 de 2» va en su propia fila arriba y «Anterior» y «Siguiente» debajo. Desde 640 px queda igual que antes. Se conserva la marca `data-recorrido="paginacion"`, y el texto del recorrido sigue correcto. | Ventana de 360: «Siguiente» de 199 a 344 px, página de 360 px. `/carpetas` a 360, 390 y 1366: ancho sobrante 0. |

La segunda medición ocultó la barra de desplazamiento del marco, para que el ancho útil fuera exactamente 360 o 390 px.

## 4. Observaciones (no son defectos)

- El botón flotante de ayuda «?» tapa el borde derecho de «Guardar ficha» cuando ese botón queda en la parte de abajo de la pantalla. El centro del botón se puede tocar, y al seguir bajando ya no lo tapa. Coincide con el límite que anotó Jorge en FE-224.
- Es una emulación de Chromium, no un celular físico. No se probó Safari en iPhone ni si el teclado en pantalla tapa campos.
- En escritorio solo se midió a 1366 px.

## 5. Pendiente para cerrar

- [x] Corregir FE226-01 y FE226-02 (2026-12-04).
- [x] Repetir las filas con ❌ a 360, 390 y 1366 px: todas sin desplazamiento horizontal.
- [x] Interfaz completa 367/367, lint y tipos sin errores.
- [ ] Repetir con `main` después de fusionar el PR #109.
