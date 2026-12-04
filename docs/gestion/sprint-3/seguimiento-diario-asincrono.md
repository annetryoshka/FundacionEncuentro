# Seguimiento diario asíncrono del Sprint 3

Sprint: **FE Sprint 3** · Inicio en Jira: 2026-11-23 · Cierre en Jira: 2026-11-30 · Objetivo del sprint: ficha familiar y genograma, residencia, difusión, informes y exportaciones, importación e investigación; resolver reglas y logout, e integrar y documentar para dedicar el Sprint 4 a mejoras y cierre.

## Cómo coordinamos

El equipo no tuvo reuniones diarias de horario fijo. Cada integrante trabajó en su tiempo libre y la coordinación fue **asíncrona**: mensajes del grupo, tablero de Jira, ramas y pull requests en GitHub.

Este documento **reconstruye** el seguimiento de cada día a partir de dos fuentes que se pueden comprobar:

- el historial de commits de `main` (fecha, autor y mensaje);
- las fechas de resolución de las subtareas e historias en Jira.

No son actas de reuniones. Las preguntas de la daily se responden así: **Hecho** (qué se terminó ese día), **Siguiente** (lo que se retomó el día siguiente) e **Impedimentos y decisiones**.

## Eventos del sprint

| Evento | Cómo se hizo | Evidencia | Estado |
| --- | --- | --- | --- |
| Planificación | Inicio del sprint en Jira el 2026-11-23; especificaciones de entrada y plan del sprint ese mismo día | 13 documentos de Andrea y 10 de Gemina del 23-11 (ver abajo) | Hecha de forma asíncrona |
| Coordinación diaria | Asíncrona, por el grupo y Jira | Tabla de la sección siguiente | Hecha de forma asíncrona |
| Review | Asíncrona: revisión por historia y regresión integral de la versión final | Acta FE-196 (26-11) y regresión FE-200 (27-11) | Hecha de forma asíncrona |
| Retrospectiva | Por escrito al cierre, sin reunión | «Mejoras para Sprint 4» del acta FE-196 y mejora indicada en el burndown | Hecha por escrito |

Participación de cada integrante en los eventos: [participacion-gemina.md](participacion-gemina.md) y [participacion-jorge.md](participacion-jorge.md).

## Seguimiento por día

Commits en `main` por día: 23-11: 23 · 24-11: 10 · 25-11: 8 · 26-11: 82 · 27-11: 13 · 30-11: 1 (137 en total).

| Día | Hecho | Siguiente | Impedimentos y decisiones |
| --- | --- | --- | --- |
| **Lun 23-11** | Andrea: 13 documentos de especificación (FE-123, 129, 134, 140, 151, 156, 162, 167, 172, 177, 182, 188, 195). Gemina: plan y gestión del sprint (FE-201, 202, 203, 204, 210), informes del voluntariado (FE-121) y reportes del Sprint 2 (FE-98 a FE-101). Jira inicia el sprint a las 16:52. | Empezar el trabajo de base de datos y API | La capacidad real de las seis personas queda sin confirmar (ver [avance-y-capacidad.md](avance-y-capacidad.md)) |
| **Mar 24-11** | Alejandro: almacenamiento del genograma (FE-130), residencia (FE-135), publicaciones (FE-142), familiares (FE-125) y fotografía de informes (FE-152). Adriana: API del genograma (FE-131), borradores de informes (FE-153), PDF y Word (FE-159) y corrección del logout (FE-192). Jira: 6 subtareas cerradas. | Construir las APIs sobre las bases de datos nuevas | La migración 012 (genograma) depende de que FE-131 llegue a `main` |
| **Mié 25-11** | Alejandro: importación histórica por lotes (FE-163) y categorías de investigación (FE-168). Adriana: ficha familiar (FE-126) y corrección de errores en PDF (FE-159). Gemina: tarjetas y listados públicos (FE-137, 148, 186) y contenido institucional (FE-141). Jira: 7 subtareas cerradas. | Integrar API, base de datos y pantallas | Las migraciones se aplican en Supabase una por una, con respaldo y ensayo previo |
| **Jue 26-11** | **Día de integración (82 commits).** Alejandro: migración 012 en `main` y ensayo de actualización (FE-130, FE-197), registro de exportaciones (FE-158), gastos (FE-173) e investigaciones públicas (FE-183), más la integración de cinco ramas de informes e investigación y los recorridos guiados. Adriana: residencia (FE-136), publicaciones (FE-143), categorización para Atlas.ti (FE-169), importación CSV y XLSX (FE-164) y exportación PDF y Word (FE-159). Jorge: pantallas del Sprint 3 integradas con la API real (FE-138 a FE-170). Andrea: aceptación por historia de usuario (FE-196), reglas ratificadas y exportación del genograma (FE-156). Emilia: pruebas de FE-128, 133, 139, 145, 155, 166, 171 y 193. Gemina: revisión del contenido público (FE-147), casos de verificación (FE-185) y estilos (FE-157). Jira: **44 subtareas y 6 historias cerradas** (FE-15, 17, 110, 111, 112, 114). | Cerrar lo pendiente antes del viernes | **Decisiones de alcance:** HU4 (planificación de personal) fuera del sprint; gastos reducidos a internet, electricidad, alquiler y otros; artículos de investigación sin comentarios; reglas definitivas de pagos y consentimiento. La validación externa pasa al Sprint 4. **Impedimento resuelto:** 012 ya está en `main`. **Bloqueo abierto:** FE-176 (conciliación de gastos) esperó a FE-173 a FE-175. **Defectos de QA reportados:** FE133-01, FE155-01 y FE171-01 |
| **Vie 27-11** | Alejandro: página de inicio pública del portal, nombres y fechas legibles en PDF y Word, menú con íconos, expediente clínico arriba del resumen y subida de imágenes del portal. Emilia: API de artículos de investigación (FE-184), verificación del portal en móvil (FE-150), **regresión integral del Sprint 3 (FE-200)** y constancia, pagos y conciliación (FE-191). Jorge: gastos, artículos de investigación y reglas de constancia y pagos (FE-175, 187, 190). Jira: 6 subtareas y 6 historias cerradas (FE-5, 9, 113, 116, 115, 117). | Documentar y preparar la entrega | **Cierre acordado por el equipo: viernes 27-11.** La regresión encontró y corrigió FE200-01, FE200-02 y FE200-03 |
| **Sáb 28 y dom 29-11** | Sin actividad (fin de semana) | | |
| **Lun 30-11** | Andrea: 18 diagramas para la entrega final. Jira cierra el sprint a las 15:30 con la última subtarea. El Sprint 4 se inició a las 22:08. | Sprint 4: validación institucional, reglas acordadas y mejoras de seguridad y calidad | Lo pendiente pasa al Sprint 4 con su propia meta |

## Avance del sprint (burndown)

Alcance del sprint: **12 historias** y **64 subtareas**. Los datos salen de la fecha de resolución en Jira.

| Fin del día | Subtareas cerradas ese día | Subtareas pendientes | Ideal si el cierre era el viernes 27 |
| --- | --- | --- | --- |
| Inicio (23-11) | | 64 | 64 |
| Lun 23-11 | 0 | 64 | 51 |
| Mar 24-11 | 6 | 58 | 38 |
| Mié 25-11 | 7 | 51 | 26 |
| Jue 26-11 | 44 | 7 | 13 |
| Vie 27-11 | 6 | 1 | 0 |
| Lun 30-11 | 1 | 0 | |

**Lectura:** el avance fue lento al inicio y se concentró en la integración del jueves 26 (44 de 64 subtareas). Esa concentración coincide con el día de integración y con el cierre que el equipo fijó para el viernes. Mejora para el próximo sprint: cerrar cada subtarea en Jira al terminarla, para que el tablero refleje el avance real día a día.

## Fuentes para verificar

- Commits: `git log origin/main --since=2026-11-23 --no-merges`
- Jira: tablero FE Sprint 3 (historias FE-5, 9, 15, 17, 110 a 117)
- Participación en eventos: [participacion-gemina.md](participacion-gemina.md), [participacion-jorge.md](participacion-jorge.md)
- Bloqueos: [bloqueos-e-integracion.md](bloqueos-e-integracion.md)
