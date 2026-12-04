# FE-220 · Persistencia de los campos nuevos sin perder información

**Responsable:** Alejandro Bobarin · **Fecha:** 2026-12-03 · **Historia:** FE-212
**Base:** `main` `85f74ee` · **Migración revisada:** `025_campos_complementarios_ficha.sql` (FE-218, `d9457ed`,
unida a `main` con #106), sha256 `f4da21ae7cf2…`

La migración 025 ya existía (FE-218, con su prueba `campos-complementarios-postgres.test.mjs`). Esta tarea revisa
el modelo, comprueba por separado que 025 conserva la información existente y deja las instrucciones de aplicación.
No se modificó la 025.

## Modelo

| Dato nuevo | Dónde se guarda | Cambio de estructura |
|---|---|---|
| Nivel educativo de familiares y contactos | `familiares.nivel_educativo` (texto ≤ 150, `NULL` = se desconoce) | Columna nueva, sin valor por defecto |
| Contacto sin parentesco | `familiares.parentesco = 'contacto'` | Un valor más en `ck_familiares_parentesco` |
| Información complementaria | `fichas_diagnostico.contenido ->> 'informacionComplementaria'` | Ninguno: clave nueva en el JSON existente |
| Historia de eventos significativos | `fichas_diagnostico.contenido ->> 'historiaEventosSignificativos'` | Ninguno: clave nueva en el JSON existente |

Además, 025 vuelve a crear `v_fuente_clinica_vigente`, `fotografia_informe` y `datos_documento_investigacion`
para leer esos datos. Los agrega a la fotografía **solo si tienen valor**: una ficha o familia anterior produce
la misma fotografía que antes. No ejecuta `UPDATE` ni rellena registros antiguos.

Es el mínimo necesario: una columna nueva y un valor admitido más. Los textos van en el JSON de la ficha, igual
que la evaluación inicial (021).

## Comprobaciones con datos ficticios y copias de respaldo

PostgreSQL 17.11 local (Docker), con `backend/scripts/ensayo-actualizacion.mjs` (FE-234).

| Criterio | Resultado |
|---|---|
| Datos del Sprint 3 cargados en 024 y luego 025 | ✅ 309 filas en 24 tablas (casos, familia, ficha con evaluación inicial, sesiones, pagos, genogramas, informe revisado, exportaciones, imagen del portal): **ninguna fila cambió** |
| Identificadores, familia y genograma | ✅ Se comparan todas las columnas anteriores de cada tabla, ids incluidos: sin diferencias. 5/5 genogramas con el mismo sha256 y el vigente correcto por caso |
| Historial y fotografías | ✅ Sesiones, tareas, pagos y auditoría sin cambios. La fotografía del informe revisado, calculada de nuevo después de 025, tiene la misma huella que antes |
| Seguridad | ✅ RLS activo en las 32 tablas, `anon` sin filas, vistas con `security_invoker` |
| Copia de la base compartida del 27/11 09:06 (ya con 024) + 025 | ✅ 956 filas en 30 tablas: ninguna cambió. Solo se registran conteos |
| Copia del 27/11 08:51 (antes de 024) + 024 + 025 | ✅ Solo cambia `publicaciones_foro` por las columnas que la 024 elimina a propósito; su única fila no tenía imagen |
| Todas las migraciones desde el Sprint 2 (012 → 025) | ✅ Sin errores ni filas previas modificadas |
| Respaldo, restauración y reversión con 025 | ✅ Restauración idéntica (filas, catálogo, sha256); la reversión vuelve a la base anterior |
| Guardar y leer los campos nuevos (pruebas de FE-218/FE-219) | ✅ 120/120 en 15 suites: campos complementarios, familia, ficha, evaluación inicial, historial, informes y exportaciones (1 omitida a propósito: variante sin 012) |

Tiempo de 025: 5–8 ms.

## Instrucciones de aplicación

1. La 025 ya está en `main` (#106) junto con la API y la interfaz que la usan: la API nueva lee `nivel_educativo`,
   así que se aplica antes de desplegarla.
2. En Supabase, seguir `docs/operacion/sprint-3/actualizacion-y-recuperacion.md`: respaldo de `public`
   y de la carpeta de exportaciones, ensayo local desde ese respaldo
   (`--desde-respaldo <archivo> --aplicar '025'`), prueba en seco, aplicación en una transacción.
3. Comprobar: existe `familiares.nivel_educativo`; mismo número de filas; RLS y `anon` como antes;
   `GET /api/health`.
4. Desplegar la API y la interfaz actualizadas.

**Aplicada en Supabase el 2026-12-03** con ese procedimiento: respaldo `fundacion-public-20261203-2337-antes-025.dump`
(fuera del repositorio), ensayo desde ese respaldo (1138 filas en 30 tablas, ninguna cambió), prueba en seco y
aplicación en una transacción (109 ms). Después: mismo número de filas, RLS en las 32 tablas, `anon` sin filas, y el
backend de `main` lee familia y diagnóstico de las carpetas sin errores. La validación institucional de los campos
sigue pendiente en FE-212.
