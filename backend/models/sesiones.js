const db = require('../config/database');

exports.listar = () => db.prepare('SELECT * FROM sesiones ORDER BY fecha, hora_inicio, id').all();
exports.buscar = id => db.prepare('SELECT * FROM sesiones WHERE id = ?').get(id);

exports.crear = d => {
  const r = db.prepare('INSERT INTO sesiones (estudio_id,artista,fecha,hora_inicio,hora_fin,estado) VALUES (?,?,?,?,?,?)')
    .run(d.estudio_id, d.artista, d.fecha, d.hora_inicio, d.hora_fin, d.estado);
  return exports.buscar(Number(r.lastInsertRowid));
};

exports.actualizar = (id, d) => {
  db.prepare('UPDATE sesiones SET estudio_id=?,artista=?,fecha=?,hora_inicio=?,hora_fin=?,estado=? WHERE id=?')
    .run(d.estudio_id, d.artista, d.fecha, d.hora_inicio, d.hora_fin, d.estado, id);
  return exports.buscar(id);
};

exports.eliminar = id => db.prepare('DELETE FROM sesiones WHERE id = ?').run(id).changes > 0;

exports.contarPorEstudio = estudioId =>
  db.prepare('SELECT COUNT(*) AS total FROM sesiones WHERE estudio_id = ?').get(estudioId).total;


exports.buscarSolapada = (d, excluirId = 0) =>
  db.prepare(`
    SELECT * FROM sesiones
    WHERE estudio_id = ? AND fecha = ? AND id <> ?
      AND estado IN ('Programada','En curso')
      AND hora_inicio < ? AND hora_fin > ?
    LIMIT 1
  `).get(d.estudio_id, d.fecha, excluirId, d.hora_fin, d.hora_inicio);
