# FE-234 · Migraciones, respaldo y recuperación de la entrega

**Responsable:** Alejandro Bobarin · **Fecha:** 2026-12-03 · **Historia:** FE-217
**Base:** `main` `85f74ee` (incluye la 025 de FE-218, #106)
**Guía:** `docs/operacion/sprint-3/actualizacion-y-recuperacion.md` · **Script:** `backend/scripts/ensayo-actualizacion.mjs`

## Cambios

- **Script de ensayo.** Ahora carga registros y adjuntos del Sprint 3:
  - familia
  - ficha con evaluación inicial
  - genogramas
  - informe revisado
  - dos PDF exportados con su archivo en disco
  - imagen del portal

  Con `--base 024` o mayor los carga **antes** de migrar, para comprobar que las migraciones nuevas los
  conservan. Respalda y restaura también la carpeta de exportaciones (`--exportaciones`) y compara cada archivo
  con el sha256 y el tamaño registrados en la base. Se detiene si `--aplicar` nombra una migración que no existe:
  antes, en PowerShell, `--aplicar 024,025` sin comillas se convertía en `24,25` y no aplicaba nada, sin avisar.
- **Guía de operación.** Estado de las migraciones al 2026-12-03, paso nuevo de copia de la carpeta de
  exportaciones, opción de validar el certificado en `pg_dump` y tabla actualizada de qué cubre el respaldo.

## Pasos reproducibles

PowerShell, desde `backend/`, con Docker Desktop:

```powershell
docker run -d --name fe234-pg -e POSTGRES_PASSWORD=<clave> -p 55434:5432 postgres:17
$env:FE_PG_ADMIN_URL = 'postgres://postgres:<clave>@localhost:55434/postgres'
$env:FE_PG_CONTENEDOR = 'fe234-pg'
node scripts/ensayo-actualizacion.mjs --base 011 --salida base011.json
node scripts/ensayo-actualizacion.mjs --base 024 --salida base024.json
node scripts/ensayo-actualizacion.mjs --desde-respaldo <respaldo.dump> --aplicar '025' --salida real.json
docker rm -f fe234-pg
```


## Resultados

| Ensayo | Datos antes de migrar | Migraciones | Filas previas cambiadas | Restauración | Reversión |
|---|---|---|---|---|---|
| Sprint 2 → 025 | Ficticios: 263 filas en 14 tablas (001–011) | 012 … 025 (14), sin errores | Ninguna | Idéntica | Idéntica |
| Sprint 3 → 025 | Ficticios: 309 filas en 24 tablas (001–024 + adjuntos) | 025 | Ninguna | Idéntica | Idéntica |
| Copia real del 27/11 09:06 | 956 filas en 30 tablas (001–024) | 025 | Ninguna | Idéntica | Idéntica |
| Copia real del 27/11 08:51 | 933 filas en 28 tablas (001–023) | 024, 025 | `publicaciones_foro`: columnas que la 024 elimina a propósito; su única fila no tenía imagen | Idéntica | Idéntica |

«Idéntica» significa la misma huella por tabla (filas y md5 del contenido) y el mismo catálogo: 32 tablas,
7 vistas, 101 índices, 270 restricciones, 80 triggers y 74 funciones, igual que Supabase. En cada paso: RLS activo
en todas las tablas, `anon` sin filas y vistas con `security_invoker`.

### Adjuntos

| Adjunto | Dónde está | Resultado tras restaurar |
|---|---|---|
| Genogramas (PDF 250 KB, PNG 1,5 MB, JPEG de 10 MiB, PNG 40 KB, uno sin activar) | Base (`genograma_archivos`) | ✅ 5/5 con el mismo sha256, el vigente correcto por caso, la regla de inmutabilidad activa |
| Imagen del portal (WebP 180 KB, enlazada a una actividad) | Base (`imagenes_publicas`) | ✅ 1/1 con el mismo sha256 y su enlace |
| Fotografía del informe revisado | Base (`informe_versiones`) | ✅ Sin cambios; recalculada después de migrar, misma huella |
| PDF exportados (2) | Carpeta `EXPORTACIONES_DIR` | Solo con la base restaurada: ❌ 0/2 (`pg_dump` no los incluye). Con la copia de la carpeta: ✅ 2/2, mismo sha256 y tamaño |

### Tiempos (PostgreSQL local)

| Paso | Tiempo |
|---|---|
| 012 … 025 sobre datos del Sprint 2 | 2–58 ms cada una; 025: 5–8 ms |
| Respaldo de la base (14,5 MB, casi todo genogramas de prueba) | 1,1–1,2 s |
| Copia de la carpeta de exportaciones | 11–15 ms |
| Restauración completa | 1,4–1,6 s |
| Reversión | 0,8–1,7 s |

Contra Supabase hay que sumar la latencia de red.

## FE-214 · Archivo histórico

FE-214 (Andrea, 02/12) no recibió un archivo institucional: se mantiene la plantilla normalizada de 18 columnas
(`db/importacion/plantilla-importacion-historica.csv`). La 025 no agrega columnas a la importación. Las copias
reales incluyen 2 lotes importados (10 filas) y no cambiaron. No hay diferencias que coordinar. Si llega un
archivo de la Fundación, se contrasta en FE-214 sin cambiar la base.

## Pendientes del entorno compartido

1. **Exportaciones sin copia central.** La base compartida registra 10 exportaciones `generada` del Sprint 3
   cuyos archivos no están en esta máquina: cada integrante las generó con su propio backend y quedaron en su
   carpeta local. Un respaldo de Supabase no las recupera. Para la entrega: un único backend desplegado con
   `EXPORTACIONES_DIR` persistente, copiada junto con cada respaldo (paso 2 de la guía).
2. ~~Aplicar 025 en Supabase~~: aplicada el 2026-12-03 con el procedimiento de la guía, junto con la 026 (FE-229).
   Respaldo previo: `fundacion-public-20261203-2337-antes-025.dump`. El ensayo desde ese respaldo con 025 y 026 dio
   restauración y reversión idénticas.
3. **Respaldos automáticos de Supabase.** No se comprobó qué ofrece el plan del proyecto (requiere acceso al
   panel). Mientras tanto: `pg_dump` manual antes de cada migración, guardado fuera del repositorio.
4. **Cuentas.** `auth.users` no entra en el respaldo de `public`: sirve para el mismo proyecto, no para recrear
   Supabase desde cero (igual que en FE-197).
5. La restauración se probó en PostgreSQL local, no sobre un proyecto de Supabase.
