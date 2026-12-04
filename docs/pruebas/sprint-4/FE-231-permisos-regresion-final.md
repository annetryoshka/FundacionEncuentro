# FE-231 — Ejecutar pruebas de permisos y regresión final

- **Historia:** FE-211, reforzar el acceso y corregir fallos de seguridad.
- **Base probada:** rama `feature/FE-224-FE-230-front` (PR #109) en ``c19aed0` más los cambios de este commit (corrección de FE231-01)`, sobre `main` `07a37b4`. Incluye FE-228 (Adriana, #107), FE-229 (Alejandro, migración 026), FE-230 (Jorge, PR #109) y las correcciones de FE-226.
- **Responsable QA:** Emilia Crespo.
- **Fecha de ejecución:** 2026-12-04 (America/La_Paz) · PostgreSQL 17.5 local · Node v22.20.0 · datos ficticios.
- **Resultado global:** matriz de permisos **7/7**; regresión integral del backend **unitarias 373/373 e integración 565/578, 0 fallidas** (13 omitidas a propósito); frontend 367/367, lint, tipos y compilación sin errores. Se encontró 1 defecto (FE231-01), que se corrigió y se volvió a comprobar.

> **Alcance condicionado:** FE-227 (Andrea, reglas DEC-C01, C03, C04, C05 y P03) sigue **en curso**. Esta corrida prueba el contrato vigente y la línea base ya ratificada: atención con consentimiento pendiente, un pago por sesión, y pago solo por QR o transferencia. Las reglas pendientes **no** se dan por aprobadas. Cuando FE-227 cierre y el PR #109 entre a `main`, hay que repetir esta suite y la regresión integral.

## 1. Cómo ejecutar

```powershell
cd backend
npm run build
$env:FE_PG_QA = '1'; $env:FE_PG_ADMIN_URL = 'postgres://postgres:<tu-clave>@localhost:5432/postgres'
node --test --test-force-exit test/permisos-regresion-qa-postgres.test.mjs
# Regresión integral (todas las suites; unos 11 minutos):
$env:FE_REGRESION_SUBTAREA = 'FE-231'; $env:FE_REGRESION_CARPETA = '../docs/pruebas/sprint-4/FE-231'
node scripts/regresion-integral.mjs
Remove-Item Env:FE_PG_QA, Env:FE_PG_ADMIN_URL, Env:FE_REGRESION_SUBTAREA, Env:FE_REGRESION_CARPETA
cd ..\frontend
npx vitest run; npm run lint; npm run build
```

`regresion-integral.mjs` ahora acepta `FE_REGRESION_SUBTAREA` y `FE_REGRESION_CARPETA`. Sin esas variables guarda como antes (FE-200, Sprint 3).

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
| P6 | Las respuestas clínicas autorizadas llevan `Cache-Control: no-store` | Todas las lecturas de P1 | ❌ → ✅ (FE231-01: falló en 7 lecturas; corregido, ahora todas, y también los listados de carpetas y casos) |
| P7 | Flujos autorizados: la asignada registra una sesión; dirección registra su pago; el reintento idéntico se reutiliza; efectivo se rechaza; el historial de la terapeuta no muestra montos; dirección corrige el diagnóstico conservando la autoría | Todo funciona | ✅ |

## 3. Sesión y permisos en la interfaz (FE-230)

| Comprobación | Resultado |
|---|---|
| `SesionPermisos.test.tsx`, `Plantilla.test.tsx`, autenticación y recorridos | ✅ 71/71 |
| Navegador (simulado): abrir `/carpetas/:id/diagnostico` sin sesión | ✅ Lleva a «Iniciar sesión» |
| Navegador: entrar como apoyo/marketing y volver a esa ruta | ✅ «Esta sección no está disponible para tu cuenta», sin datos clínicos ni «Reintentar» |
| Frontend completo | ✅ 367/367, lint, tipos y compilación sin errores |

## 4. Regresión integral del backend

| Bloque | Resultado |
|---|---|
| Compilación | ✅ `nest build` sin errores |
| Unitarias (vitest) | ✅ 373/373 |
| Integración (todas las suites de `backend/test/`) | ✅ **565/578, 0 fallidas**, en 57 suites (686 s). Las 13 omitidas son a propósito: 12 de Supabase real (logout, FE-193), que requieren `FE_SUPABASE_QA=1`, y la variante del genograma «sin la migración 012». La primera corrida, sin la corrección, dio 564/578 con una sola falla: P6, es decir, FE231-01. |

Evidencia: `FE-231/regresion-integrada-resultados.json` y `FE-231/regresion-integrada-salida.txt`.

## 5. Hallazgos

| ID | Gravedad | Estado | Descripción |
|---|---|---|---|
| FE231-01 | Baja | **Corregido y vuelto a comprobar**: se agregó `@Header('Cache-Control', 'private, no-store')` a las 9 lecturas de `carpetas`, `sesiones`, `tareas`, `pagos` y `casos` (incluidos los dos listados). P6 pasa y la regresión integral queda sin fallas | Siete respuestas con datos clínicos o de pagos no llevan `Cache-Control: no-store`: ficha de la carpeta (`GET /carpetas/:id`), constancia, lista y detalle de sesiones, tareas, pagos y caso administrativo (`GET /casos/:id`). FE-228 la agregó a diagnóstico e historial, y el resto de los módulos ya la tenía. Sin ella, un navegador compartido o un proxy podría guardar una copia de esas respuestas. Los permisos no se ven afectados: P1 a P5 pasan. |

## 6. Pendiente para cerrar

- [ ] FE-227: repetir P3, P7 y las suites de constancia y pagos cuando se ratifiquen DEC-C01, C03, C04, C05 y P03.
- [ ] Repetir la suite y la regresión integral en `main` después de fusionar el PR #109.
- [ ] No se probó Supabase real (logout, FE-193) en esta corrida.
