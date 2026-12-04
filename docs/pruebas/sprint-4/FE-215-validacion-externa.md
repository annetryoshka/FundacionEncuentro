# FE-215 · Estado de validación externa de investigación

Corte: 04/12/2026. Responsable: Andrea. Seguimiento de FE-167 / FE-171.

## Resultado de la revisión

Andrea confirma que el equipo no tiene acceso a ATLAS.ti. No se ejecutó una importación en ese producto ni se conoce la versión/plataforma de la Fundación. El alcance externo de FE-215 permanece bloqueado; no se presenta como terminado.

El sistema ya genera paquetes DOCX/TXT con revisión previa. La [evidencia FE-171](../sprint-3/investigacion-atlasti.md) registra 9/9 verificaciones del paquete, 15/15 de regresión y 9/9 de interfaz el 26/11/2026. Son resultados históricos, no una nueva ejecución de esta revisión. La [revisión FE-232](FE-232-revision-incremento.md) contiene la regresión posterior del incremento.

## Preparación del ensayo con datos ficticios

1. Usar dos casos ficticios distintos y categorías QA-CAT-01 / QA-CAT-02. No usar expedientes reales.
2. En Investigación seleccionar únicamente esos casos y las secciones previstas. Generar un paquete DOCX y otro TXT.
3. Revisar el contenido completo antes de confirmar la descarga: nombres, familiares, instituciones y otros identificadores en el texto libre. La codificación INV no garantiza anonimización perfecta.
4. Descomprimir el ZIP y conservar el manifiesto. Importar los DOCX/TXT como documentos en una instalación autorizada de ATLAS.ti; el ZIP no es un proyecto nativo.
5. Comparar número de documentos, separación de casos, secciones, acentos y saltos de línea contra los archivos fuente.
6. Comprobar las categorías usando el manifiesto: no afirmar que los códigos se importan automáticamente.
7. Registrar versión/plataforma, fecha, responsable, resultado por archivo y captura sin datos reales. Si falla, registrar el error y repetir después del ajuste.

## Acuerdos institucionales todavía necesarios

| Acuerdo | Estado al corte |
|---|---|
| Catálogo clínico definitivo (nombres, descripción y vigencia) | No consta ratificación. QA-CAT es ficticio. |
| Personas autorizadas para investigar con datos reales | No consta ratificación. Permisos asistenciales no equivalen a autorización de investigación. |
| Tratamiento de identificadores y autorización de uso | Revisión manual implementada; acuerdo institucional pendiente. |
| Versión y plataforma de ATLAS.ti | Sin confirmar. |
| Importación real y comprobación dentro del producto | No ejecutada por falta de acceso. |

La confirmación de que psicólogos y directora editan información clínica se conserva en FE-227. No se interpreta como autorización adicional para investigación.

## Cierre pendiente

Se cierra FE-215 cuando se registren la importación real y los acuerdos anteriores, o cuando la PO cambie expresamente el alcance y se documente la exclusión de esa validación. La petición de completar trabajo no se usa como prueba de una validación inexistente.
