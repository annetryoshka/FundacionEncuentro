# FE-232 · Perfil y trazabilidad del cierre del Sprint 4

Responsable: Andrea Carolina Narváez Ortega. Corte: 02/12/2026.

## Perfil actualizado

Se editaron en su ubicación original siete textos del
[perfil compartido](https://docs.google.com/document/d/1uqhibzCPzPgvVdSf3uLUD6Fh2H6YKbAtt2YHr6U-Org/edit).
La lectura posterior confirmó los siete cambios. Se conservaron los demás
contenidos, tablas e imágenes; no se reconstruyó el documento.

| Apartado | Cambio |
|---|---|
| 1.4.5, módulo 1 | Se precisan nivel educativo de familiares/contactos, información complementaria e historia de eventos significativos en la ficha. |
| Condiciones de calidad | Se explicita la revisión en celular y de permisos de edición clínica. |
| Resumen de Sprint 4 en 1.5 | Se identifica el incremento de campos y los ajustes de celular y seguridad. |
| 4.2, fechas de Sprint 4 | Se incorporan las fechas registradas en Jira: 30/11/2026–07/12/2026, hora de La Paz. No son un registro de asistencia ni un cierre real. |
| 4.2, objetivo | Se incluyen los campos solicitados, adaptación móvil, permisos e integración. |
| 4.2, elementos | HU FE-211/212/216, cierre FE-217 y validaciones FE-213/214/215. |
| 4.4, añadidos | Se enumeran los tres cambios de datos y su verificación. |

## Trazabilidad funcional

| Necesidad / requisito previo | HU | Entregable y comprobación |
|---|---|---|
| RF-02/08/11: ficha y contexto familiar | FE-212 | [FE-218](../srs/sprint-4/FE-218-campos-ficha.md), migración 025, API, formulario, simulador, historial, informes y exportaciones. Prueba `campos-complementarios-postgres.test.mjs` y `CamposComplementarios.test.tsx`. |
| RNF-01/02 y regla de edición clínica | FE-211 | [FE-227](../srs/sprint-4/FE-227-permisos-consentimiento.md): directora y psicólogos asignados; los accesos ajenos se rechazan. Las demás reglas de consentimiento/pagos mantienen su estado explícito. |
| Compatibilidad y usabilidad móvil | FE-216 | Los formularios modificados se verifican a 360, 390 y 1366 px, incluidos sus recorridos. La HU completa conserva las demás revisiones asignadas al equipo. |
| RF-13/14: importación histórica | FE-9 / FE-214 | [Verificación del formato normalizado](../pruebas/sprint-4/FE-214-importacion-normalizada.md). No depende de una muestra inexistente ni acredita validación institucional. |
| Documentación y aceptación del incremento | FE-217 / FE-232 | Este documento y [resultados de revisión](../pruebas/sprint-4/FE-232-revision-incremento.md). |

Esta tabla complementa la SRS anterior sin renumerar sus RF/RNF ni modificar la
matriz de horas del voluntariado. Las horas y los informes personales siguen
fuera de GitHub.

## Entrega y límites

Aplicar `025_campos_complementarios_ficha.sql` después de 024 antes de iniciar
la API nueva, y desplegar API e interfaz compatibles. Las fichas anteriores se
conservan; omitir las claves nuevas no las borra y `null` limpia explícitamente.

FE-218 incluye implementación de apoyo a las tareas técnicas de la ficha; no
se atribuye su ejecución a las personas originalmente asignadas. La revisión
técnica local y el cambio documental no acreditan despliegue en Supabase ni
aceptación externa de GenoPro/ATLAS.ti o de los modelos clínicos.

La aceptación corresponde al incremento comprobado. El cierre general del
sprint sigue dependiendo de sus demás tareas, integración y entorno de entrega.
