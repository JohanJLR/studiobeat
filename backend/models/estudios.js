const db = require('../config/database');

exports.listar = () => db.prepare('SELECT * FROM estudios ORDER BY id').all();
exports.buscar = id => db.prepare('SELECT * FROM estudios WHERE id = ?').get(id);

exports.crear = d => {
  const r = db.prepare('INSERT INTO estudios (nombre,ubicacion,tarifa_hora,estado) VALUES (?,?,?,?)')
    .run(d.nombre, d.ubicacion, d.tarifa_hora, d.estado);
  return exports.buscar(Number(r.lastInsertRowid));
};

exports.actualizar = (id, d) => {
  db.prepare('UPDATE estudios SET nombre=?,ubicacion=?,tarifa_hora=?,estado=? WHERE id=?')
    .run(d.nombre, d.ubicacion, d.tarifa_hora, d.estado, id);
  return exports.buscar(id);
};

exports.eliminar = id => db.prepare('DELETE FROM estudios WHERE id = ?').run(id).changes > 0;
