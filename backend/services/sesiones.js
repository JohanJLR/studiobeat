const Sesiones = require('../models/sesiones');
const Estudios = require('../models/estudios');
const { ErrorHttp } = require('../errores');

const ESTADOS = ['Programada', 'En curso', 'Finalizada', 'Cancelada'];
const ACTIVOS = ['Programada', 'En curso'];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const fechaReal = f => FECHA.test(f) && new Date(f).toISOString().slice(0, 10) === f;

function normalizar(d) {
  if (!d || typeof d !== 'object') throw new ErrorHttp(400, 'Cuerpo de solicitud inválido.');
  if (typeof d.artista !== 'string' || !d.artista.trim()) throw new ErrorHttp(400, 'El artista es obligatorio.');
  if (!Number.isSafeInteger(d.estudio_id)) throw new ErrorHttp(400, 'Selecciona un estudio existente.');
  if (typeof d.fecha !== 'string' || !fechaReal(d.fecha)) throw new ErrorHttp(400, 'Fecha inválida (use AAAA-MM-DD).');
  if (typeof d.hora_inicio !== 'string' || !HORA.test(d.hora_inicio)) throw new ErrorHttp(400, 'Hora de inicio inválida (use HH:MM).');
  if (typeof d.hora_fin !== 'string' || !HORA.test(d.hora_fin)) throw new ErrorHttp(400, 'Hora de finalización inválida (use HH:MM).');
  if (d.hora_fin <= d.hora_inicio) throw new ErrorHttp(400, 'La hora de finalización debe ser posterior a la hora de inicio.');
  if (!ESTADOS.includes(d.estado)) throw new ErrorHttp(400, 'Estado inválido.');
  return {
    estudio_id: d.estudio_id, artista: d.artista.trim(), fecha: d.fecha,
    hora_inicio: d.hora_inicio, hora_fin: d.hora_fin, estado: d.estado,
  };
}

function aplicarReglas(datos, idActual = 0) {
  const estudio = Estudios.buscar(datos.estudio_id);
  if (!estudio) throw new ErrorHttp(400, 'Selecciona un estudio existente.');

  if (!ACTIVOS.includes(datos.estado)) return;

  if (estudio.estado !== 'Activo') {
    throw new ErrorHttp(409, `El estudio está en estado "${estudio.estado}" y no admite sesiones activas.`);
  }
  const choque = Sesiones.buscarSolapada(datos, idActual);
  if (choque) {
    throw new ErrorHttp(409, `El estudio ya tiene una sesión activa de ${choque.hora_inicio} a ${choque.hora_fin} (${choque.artista}) que se superpone con ese horario.`);
  }
}

exports.listar = () => Sesiones.listar();

exports.buscar = id => {
  const sesion = Sesiones.buscar(id);
  if (!sesion) throw new ErrorHttp(404, 'Sesión no encontrada.');
  return sesion;
};

exports.crear = cuerpo => {
  const datos = normalizar(cuerpo);
  aplicarReglas(datos);
  return Sesiones.crear(datos);
};

exports.actualizar = (id, cuerpo) => {
  exports.buscar(id);
  const datos = normalizar(cuerpo);
  aplicarReglas(datos, id); 
  return Sesiones.actualizar(id, datos);
};

exports.eliminar = id => {
  exports.buscar(id);
  Sesiones.eliminar(id);
};
