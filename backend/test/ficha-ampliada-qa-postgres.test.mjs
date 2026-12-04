import 'reflect-metadata';
import assert from 'node:assert/strict';
import { before, after, test } from 'node:test';
import { servidor } from './helpers/casos.mjs';
import { comoUsuario, crearBase, crearCaso, crearSesion, opciones, PERFILES } from './helpers/pg-qa.mjs';

let base, api, caso, fichaAnterior, madreAnterior;
const fichaBase = { fecha: '2026-12-03', evaluacionInicial: 'Evaluación ficticia FE-222' };
const ruta = (seccion) => `/carpetas/${caso.id}/${seccion}`;
const pedir = (seccion, metodo = 'GET', cuerpo, token = 't1') => api.solicitar(ruta(seccion), { metodo, cuerpo, token });
async function json(promesa, estado = 200) {
  const r = await promesa, datos = await r.json();
  assert.equal(r.status, estado, JSON.stringify(datos));
  return datos;
}
const leerFicha = async () => (await base.cliente.query('select * from fichas_diagnostico where caso_id=$1', [caso.id])).rows[0];

const SECCIONES_EDITADAS = ['fichas_diagnostico', 'familiares', 'fichas_familiares', 'auditoria'];
async function fotoOtrasSecciones() {
  const { rows } = await base.cliente.query(
    `select table_name from information_schema.tables
      where table_schema='public' and table_type='BASE TABLE' and not (table_name = any($1)) order by 1`,
    [SECCIONES_EDITADAS],
  );
  const foto = {};
  for (const { table_name: tabla } of rows) {
    foto[tabla] = (await base.cliente.query(`select to_jsonb(t) as fila from public."${tabla}" t order by 1`)).rows.map((r) => r.fila);
  }
  return foto;
}

before(async () => {
  if (opciones.skip) return;
  base = await crearBase('fe222', { hasta: '024' });
  caso = await crearCaso(base.cliente, { nombre: 'Paciente ficticio FE-222', terapeuta: PERFILES.t1 });
  await crearSesion(base.cliente, caso.id, { evolucion: 'Evolución ficticia FE-222' });
  await comoUsuario(base.cliente, PERFILES.t1, async () => {
    fichaAnterior = (await base.cliente.query(
      `insert into fichas_diagnostico(caso_id,fecha,contenido,creado_por,actualizado_por)
       values ($1,'2026-11-20',$2,$3,$3) returning *`,
      [caso.id, { evaluacionInicial: 'Evaluación anterior ficticia', diagnosticoIngreso: 'Diagnóstico anterior ficticio' }, PERFILES.t1],
    )).rows[0];
    await base.cliente.query('insert into fichas_familiares(caso_id) values($1)', [caso.id]);
    madreAnterior = (await base.cliente.query(
      `insert into familiares(caso_id,parentesco,nombre_completo,ocupacion,convive_con_paciente)
       values ($1,'madre','Madre anterior ficticia','Comerciante ficticia',true) returning id`,
      [caso.id],
    )).rows[0];
    await base.cliente.query(`insert into genogramas(caso_id,datos) values ($1,'{"nota":"genograma ficticio"}')`, [caso.id]);
  });
  await base.migrar();
  const db = {
    query: base.cliente.query.bind(base.cliente),
    transaction: (id, fn) => comoUsuario(base.cliente, id, () => fn(base.cliente)),
  };
  api = await servidor(db, PERFILES);
});
after(async () => {
  try { await api?.close(); } finally { await base?.cerrar(); }
});

test('V1 · ficha y familiar anteriores se leen sin pérdida y con los campos nuevos vacíos', opciones, async () => {
  const { diagnostico } = await json(pedir('diagnostico'));
  assert.equal(diagnostico.id, fichaAnterior.id);
  assert.equal(diagnostico.evaluacionInicial, 'Evaluación anterior ficticia');
  assert.equal(diagnostico.diagnosticoIngreso, 'Diagnóstico anterior ficticio');
  assert.equal(diagnostico.informacionComplementaria, null);
  assert.equal(diagnostico.historiaEventosSignificativos, null);
  const familia = await json(pedir('familia'));
  assert.equal(familia.familiares.length, 1);
  assert.equal(familia.familiares[0].id, madreAnterior.id);
  assert.equal(familia.familiares[0].ocupacion, 'Comerciante ficticia');
  assert.equal(familia.familiares[0].nivelEducativo, null);
});

test('V2 · la evaluación inicial sigue obligatoria y un rechazo no modifica la ficha', opciones, async () => {
  const antes = await leerFicha();
  const invalidos = [
    { fecha: '2026-12-03', informacionComplementaria: 'Complemento ficticio' },
    { ...fichaBase, evaluacionInicial: '   ', diagnosticoIngreso: 'Diagnóstico escrito ficticio' },
    { ...fichaBase, evaluacionInicial: '' },
    { ...fichaBase, informacionComplementaria: 123 },
    { ...fichaBase, historiaEventosSignificativos: 'x'.repeat(10001) },
  ];
  for (const cuerpo of invalidos) await json(pedir('diagnostico', 'PUT', cuerpo), 400);
  assert.deepEqual(await leerFicha(), antes);
});

test('V3 · textos vacíos quedan sin registro, se limpian espacios y se aceptan los límites exactos', opciones, async () => {
  const vacios = await json(pedir('diagnostico', 'PUT', {
    ...fichaBase, informacionComplementaria: '', historiaEventosSignificativos: '   \n  ',
  }));
  assert.equal(vacios.diagnostico.informacionComplementaria, null);
  assert.equal(vacios.diagnostico.historiaEventosSignificativos, null);
  assert.equal(vacios.diagnostico.id, fichaAnterior.id);

  const conLineas = await json(pedir('diagnostico', 'PUT', {
    ...fichaBase,
    informacionComplementaria: '  Primera línea ficticia.\n\nTercera línea ficticia.  ',
    historiaEventosSignificativos: 'e'.repeat(10000),
  }));
  assert.equal(conLineas.diagnostico.informacionComplementaria, 'Primera línea ficticia.\n\nTercera línea ficticia.');
  assert.equal(conLineas.diagnostico.historiaEventosSignificativos.length, 10000);

  const familia = await json(pedir('familia'));
  const guardada = await json(pedir('familia', 'PUT', { version: familia.version, familiares: [
    { id: madreAnterior.id, parentesco: 'madre', nivelEducativo: 'n'.repeat(150) },
    { parentesco: 'padre', nombreCompleto: 'Padre ficticio FE-222', nivelEducativo: '   ' },
  ] }));
  const [madre, padre] = guardada.familiares;
  assert.equal(madre.nivelEducativo.length, 150);
  assert.equal(padre.nivelEducativo, null);
});

test('V4 · guardar, editar y reabrir: cada persona conserva su propio nivel educativo', opciones, async () => {
  const actual = await json(pedir('familia'));
  const [madre, padre] = actual.familiares;
  await json(pedir('familia', 'PUT', { version: actual.version, familiares: [
    { id: madre.id, parentesco: 'madre', nombreCompleto: 'Madre anterior ficticia', ocupacion: 'Comerciante ficticia',
      conviveConPaciente: true, nivelEducativo: 'Secundaria completa' },
    { id: padre.id, parentesco: 'padre', nombreCompleto: 'Padre ficticio FE-222', nivelEducativo: 'Primaria incompleta' },
    { parentesco: 'contacto', nombreCompleto: 'Contacto ficticio FE-222', nivelEducativo: 'Licenciatura' },
  ] }, 'admin'));
  const reabierta = await json(pedir('familia'));
  const porNombre = Object.fromEntries(reabierta.familiares.map((f) => [f.nombreCompleto, f]));
  assert.equal(porNombre['Madre anterior ficticia'].id, madreAnterior.id);
  assert.equal(porNombre['Madre anterior ficticia'].nivelEducativo, 'Secundaria completa');
  assert.equal(porNombre['Madre anterior ficticia'].ocupacion, 'Comerciante ficticia');
  assert.equal(porNombre['Padre ficticio FE-222'].nivelEducativo, 'Primaria incompleta');
  assert.equal(porNombre['Contacto ficticio FE-222'].nivelEducativo, 'Licenciatura');
  assert.equal(porNombre['Contacto ficticio FE-222'].parentesco, 'contacto');

  await json(pedir('familia', 'PUT', { version: reabierta.version, familiares: [
    { id: porNombre['Padre ficticio FE-222'].id, parentesco: 'padre', nivelEducativo: null },
  ] }));
  const final = await json(pedir('familia'));
  const padre2 = final.familiares.find((f) => f.nombreCompleto === 'Padre ficticio FE-222');
  assert.equal(padre2.nivelEducativo, null);
  assert.equal(final.familiares.find((f) => f.parentesco === 'contacto').nivelEducativo, 'Licenciatura');
  assert.equal(final.familiares.find((f) => f.parentesco === 'madre').nivelEducativo, 'Secundaria completa');
});

test('V5 · guardar ficha y familia no toca las demás secciones del caso', opciones, async () => {
  const antes = await fotoOtrasSecciones();
  assert.equal(antes.genogramas.length, 1);
  assert.equal(antes.fichas_seguimiento.length, 1);
  const familiaAntes = await json(pedir('familia'));
  await json(pedir('diagnostico', 'PUT', {
    ...fichaBase, informacionComplementaria: 'Complemento V5', historiaEventosSignificativos: 'Eventos V5',
  }));
  assert.deepEqual(await json(pedir('familia')), familiaAntes);

  const fichaAntes = await leerFicha();
  await json(pedir('familia', 'PUT', { version: familiaAntes.version, familiares: [
    { id: familiaAntes.familiares[0].id, parentesco: familiaAntes.familiares[0].parentesco, nivelEducativo: 'Técnico medio' },
  ] }));
  assert.deepEqual(await leerFicha(), fichaAntes);
  assert.deepEqual(await fotoOtrasSecciones(), antes);
});
