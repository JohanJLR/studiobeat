const servicio = require('../services/sesiones');

exports.listar = (req, res) => res.json(servicio.listar());
exports.buscar = (req, res) => res.json(servicio.buscar(req.recursoId));
exports.crear = (req, res) => res.status(201).json(servicio.crear(req.body));
exports.actualizar = (req, res) => res.json(servicio.actualizar(req.recursoId, req.body));
exports.eliminar = (req, res) => {
  servicio.eliminar(req.recursoId);
  res.status(204).end();
};
