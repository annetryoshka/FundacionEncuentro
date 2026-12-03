# FE-227 · Permisos y reglas de consentimiento

Responsable: Andrea Carolina Narváez Ortega. HU: FE-211. Corte: 02/12/2026.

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
| DEC-C01 | Soporte que acredita consentimiento y persona verificadora. | Pendiente: la respuesta recibida no lo define. |
| DEC-C03 | Situaciones en que corresponde «No aplica». | Pendiente: no se inventan excepciones. |
| DEC-C05 | Alcance respecto de familia y genograma. | Pendiente: registrar un contacto no acredita consentimiento familiar. |
| DEC-P03 | Corrección/anulación de pagos, motivos y permisos. | Pendiente: un segundo POST con datos distintos no reemplaza el pago existente. |

Los cuatro pendientes permanecen en FE-211. No impiden implementar los campos
solicitados con los permisos vigentes y datos ficticios de prueba; tampoco se
convierten en acuerdos institucionales por documentarlos.

## Verificación

`backend/test/campos-complementarios-postgres.test.mjs` comprueba con PostgreSQL
local que la psicóloga asignada guarda los campos, la directora los modifica
conservando la creadora y los accesos ajenos se rechazan en lectura y escritura.
La identidad de ese ensayo es ficticia: no acredita Supabase Auth real.

FE-227 entrega las decisiones conocidas, la matriz y los pendientes explícitos.
El cierre integral de FE-211 también requiere las demás subtareas técnicas y
los acuerdos que siguen pendientes.
