import type { DocumentoExportable } from './generar-docx.js';
import type { ParametrosExportacion } from './exportaciones-registro.service.js';
import { type Catalogo, formatearFecha, nombrar } from './etiquetas-exportacion.js';

type Datos = Record<string, unknown>;
type Campo = readonly [clave: string, etiqueta: string, formato?: Catalogo | 'fecha'];

function objeto(valor: unknown): Datos {
  if (valor && typeof valor === 'object' && !Array.isArray(valor)) {
    return valor as Datos;
  }
  return {};
}

function lista(valor: unknown): Datos[] {
  return Array.isArray(valor) ? valor.map(objeto) : [];
}

export function armarDocumentoExportable(
  documento: ParametrosExportacion['documento'],
  datos: Datos,
): DocumentoExportable {
  const filas: { campo: string; valor: string }[] = [];

  function agregar(campo: string, valor: unknown, formato?: Campo[2]) {
    if (typeof valor === 'string' && valor.trim()) {
      const texto = !formato ? valor
        : formato === 'fecha' ? formatearFecha(valor) : nombrar(formato, valor);
      filas.push({ campo, valor: texto });
    } else if (typeof valor === 'number') {
      filas.push({ campo, valor: String(valor) });
    } else if (typeof valor === 'boolean') {
      filas.push({ campo, valor: valor ? 'Sí' : 'No' });
    }
  }

  function agregarCampos(prefijo: string, fuente: unknown, campos: readonly Campo[]) {
    const valores = objeto(fuente);
    for (const [clave, etiqueta, formato] of campos) {
      agregar(`${prefijo}${etiqueta}`, valores[clave], formato);
    }
  }

  if (documento === 'informe') {
    agregar('Versión revisada', objeto(datos.informe).nroVersion);

    const parrafos = lista(datos.secciones).flatMap(({ titulo, contenido }) =>
      [titulo, contenido].filter((texto): texto is string => typeof texto === 'string'),
    );

    return { titulo: 'Informe revisado', parrafos, filas };
  }

  agregarCampos('', datos.caso, [
    ['numeroCorrelativo', 'Número de caso'],
    ['tipo', 'Tipo de caso', 'tipo'],
    ['estado', 'Estado', 'estado'],
    ['clasificacion', 'Clasificación', 'clasificacion'],
    ['fechaIngreso', 'Fecha de ingreso', 'fecha'],
  ]);
  agregarCampos('', datos.paciente, [
    ['nombreCompleto', 'Paciente'],
    ['fechaNacimiento', 'Fecha de nacimiento', 'fecha'],
    ['edadAlIngreso', 'Edad al ingreso'],
  ]);
  agregarCampos('', datos.responsable, [['nombreCompleto', 'Terapeuta responsable']]);
  agregarCampos('', datos.judicial, [
    ['juzgado', 'Juzgado'],
    ['nroExpediente', 'Número de expediente'],
    ['fechaDerivacion', 'Fecha de derivación', 'fecha'],
    ['observaciones', 'Observaciones judiciales'],
  ]);
  agregarCampos('', datos.diagnostico, [
    ['evaluacionInicial', 'Evaluación inicial'],
    ['informacionComplementaria', 'Información complementaria'],
    ['historiaEventosSignificativos', 'Historia de eventos significativos'],
    ['diagnosticoIngreso', 'Diagnóstico de ingreso'],
    ['hipotesisRelacional', 'Hipótesis relacional'],
    ['comentariosClinicos', 'Comentarios clínicos'],
  ]);

  lista(objeto(datos.familia).integrantes).forEach((integrante, indice) => {
    agregarCampos(`${integrante.parentesco === 'contacto' ? 'Contacto' : 'Familiar'} ${indice + 1} · `, integrante, [
      ['nombreCompleto', 'Nombre'],
      ['parentesco', 'Parentesco', 'parentesco'],
      ['parentescoDetalle', 'Detalle del parentesco'],
      ['fechaNacimiento', 'Fecha de nacimiento', 'fecha'],
      ['edadReferida', 'Edad referida'],
      ['fechaReferencia', 'Fecha de referencia', 'fecha'],
      ['ocupacion', 'Ocupación'],
      ['nivelEducativo', 'Nivel de educación'],
      ['lugarTrabajoEstudio', 'Lugar de trabajo o estudio'],
      ['conviveConPaciente', 'Convive con el paciente'],
      ['observaciones', 'Observaciones'],
    ]);
  });

  for (const sesion of lista(datos.sesiones)) {
    const prefijo = `Sesión ${sesion.nroSesion} · `;
    agregarCampos(prefijo, sesion, [
      ['fecha', 'Fecha', 'fecha'],
      ['evolucion', 'Evolución'],
    ]);
    lista(sesion.tareas).forEach((tarea, indice) => {
      agregarCampos(`${prefijo}Tarea ${indice + 1} · `, tarea, [
        ['descripcion', 'Descripción'],
        ['fechaAsignada', 'Fecha asignada', 'fecha'],
        ['fechaLimite', 'Fecha límite', 'fecha'],
        ['completada', 'Completada'],
      ]);
    });
  }

  lista(datos.pagos).forEach((pago, indice) => {
    agregarCampos(`Pago ${indice + 1} · `, pago, [
      ['nroSesion', 'Número de sesión'],
      ['fecha', 'Fecha', 'fecha'],
      ['monto', 'Monto'],
      ['moneda', 'Moneda', 'moneda'],
      ['metodo', 'Método', 'metodo'],
      ['referencia', 'Referencia'],
    ]);
  });

  agregarCampos('Genograma · ', datos.genograma, [
    ['vigente', 'Vigente'],
    ['nombre', 'Archivo'],
  ]);

  return {
    titulo: documento === 'ficha' ? 'Ficha del caso' : 'Historial del caso',
    parrafos: [],
    filas,
  };
}
