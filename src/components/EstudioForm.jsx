import React, { useState } from 'react';
import Modal from './Modal.jsx';
import { ESTADOS_ESTUDIO } from '../utils.js';

const VACIO = { nombre: '', ubicacion: '', tarifa_hora: '', estado: 'Activo' };

// Formulario controlado: crear y editar.
export default function EstudioForm({ estudio, onGuardar, onCerrar }) {
  const [datos, setDatos] = useState({ ...VACIO, ...estudio });
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  // Un solo manejador para todos los campos: usa el atributo name del input.
  const cambio = e => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setOcupado(true);
    try {
      await onGuardar(estudio?.id, {
        nombre: datos.nombre.trim(),
        ubicacion: datos.ubicacion.trim(),
        tarifa_hora: Number(datos.tarifa_hora), 
        estado: datos.estado,
      });
      onCerrar();
    } catch (err) {
      setError(err.message);
      setOcupado(false);
    }
  }

  return (
    <Modal titulo={estudio?.id ? 'Editar estudio' : 'Nuevo estudio'} onCerrar={onCerrar}>
      <form onSubmit={enviar}>
        <label>Nombre
          <input name="nombre" required value={datos.nombre} onChange={cambio} />
        </label>
        <label>Ubicación
          <input name="ubicacion" required value={datos.ubicacion} onChange={cambio} />
        </label>
        <div className="fila">
          <label>Tarifa por hora (COP)
            <input name="tarifa_hora" type="number" min="0" step="1000" required value={datos.tarifa_hora} onChange={cambio} />
          </label>
          <label>Estado
            <select name="estado" value={datos.estado} onChange={cambio}>
              {ESTADOS_ESTUDIO.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="acciones">
          <button type="button" className="ghost" onClick={onCerrar}>Cancelar</button>
          <button className="primary" disabled={ocupado}>{ocupado ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}
