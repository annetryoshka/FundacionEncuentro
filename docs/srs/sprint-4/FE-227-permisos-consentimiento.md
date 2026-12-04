# FE-227 · Permisos y reglas de consentimiento

Responsable: Andrea Carolina Narváez Ortega. HU: FE-211. Corte: 04/12/2026. Decisiones funcionales consolidadas por la PO.

## Decisión recibida

Andrea confirmó en esta conversación: «los que editan la info son los psicólogos
y la directora». La edición clínica se corresponde con los roles existentes
`terapeuta` y `administrador`. Se conserva la restricción del psicólogo a sus casos
asignados: la confirmación no concede acceso a casos ajenos ni a marketing.
La autoría de creación se conserva y la modificación identifica a quien la realizó.

## Matriz de acceso vigente

| Operación | Directora (`administrador`) | Psicólogo asignado (`terapeuta`) | Psicólogo sin asignación | Marketing / visitante |
|---|---|---|---|---|
| Consultar/editar diagnóstico y campos complementarios | Permitido | Permitido | Denegado | Denegado |
| Consultar/editar familiares y contactos, incluido nivel educativo | Permitido | Permitido | Denegado | Denegado |
| Consultar/actualizar constancia del caso | Permitido | Permitido | Denegado | Denegado |
| Consultar/registrar sesiones y tareas del caso | Permitido | Permitido | Denegado | Denegado |
| Consultar/registrar pagos | Permitido | Denegado | Denegado | Denegado |
| Editar identificación del paciente | Permitido | Denegado en el contrato actual | Denegado | Denegado |

La confirmación recibida trata de edición clínica; no modifica cuentas, asignación,
pagos ni el contrato administrativo de identificación. El servidor comprueba los
permisos. Familia y diagnóstico responden 401 sin sesión, 403 para marketing y
404 para una terapeuta sin acceso al caso, sin devolver contenido protegido.

Fuentes: controladores y servicios de diagnóstico, familia, carpetas, sesiones,
tareas y pagos, y `editar-paciente.controller.ts`, en `backend/src/modules/casos/`.

## Registro de decisiones

| ID | Regla | Estado y fuente |
|---|---|---|
| DEC-C02 | Se permite atención con consentimiento pendiente. | Confirmada por Andrea el 26/11/2026; se conserva FE-188. No equivale a consentimiento acreditado. |
| DEC-P01 | Un pago por sesión, sin cuotas. | Confirmada por Andrea el 26/11/2026. |
| DEC-P02 | QR o transferencia. | Confirmada por Andrea el 26/11/2026. |
| DEC-C04 | Editan información clínica los psicólogos y la directora. | Confirmada por Andrea el 02/12/2026. Se mantienen asignación y autoría. |
| DEC-C01 | El registro de la cita previa acredita el consentimiento en el alcance del sistema. No se suben firmas ni documentos firmados. Lo verifica la terapeuta que sigue el caso. | Confirmada por Andrea en esta conversación el 04/12/2026. |
| DEC-C03 | No se habilitan nuevas excepciones de «No aplica». No se usa ese estado para sustituir un consentimiento pendiente. | Confirmada por Andrea el 04/12/2026; no se autorizó ningún supuesto nuevo. |
| DEC-C05 | No se exige una constancia adicional para los datos familiares y genograma del caso. Se conserva el acceso clínico restringido al caso; no autoriza difusión pública ni acceso ajeno. | Andrea confirmó el 04/12/2026 que no hay constancias adicionales en este alcance. |
| DEC-P03 | Solo la directora (`administrador`) puede corregir o anular pagos, con motivo y trazabilidad del valor anterior, autor y fecha; no se borra el historial. Un segundo POST no reemplaza el pago. | Andrea aceptó el 04/12/2026 la propuesta consultada, incluida la restricción a dirección. |

Las cuatro decisiones funcionales anteriores sustituyen los pendientes del corte
del 02/12/2026. La fuente es la respuesta de Andrea como PO en esta conversación,
no una reunión, firma ni validación institucional independiente que no se haya
aportado. FE-188 se conserva como antecedente histórico; este corte prevalece.

## Verificación

`backend/test/campos-complementarios-postgres.test.mjs` comprueba con PostgreSQL
local que la psicóloga asignada guarda los campos, la directora los modifica
conservando la creadora y los accesos ajenos se rechazan en lectura y escritura.
La identidad de ese ensayo es ficticia: no acredita Supabase Auth real.

FE-227 completa la consolidación de decisiones y su matriz de acceso. Su cierre
no equivale a aceptar FE-211 ni FE-231: las implementaciones y la regresión deben
contrastarse con las reglas definitivas que se describen a continuación.


## Fuente del cierre y diferencias para implementación · 04/12/2026

Ante las preguntas expresas por DEC-C01/C03/C05/P03, Andrea respondió:

> El consentimiento del paciente ya es el registro de su cita previa, no se suben firmas ni nada,lo verifican las terauoeutas que siguen el caso. No habilita nuevas excepciones, no abarca constancias adicionales, si solo la directora puede anular o corregir

La pregunta de P03 especificaba motivo y registro del valor anterior sin borrar
historial; esa propuesta fue aceptada. C04 ya estaba confirmada desde el 02/12:
psicólogos y directora, con asignación y autoría conservadas. No se atribuyen
horas, reuniones ni comprobaciones con datos reales a esta decisión.

### Contraste con main y siguientes comprobaciones de FE-231

Base revisada: `main` `1a2c76ebc930a61730037a5d46715e2341c0b64c`,
que ya incluye el PR #109. Este documento registra reglas; no modifica el código.

| Regla | Estado técnico observado y comprobación necesaria |
|---|---|
| C01 | `ActualizarConstanciaDto` exige fecha y `referenciaEvidencia` cuando está registrada; no exige archivo firmado. Puede usarse una referencia real a la cita previa como evidencia, con fecha y verificación por la terapeuta asignada. El sistema no debe inventar la cita ni marcar automáticamente toda constancia como registrada. Comprobar guardado y recarga con esa referencia, permisos y conservación de autoría. |
| C02 | Se conserva atención con consentimiento pendiente; no se impone un bloqueo nuevo. |
| C03 | API y formulario aún contemplan `no_aplica` con justificación. Eso no acredita nuevos supuestos autorizados. Comprobar que no se añadan ni se usen como atajo por falta de cita/constancia; si se necesita restringir el selector, registrar el ajuste de implementación aparte. |
| C04 | Repetir P3/P7: dirección y psicólogo asignado editan clínica; ajenos y marketing no acceden, y se conserva la autoría original. La verificación de C01 corresponde a quien sigue el caso. |
| C05 | Probar familia y genograma sin exigir constancia adicional, manteniendo autorización por caso y sin publicación de datos clínicos. |
| P01/P02 | Un pago por sesión, QR o transferencia; efectivo y cuotas quedan fuera. Reintento idéntico reutiliza el pago y no duplica el ingreso. |
| P03 | **Falta implementación de corrección/anulación**: `PagosController` expone GET/POST, sin operación específica para corregir/anular. No interpretar su ausencia como prueba aprobada. Antes de aceptar este recorrido se necesita la operación restringida a dirección con motivo, valor anterior, autor y fecha, además de pruebas de rechazo a terapeutas/marketing, persistencia del historial e impacto coherente en ingresos. |

## Revisión e integración independiente del PR #109

El PR #109 fue revisado y fusionado en `main` el 04/12/2026. La revisión ejecutó
367 pruebas frontend y 373 unitarias backend, lint frontend y compilación de
ambos proyectos, todos correctos. Se ajustó el texto del recorrido del menú
móvil en `9eeefbe` y sus 16 pruebas pasaron de nuevo. La revisión no repitió la
regresión integral PostgreSQL ni hizo una revisión visual nueva; la evidencia
anterior de FE-231 permanece identificada como tal.

Para cerrar FE-231: usar la nueva base de main, incorporar o registrar como
incidencia el faltante técnico de P03 y repetir los casos afectados y la regresión
integral. Las reglas DEC ya tienen decisión; una implementación pendiente no
se presenta como un acuerdo de negocio aún desconocido.
