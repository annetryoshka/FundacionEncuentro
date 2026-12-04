# FE-231 — Ejecutar pruebas de permisos y regresión final

- **Historia:** FE-211, reforzar el acceso y corregir fallos de seguridad.
- **Base probada:** `main` `f3471d5`, que incluye el PR #109 (FE-224, FE-226, FE-230 y la corrección de FE231-01), FE-228 (Adriana, #107), FE-229 (Alejandro, migración 026) y las decisiones cerradas de FE-227 (Andrea). Rama de QA: `feature/FE-231-regresion-main`.
- **Responsable QA:** Emilia Crespo.
- **Fecha de ejecución:** 2026-12-04 (America/La_Paz) · PostgreSQL 17.5 local · Node v22.20.0 · datos ficticios.
- **Resultado global:** matriz de permisos **7/7** y reglas de FE-227 **4/4 probables** (C01/C04, C03, C05, P01/P02). DEC-P03 no está implementada: queda como incidencia **FE231-02**, no como aprobada. Regresión integral del backend: **unitarias 373/373 e integración 569/583, 0 fallidas** (13 omitidas a propósito y 1 pendiente, P03). Frontend 367/367. Se encontraron 2 hallazgos: FE231-01, corregido y vuelto a comprobar, y FE231-02, abierto.

## 1. Cómo ejecutar

```powershell
cd backend
npm run build
$env:FE_PG_QA = '1'; $env:FE_PG_ADMIN_URL = 'postgres://postgres:<tu-clave>@localhost:5432/postgres'
node --test --test-force-exit test/permisos-regresion-qa-postgres.test.mjs
# Regresión integral (todas las suites; unos 6 a 12 minutos):
$env:FE_REGRESION_SUBTAREA = 'FE-231'; $env:FE_REGRESION_CARPETA = '../docs/pruebas/sprint-4/FE-231'
node scripts/regresion-integral.mjs
Remove-Item Env:FE_PG_QA, Env:FE_PG_ADMIN_URL, Env:FE_REGRESION_SUBTAREA, Env:FE_REGRESION_CARPETA
cd ..\frontend
npx vitest run; npm run lint; npm run build
```

`regresion-integral.mjs` acepta `FE_REGRESION_SUBTAREA` y `FE_REGRESION_CARPETA`. Sin esas variables guarda como antes (FE-200, Sprint 3).

## 2. Matriz de permisos (`backend/test/permisos-regresion-qa-postgres.test.mjs`)

Un caso ficticio asignado a la terapeuta 1 contiene: sesión, ficha de diagnóstico, familiar, pago, genograma con archivo y exportación Word. Cada contenido lleva una marca de texto («…-SECRETO-FE231»). Así se comprueba que ningún rechazo la devuelva.

**Roles:** visitante (sin sesión), marketing, terapeuta **ajena** (t2), terapeuta **asignada** (t1) y dirección.

| # | Escenario | Esperado | Resultado |
|---|---|---|---|
| P1 | 15 lecturas clínicas × 5 roles (ficha, constancia, diagnóstico y vigente, familia, genograma y **su descarga**, historial, sesiones y detalle, tareas, informes, **descarga de exportación**, pagos, caso administrativo) | Visitante 401, marketing 403, ajena 404 (o 403 en lo que es solo de dirección), asignada y dirección 200; informes solo terapeuta (dirección 403); pagos y caso solo dirección. Ningún rechazo trae datos clínicos | ✅ 75/75 |
| P2 | Listados `/carpetas` y `/casos` | Visitante 401, marketing 403; la terapeuta ajena no ve el caso; la asignada sí | ✅ |
| P3 | Escrituras de visitante, marketing y terapeuta ajena (diagnóstico, familia, sesión, tarea, exportación) y pago o asignación de terapeuta, incluida la asignada | Todas rechazadas; ninguna tabla cambia y el diagnóstico queda idéntico | ✅ |
| P4 | Áreas por rol: indicadores, gastos, usuarios, importaciones (solo dirección); investigación (terapeutas y dirección); difusión y artículos (marketing y dirección) | Estados según rol | ✅ |
| P5 | Portal público sin sesión: publicaciones e investigaciones, y un id de caso usado como id público | 200 sin datos clínicos; el id del caso no devuelve nada | ✅ |
| P6 | Las respuestas clínicas autorizadas llevan `Cache-Control: no-store` | Todas las lecturas de P1 y los listados de carpetas y casos | ✅ (FE231-01 corregido) |
| P7 | Flujos autorizados: la asignada registra una sesión; dirección registra su pago; el reintento idéntico se reutiliza; efectivo se rechaza; el historial de la terapeuta no muestra montos; dirección corrige el diagnóstico conservando la autoría | Todo funciona | ✅ |

## 3. Reglas ratificadas en FE-227

Decisiones de `docs/srs/sprint-4/FE-227-permisos-consentimiento.md` (Andrea, 04/12/2026), probadas en la misma suite.

| Regla | Escenario | Resultado |
|---|---|---|
| DEC-C01 y C04 | La terapeuta asignada registra la constancia con la **cita previa** como evidencia (fecha y referencia) y se recarga igual. Marketing (403) y la terapeuta ajena (404) no pueden. Sin fecha, sin referencia o con la referencia en blanco: 400. Dirección corrige la fecha y se conserva `creadoPor` de la terapeuta, con `actualizadoPor` de dirección | ✅ |
| DEC-C02 | Atención con consentimiento pendiente (ya cubierta por la suite de constancia y pagos, C1) | ✅ |
| DEC-C03 | «No aplica» sin explicación, con explicación en blanco, o con fecha o referencia de una cita: 400, y la constancia anterior no cambia | ✅ (ver observación FE231-03) |
| DEC-C05 | En un caso **sin constancia**, la terapeuta asignada guarda la familia y sube el genograma. Sin sesión (401), marketing (403) y la terapeuta ajena (404) no leen la familia ni descargan el genograma, y la ajena no puede subirlo | ✅ |
| DEC-P01 y P02 | Un segundo pago distinto para la misma sesión da 409. Efectivo y tarjeta dan 400. No se agrega ningún pago y la sesión sigue con uno | ✅ |
| DEC-P03 | Solo dirección corrige o anula un pago, con motivo y rastro del valor anterior | ⏸️ **No implementada.** La prueba queda escrita como pendiente («todo»), con la conducta esperada; hoy la ruta no existe (404). Incidencia FE231-02 |

## 4. Sesión y permisos en la interfaz (FE-230)

| Comprobación | Resultado |
|---|---|
| `SesionPermisos.test.tsx`, `Plantilla.test.tsx`, autenticación y recorridos | ✅ 71/71 |
| Navegador (simulado): abrir `/carpetas/:id/diagnostico` sin sesión | ✅ Lleva a «Iniciar sesión» |
| Navegador: entrar como apoyo/marketing y volver a esa ruta | ✅ «Esta sección no está disponible para tu cuenta», sin datos clínicos ni «Reintentar» |
| Frontend completo sobre `main` `f3471d5` | ✅ 367/367 |

## 5. Regresión integral del backend (`main` `f3471d5`)

| Bloque | Resultado |
|---|---|
| Compilación | ✅ `nest build` sin errores |
| Unitarias (vitest) | ✅ 373/373 |
| Integración (todas las suites de `backend/test/`) | ✅ **569/583, 0 fallidas**, en 57 suites (348 s). Las 13 omitidas son a propósito: 12 de Supabase real (logout, FE-193), que requieren `FE_SUPABASE_QA=1`, y la variante del genograma «sin la migración 012». 1 pendiente («todo»): P03, FE231-02. |

El script de regresión lista P03 bajo «Fallidas» porque Node marca con ✖ las pruebas pendientes que no se cumplen. El contador de fallidas es 0: P03 es la conducta que falta implementar, no una regresión.

Evidencia: `FE-231/regresion-integrada-resultados.json` y `FE-231/regresion-integrada-salida.txt`. La corrida anterior sobre la rama del PR #109 (`c19aed0`) dio 565/578, 0 fallidas.

## 6. Hallazgos

| ID | Gravedad | Estado | Descripción |
|---|---|---|---|
| FE231-01 | Baja | **Corregido y vuelto a comprobar** (en `main` con el PR #109) | Siete respuestas con datos clínicos o de pagos no llevaban `Cache-Control: no-store`: ficha de la carpeta, constancia, lista y detalle de sesiones, tareas, pagos y caso administrativo. Se agregó `@Header('Cache-Control', 'private, no-store')` a las 9 lecturas de `carpetas`, `sesiones`, `tareas`, `pagos` y `casos`, incluidos los dos listados. |
| FE231-02 | Media | **Abierto: falta implementación** | DEC-P03 pide que solo dirección pueda corregir o anular un pago, con motivo y registro del valor anterior, del autor y de la fecha, sin borrar el historial. `PagosController` solo tiene `GET` y `POST`; un segundo `POST` responde 409, así que hoy un pago mal cargado no se puede corregir desde el sistema. Se necesita la operación, sus pruebas de rechazo a terapeutas y marketing, la persistencia del historial y el efecto en indicadores de ingresos. La prueba P03 ya describe la conducta esperada y pasará a contar cuando exista. |
| FE231-03 | Observación | Para decidir | DEC-C03 no habilita nuevos supuestos de «No aplica», pero la API y el formulario siguen permitiendo a la terapeuta asignada pasar una constancia a «No aplica» con cualquier explicación no vacía. El sistema no puede saber si se usó como atajo. Si se quiere impedirlo, hay que restringir el selector o el rol (lo anota FE-227 como ajuste aparte). |

## 7. Pendiente para cerrar

- [x] FE-227 cerrada: repetidas P3 y P7 y probadas C01, C03, C04, C05, P01 y P02 sobre `main`.
- [x] Suite y regresión integral repetidas en `main` después de fusionar el PR #109.
- [ ] FE231-02: implementar la corrección y anulación de pagos (desarrollo) y volver a correr P03.
- [ ] No se probó Supabase real (logout, FE-193) en esta corrida.
