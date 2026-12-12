// Error "esperado" con un código HTTP. Lo lanzan los servicios y lo traduce app.js.
class ErrorHttp extends Error {
  constructor(estado, mensaje) {
    super(mensaje);
    this.estado = estado;
  }
}
module.exports = { ErrorHttp };
