import React, { useState } from 'react';
import Modal from './Modal.jsx';
import { ESTADOS_SESION, aMinutos, horasDeSesion, formatoHoras, moneda } from '../utils.js';

export default function SesionForm({ sesion, estudios, onGuardar, onCerrar }) {
  const [datos, setDatos] = useState({
    estudio_id: estudios.find(e => e.estado === 'Activo')?.id ?? '',
    artista: '',
    fecha: '',
    hora_inicio: '',
    hora_fin: '',
    estado: 'Programada',
    ...sesion,
  });
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const cambio = e => setDatos({ ...datos, [e.target.name]: e.target.value });

  const estudio = estudios.find(e => e.id === Number(datos.estudio_id));
  const rangoValido = datos.hora_inicio && datos.hora_fin && aMinutos(datos.hora_fin) > aMinutos(datos.hora_inicio);
  const horas = rangoValido ? horasDeSesion(datos.hora_inicio, datos.hora_fin) : 0;

  async function enviar(e) {
    e.preventDefault();
    setError('');
    if (!rangoValido) return setError('La hora de finalización debe ser posterior a la hora de inicio.');
    setOcupado(true);
    try {
      await onGuardar(sesion?.id, {
        estudio_id: Number(datos.estudio_id),
        artista: datos.artista.trim(),
        fecha: datos.fecha,
        hora_inicio: datos.hora_inicio,
        hora_fin: datos.hora_fin,
        estado: datos.estado,
      });
      onCerrar();
    } catch (err) {
      setError(err.message); 
      setOcupado(false);
    }
  }

  return (
    <Modal titulo={sesion?.id ? 'Editar sesión' : 'Nueva sesión'} onCerrar={onCerrar}>
      <form onSubmit={enviar}>
        <label>Estudio
          <select name="estudio_id" required value={datos.estudio_id} onChange={cambio}>
            <option value="" disabled>Selecciona un estudio</option>
            {estudios.map(e => (
              <option key={e.id} value={e.id}>
                {e.nombre}{e.estado !== 'Activo' ? ` (${e.estado})` : ''}
              </option>
            ))}
          </select>
        </label>
        <label>Artista o banda
          <input name="artista" required value={datos.artista} onChange={cambio} />
        </label>
        <div className="fila tres">
          <label>Fecha
            <input name="fecha" type="date" required value={datos.fecha} onChange={cambio} />
          </label>
          <label>Inicio
            <input name="hora_inicio" type="time" required value={datos.hora_inicio} onChange={cambio} />
          </label>
          <label>Fin
            <input name="hora_fin" type="time" required value={datos.hora_fin} onChange={cambio} />
          </label>
        </div>
        <label>Estado
          <select name="estado" value={datos.estado} onChange={cambio}>
            {ESTADOS_SESION.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        {estudio && horas > 0 && (
          <p className="muted">
            Duración {formatoHoras(horas)} · costo estimado <strong>{moneda.format(horas * estudio.tarifa_hora)}</strong>
          </p>
        )}
        {error && <p role="alert" className="error">{error}</p>}
        <div className="acciones">
          <button type="button" className="ghost" onClick={onCerrar}>Cancelar</button>
          <button className="primary" disabled={ocupado}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}
