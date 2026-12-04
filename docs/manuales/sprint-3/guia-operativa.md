# Guía operativa (FE-203 · actualizada en FE-235)

Tarea FE-235 (Sprint 4) · Responsable: Gemina Ponce

**Estado: actualización del 2026-12-03, borrador.** Describe lo que hay en `main` (`fa0dc8a`, cierre del Sprint 3) y los campos nuevos del Sprint 4 que Andrea dejó listos en la rama `andrea/sprint-4-contratos-y-cierre` (FE-218), que **todavía no está integrada en `main`**. Las pantallas del Sprint 4 pueden seguir cambiando: esta guía no es la versión final hasta que el Sprint 4 se integre. Las capturas son del modo simulado con datos ficticios.

Sigue **pendiente** lo que no consta en el repositorio: los comentarios reales de la Fundación (sección 8) y quién operará y mantendrá el sistema (sección 9).

## 1. Quién puede hacer qué

| Perfil | Acceso |
| --- | --- |
| Administración | Todas las carpetas, pagos, indicadores, gastos, importación, cuentas del personal, difusión y artículos |
| Terapeuta | Solo las carpetas que tiene asignadas (sin pagos); informes e investigación |
| Marketing / apoyo | Sin información clínica; solo difusión y artículos del portal |

Los informes (sección 6.4) solo los genera la terapeuta asignada al caso. Fuente: SRS v1.0, apartado 2.2, y las rutas de `frontend/src/App.tsx`.

## 2. Cómo abrir el sistema

1. Con el backend en marcha, abrir el frontend con `npm run dev` y entrar en http://localhost:5173 (instrucciones completas en el README).
2. Para practicar sin backend se usa `npm run dev:simulado`, que trae 14 carpetas ficticias. La contraseña de todas las cuentas de práctica y la lista de correos están en el README del frontend.
3. Iniciar sesión con una cuenta del personal. Los pacientes no usan el sistema.
4. En muchas pantallas internas hay un botón **«?»** (abajo a la derecha) con un recorrido paso a paso.

## 3. Usar el sistema desde el celular

**Portal público (visitantes, sin cuenta).** Medido en un navegador Chrome con anchos de 360, 390, 768 y 1280 px (en 375 y 412 px solo se revisó el encabezado), con datos ficticios.

![Inicio del portal público en celular](../img/celular-portal-inicio.png)
![Actividades del portal público en celular](../img/celular-portal-actividades.png)

- El menú (Inicio, Actividades, Investigaciones, Contacto) cabe en la pantalla. En celulares muy angostos, «Contacto» pasa a una segunda línea.
- «Ingreso del personal» aparece como el botón **Personal**, junto al logo.
- Los botones y enlaces que se tocan con el dedo tienen al menos 44 px de alto: «Escríbenos por WhatsApp», «Llamar», «Cómo llegar», «Contactar», «Ver todas…», y los enlaces del pie de página.
- Antes de este ajuste, en celulares de 390 px o menos el contenido se desplazaba hacia los lados y el enlace «Contacto» quedaba cortado.

**Pantallas internas (carpetas, expediente, formularios).** El ajuste y la verificación en celular están en curso en las tareas FE-224 y FE-226 de este sprint. Esta guía **no** certifica todavía su uso en celular: se actualizará cuando esas tareas se cierren con su evidencia. Mientras tanto, para el trabajo clínico se recomienda una computadora o tableta.

## 4. Flujo del expediente clínico

Cada carpeta tiene la tarjeta «Contexto del paciente» (familia, genograma y diagnóstico vigente) y los apartados del expediente:

| Apartado | Ruta | Quién | Qué se hace |
| --- | --- | --- | --- |
| Composición familiar | `/carpetas/:id/familia` | Administración y terapeuta asignada | Registrar, editar o quitar integrantes de la familia y un contacto de referencia |
| Genograma | `/carpetas/:id/genograma` | Administración y terapeuta asignada | Ver, ampliar, descargar y subir el genograma exportado de GenoPro |
| Origen, contexto judicial y constancia | `/carpetas/:id/constancia` | Administración y terapeuta asignada | Registrar origen, juzgado si es judicial y la constancia de consentimiento |
| Ficha de diagnóstico | `/carpetas/:id/diagnostico` | Administración y terapeuta asignada | Crear, editar o cancelar la ficha |
| Sesiones | `/carpetas/:id/sesiones` | Administración y terapeuta asignada | Ver sesiones, registrar una, abrir su detalle; agregar tareas y marcarlas |
| Pagos | `/carpetas/:id/pagos` | Solo administración | Ver pagos y total; registrar un pago |
| Historial clínico | `/carpetas/:id/historial` | Administración (con pagos) y terapeuta (sin pagos) | Consultar el recorrido del caso |
| Informes | `/carpetas/:id/informes` | Solo la terapeuta asignada | Generar, corregir y marcar como revisado un borrador |
| Investigación del caso | `/carpetas/:id/investigacion` | Administración y terapeuta asignada | Asignar categorías al caso, a su diagnóstico o a una sesión |

Reglas que conviene recordar:

- La constancia **Registrada** exige fecha y referencia. Con **Pendiente** la atención continúa y el sistema no la presenta como registrada. Un caso de origen judicial exige indicar el juzgado.
- Se registra **un solo pago por sesión**, solo por **QR o transferencia** (sin efectivo ni cuotas).
- La evaluación inicial es obligatoria; el diagnóstico de ingreso es opcional.
- Una terapeuta que abre una carpeta ajena no la ve («no encontramos esta carpeta»).
- Los totales de pagos del historial y de indicadores deben coincidir.

## 5. Campos nuevos del Sprint 4 (FE-212)

Disponibles cuando se integre la rama de Andrea y se aplique la migración `025_campos_complementarios_ficha.sql` antes de iniciar la API actualizada. Contrato: `docs/srs/sprint-4/FE-218-campos-ficha.md`.

### 5.1 Nivel de educación de un familiar o contacto

En **Composición familiar**, cada integrante tiene el campo **Nivel de educación**, entre la edad y la ocupación.

![Formulario de familia en celular, con el campo Nivel de educación](../img/celular-familia-nivel-educativo.png)

1. Entra en la carpeta y abre **Composición familiar**; pulsa «Registrar composición familiar» o «Editar composición».
2. Escribe el nivel, por ejemplo «secundaria incompleta» o «formación técnica». Es **opcional**: si no se conoce, déjalo vacío y se mostrará «Sin dato».
3. Máximo 150 caracteres. No lo deduzcas por la edad, la profesión o el parentesco: es un dato distinto de la ocupación.
4. Para una persona que **no es familiar**, en «Parentesco respecto del paciente» elige **«Contacto de referencia (sin parentesco)»**. Se guarda en la misma ficha, con el mismo permiso por caso, y no crea otro paciente.

### 5.2 Información complementaria y eventos significativos

En la **Ficha de diagnóstico** hay dos textos opcionales, en este orden: Fecha → Evaluación inicial → **Información complementaria** → **Historia de eventos significativos** → Diagnóstico de ingreso → Hipótesis → Comentarios.

![Ficha de diagnóstico en celular con los dos campos nuevos](../img/celular-ficha-campos-nuevos.png)
![Ficha de diagnóstico en escritorio](../img/escritorio-ficha-campos-nuevos.png)

- Cada uno admite hasta 10.000 caracteres y conserva los saltos de línea.
- Vacíos se guardan como «sin registro». Las fichas anteriores se leen sin problema y no se rellenan con datos inventados.
- Son texto narrativo: no hay calendario ni módulo de eventos aparte.
- Si limpias uno de ellos y guardas, queda vacío; el otro se conserva.

## 6. Funciones del Sprint 3

### 6.1 Ciudad de residencia
Al registrar o editar un paciente se elige **La Paz**, **El Alto**, **Otra localidad** (pide escribir cuál) o se deja **Sin registrar**. El listado de carpetas se puede filtrar por ciudad junto con los demás filtros, y Indicadores muestra una tabla por residencia. Se cuenta según la residencia actual del paciente.

### 6.2 Genograma
En `/carpetas/:id/genograma` se sube el archivo **exportado desde GenoPro** (PDF, PNG o JPEG, hasta 5 MB); el sistema no dibuja el genograma. Un archivo rechazado conserva el anterior. Se puede ampliar (Esc cierra) y descargar, y se incluye en las exportaciones a PDF y Word.

### 6.3 Difusión y portal público
Administración y marketing crean **campañas, actividades y cursos** en `/difusion`: nacen en borrador, se publican, se retiran y pueden volver a borrador; publicar exige resumen. Los visitantes los ven en `/publicaciones`. Un borrador o una publicación retirada se muestra como «no disponible». Los **artículos de investigación** (`/articulos`) siguen el mismo ciclo y se ven en `/investigaciones`, sin comentarios.

### 6.4 Informes
La terapeuta asignada elige la plantilla (sistémica o judicial), las sesiones y los datos a incluir en `/carpetas/:id/informes`. El sistema arma un **borrador con los datos registrados del caso**, sin inventar conclusiones; ella lo corrige y lo marca como **revisado**. Un informe judicial sin juzgado no se genera. No hay listado de informes: se vuelve a abrir desde su enlace.

### 6.5 Exportar a PDF o Word editable
En la carpeta, la tarjeta «Exportar a PDF o Word» permite elegir ficha o historial y las secciones. Los pagos solo los incluye administración. Un informe revisado se exporta tal cual.

### 6.6 Importar registros históricos (administración)
En `/importaciones` se sube un archivo CSV o XLSX con el formato de la plantilla descargable. El sistema muestra una vista previa; en el lote se decide fila por fila (crear, vincular o excluir) y se puede corregir. No se importa nada hasta confirmar. Un archivo ya importado se rechaza y enlaza al lote anterior.

### 6.7 Investigación y paquete para ATLAS.ti
En `/investigacion` se eligen casos por período, residencia y categorías, se revisa el paquete antes de confirmarlo (aviso sobre identificadores) y se descarga un ZIP con DOCX o TXT. La prueba en la instalación de ATLAS.ti de la Fundación está pendiente (Sprint 4); el sistema no garantiza una anonimización perfecta.

### 6.8 Gastos del mes (administración)
En `/gastos` se elige el mes y se registran gastos de **internet, electricidad, alquiler y otros** (en «Otros» la descripción es obligatoria). Se pueden corregir y **anular con motivo**; los anulados quedan visibles, tachados, y no suman. Muestra el total del mes y por tipo. No reparte ingresos.

## 7. Recorrido de demostración

Para el Sprint 2 se usa el guion [FE-96](../../pruebas/FE-96-aceptacion-sprint-2.md) con su muestra [de datos ficticios](../../pruebas/FE-96-datos-ficticios.json). Para el Sprint 3, la evidencia por historia está en `docs/pruebas/sprint-3/aceptacion-integrada.md`. El recorrido de los campos del Sprint 4 se agrega cuando se integren en `main`.

## 8. Validación con la Fundación

| Fecha | Participantes | Comentarios reales | Acuerdos |
| --- | --- | --- | --- |
| Pendiente | | | |

Pendientes de contraste externo (Sprint 4): ficha institucional vacía y los dos modelos de informe, archivo histórico real, instalación de GenoPro y ATLAS.ti, y los detalles de consentimiento y pagos no confirmados (FE-211). Si la validación no ocurre, se registra expresamente como **no realizada**. No se inventan comentarios ni conformidad.

## 9. Operación y mantenimiento por el personal

**Pendiente.** Definir con la Fundación quién crea las cuentas, quién respalda la información y quién atiende fallos. Cómo aplicar migraciones y restaurar un respaldo: [actualizacion-y-recuperacion.md](../../operacion/sprint-3/actualizacion-y-recuperacion.md). Requisitos de referencia: RNF-08 (respaldo diario, RPO ≤ 24 h y RTO ≤ 4 h como objetivo) y RNF-01 y RNF-02 (acceso y confidencialidad). Esta guía no certifica el cumplimiento de esos objetivos ni la operación con datos clínicos reales.
