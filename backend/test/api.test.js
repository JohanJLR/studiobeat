process.env.DB_PATH = ':memory:';
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const inicializar = require('../config/inicializar');
const { crearApp } = require('../app');

inicializar();

function levantar(app) {
  return new Promise(resolve => {
    const servidor = app.listen(0, 'localhost', () => resolve(servidor));
  });
}
const url = s => `http://localhost:${s.address().port}/api`;
async function pedir(servidor, metodo, ruta, cuerpo, headers = {}) {
  const r = await fetch(url(servidor) + ruta, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  const texto = await r.text();
  return { estado: r.status, datos: texto ? JSON.parse(texto) : null };
}

describe('Seguridad (middleware real)', () => {
  let s;
  before(async () => { s = await levantar(crearApp()); });
  after(() => s.close());

  it('/salud es pública', async () => assert.equal((await pedir(s, 'GET', '/salud')).estado, 200));
  it('GET /estudios sin token -> 401', async () => assert.equal((await pedir(s, 'GET', '/estudios')).estado, 401));
  it('GET /sesiones sin token -> 401', async () => assert.equal((await pedir(s, 'GET', '/sesiones')).estado, 401));
  it('esquema distinto de Bearer -> 401', async () =>
    assert.equal((await pedir(s, 'GET', '/estudios', undefined, { Authorization: 'Basic abc' })).estado, 401));
});

describe('CRUD y reglas de negocio (autenticación simulada)', () => {
  let s;
  before(async () => { s = await levantar(crearApp({ autenticar: (req, res, next) => next() })); });
  after(() => s.close());

  const base = { estudio_id: 1, artista: 'Prueba', fecha: '2027-03-01', hora_inicio: '09:00', hora_fin: '11:00', estado: 'Programada' };

  it('lista los estudios sembrados', async () => {
    const r = await pedir(s, 'GET', '/estudios');
    assert.equal(r.estado, 200);
    assert.equal(r.datos.length, 3);
  });

  it('crea un estudio (201) y rechaza tarifa negativa (400)', async () => {
    const ok = await pedir(s, 'POST', '/estudios', { nombre: 'Nuevo', ubicacion: 'Bogotá', tarifa_hora: 1000, estado: 'Activo' });
    assert.equal(ok.estado, 201);
    assert.ok(ok.datos.id);
    const mal = await pedir(s, 'POST', '/estudios', { nombre: 'X', ubicacion: 'Y', tarifa_hora: -5, estado: 'Activo' });
    assert.equal(mal.estado, 400);
  });

  it('rechaza hora_fin <= hora_inicio (400)', async () => {
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, hora_inicio: '11:00', hora_fin: '11:00' })).estado, 400);
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, hora_inicio: '12:00', hora_fin: '10:00' })).estado, 400);
  });

  it('rechaza fecha inexistente y estudio inexistente (400)', async () => {
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, fecha: '2027-02-31' })).estado, 400);
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, estudio_id: 999 })).estado, 400);
  });

  let creada;
  it('crea una sesión válida (201)', async () => {
    const r = await pedir(s, 'POST', '/sesiones', base);
    assert.equal(r.estado, 201);
    creada = r.datos;
  });

  it('rechaza una sesión activa superpuesta en el mismo estudio (409)', async () => {
    const r = await pedir(s, 'POST', '/sesiones', { ...base, hora_inicio: '10:00', hora_fin: '12:00' });
    assert.equal(r.estado, 409);
  });

  it('permite sesiones contiguas (una empieza cuando la otra termina)', async () => {
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, hora_inicio: '11:00', hora_fin: '12:00' })).estado, 201);
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, hora_inicio: '08:00', hora_fin: '09:00' })).estado, 201);
  });

  it('permite el mismo horario en otro estudio o en otro día', async () => {
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, estudio_id: 2 })).estado, 201);
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, fecha: '2027-03-02' })).estado, 201);
  });

  it('una sesión cancelada no bloquea el horario', async () => {
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, hora_inicio: '15:00', hora_fin: '16:00', estado: 'Cancelada' })).estado, 201);
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, hora_inicio: '15:00', hora_fin: '16:00' })).estado, 201);
  });

  it('no admite sesiones activas en un estudio en mantenimiento (409)', async () => {
    assert.equal((await pedir(s, 'POST', '/sesiones', { ...base, estudio_id: 3 })).estado, 409);
  });

  it('actualizar una sesión no choca consigo misma (200) pero sí con otras (409)', async () => {
    const ok = await pedir(s, 'PUT', `/sesiones/${creada.id}`, { ...base, artista: 'Renombrada' });
    assert.equal(ok.estado, 200);
    assert.equal(ok.datos.artista, 'Renombrada');
    const choque = await pedir(s, 'PUT', `/sesiones/${creada.id}`, { ...base, hora_fin: '11:30' });
    assert.equal(choque.estado, 409); 
  });

  it('ID inválido (400) e inexistente (404)', async () => {
    assert.equal((await pedir(s, 'GET', '/sesiones/abc')).estado, 400);
    assert.equal((await pedir(s, 'GET', '/sesiones/99999')).estado, 404);
    assert.equal((await pedir(s, 'DELETE', '/estudios/99999')).estado, 404);
  });

  it('no elimina un estudio con sesiones (409) pero sí uno sin sesiones (204)', async () => {
    assert.equal((await pedir(s, 'DELETE', '/estudios/1')).estado, 409);
    const nuevo = await pedir(s, 'POST', '/estudios', { nombre: 'Temporal', ubicacion: 'Bogotá', tarifa_hora: 0, estado: 'Inactivo' });
    assert.equal((await pedir(s, 'DELETE', `/estudios/${nuevo.datos.id}`)).estado, 204);
  });

  it('elimina una sesión (204) y luego no existe (404)', async () => {
    assert.equal((await pedir(s, 'DELETE', `/sesiones/${creada.id}`)).estado, 204);
    assert.equal((await pedir(s, 'GET', `/sesiones/${creada.id}`)).estado, 404);
  });

  it('JSON mal formado -> 400', async () => {
    const r = await fetch(url(s) + '/sesiones', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{malo' });
    assert.equal(r.status, 400);
  });
});
