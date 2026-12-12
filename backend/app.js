const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const especificacion = require('./docs/openapi.json');
const { ErrorHttp } = require('./errores');

// `autenticar` se puede inyectar; por defecto usa Supabase.
function crearApp({ autenticar = require('./middlewares/autenticacion') } = {}) {
  const app = express();

  const origenes = [/^http:\/\/(localhost|127\.0\.0\.1):517\d$/];
  if (process.env.FRONTEND_URL) origenes.push(process.env.FRONTEND_URL);
  app.use(cors({ origin: origenes }));
  app.use(express.json());

  // Rutas públicas
  app.get('/api/salud', (req, res) => res.json({ mensaje: 'StudioBeat API funcionando' }));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(especificacion));

  // Rutas de negocio: primero pasan por el middleware de autenticación
  app.use('/api/estudios', autenticar, require('./routes/estudios'));
  app.use('/api/sesiones', autenticar, require('./routes/sesiones'));

  app.use((req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada.' }));

  // Manejador global de errores
  app.use((error, req, res, next) => {
    if (error instanceof ErrorHttp) return res.status(error.estado).json({ mensaje: error.message });
    if (error.type === 'entity.parse.failed') return res.status(400).json({ mensaje: 'JSON inválido.' });
    console.error(error);
    res.status(500).json({ mensaje: 'Error interno del servidor.' });
  });

  return app;
}

module.exports = { crearApp };
