// FE-231: matriz de permisos por rol y caso sobre la API real con PostgreSQL local. Solo datos ficticios.
import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { createCanvas } from '@napi-rs/canvas';
import { ArticulosModule } from '../dist/modules/articulos/articulos.module.js';
import { DifusionModule } from '../dist/modules/difusion/difusion.module.js';
import { ExportacionesModule } from '../dist/modules/exportaciones/exportaciones.module.js';
import { GastosModule } from '../dist/modules/gastos/gastos.module.js';
import { ImportacionModule } from '../dist/modules/importacion/importacion.module.js';
import { IndicadoresModule } from '../dist/modules/indicadores/indicadores.module.js';
import { InformesModule } from '../dist/modules/informes/informes.module.js';
import { InvestigacionModule } from '../dist/modules/investigacion/investigacion.module.js';
import { UsuariosModule } from '../dist/modules/usuarios/usuarios.module.js';
import { servidor } from './helpers/casos.mjs';
import { comoUsuario, crearBase, crearCaso, crearSesion, opciones, PERFILES } from './helpers/pg-qa.mjs';

const MARCAS = {
  paciente: 'Paciente FE231 Confidencial',
  evolucion: 'EVOLUCION-SECRETA-FE231',
  diagnostico: 'DIAGNOSTICO-SECRETO-FE231',
  familiar: 'FAMILIAR-SECRETO-FE231',
};
const TOKENS = { visitante: null, marketing: 'marketing', ajena: 't2', asignada: 't1', direccion: 'admin' };

let base, api, carpeta, caso, sesion, exportacionId;
const pedir = (ruta, token, metodo = 'GET', cuerpo) => api.solicitar(ruta, { token, metodo, cuerpo });
const contar = async (tabla) => Number((await base.cliente.query(`select count(*) from ${tabla}`)).rows[0].count);
const contieneMarca = (texto) => Object.values(MARCAS).some((m) => texto.includes(m));

before(async () => {
  if (opciones.skip) return;
  carpeta = await mkdtemp(join(tmpdir(), 'fe231-'));
  base = await crearBase('fe231');
  caso = await crearCaso(base.cliente, { nombre: MARCAS.paciente, terapeuta: PERFILES.t1 });
  sesion = await crearSesion(base.cliente, caso.id, { evolucion: MARCAS.evolucion });
  api = await servidor({
    query: base.cliente.query.bind(base.cliente),
    transaction: (usuarioId, ejecutar) => comoUsuario(base.cliente, usuarioId, () => ejecutar(base.cliente)),
  }, PERFILES, {
    modulos: [ExportacionesModule, InformesModule, InvestigacionModule, IndicadoresModule, GastosModule,
      DifusionModule, ArticulosModule, ImportacionModule, UsuariosModule],
    configuracion: { EXPORTACIONES_DIR: carpeta },
  });

  const ok = async (respuesta, estado) => {
    const r = await respuesta;
    assert.ok([].concat(estado).includes(r.status), `${r.status}: ${await r.clone().text()}`);
    return r.json();
  };
  await ok(pedir(`/carpetas/${caso.id}/diagnostico`, 't1', 'PUT', {
    fecha: '2026-12-04', evaluacionInicial: 'Evaluación ficticia FE-231', diagnosticoIngreso: MARCAS.diagnostico,
  }), 200);
  await ok(pedir(`/carpetas/${caso.id}/familia`, 't1', 'PUT', {
    version: null, familiares: [{ parentesco: 'madre', nombreCompleto: MARCAS.familiar }],
  }), 200);
  await ok(pedir(`/carpetas/${caso.id}/pagos`, 'admin', 'POST', {
    sesionId: sesion.id, monto: '60.00', fecha: '2026-12-04', metodo: 'qr', referencia: 'QA-FE231',
  }), [200, 201]);

  const png = createCanvas(40, 40).toBuffer('image/png');
  const clave = `${caso.id}/${randomUUID()}`;
  await base.cliente.query(
    `insert into genograma_archivos(clave, caso_id, tipo, tamanio, contenido, nombre, subido_por, activado_en)
     values($1,$2,'image/png',$3,$4,'genograma-ficticio.png',$5,now())`,
    [clave, caso.id, png.length, png, PERFILES.t1],
  );
  await comoUsuario(base.cliente, PERFILES.t1, () => base.cliente.query(
    'insert into genogramas(caso_id, archivo_clave, actualizado_por) values($1,$2,$3)', [caso.id, clave, PERFILES.t1],
  ));
  ({ exportacionId } = await ok(pedir(`/carpetas/${caso.id}/exportaciones`, 't1', 'POST', {
    documento: 'ficha', formato: 'docx', secciones: ['identificacion', 'diagnostico', 'familia'],
  }), [200, 201]));
});

after(async () => {
  try { await api?.close(); } finally {
    try { await base?.cerrar(); } finally { if (carpeta) await rm(carpeta, { recursive: true, force: true }); }
  }
});

// Estado esperado por rol: [visitante, marketing, ajena, asignada, dirección].
const LECTURAS_CLINICAS = () => [
  ['ficha de la carpeta', `/carpetas/${caso.id}`, [401, 403, 404, 200, 200]],
  ['constancia', `/carpetas/${caso.id}/constancia`, [401, 403, 404, 200, 200]],
  ['diagnóstico', `/carpetas/${caso.id}/diagnostico`, [401, 403, 404, 200, 200]],
  ['diagnóstico vigente', `/carpetas/${caso.id}/diagnostico/vigente`, [401, 403, 404, 200, 200]],
  ['familia', `/carpetas/${caso.id}/familia`, [401, 403, 404, 200, 200]],
  ['genograma', `/carpetas/${caso.id}/genograma`, [401, 403, 404, 200, 200]],
  ['descarga del genograma', `/carpetas/${caso.id}/genograma/archivo`, [401, 403, 404, 200, 200]],
  ['historial', `/carpetas/${caso.id}/historial`, [401, 403, 404, 200, 200]],
  ['sesiones', `/carpetas/${caso.id}/sesiones`, [401, 403, 404, 200, 200]],
  ['detalle de sesión', `/carpetas/${caso.id}/sesiones/${sesion.id}`, [401, 403, 404, 200, 200]],
  ['tareas', `/carpetas/${caso.id}/tareas`, [401, 403, 404, 200, 200]],
  ['informes (solo terapeuta)', `/carpetas/${caso.id}/informes`, [401, 403, 404, 200, 403]],
  ['descarga de exportación', `/carpetas/${caso.id}/exportaciones/${exportacionId}/archivo`, [401, 403, 404, 200, 200]],
  ['pagos (solo dirección)', `/carpetas/${caso.id}/pagos`, [401, 403, 403, 403, 200]],
  ['caso administrativo (solo dirección)', `/casos/${caso.id}`, [401, 403, 403, 403, 200]],
];

test('P1 · lecturas clínicas: cada rol obtiene el estado esperado y los rechazos no devuelven datos', opciones, async () => {
  const diferencias = [];
  for (const [nombre, ruta, esperados] of LECTURAS_CLINICAS()) {
    for (const [i, [rol, token]] of Object.entries(TOKENS).entries()) {
      const r = await pedir(ruta, token);
      const cuerpo = Buffer.from(await r.arrayBuffer()).toString('latin1');
      if (r.status !== esperados[i]) diferencias.push(`${nombre} · ${rol}: ${r.status} (esperado ${esperados[i]})`);
      if (r.status >= 400 && contieneMarca(cuerpo)) diferencias.push(`${nombre} · ${rol}: el rechazo trae datos clínicos`);
    }
  }
  assert.deepEqual(diferencias, []);
});

test('P2 · listados: la terapeuta ajena y marketing no ven el caso ni sus datos', opciones, async () => {
  for (const [rol, token, estado] of [['visitante', null, 401], ['marketing', 'marketing', 403]]) {
    assert.equal((await pedir('/carpetas', token)).status, estado, rol);
  }
  const ajena = await pedir('/carpetas', 't2');
  assert.equal(ajena.status, 200);
  assert.ok(!contieneMarca(await ajena.text()), 'la terapeuta ajena ve el caso en su listado');
  const asignada = await pedir('/carpetas', 't1');
  assert.ok((await asignada.text()).includes(MARCAS.paciente));
  const casosAjena = await pedir('/casos', 't2');
  assert.ok(!contieneMarca(await casosAjena.text()));
});

test('P3 · escrituras denegadas no dejan rastro en la base', opciones, async () => {
  const tablas = ['fichas_seguimiento', 'pagos', 'familiares', 'tareas_terapeuticas', 'exportaciones', 'asignaciones_caso'];
  const antes = Object.fromEntries(await Promise.all(tablas.map(async (t) => [t, await contar(t)])));
  const diagnosticoAntes = (await base.cliente.query('select contenido from fichas_diagnostico where caso_id=$1', [caso.id])).rows[0];
  const intentos = [
    ['PUT', 'diagnostico', { fecha: '2026-12-04', evaluacionInicial: 'Intrusión' }],
    ['PUT', 'familia', { version: 1, familiares: [] }],
    ['POST', 'sesiones', { fecha: '2026-12-04', evolucion: 'Intrusión' }],
    ['POST', 'tareas', { sesionId: sesion.id, descripcion: 'Intrusión' }],
    ['POST', 'exportaciones', { documento: 'ficha', formato: 'pdf', secciones: ['identificacion'] }],
  ];
  const diferencias = [];
  for (const [rol, token] of [['visitante', null], ['marketing', 'marketing'], ['ajena', 't2']]) {
    for (const [metodo, seccion, cuerpo] of intentos) {
      const r = await pedir(`/carpetas/${caso.id}/${seccion}`, token, metodo, cuerpo);
      if (r.status < 400) diferencias.push(`${metodo} ${seccion} · ${rol}: ${r.status}`);
    }
  }
  for (const [rol, token] of [['visitante', null], ['marketing', 'marketing'], ['ajena', 't2'], ['asignada', 't1']]) {
    const pago = await pedir(`/carpetas/${caso.id}/pagos`, token, 'POST', {
      sesionId: sesion.id, monto: '1.00', fecha: '2026-12-04', metodo: 'transferencia', referencia: `X-${rol}`,
    });
    if (pago.status < 400) diferencias.push(`POST pagos · ${rol}: ${pago.status}`);
    const asignar = await pedir(`/casos/${caso.id}/asignaciones`, token, 'POST', { perfilId: PERFILES.t2 });
    if (asignar.status < 400) diferencias.push(`POST asignaciones · ${rol}: ${asignar.status}`);
  }
  assert.deepEqual(diferencias, []);
  for (const t of tablas) assert.equal(await contar(t), antes[t], `cambió ${t}`);
  assert.deepEqual((await base.cliente.query('select contenido from fichas_diagnostico where caso_id=$1', [caso.id])).rows[0], diagnosticoAntes);
});

test('P4 · áreas de dirección y de difusión respetan el rol', opciones, async () => {
  // [ruta, [visitante, marketing, ajena, asignada, dirección]]
  const areas = [
    ['/indicadores?desde=2026-12-01&hasta=2026-12-31', [401, 403, 403, 403, 200]],
    ['/gastos?mes=2026-12', [401, 403, 403, 403, 200]],
    ['/usuarios', [401, 403, 403, 403, null]],
    ['/importaciones/00000000-0000-4000-8000-0000000000ff', [401, 403, 403, 403, null]],
    ['/investigacion/categorias', [401, 403, 200, 200, 200]],
    ['/difusion/publicaciones', [401, 200, 403, 403, 200]],
    ['/investigaciones/articulos', [401, 200, 403, 403, 200]],
  ];
  const diferencias = [];
  for (const [ruta, esperados] of areas) {
    for (const [i, [rol, token]] of Object.entries(TOKENS).entries()) {
      if (esperados[i] === null) continue;
      const r = await pedir(ruta, token);
      if (r.status !== esperados[i]) diferencias.push(`${ruta} · ${rol}: ${r.status} (esperado ${esperados[i]})`);
    }
  }
  assert.deepEqual(diferencias, []);
});

test('P5 · el portal público funciona sin sesión y no expone información clínica', opciones, async () => {
  for (const ruta of ['/publico/publicaciones', '/publico/investigaciones']) {
    const r = await pedir(ruta, null);
    assert.equal(r.status, 200, ruta);
    assert.ok(!contieneMarca(await r.text()), `${ruta} expone datos clínicos`);
  }
  for (const ruta of [`/publico/publicaciones/${caso.id}`, `/publico/investigaciones/${caso.id}`]) {
    const r = await pedir(ruta, null);
    assert.ok(r.status >= 400, `${ruta}: ${r.status}`);
    assert.ok(!contieneMarca(await r.text()));
  }
});

test('P6 · las respuestas clínicas autorizadas piden no guardarse en caché', opciones, async () => {
  const sinNoStore = [];
  for (const [nombre, ruta, esperados] of LECTURAS_CLINICAS()) {
    const token = esperados[3] === 200 ? 't1' : 'admin';
    const r = await pedir(ruta, token);
    await r.arrayBuffer();
    if (!/no-store/.test(r.headers.get('cache-control') ?? '')) sinNoStore.push(`${nombre} (${r.headers.get('cache-control') ?? 'sin cabecera'})`);
  }
  for (const [nombre, ruta, token] of [['listado de carpetas', '/carpetas', 't1'], ['listado de casos', '/casos', 'admin']]) {
    const r = await pedir(ruta, token);
    await r.arrayBuffer();
    if (!/no-store/.test(r.headers.get('cache-control') ?? '')) sinNoStore.push(`${nombre} (${r.headers.get('cache-control') ?? 'sin cabecera'})`);
  }
  assert.deepEqual(sinNoStore, []);
});

test('P7 · flujos autorizados siguen funcionando', opciones, async () => {
  const nueva = await pedir(`/carpetas/${caso.id}/sesiones`, 't1', 'POST', { fecha: '2026-12-04', evolucion: 'Evolución ficticia P7' });
  assert.equal(nueva.status, 201, await nueva.clone().text());
  const { sesion: { id } } = await nueva.json();
  const pago = await pedir(`/carpetas/${caso.id}/pagos`, 'admin', 'POST', {
    sesionId: id, monto: '45.00', fecha: '2026-12-04', metodo: 'transferencia', referencia: 'QA-FE231-P7',
  });
  assert.ok([200, 201].includes(pago.status), await pago.clone().text());
  const repetido = await pedir(`/carpetas/${caso.id}/pagos`, 'admin', 'POST', {
    sesionId: id, monto: '45.00', fecha: '2026-12-04', metodo: 'transferencia', referencia: 'QA-FE231-P7',
  });
  assert.ok([200, 201].includes(repetido.status));
  assert.equal((await repetido.json()).reutilizado, true);
  const efectivo = await pedir(`/carpetas/${caso.id}/pagos`, 'admin', 'POST', {
    sesionId: sesion.id, monto: '60.00', fecha: '2026-12-04', metodo: 'efectivo', referencia: 'QA-FE231',
  });
  assert.equal(efectivo.status, 400);
  const historial = await (await pedir(`/carpetas/${caso.id}/historial`, 't1')).text();
  assert.ok(historial.includes('Evolución ficticia P7'));
  assert.ok(!historial.includes('45.00'), 'el historial de la terapeuta muestra montos');
  const editado = await pedir(`/carpetas/${caso.id}/diagnostico`, 'admin', 'PUT', {
    fecha: '2026-12-04', evaluacionInicial: 'Evaluación corregida por dirección', diagnosticoIngreso: MARCAS.diagnostico,
  });
  assert.equal(editado.status, 200);
  const { diagnostico } = await editado.json();
  assert.equal(diagnostico.creadoPor, PERFILES.t1);
  assert.equal(diagnostico.actualizadoPor, PERFILES.admin);
});

// FE-227 (decisiones cerradas por Andrea el 04/12/2026): pruebas de las reglas ratificadas.
const CITA_PREVIA = {
  procedencia: 'Derivación ficticia QA', origenJudicial: false, estado: 'registrado',
  fechaConsentimiento: '2026-12-01', referenciaEvidencia: 'Cita previa del 2026-12-01 (registro de agenda, QA FE-231)',
  explicacion: null, contextoJudicial: null,
};

test('C01/C04 · la terapeuta asignada acredita el consentimiento con la cita previa; dirección corrige sin perder la autoría', opciones, async () => {
  const constancia = `/carpetas/${caso.id}/constancia`;
  for (const [token, esperado] of [['marketing', 403], ['t2', 404]]) {
    assert.equal((await pedir(constancia, token, 'PUT', CITA_PREVIA)).status, esperado, `${token} no puede acreditarla`);
  }
  const guardada = await pedir(constancia, 't1', 'PUT', CITA_PREVIA);
  assert.equal(guardada.status, 200, await guardada.clone().text());
  const leida = (await (await pedir(constancia, 't1')).json()).constancia;
  assert.equal(leida.estado, 'registrado');
  assert.equal(leida.fechaConsentimiento, '2026-12-01');
  assert.equal(leida.referenciaEvidencia, CITA_PREVIA.referenciaEvidencia);
  assert.equal(leida.creadoPor, PERFILES.t1);
  for (const [nombre, cambio] of [['sin fecha', { fechaConsentimiento: null }], ['sin referencia', { referenciaEvidencia: null }],
    ['referencia en blanco', { referenciaEvidencia: '   ' }]]) {
    assert.equal((await pedir(constancia, 't1', 'PUT', { ...CITA_PREVIA, ...cambio })).status, 400, nombre);
  }
  const corregida = await pedir(constancia, 'admin', 'PUT', { ...CITA_PREVIA, fechaConsentimiento: '2026-12-02' });
  assert.equal(corregida.status, 200);
  const { constancia: final } = await corregida.json();
  assert.equal(final.creadoPor, PERFILES.t1, 'se conserva quién la registró');
  assert.equal(final.actualizadoPor, PERFILES.admin);
});

test('C03 · «No aplica» no sirve de atajo vacío ni se mezcla con una constancia registrada', opciones, async () => {
  const constancia = `/carpetas/${caso.id}/constancia`;
  const antes = (await (await pedir(constancia, 'admin')).json()).constancia;
  const noAplica = { ...CITA_PREVIA, estado: 'no_aplica', fechaConsentimiento: null, referenciaEvidencia: null };
  for (const [nombre, cambio] of [['sin explicación', {}], ['explicación en blanco', { explicacion: '   ' }],
    ['con fecha de una cita', { explicacion: 'x', fechaConsentimiento: '2026-12-01' }],
    ['con referencia de evidencia', { explicacion: 'x', referenciaEvidencia: 'cita' }]]) {
    assert.equal((await pedir(constancia, 't1', 'PUT', { ...noAplica, ...cambio })).status, 400, nombre);
  }
  assert.deepEqual((await (await pedir(constancia, 'admin')).json()).constancia, antes, 'los rechazos no cambian la constancia');
});

test('C05 · familia y genograma se guardan sin constancia adicional y siguen restringidos al caso', opciones, async () => {
  const otro = await crearCaso(base.cliente, { nombre: 'Paciente FE231 sin constancia', terapeuta: PERFILES.t1 });
  const constancia = await (await pedir(`/carpetas/${otro.id}/constancia`, 't1')).json();
  assert.equal(constancia.constancia, null, 'el caso no tiene constancia');
  const familia = await pedir(`/carpetas/${otro.id}/familia`, 't1', 'PUT', {
    version: null, familiares: [{ parentesco: 'padre', nombreCompleto: MARCAS.familiar }],
  });
  assert.equal(familia.status, 200, await familia.clone().text());
  for (const [token, esperado] of [[null, 401], ['marketing', 403], ['t2', 404]]) {
    const r = await pedir(`/carpetas/${otro.id}/familia`, token);
    assert.equal(r.status, esperado);
    assert.ok(!contieneMarca(await r.text()));
  }
  const subir = (token) => {
    const body = new FormData();
    body.set('archivo', new Blob([createCanvas(40, 40).toBuffer('image/png')], { type: 'image/png' }), 'genograma-c05.png');
    return fetch(`${api.base}/api/carpetas/${otro.id}/genograma`, {
      method: 'PUT', body, headers: { Authorization: `Bearer ${token}` },
    });
  };
  assert.equal((await subir('t2')).status, 404, 'la terapeuta ajena no sube genograma');
  const subido = await subir('t1');
  assert.equal(subido.status, 204, await subido.clone().text());
  assert.equal((await pedir(`/carpetas/${otro.id}/genograma`, 't1')).status, 200);
  for (const [token, esperado] of [[null, 401], ['marketing', 403], ['t2', 404]]) {
    assert.equal((await pedir(`/carpetas/${otro.id}/genograma/archivo`, token)).status, esperado);
  }
});

test('P01/P02 · un solo pago por sesión, sin cuotas ni efectivo', opciones, async () => {
  const antes = await contar('pagos');
  const segundo = await pedir(`/carpetas/${caso.id}/pagos`, 'admin', 'POST', {
    sesionId: sesion.id, monto: '30.00', fecha: '2026-12-05', metodo: 'qr', referencia: 'QA-FE231-CUOTA',
  });
  assert.equal(segundo.status, 409, await segundo.clone().text());
  for (const metodo of ['efectivo', 'tarjeta']) {
    const r = await pedir(`/carpetas/${caso.id}/pagos`, 'admin', 'POST', {
      sesionId: sesion.id, monto: '60.00', fecha: '2026-12-04', metodo, referencia: 'QA-FE231',
    });
    assert.equal(r.status, 400, metodo);
  }
  assert.equal(await contar('pagos'), antes, 'no se agregó ningún pago');
  const { pagos } = await (await pedir(`/carpetas/${caso.id}/pagos`, 'admin')).json();
  assert.equal(pagos.filter((p) => p.sesionId === sesion.id).length, 1);
});

// DEC-P03 no está implementada (PagosController solo tiene GET y POST): incidencia FE231-02.
// Se deja escrita la conducta esperada como «todo»: no cuenta como fallo ni como aprobada.
test('P03 · solo dirección corrige o anula un pago, con motivo y rastro del valor anterior', { ...opciones, todo: 'FE231-02: falta implementar' }, async () => {
  const { pagos } = await (await pedir(`/carpetas/${caso.id}/pagos`, 'admin')).json();
  const ruta = `/carpetas/${caso.id}/pagos/${pagos[0].id}`;
  const cuerpo = { monto: '55.00', motivo: 'Corrección ficticia QA' };
  assert.equal((await pedir(ruta, 't1', 'PATCH', cuerpo)).status, 403);
  assert.equal((await pedir(ruta, 'marketing', 'PATCH', cuerpo)).status, 403);
  assert.equal((await pedir(ruta, 'admin', 'PATCH', { monto: '55.00' })).status, 400, 'sin motivo');
  assert.equal((await pedir(ruta, 'admin', 'PATCH', cuerpo)).status, 200);
});
