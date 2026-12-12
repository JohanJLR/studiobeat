const { ErrorHttp } = require('../errores');

module.exports = function idValido(req, res, next) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id < 1) {
    throw new ErrorHttp(400, 'ID inválido.');
  }
  req.recursoId = id;
  next();
};
