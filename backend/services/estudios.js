const Estudios = require('../models/estudios');
const Sesiones = require('../models/sesiones');
const { ErrorHttp } = require('../errores');

const ESTADOS = ['Activo', 'Mantenimiento', 'Inactivo'];

function normalizar(d) {
  if (!d || typeof d !== 'object') throw new ErrorHttp(400, 'Cuerpo de solicitud inválido.');
  if (typeof d.nombre !== 'string' || !d.nombre.trim()) throw new ErrorHttp(400, 'El nombre es obligatorio.');
  if (typeof d.ubicacion !== 'string' || !d.ubicacion.trim()) throw new ErrorHttp(400, 'La ubicación es obligatoria.');
  if (!Number.isSafeInteger(d.tarifa_hora) || d.tarifa_hora < 0) throw new ErrorHttp(400, 'La tarifa por hora debe ser un entero mayor o igual a 0.');
  if (!ESTADOS.includes(d.estado)) throw new ErrorHttp(400, 'Estado inválido.');
  return { nombre: d.nombre.trim(), ubicacion: d.ubicacion.trim(), tarifa_hora: d.tarifa_hora, estado: d.estado };
}

exports.listar = () => Estudios.listar();

exports.buscar = id => {
  const estudio = Estudios.buscar(id);
  if (!estudio) throw new ErrorHttp(404, 'Estudio no encontrado.');
  return estudio;
};

exports.crear = cuerpo => Estudios.crear(normalizar(cuerpo));

exports.actualizar = (id, cuerpo) => {
  exports.buscar(id);
  return Estudios.actualizar(id, normalizar(cuerpo));
};

exports.eliminar = id => {
  exports.buscar(id);
  if (Sesiones.contarPorEstudio(id) > 0) {
    throw new ErrorHttp(409, 'El estudio tiene sesiones asociadas. Elimínalas primero.');
  }
  Estudios.eliminar(id);
};
