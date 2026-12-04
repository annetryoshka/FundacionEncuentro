# FE-229 · Permisos y conexión segura a la base de datos

**Responsable:** Alejandro Bobarin · **Fecha:** 2026-12-03 · **Base:** `main` `85f74ee` · **Historia:** FE-211

## Cambios

| Archivo | Cambio |
|---|---|
| `backend/src/database/conexion.ts` | Decide el TLS de la conexión. Con `DATABASE_SSL_CA` valida la cadena y el nombre del servidor; sin ella cifra sin validar (como antes) y avisa al arrancar. `sslmode=disable` en una base remota también avisa. Quita `sslmode`/`sslrootcert`/… de la URL, que en `pg` reemplazarían esta configuración. |
| `backend/src/database/database.service.ts` | Usa `configurarConexion`. Antes: `rejectUnauthorized: false` fijo, sin aviso. |
| `backend/src/config/env.validation.ts` | `DATABASE_SSL_CA` opcional: ruta absoluta a un certificado PEM legible, o el backend no arranca. |
| `backend/.env.example` | Documenta `DATABASE_SSL_CA` y de dónde sale el certificado. |

Sin el certificado el comportamiento es el mismo de antes: nadie pierde la conexión al actualizar.

## Variables de conexión

| Variable | Uso | Dónde se guarda |
|---|---|---|
| `DATABASE_URL` | Session pooler de Supabase (Connect). Contiene la contraseña. | Solo `backend/.env` (ignorado por Git) o secretos del servidor |
| `DATABASE_SSL_CA` | Ruta absoluta al certificado de Supabase: Database → Settings → SSL Configuration → Download certificate. No es secreto, pero se guarda fuera del repositorio. | Fuera del repositorio, p. ej. `C:\certificados\supabase-ca-2021.crt` |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo backend (alta de usuarios). | Igual que `DATABASE_URL` |

El frontend solo lee `VITE_API_URL`, `VITE_API_SIMULADA` y `DEV`: ninguna credencial llega al navegador.

## Comprobaciones

| Comprobación | Resultado |
|---|---|
| Pruebas unitarias nuevas (`conexion.spec.ts`, `env.validation.spec.ts`) | ✅ 15/15 |
| Cadena del pooler (`openssl s_client -starttls postgres`) | `*.pooler.supabase.com` ← Supabase Intermediate 2021 CA ← Supabase Root 2021 CA (vence 2031-04-26) |
| Conexión con la CA de Supabase (`select`, solo lectura) | ✅ Conecta y valida |
| Conexión con una CA ajena | ✅ Rechazada (`SELF_SIGNED_CERT_IN_CHAIN`) |
| Conexión sin certificado | ✅ Conecta, igual que antes, con aviso al arrancar |
| Backend real contra Supabase, con y sin `DATABASE_SSL_CA` | ✅ `/api/health` → `baseDeDatos: conectada` en ambos casos |
| Bases locales (`localhost`, `127.0.0.1`, `::1`) | Sin TLS, como antes (pruebas de integración sin cambios) |
| Secretos en archivos versionados e historial | ✅ Ninguno (solo un token de ejemplo truncado en Swagger). `.env`, `.env.*` y `almacenamiento/` están en `.gitignore` |
| RLS en Supabase | ✅ 32/32 tablas con RLS, sin políticas: `anon` y `authenticated` no leen filas. Las 7 vistas usan `security_invoker` |

La prueba con la CA usó el certificado raíz que envía el propio servidor; para el uso normal se descarga desde el panel de Supabase.

## Hallazgos y pendientes del entorno de entrega

No se modificó nada en Supabase: estos puntos necesitan acuerdo del equipo y acceso al panel.

1. **Configurar `DATABASE_SSL_CA`** en el `.env` de cada integrante y en el servidor de entrega. Mientras falte, el backend avisa al arrancar.
2. **Supabase acepta conexiones sin cifrar.** Una conexión con `ssl: false` fue aceptada. Activar *Enforce SSL on incoming connections* (Database → Settings → SSL Configuration). El backend no se ve afectado: siempre usa TLS con bases remotas.
3. **El backend usa el rol `postgres`**, con `BYPASSRLS`, `CREATEROLE` y `CREATEDB`. Los permisos se aplican en el backend (FE-228), no en la base. Propuesta: un rol propio para la API con `BYPASSRLS` y solo lectura/escritura de datos en `public` y ejecución de funciones, sin crear tablas ni roles; las migraciones se siguen aplicando con `postgres`. Hay que probarlo con todas las suites antes de cambiar la URL.
4. ~~Permisos heredados de `anon` y `authenticated`~~. **Resuelto con la 026, aplicada en Supabase el 2026-12-03.**
   Tenían 336 permisos sobre tablas de `public` y podían ejecutar 42 de las 74 funciones. No exponían datos porque
   RLS no tiene políticas, pero una tabla nueva sin RLS habría quedado expuesta (pasó en el ensayo de FE-197). La
   aplicación no usa la API de datos de Supabase y todos los objetos son de `postgres`, el rol del backend.
   Comprobado después:
   - la API de datos con la clave anónima responde 401 en tablas y vistas y 404 en funciones;
   - el backend responde 200 en carpetas, familia, diagnóstico, historial, sesiones, pagos, informes, genograma
     (con descarga), indicadores, gastos, usuarios, investigación y portal (con imágenes), sin errores.
5. Si alguna vez se publicó `DATABASE_URL` o la clave de servicio fuera del equipo, rotarlas en el panel. No se encontró evidencia de eso.
