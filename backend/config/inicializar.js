const db = require('./database');

function inicializar() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS estudios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      ubicacion TEXT NOT NULL,
      tarifa_hora INTEGER NOT NULL CHECK(tarifa_hora >= 0),
      estado TEXT NOT NULL CHECK(estado IN ('Activo','Mantenimiento','Inactivo'))
    );
    CREATE TABLE IF NOT EXISTS sesiones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      estudio_id INTEGER NOT NULL REFERENCES estudios(id),
      artista TEXT NOT NULL,
      fecha TEXT NOT NULL,
      hora_inicio TEXT NOT NULL,
      hora_fin TEXT NOT NULL,
      estado TEXT NOT NULL CHECK(estado IN ('Programada','En curso','Finalizada','Cancelada')),
      CHECK(hora_fin > hora_inicio)
    );
  `);

  if (db.prepare('PRAGMA user_version').get().user_version >= 1) return;
  db.exec('BEGIN');
  try {
    const estudio = db.prepare('INSERT INTO estudios (nombre,ubicacion,tarifa_hora,estado) VALUES (?,?,?,?)');
    estudio.run('Sala Mezcla Chapinero', 'Chapinero, Bogotá', 60000, 'Activo');
    estudio.run('Estudio Eco Teusaquillo', 'Teusaquillo, Bogotá', 45000, 'Activo');
    estudio.run('Cabina Norte', 'Usaquén, Bogotá', 80000, 'Mantenimiento');

    const sesion = db.prepare('INSERT INTO sesiones (estudio_id,artista,fecha,hora_inicio,hora_fin,estado) VALUES (?,?,?,?,?,?)');
    sesion.run(1, 'Los Cuervos Azules', '2026-12-10', '09:00', '12:00', 'Programada');
    sesion.run(1, 'Dani Beats', '2026-12-10', '14:00', '17:30', 'Programada');
    sesion.run(2, 'Marta Quiroga', '2026-12-11', '10:00', '13:00', 'Programada');
    sesion.run(2, 'Trío Andino', '2026-12-08', '15:00', '18:00', 'Finalizada');

    db.exec('PRAGMA user_version = 1');
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

module.exports = inicializar;
