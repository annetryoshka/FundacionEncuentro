# FE-218 · Verificación de los campos solicitados

Ejecutada por Andrea con apoyo de Codex el 02/12/2026. Base anterior: `c343cb0`.

## Resultado del incremento

| Comprobación | Resultado |
|---|---|
| Migración 025 sobre fichas existentes | Conserva JSON e identidad y no modifica la fotografía anterior. |
| Información complementaria y eventos | Se guardan por separado, se consultan y conservan saltos de línea. Omitir conserva el valor y `null` lo limpia. |
| Nivel educativo | Cada familiar/contacto conserva su valor; límites y versión se validan. |
| Contacto sin parentesco | `parentesco: contacto`, sin inventar relación familiar ni crear paciente nuevo. |
| Directora y psicóloga asignada | Guardan/editan; se conserva creadora y se registra quien modifica. |
| Visitante, marketing y psicóloga ajena | Lectura y escritura denegadas por la API. |
| PDF y Word | Se descargan y se extrae su texto: contienen los textos complementarios y la educación del contacto seleccionado. |
| Pantallas a 360, 390 y 1366 px | Guardado y recarga correctos, sin desbordamiento de la página en el recorrido probado. |
| Ayuda de diagnóstico y familia | Recorridos completados en los tres tamaños; textos actualizados y marcas conservadas. |

Prueba de API/base: `backend/test/campos-complementarios-postgres.test.mjs`,
seis escenarios aprobados. Prueba de interfaz:
`frontend/src/features/expediente/CamposComplementarios.test.tsx`, dos escenarios
aprobados. Las suites anteriores afectadas también se ejecutaron.

La prueba de navegador usa Chromium con API simulada y datos ficticios. La API
real de NestJS se comprobó por separado con PostgreSQL local y autenticación
ficticia. No se acredita una prueba nueva con Supabase ni una validación externa.

Para activar la entrega, aplicar 025 después de 024 y desplegar API e interfaz
compatibles. No se ejecutó la migración en la base compartida de la Fundación.
