require('dotenv').config();
const inicializar = require('./config/inicializar');
const { crearApp } = require('./app');

inicializar();
const puerto = Number(process.env.PORT) || 3000;
crearApp().listen(puerto, 'localhost', () => {
  console.log(`API en http://localhost:${puerto}/api  |  Swagger en http://localhost:${puerto}/api/docs`);
});
