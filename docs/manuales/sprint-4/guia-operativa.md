# Guía de uso · entrega del Sprint 4

Corte: 04/12/2026. Consolidación documental: Andrea. Complementa la guía histórica de Sprint 3; describe el código revisado en `main` `13a83a1`. La validación de uso por la Fundación conserva su estado propio.

## Acceso y permisos

Entrar con una cuenta del personal. La directora usa administración; cada psicólogo usa su cuenta de terapeuta y accede a los casos que tiene asignados. Marketing no accede a fichas clínicas. Los pacientes consultan el portal público sin cuenta.

Administración gestiona carpetas, cuentas, pagos, gastos e indicadores. Administración y terapeuta asignada editan familia, contactos, diagnóstico y sesiones. La elaboración de informes clínicos está restringida a terapeuta asignada; no confundirla con la edición de la ficha por dirección.

## Familia y contactos

1. Abrir Carpetas, seleccionar el caso y entrar en Familia (`/carpetas/:id/familia`).
2. Registrar parentesco, nombre y los datos disponibles de edad/nacimiento, ocupación, convivencia y trabajo/estudio.
3. Para una persona sin parentesco, seleccionar Contacto de referencia (sin parentesco).
4. Completar Nivel educativo cuando corresponda; es opcional, hasta 150 caracteres.
5. Guardar y volver a abrir para comprobar. Cancelar descarta la edición. No eliminar y recrear una persona para completar su educación.

## Ficha de diagnóstico

1. En la misma carpeta abrir Diagnóstico (`/carpetas/:id/diagnostico`).
2. Completar la fecha y Evaluación inicial, que sigue siendo obligatoria.
3. Debajo de la evaluación, usar Información complementaria para ampliar el contexto e Historia de eventos significativos para registrar los hechos relevantes.
4. Los dos textos son opcionales, hasta 10.000 caracteres cada uno. Diagnóstico de ingreso también puede quedar vacío.
5. Guardar y volver a abrir. Cancelar no guarda. Las fichas antiguas conservan su contenido; los nuevos campos pueden aparecer sin registro.

Estos datos se incluyen en historial y en las nuevas versiones de informes/exportaciones que correspondan. Una versión de informe ya revisada conserva su fotografía histórica.

## Otras funciones entregadas

| Función | Dónde | Uso |
|---|---|---|
| Residencia | Carpetas | Registrar o filtrar La Paz, El Alto y los demás valores disponibles; se refiere a dónde vive el paciente. |
| Genograma | Dentro de la carpeta, Genograma | Adjuntar PDF/PNG/JPEG; revisar el archivo vigente. La prueba en GenoPro se sigue en FE-213. |
| Sesiones | Dentro de la carpeta, Sesiones | Registrar fecha, evolución y tareas terapéuticas; consultar el historial. |
| Pagos | Dentro de la carpeta, Pagos; administración | Un pago por sesión, QR o transferencia. No representa cuotas. |
| Informes | Dentro de la carpeta, Informes; terapeuta asignada | Preparar informe sistémico o judicial, revisar versión y exportar PDF/Word. |
| Importación histórica | Importaciones; administración | Usar la plantilla normalizada y revisar validaciones antes de confirmar el lote; FE-214 documenta las muestras ficticias. |
| Difusión | Difusión; administración/marketing | Preparar campañas, actividades o cursos y revisar su publicación. |
| Artículos | Artículos; administración/marketing | Borrador, publicado o retirado; consulta pública en Investigaciones, sin comentarios. |
| Gastos | Gastos; administración | Registrar los gastos de funcionamiento, incluidos internet, electricidad y alquiler. |
| Investigación | Investigación; administración/terapeuta | Seleccionar casos accesibles, categorías y secciones; preparar DOCX/TXT, revisar textos y descargar el paquete. FE-215 no acredita importación real en ATLAS.ti. |

## Desde celular

Abrir el sistema con el navegador del teléfono. Usar el menú de navegación y desplazarse verticalmente hasta los botones de guardado. El botón «?» ofrece ayuda en las pantallas que disponen de recorrido. Si una tabla requiere desplazamiento propio, desplazar la tabla.

La evidencia FE-218 verifica las pantallas modificadas a 360, 390 y 1366 px; no equivale a certificar todas las pantallas de FE-216 ni todos los teléfonos.

## Uso y recuperación

Ante un error, conservar el mensaje y comprobar si el dato se guardó antes de repetir. No compartir contraseñas ni capturas con datos clínicos en canales públicos. Usar casos ficticios en la defensa.

La [guía de actualización y recuperación](../../operacion/sprint-3/actualizacion-y-recuperacion.md) contiene el procedimiento técnico. Respaldar la base y la carpeta persistente `EXPORTACIONES_DIR`: la copia de la base por sí sola no recupera los PDF almacenados en disco. Dirección debe acordar quién opera los respaldos y atiende fallos; este documento no inventa esa designación.

## Evidencia y límites

- [Verificación de ficha ampliada FE-222](../../pruebas/sprint-4/FE-222-verificacion-ficha-ampliada.md): registros antiguos, límites, cancelar y conservación.
- [Verificación FE-218](../../pruebas/sprint-4/FE-218-verificacion.md): campos, permisos, exportación y recorrido en navegador.
- [Respaldo y recuperación FE-234](../../pruebas/sprint-4/FE-234-respaldo-recuperacion.md).
- FE-235 figura Listo. Andrea confirma el 04/12/2026 que el informe de voluntariado ya está terminado; su enlace no está disponible en esta revisión. No se afirma haber inspeccionado su editable/PDF ni se publica aquí el informe, las horas o la matriz.
