# FE-61 · Contexto de origen y constancia

Para las decisiones vigentes de Sprint 4, consultar
[FE-227](../sprint-4/FE-227-permisos-consentimiento.md). La confirmación de
edición clínica por psicólogos y directora no define evidencia admitida,
supuestos de No aplica ni alcance familiar del consentimiento.

Propuesta funcional para FE-50. Registrar el contexto en la carpeta existente, conservando su identificador, correlativo, origen técnico y clasificación.

| Dato | Regla propuesta |
|---|---|
| Origen de la carpeta | Voluntario o Derivado, solo lectura en esta sección. |
| Procedencia y contexto | Identificar la entidad de procedencia. Si se marca como judicial, mostrar juzgado y distinguir atención clínica e intervención judicial. |
| Detalles judiciales | Referencia y fecha de derivación cuando se disponga de ellas. |
| Constancia Pendiente | Permite registrar el estado en la demo con datos ficticios. |
| Constancia Registrada | Requiere fecha y referencia de evidencia. |
| Constancia No aplica | Requiere justificación. |
| Autoría | El servidor registra quién actualizó y cuándo. Conservar la fecha de la evidencia por separado. |

**Ejemplos con datos ficticios.** El caso B conserva su número después de registrar su contexto. Guardar Registrada sin referencia devuelve error y conserva Pendiente. Guardar fecha y referencia `EVIDENCIA-DEMO` muestra Registrada tras recargar. Una justificación vacía no permite guardar No aplica. La API protege la consulta y escritura de un caso ajeno.

**Pendiente de validar.** Qué evidencia se admite, cuándo aplica cada estado y qué datos operativos pueden registrarse mientras la constancia esté pendiente. La propuesta no define estas reglas para datos reales.

El [esquema base](../../../db/migrations/001_esquema_base.sql) dispone de `contexto_judicial` y `consentimientos`. La implementación debe distinguir estado y justificación de la evidencia referenciada.

## Revisión de la entrega integrada por Andrea · 26/11/2026

Andrea confirmó que la Fundación permite registrar atención con la constancia en estado pendiente. Esta decisión se aplica al incremento actual sin presentar Pendiente como consentimiento otorgado. Se conservan los campos condicionales implementados; la definición del soporte admisible y los supuestos de No aplica se controlan en [FE-188](../sprint-3/FE-188-decisiones-consentimiento-pagos.md). No se modifica el corte histórico del Sprint 2.

## Seguimiento de reglas institucionales para Sprint 4

El 26/11/2026 Andrea dispuso resolver en Sprint 4 la evidencia admitida, los supuestos de No aplica, el alcance familiar/genograma y la política de edición clínica que aún no están definidos. Se siguen en [FE-211](https://andreanarvaezort-1786202493806.atlassian.net/browse/FE-211) y [FE-188](../sprint-3/FE-188-decisiones-consentimiento-pagos.md). La atención con consentimiento pendiente ya fue ratificada; la postergación de los otros puntos no equivale a su aprobación.
