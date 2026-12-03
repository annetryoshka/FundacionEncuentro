import 'reflect-metadata';
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import JSZip from 'jszip';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { ExportacionesModule } from '../dist/modules/exportaciones/exportaciones.module.js';
import { servidor } from './helpers/casos.mjs';
import { comoUsuario, crearBase, crearCaso, opciones, PERFILES } from './helpers/pg-qa.mjs';

let base, api, caso, fichaAnterior, fotoAnterior, directorio;
const baseFicha = { fecha: '2026-12-02', evaluacionInicial: 'Evaluación ficticia', diagnosticoIngreso: null };
const textos = {
  informacionComplementaria: 'Complemento ficticio.\nSegunda línea.',
  historiaEventosSignificativos: '2025: traslado ficticio.\n2026: cambio de actividad ficticio.',
};
const ruta = (seccion) => `/carpetas/${caso.id}/${seccion}`;
const pedir = (seccion, metodo = 'GET', cuerpo, token = 't1') => api.solicitar(ruta(seccion), { metodo, cuerpo, token });
async function json(promesa, estado = 200) {
  const r = await promesa, datos = await r.json();
  assert.equal(r.status, estado, JSON.stringify(datos));
  return datos;
}

before(async () => {
  if (opciones.skip) return;
  base = await crearBase('fe218', { hasta: '024' });
  caso = await crearCaso(base.cliente, { terapeuta: PERFILES.t1 });
  fichaAnterior = (await base.cliente.query(
    `insert into fichas_diagnostico(caso_id,fecha,contenido,creado_por)
     values ($1,'2026-11-20',$2,$3) returning *`,
    [caso.id, { evaluacionInicial: 'Evaluación antigua', campoFuturo: { conservar: true } }, PERFILES.t1],
  )).rows[0];
  fotoAnterior = (await base.cliente.query('select fotografia_informe($1) as foto', [caso.id])).rows[0].foto;
  await base.migrar();
  const db = {
    query: base.cliente.query.bind(base.cliente),
    transaction: (id, fn) => comoUsuario(base.cliente, id, () => fn(base.cliente)),
  };
  directorio = await mkdtemp(join(tmpdir(), 'fe218-exportacion-'));
  api = await servidor(db, PERFILES, { modulos: [ExportacionesModule], configuracion: { EXPORTACIONES_DIR: directorio } });
});
after(async () => {
  try { await api?.close(); } finally {
    await base?.cerrar();
    if (directorio) await rm(directorio, { recursive: true, force: true });
  }
});

test('025 conserva la ficha y la fotografía anteriores sin rellenar datos', opciones, async () => {
  assert.deepEqual((await base.cliente.query('select * from fichas_diagnostico where id=$1', [fichaAnterior.id])).rows[0], fichaAnterior);
  assert.deepEqual((await base.cliente.query('select fotografia_informe($1) as foto', [caso.id])).rows[0].foto, fotoAnterior);
  const { diagnostico } = await json(pedir('diagnostico'));
  assert.equal(diagnostico.informacionComplementaria, null);
  assert.equal(diagnostico.historiaEventosSignificativos, null);
});

test('psicóloga guarda textos, directora edita, omitir conserva y null limpia', opciones, async () => {
  const { diagnostico: inicial } = await json(pedir('diagnostico', 'PUT', { ...baseFicha, ...textos }));
  assert.equal(inicial.id, fichaAnterior.id);
  assert.equal(inicial.informacionComplementaria, textos.informacionComplementaria);
  assert.equal(inicial.historiaEventosSignificativos, textos.historiaEventosSignificativos);
  const { diagnostico: editada } = await json(pedir('diagnostico', 'PUT', { ...baseFicha, evaluacionInicial: 'Corrección de dirección' }, 'admin'));
  assert.equal(editada.informacionComplementaria, textos.informacionComplementaria);
  assert.equal(editada.historiaEventosSignificativos, textos.historiaEventosSignificativos);
  assert.equal(editada.creadoPor, PERFILES.t1);
  assert.equal(editada.actualizadoPor, PERFILES.admin);
  await json(pedir('diagnostico', 'PUT', { ...baseFicha, informacionComplementaria: null }));
  const { diagnostico } = await json(pedir('diagnostico'));
  assert.equal(diagnostico.informacionComplementaria, null);
  assert.equal(diagnostico.historiaEventosSignificativos, textos.historiaEventosSignificativos);
  assert.deepEqual((await base.cliente.query('select contenido from fichas_diagnostico where caso_id=$1', [caso.id])).rows[0].contenido.campoFuturo, { conservar: true });
  for (const campo of Object.keys(textos)) {
    await json(pedir('diagnostico', 'PUT', { ...baseFicha, [campo]: 'x'.repeat(10001) }), 400);
  }
});

test('familiar y contacto guardan educación propia, con control de versión y borrado explícito', opciones, async () => {
  const creada = await json(pedir('familia', 'PUT', { version: null, familiares: [
    { parentesco: 'madre', nombreCompleto: 'Familiar ficticio', nivelEducativo: '  Secundaria incompleta  ' },
    { parentesco: 'contacto', nombreCompleto: 'Contacto ficticio', nivelEducativo: 'Formación técnica' },
  ] }));
  assert.equal(creada.familiares[0].nivelEducativo, 'Secundaria incompleta');
  assert.equal(creada.familiares[1].nivelEducativo, 'Formación técnica');
  assert.equal(creada.familiares[1].parentescoDetalle, null);
  const contacto = creada.familiares[1];
  await json(pedir('familia', 'PUT', { version: creada.version, familiares: [
    { id: contacto.id, parentesco: 'contacto', ocupacion: 'Actividad ficticia' },
  ] }, 'admin'));
  const actual = await json(pedir('familia'));
  assert.equal(actual.familiares[1].nivelEducativo, 'Formación técnica');
  assert.equal(actual.familiares[1].actualizadoPor, PERFILES.admin);
  await json(pedir('familia', 'PUT', { version: creada.version, familiares: [] }), 409);
  await json(pedir('familia', 'PUT', { version: actual.version, familiares: [
    { id: contacto.id, parentesco: 'contacto', nivelEducativo: 'x'.repeat(151) },
  ] }), 400);
  assert.equal((await json(pedir('familia'))).version, actual.version);
});

test('fuente vigente, historial y fotografía para documentos incluyen los campos nuevos', opciones, async () => {
  await json(pedir('diagnostico', 'PUT', { ...baseFicha, ...textos }));
  const vigente = await json(pedir('diagnostico/vigente'));
  assert.equal(vigente.historiaEventosSignificativos, textos.historiaEventosSignificativos);
  const historial = await json(pedir('historial'));
  assert.equal(historial.diagnostico.informacionComplementaria, textos.informacionComplementaria);
  const foto = (await base.cliente.query('select fotografia_informe($1,\'{}\',true,false) as foto', [caso.id])).rows[0].foto;
  assert.equal(foto.diagnostico.historiaEventosSignificativos, textos.historiaEventosSignificativos);
  assert.equal(foto.familia.integrantes[1].nivelEducativo, 'Formación técnica');
});

test('los campos nuevos no amplían permisos a visitantes, marketing o psicóloga ajena', opciones, async () => {
  for (const [token, estado] of [[null, 401], ['marketing', 403], ['t2', 404]]) {
    for (const seccion of ['familia', 'diagnostico']) {
      const lectura = await api.solicitar(ruta(seccion), { token });
      assert.equal(lectura.status, estado);
      assert.ok(!(await lectura.text()).includes(textos.historiaEventosSignificativos));
      const cuerpo = seccion === 'familia' ? { version: null, familiares: [] } : { ...baseFicha, ...textos };
      await json(pedir(seccion, 'PUT', cuerpo, token), estado);
    }
  }
});

test('PDF y Word contienen complemento, eventos y educación del contacto seleccionado', opciones, async () => {
  for (const formato of ['docx', 'pdf']) {
    const { exportacionId } = await json(pedir('exportaciones', 'POST', {
      documento: 'ficha', formato, secciones: ['identificacion', 'diagnostico', 'familia'],
    }), 201);
    const r = await pedir(`exportaciones/${exportacionId}/archivo`);
    assert.equal(r.status, 200);
    const bytes = new Uint8Array(await r.arrayBuffer());
    let texto;
    if (formato === 'docx') {
      const zip = await JSZip.loadAsync(bytes);
      texto = await zip.file('word/document.xml').async('string');
    } else {
      const carga = getDocument({ data: bytes, useSystemFonts: true });
      const pdf = await carga.promise;
      texto = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const pagina = await pdf.getPage(i);
        texto += (await pagina.getTextContent()).items.map(x => x.str ?? '').join(' ');
      }
      await carga.destroy();
    }
    for (const esperado of ['Complemento ficticio.', 'traslado ficticio.', 'Formación técnica', 'Contacto de referencia']) {
      assert.ok(texto.includes(esperado), `${formato}: falta ${esperado}`);
    }
  }
});
