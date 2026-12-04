# FE-221 · Información complementaria y eventos en la ficha: revisión

- **Historia:** FE-212, complementar los datos familiares y la ficha de diagnóstico.
- **Responsable asignado:** Jorge Calizaya (frontend).
- **Fecha:** 2026-12-04 (America/La_Paz) · **Base revisada:** `main` en `07a37b4`.

## Estado

El trabajo de pantalla que pide FE-221 **ya está en `main`**. No lo hizo Jorge:

- **Implementación:** Andrea Narváez, commit `d9457ed` (2026-12-03, `feat(FE-218): completar educación y campos de diagnóstico`), en `frontend/src/features/expediente/PaginaDiagnostico.tsx`.
- **Verificación:** Emilia Crespo, FE-222 (`docs/pruebas/sprint-4/FE-222-verificacion-ficha-ampliada.md`), interfaz 2/2 y API 5/5, sin defectos. Esa misma verificación anota que FE-221 seguía en «Por hacer».

## Revisión contra lo que pide FE-221

| Criterio de FE-221 | Resultado | Dónde |
|---|---|---|
| «Información complementaria» inmediatamente debajo de «Evaluación inicial» | ✅ En la consulta y en el formulario | `PaginaDiagnostico.tsx` (consulta ~l. 95-97, formulario ~l. 200-222) |
| «Historia de eventos significativos» en la ficha | ✅ Debajo de «Información complementaria» | Mismo archivo |
| Carga, edición, guardado y mensajes con la API | ✅ `PUT /api/carpetas/:id/diagnostico` con los dos campos (contrato FE-219) | `CamposComplementarios.test.tsx`, `FichaAmpliadaQA.test.tsx` |
| Se conservan al recargar | ✅ | FE-222, prueba I1 |
| Vacíos no impiden guardar | ✅ Son opcionales | FE-222 |
| Evaluación inicial sigue obligatoria y diagnóstico opcional | ✅ | `EvaluacionInicial.test.tsx`, FE-222 |

No hizo falta ningún cambio de código para FE-221.

## Decisión pendiente (PO)

Como la asignación no acredita ejecución, FE-221 no se registra como trabajo de Jorge. Propuesta para la PO: cerrarla enlazando `d9457ed` y FE-222 como evidencia, o reasignarla a Andrea antes de cerrarla.
