# FE-214 · Importación histórica con el formato del sistema

Responsable: Andrea Carolina Narváez Ortega. Corte: 02/12/2026.

## Alcance ajustado por la PO

Andrea indicó que no hay muestra ni plantillas institucionales disponibles y que
se debe avanzar con la implementación. Se comprueba el formato normalizado ya
implementado, sin exigir una muestra externa como condición para esta entrega.
No se declara una homologación de columnas de un archivo de la Fundación.

La plantilla operativa sigue siendo
`db/importacion/plantilla-importacion-historica.csv`, con sus 18 columnas:

`referenciaOrigen`, `nombreCompleto`, `fechaNacimiento`, `edadAlIngreso`,
`telefono`, `tipo`, `numeroCorrelativo`, `fechaIngreso`, `clasificacion`,
`ciudadResidencia`, `otraLocalidad`, `diagnosticoIngreso`, `hipotesisRelacional`,
`comentariosClinicos`, `estado`, `juzgado`, `nroExpediente` y `fechaDerivacion`.

Los añadidos de la ficha del Sprint 4 se registran en la ficha o en los
familiares/contactos. No se agregan columnas históricas por suposición ni se
inventan niveles educativos, eventos o evaluaciones para hacer pasar el lote.

## Comprobaciones realizadas

Se ejecutaron las pruebas existentes de importación contra una base PostgreSQL
local desechable, incluyendo las migraciones del incremento:

| Archivo de prueba | Cobertura |
|---|---|
| `backend/test/importacion-postgres.test.mjs` | Datos y reglas de lotes, coincidencias y preservación de registros. |
| `backend/test/importacion-api-postgres.test.mjs` | Carga CSV/XLSX, validación de entradas, revisión y confirmación de la API. |
| `backend/test/importacion-qa-api-postgres.test.mjs` | Regresión del recorrido administrativo y de sus permisos. |

Se utilizaron las muestras ficticias del repositorio; no se cargaron expedientes
reales. La verificación cubre la revisión antes de confirmar, errores y decisiones
por fila, duplicados, control de versión y confirmación sin duplicar el lote.
La importación continúa reservada a administración.

## Contrato de archivos cotejado

- CSV UTF-8, separado por coma o punto y coma; XLSX con hoja `Importacion`.
- Encabezados del formato conocido, sin columnas desconocidas ni repetidas.
  Se admite un subconjunto y otro orden; las columnas omitidas quedan vacías y
  después se validan los requisitos de cada fila.
- En XLSX no se ejecutan fórmulas. Las fechas se normalizan como `AAAA-MM-DD`.
- La vista previa no acredita importación: se revisan y confirman las decisiones
  mediante la API. Un error no se presenta como un guardado exitoso.

Fuentes de implementación: `leer-csv-importacion.ts`, `leer-xlsx-importacion.ts`,
`encabezado-importacion.ts` e `importacion.service.ts` en
`backend/src/modules/importacion/`, y `frontend/src/features/importacion/importacion.ts`.

El resultado técnico no sustituye una futura revisión de un archivo institucional.
Cuando exista uno, se contrastarán diferencias concretas sin reconstruir el
importador ni reemplazar datos existentes. No se ejecutó importación en Supabase.
