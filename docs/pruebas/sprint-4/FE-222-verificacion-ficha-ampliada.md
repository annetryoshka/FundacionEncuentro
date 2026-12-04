# FE-222 — Verificar guardado, edición y conservación de la ficha ampliada

- **Historia:** FE-212, complementar los datos familiares y la ficha de diagnóstico.
- **Base probada:** `main` integrado (`0e7e9be`), en la rama `feature/FE-222-verificacion-ficha-ampliada`. Incluye FE-218 y FE-219 (PR #106), FE-220 (migración 025 comprobada) y FE-223.
- **Referencia:** `docs/srs/sprint-4/FE-218-campos-ficha.md` (sección 5, criterios para FE-222).
- **Responsable QA:** Emilia Crespo.
- **Fecha de ejecución:** interfaz 2026-12-03, API 2026-12-04 (America/La_Paz) · **Commit probado:** `0e7e9be` · PostgreSQL 17 local · datos ficticios.
- **Resultado global:** API 5/5 (15,6 s); interfaz 2/2. Sin defectos.

## 1. Qué se agrega a lo ya probado

FE-218 ya cubre: guardar y editar los dos textos, omitir conserva y `null` limpia, educación de familiar y contacto, permisos, fuente vigente y PDF/Word. Esta verificación no repite esos casos y añade lo que pide FE-222 y no estaba comprobado:

- fichas y familiares **creados antes** de la migración 025, leídos y editados con la API nueva;
- evaluación inicial obligatoria y **rechazos sin escritura**;
- textos vacíos o con solo espacios, **límites exactos** (10000 y 150);
- **cancelar** sin guardar en la pantalla;
- **protección de las demás secciones** (sesiones, genograma, casos, etc.).

## 2. Cómo ejecutar

```powershell
cd backend
npm run build
$env:FE_PG_QA = '1'; $env:FE_PG_ADMIN_URL = 'postgres://postgres:<tu-clave>@localhost:5432/postgres'
node --test --test-force-exit test/ficha-ampliada-qa-postgres.test.mjs test/campos-complementarios-postgres.test.mjs
Remove-Item Env:FE_PG_QA, Env:FE_PG_ADMIN_URL
cd ..\frontend
npx vitest run src/features/expediente/FichaAmpliadaQA.test.tsx src/features/expediente/CamposComplementarios.test.tsx
```

## 3. Matriz de API (`backend/test/ficha-ampliada-qa-postgres.test.mjs`)

La base se crea hasta la migración 024 con una ficha de diagnóstico, una familiar, un genograma y una sesión; después se aplica 025.

| # | Escenario | Esperado | Observado | Resultado |
|---|---|---|---|---|
| V1 | Ficha y familiar anteriores a 025 | Se leen con el mismo ID, evaluación, diagnóstico y ocupación; los campos nuevos llegan como `null` | Mismo ID y datos anteriores; los tres campos nuevos en `null` | Aprobado |
| V2 | Sin evaluación, evaluación de solo espacios con diagnóstico escrito, evaluación vacía, complemento numérico, eventos de 10001 caracteres | 400 en los 5 casos y la ficha guardada no cambia | 5/5 con 400; ficha idéntica a la anterior | Aprobado |
| V3 | Textos `''` y de solo espacios; espacios exteriores y líneas en blanco internas; 10000 y 150 caracteres exactos; nivel de solo espacios | Vacíos → `null`; se recortan los bordes y se conservan los saltos; los límites exactos se aceptan | Vacíos en `null`; bordes recortados y línea en blanco conservada; 10000 y 150 aceptados | Aprobado |
| V4 | Madre anterior, padre y contacto con niveles distintos; reabrir; limpiar solo el del padre | Cada persona conserva su nivel y la madre su ID y ocupación; limpiar el del padre no afecta a los demás | Cada persona con su nivel; madre con su ID y ocupación; solo el padre quedó sin nivel | Aprobado |
| V5 | Guardar ficha y después familia | Guardar la ficha no cambia la familia y viceversa; sesiones, genograma, caso y demás tablas quedan idénticos | Familia y ficha sin cambios cruzados; las demás tablas idénticas | Aprobado |

## 4. Interfaz (`frontend/src/features/expediente/FichaAmpliadaQA.test.tsx`)

| # | Escenario | Resultado |
|---|---|---|
| I1 | Ficha anterior: muestra «Sin registro» en los campos nuevos; Cancelar no envía nada; al guardar se conservan evaluación y diagnóstico; al volver a abrir se ven los textos nuevos | Aprobado (2026-12-03) |
| I2 | Familia anterior: «Sin dato» en nivel; Cancelar no envía nada; padre y contacto con niveles distintos; al reabrir cada uno conserva el suyo y la madre sigue sin dato | Aprobado (2026-12-03) |

Las pruebas de interfaz usan la API simulada.

## 5. Hallazgos

No se encontraron defectos. Las fichas y familiares anteriores a la migración 025 se leen y editan sin pérdida. La evaluación inicial sigue obligatoria, los campos nuevos pueden quedar vacíos y guardar una sección no altera las demás.

## 6. Fuera de alcance

- La conformidad institucional de los campos sigue pendiente en FE-212; esta verificación no la acredita.
- FE-221 (Jorge) figura «Por hacer» en Jira, aunque los dos campos ya se ven y se guardan en la pantalla desde FE-218. Si FE-221 cambia la pantalla, repetir I1.
