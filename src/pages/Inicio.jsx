import React from 'react';
import { Link } from 'react-router-dom';
import { ACTIVOS, claseEstado, formatoHoras, horasDeSesion, porInicio } from '../utils.js';

export default function Inicio({ estudios, sesiones }) {
  const activas = sesiones.filter(s => ACTIVOS.includes(s.estado));
  const proximas = [...activas].sort(porInicio).slice(0, 5);
  const estudiosActivos = estudios.filter(e => e.estado === 'Activo').length;
  const horasReservadas = activas.reduce((total, s) => total + horasDeSesion(s.hora_inicio, s.hora_fin), 0);
  const nombreEstudio = id => estudios.find(e => e.id === id)?.nombre ?? '—';

  return (
    <>
      <section className="hero">
        <h1>Cada sala, un turno a la vez.</h1>
        <p>
          Agenda sesiones de grabación sin cruces de horario: StudioBeat revisa que ningún estudio
          quede reservado dos veces en la misma franja.
        </p>
        <div className="hero-acciones">
          <Link className="primary" to="/sesiones">Agendar sesión</Link>
          <Link className="ghost" to="/estudios">Ver estudios</Link>
        </div>
      </section>

      <section className="metricas" aria-label="Resumen">
        <div><strong>{estudiosActivos}<small>/{estudios.length}</small></strong><span>estudios activos</span></div>
        <div><strong>{activas.length}</strong><span>sesiones por realizar</span></div>
        <div><strong>{formatoHoras(horasReservadas)}</strong><span>de estudio reservadas</span></div>
      </section>

      <section>
        <h2>Próximas sesiones</h2>
        {proximas.length === 0 ? (
          <p className="muted">No hay sesiones activas. Agenda la primera.</p>
        ) : (
          <ul className="agenda">
            {proximas.map(s => (
              <li key={s.id}>
                <time>{s.fecha}<b>{s.hora_inicio}–{s.hora_fin}</b></time>
                <span><strong>{s.artista}</strong><small>{nombreEstudio(s.estudio_id)}</small></span>
                <span className={claseEstado(s.estado)}>{s.estado}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
