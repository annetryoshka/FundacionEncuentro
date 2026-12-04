# FE-232 · Revisión del incremento del Sprint 4

Responsable de ejecución: Andrea, con apoyo de Codex. Corte: 02/12/2026.
Base anterior `c343cb0`; resultados correspondientes a los cambios de esta rama.

## Comprobaciones ejecutadas

| Comprobación | Resultado |
|---|---|
| Compilación backend | Aprobada. |
| Unitarias backend, Vitest | 361 aprobadas, 0 fallos. |
| Integración, Node Test Runner con PostgreSQL 17.12 local | 553 aprobadas, 0 fallos, 13 omitidas de 566. |
| Compilación frontend | Aprobada. |
| Frontend, Vitest | 358 aprobadas en 42 archivos, 0 fallos. |
| Lint frontend, oxlint | Aprobado. |
| Navegador a 360, 390 y 1366 px | Guardado y recarga de complemento/eventos y educación de contacto; recorridos de ambas pantallas completos; sin desbordamiento en el recorrido probado. |
| Perfil compartido | Siete cambios puntuales confirmados por lectura posterior. |
| Diferencias Git | `git diff --check` sin errores. |

Las omitidas conservan sus motivos originales: pruebas que requieren credenciales
de Supabase QA y una omisión intencional de la suite. No se cuentan como aprobadas.
La regresión local incluye los tres archivos de importación de FE-214, permisos,
fichas anteriores, sesiones, pagos, informes, genograma, investigación y documentos.

Comandos del repositorio: `npm run build` y `npm run test:unit` en `backend/`;
`node --test --test-concurrency=4 test/*.test.mjs` con los opt-in de PostgreSQL
local indicados en los helpers; `npm run build`, `npm test` y `npm run lint` en
`frontend/`. Las bases de QA fueron desechables, sin conexión a Supabase.

## Aceptación técnica por alcance

| Alcance | Resultado |
|---|---|
| Campos nuevos de FE-212 | Implementados y verificados; ver [FE-218](FE-218-verificacion.md). |
| Regla clínica consolidada en FE-227 | Directora y psicóloga asignada editan; acceso ajeno denegado y autoría conservada. |
| Formato histórico de FE-214 | Verificado usando el contrato y las muestras ficticias existentes; no se exige una muestra institucional inexistente. |
| Perfil y trazabilidad de FE-232 | Actualizados; se distinguen implementación, ejecución local y validaciones externas. |
| Adaptación móvil de las pantallas modificadas | Verificada en los tres tamaños indicados. No acredita revisión de todas las páginas de FE-216. |

## Pendientes de la entrega general

- Integrar la rama y aplicar migración 025 en el entorno de entrega antes de iniciar
  la API nueva; no se aplicó en Supabase.
- Conservar en FE-211 las cuatro decisiones aún no recibidas sobre consentimiento
  y corrección de pagos, junto con las demás tareas técnicas de seguridad.
- Las comprobaciones externas de GenoPro/ATLAS.ti y de modelos clínicos no se
  sustituyen por la regresión local. No se atribuye su aprobación a la Fundación.
- Despliegue, CI/CD y cierre global se siguen dentro de las tareas de entrega.

Esta aceptación técnica describe el incremento comprobado; no declara el cierre
global del sprint ni una revisión nueva por parte de otros integrantes.

## Actualización de cierre · 04/12/2026

El PR #106 se integró en main como `85f74ee` y #107 como `fa0dc8a`. La evidencia de FE-234 registra que 025 y 026 se aplicaron en Supabase el 03/12, por Alejandro. Esto sustituye esos dos pendientes históricos de integración/migración de este documento; no convierte la revisión local anterior en una prueba nueva de producción.

La evidencia FE-222 añade API 5/5 e interfaz 2/2 sobre `0e7e9be`, sin defectos. Revisada la versión `13a83a1`, se consolida la aceptación técnica/documental de FE-232 en [FE-217](FE-217-consolidacion-entrega.md). Las validaciones externas, investigación y condiciones operativas conservan sus estados explícitos. No se registran horas reales ni conformidad institucional.
