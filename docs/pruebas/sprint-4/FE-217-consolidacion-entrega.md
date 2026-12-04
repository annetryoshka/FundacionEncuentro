# FE-217 · Consolidación de entrega del Sprint 4

Corte documental: 04/12/2026. Revisión: Andrea con apoyo de Codex.
Versión inspeccionada: `main` `13a83a16e730f209fc04ae663cc8e63b57a4364f`.
Este registro consolida evidencias existentes; no declara una nueva ejecución de todas las suites.

## Entrega y comprobaciones

| Alcance | Evidencia y resultado |
|---|---|
| Integración backend/interfaz, FE-233 | PR #106 integrado como `85f74ee`; incluye contrato FE-219. PR #107 de privacidad integrado como `fa0dc8a`. FE-233 está Listo por Adriana. |
| Campos, FE-218 / FE-232 | 361 unitarias backend, 553 integraciones aprobadas, 13 omitidas, 0 fallos; frontend 358 aprobadas; compilaciones/lint aprobados. Resultados del 02/12, no reejecutados en este corte. |
| Revisión adicional FE-222 | Evidencia integrada: API 5/5 e interfaz 2/2, sin defectos, base `0e7e9be`; fechas y alcance en su documento. |
| Migraciones y recuperación, FE-234 | Ensayo PostgreSQL 17, recuperación de filas y adjuntos; exportaciones solo al copiar también su carpeta. Su evidencia registra aplicación de 025/026 en Supabase el 03/12. Se revisó el documento y comentario de Alejandro; no se efectuó una consulta independiente a Supabase en este corte. |
| Perfil y trazabilidad, FE-232 | Siete cambios del perfil previamente comprobados; trazabilidad funcional y aceptación técnica del incremento publicadas con #106. |
| Guía | [Guía vigente del Sprint 4](../../manuales/sprint-4/guia-operativa.md), contrastada con rutas y contratos en la versión inspeccionada. |
| Informe de voluntariado, FE-235 | Jira Listo. Andrea confirma el 04/12 que el informe está terminado y no tiene el enlace ahora. Se registra su confirmación; el editable y PDF no fueron inspeccionados en este corte. Permanecen fuera del repositorio con horas y matriz. |

## Estado de validaciones previas

| Incidencia | Estado de esta revisión |
|---|---|
| FE-213, GenoPro | Conserva incidencia y resultado propio; no se acredita aquí una importación en GenoPro. |
| FE-214, histórico | Formato normalizado verificado con muestras ficticias. No hubo archivo institucional; no se inventa uno. |
| FE-215, ATLAS.ti | Equipo sin acceso al producto, confirmado por Andrea. Validación externa bloqueada; [preparación y acuerdos pendientes](FE-215-validacion-externa.md). |

## Límites operativos de la entrega

- Centralizar `EXPORTACIONES_DIR` en un backend con almacenamiento persistente y respaldarla junto con la base. Las exportaciones distribuidas entre carpetas locales no quedan recuperables con un respaldo de Supabase.
- Confirmar los respaldos automáticos del plan; el ensayo local no certifica restauración de un proyecto completo Supabase y no incluye `auth.users`.
- Las pruebas móviles de las pantallas de la ficha no certifican toda FE-216.
- No se dan por recibidas las decisiones institucionales de consentimiento/pagos aún pendientes de FE-211.
- El Gantt conserva fechas planificadas registradas; no se presenta la fecha prevista como cierre real del sprint.

## Aceptación por alcance

La revisión permite cerrar la consolidación técnica/documental FE-217 y la contribución FE-232: hay versión identificada, evidencias, guía y estado explícito de validaciones y operación. El informe se registra como terminado por confirmación de Andrea, sin fingir revisión del archivo.

Esto no cierra FE-215 ni el sprint completo y no equivale a aceptación institucional o certificación de producción. Los pendientes operativos permanecen visibles en FE-234/FE-217; las validaciones externas mantienen sus incidencias.

Fuentes: [FE-232](FE-232-revision-incremento.md), [FE-222](FE-222-verificacion-ficha-ampliada.md), [FE-234](FE-234-respaldo-recuperacion.md), [trazabilidad](../../ingenieria/FE-232-perfil-y-trazabilidad-sprint-4.md), Jira FE-233/234/235 y PR #106/#107.
