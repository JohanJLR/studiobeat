import React from 'react';
import { ACTIVOS, aMinutos } from '../utils.js';

const DESDE = 6 * 60;   
const HASTA = 24 * 60;  
const HORAS = [6, 9, 12, 15, 18, 21, 24];

const pct = minutos => ((Math.min(Math.max(minutos, DESDE), HASTA) - DESDE) / (HASTA - DESDE)) * 100;

export default function LineaTiempo({ estudios, sesiones, fecha }) {
  const delDia = sesiones.filter(s => s.fecha === fecha && ACTIVOS.includes(s.estado));

  return (
    <div className="timeline" role="group" aria-label={`Ocupación de los estudios el ${fecha}`}>
      <div className="tl-row tl-eje" aria-hidden="true">
        <span />
        <div className="tl-pista">
          {HORAS.map(h => (
            <span key={h} style={{ left: `${pct(h * 60)}%` }}>{String(h % 24).padStart(2, '0')}</span>
          ))}
        </div>
      </div>

      {estudios.map(e => {
        const propias = delDia.filter(s => s.estudio_id === e.id);
        return (
          <div className="tl-row" key={e.id}>
            <span className="tl-nombre" title={e.nombre}>{e.nombre}</span>
            <div className="tl-pista">
              {propias.map(s => (
                <span
                  key={s.id}
                  className={'tl-bloque' + (s.estado === 'En curso' ? ' en-curso' : '')}
                  style={{ left: `${pct(aMinutos(s.hora_inicio))}%`, width: `${pct(aMinutos(s.hora_fin)) - pct(aMinutos(s.hora_inicio))}%` }}
                  title={`${s.artista} · ${s.hora_inicio}–${s.hora_fin}`}
                >
                  {s.artista}
                </span>
              ))}
              {e.estado !== 'Activo' && <span className="tl-cerrado">{e.estado}</span>}
            </div>
          </div>
        );
      })}
      {estudios.length === 0 && <p className="muted">Registra un estudio para ver su ocupación.</p>}
    </div>
  );
}
