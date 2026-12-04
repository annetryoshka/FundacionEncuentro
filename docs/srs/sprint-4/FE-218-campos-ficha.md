# FE-218 · Campos educativos y complementarios de la ficha

Responsable: Andrea Carolina Narváez Ortega. HU: FE-212. Corte: 02/12/2026.
Base técnica revisada: `main` en `c343cb0`.

Este contrato concreta los tres ajustes solicitados por Andrea para el Sprint 4.
Andrea implementó el incremento como apoyo a FE-219/220/221/223; se conserva la trazabilidad de esas asignaciones y FE-222 verifica el resultado.
La conformidad institucional de las dos plantillas de informes sigue dentro de
FE-212; esta definición no acredita haberla recibido.

## 1. Campos y ubicación

| Etiqueta | Clave del contrato nuevo | Ubicación | Regla |
|---|---|---|---|
| Nivel de educación | `nivelEducativo` | Datos de cada familiar y de cada contacto personal del paciente. | Texto opcional, hasta 150 caracteres; quitar espacios exteriores. Vacío se guarda como `null`. |
| Información complementaria | `informacionComplementaria` | Inmediatamente debajo de Evaluación inicial en la ficha de diagnóstico, tanto al editar como al consultar. | Texto opcional, hasta 10000 caracteres; conservar saltos de línea y quitar espacios exteriores. Vacío = `null`. |
| Historia de eventos significativos | `historiaEventosSignificativos` | En la misma ficha, después de Información complementaria y antes de Diagnóstico de ingreso. | Texto opcional, hasta 10000 caracteres; mismas reglas de limpieza. Es un espacio narrativo, sin calendario ni módulo de eventos nuevo. |

Los límites son decisiones técnicas de este contrato, consistentes con los
campos existentes; no se atribuyen a una norma clínica ni a la Fundación.
«Nivel de educación» no equivale a ocupación o lugar de estudio: por ejemplo,
«secundaria incompleta» y «comerciante» son datos distintos. No deducir un
nivel por edad, profesión, universidad o parentesco. No imponer un catálogo
institucional que no fue facilitado.

Orden del bloque clínico: Fecha de evaluación → Evaluación inicial → Información
complementaria → Historia de eventos significativos → Diagnóstico de ingreso →
Hipótesis relacional → Comentarios clínicos. La composición familiar y el
genograma conservan sus apartados anteriores al historial de sesiones.

## 2. Correspondencia con el sistema actual

| Parte | Situación antes de este cambio | Implementación de este incremento |
|---|---|---|
| Familiares | `FamiliarEntradaDto` y el formulario familiar no tienen nivel educativo. | Incorporar `nivelEducativo` en entrada, respuesta, persistencia, consulta y resumen. Conservar IDs y control de versión de la ficha familiar. |
| Contactos personales | No existe una colección de contactos personales independiente: `PacienteDto.telefono` es solo un teléfono, y Contacto en el portal es información pública institucional. | Se reutiliza la lista privada asociada al caso con el vínculo explícito `parentesco: "contacto"`, mostrado como «Contacto de referencia (sin parentesco)». Permite nombre, educación y los datos opcionales existentes, sin crear otro módulo ni inventar un parentesco. No modifica el contacto público. |
| Diagnóstico | GET/PUT `/api/carpetas/:id/diagnostico` admite evaluación, diagnóstico, hipótesis y comentarios; los dos textos nuevos todavía no existen. | Extender DTO, JSON clínico, respuesta, formulario y simulador de forma coordinada. No enviar las claves nuevas a una API antigua como si ya las aceptara. |
| Fuente clínica e informes | La vista vigente, historial y documentos seleccionan campos conocidos. | Mantener los campos nuevos al leer/editar; si se incluye la ficha en documentos, mapearlos explícitamente y verificar PDF/DOCX. No reinterpretarlos como conclusiones profesionales. |

Los contactos usan GET/PUT `/api/carpetas/:id/familia`, igual autorización y
control de versión que los familiares. El valor `contacto` identifica el vínculo
sin parentesco; su `parentescoDetalle` es `null`. No se crean pacientes nuevos
por aparecer como contacto ni se modifica la difusión institucional.

## 3. Compatibilidad y permisos

- Evaluación inicial continúa obligatoria y diagnóstico de ingreso opcional.
- Una ficha antigua se lee aunque falten las claves nuevas. Mostrar «Sin registro»;
  no rellenarla con textos ficticios ni copiar comentarios históricos.
- El PUT de diagnóstico sigue representando el formulario completo. Enviar los
  opcionales nuevos como texto o `null` para limpiarlos; el despliegue de API e
  interfaz debe coordinarse para que un cliente anterior no borre los campos nuevos
  por omitirlos. Distinguir omisión de `null` en la adaptación del servicio.
- Conservar ID, creación, autoría, información clínica ajena al formulario, familia,
  genograma e historial. Un diagnóstico vigente `null` no se rellena desde el alta.
- Familia conserva `version`, edición por ID y eliminación explícita; no recrear
  integrantes al cambiar su nivel educativo.
- Los datos nuevos heredan la protección del caso. El contrato no concede permisos
  clínicos adicionales a marketing, visitantes ni terapeutas sin asignación.
- Al modificar las pantallas, actualizar sus recorridos del botón «?» según
  `AGENTS.md` y comprobar las marcas `data-recorrido` existentes.

## 4. Ejemplo ficticio del incremento

[campos-ficha-ficticios.json](ejemplos/campos-ficha-ficticios.json) separa los
valores de familiares, contactos y ficha. Es una muestra del contrato nuevo, no
una respuesta ejecutada ni un payload completo de los endpoints actuales.
Se conservan las estructuras y los demás campos exigidos por cada operación.

## 5. Criterios para FE-222

| Caso | Resultado esperado |
|---|---|
| Familiar y contacto con niveles distintos | Cada persona conserva su propio nivel después de guardar y recargar. |
| Información desconocida | Los tres campos nuevos pueden quedar vacíos; se guardan como `null`. |
| Complemento y eventos con varias líneas | Se mantienen separados de evaluación y comentarios, sin perder sus saltos de línea. |
| Evaluación de solo espacios con diagnóstico escrito | Se rechaza, conservando la regla del Sprint 3. |
| Ficha o familiar anterior al cambio | Se lee sin pérdida de datos ni obligación de inventar información nueva. |
| Cliente anterior omite claves nuevas | No borra valores nuevos que ya estén guardados. |
| Usuario sin permiso o caso ajeno | No obtiene ni modifica los datos nuevos por pantalla o API. |
| Exportación de una ficha seleccionada | Los campos incluidos corresponden a esa ficha; el documento anterior no se altera. |

## 6. Contraste institucional

| Referencia | Estado de este corte |
|---|---|
| Solicitud de nivel educativo y textos complementarios | Comunicada por Andrea en la planificación del Sprint 4. |
| Campos familiares y mínimo clínico anteriores | Aceptados por Andrea como PO en FE-123; no se reabre esa decisión. |
| Ficha institucional vacía y dos modelos de informe | Conformidad externa no acreditada. FE-212 debe registrar muestra, diferencias, fecha y persona que valida. |

Activación: aplicar `025_campos_complementarios_ficha.sql` después de 024 y
antes de iniciar la API actualizada. La migración es aditiva y conserva las
fotografías de informes almacenadas. No se ejecutó en Supabase. Las pruebas de
regresión de este incremento están en `backend/test/campos-complementarios-postgres.test.mjs`
y `frontend/src/features/expediente/CamposComplementarios.test.tsx`. Referencias:
[FE-123](../sprint-3/FE-123-ficha-familiar-y-diagnostico.md),
[FE-151](../sprint-3/FE-151-plantillas-informes.md),
`backend/src/modules/casos/dto/guardar-familia.dto.ts`,
`backend/src/modules/casos/dto/guardar-diagnostico.dto.ts` y
`backend/src/modules/casos/diagnostico.service.ts`.
