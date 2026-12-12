import React, { useState } from 'react';
import EstudioForm from '../components/EstudioForm.jsx';
import { claseEstado, moneda } from '../utils.js';

export default function Estudios({ estudios, sesiones, guardar, eliminar }) {
  const [form, setForm] = useState(null); 
  const [error, setError] = useState('');

  async function borrar(estudio) {
    if (!window.confirm(`¿Eliminar el estudio "${estudio.nombre}"?`)) return;
    setError('');
    try {
      await eliminar(estudio.id);
    } catch (e) {
      setError(e.message); 
    }
  }

  return (
    <>
      <header className="cabecera">
        <div>
          <h1>Estudios</h1>
          <p className="muted">Salas de grabación, su tarifa y disponibilidad.</p>
        </div>
        <button className="primary" onClick={() => setForm({})}>+ Nuevo estudio</button>
      </header>

      {error && <p role="alert" className="error">{error}</p>}

      <div className="tarjetas">
        {estudios.map(e => {
          const cantidad = sesiones.filter(s => s.estudio_id === e.id).length;
          return (
            <article className="tarjeta" key={e.id}>
              <div className="tarjeta-top">
                <h2>{e.nombre}</h2>
                <span className={claseEstado(e.estado)}>{e.estado}</span>
              </div>
              <p className="muted">{e.ubicacion}</p>
              <p className="tarifa">{moneda.format(e.tarifa_hora)}<small> / hora</small></p>
              <p className="muted">{cantidad} {cantidad === 1 ? 'sesión' : 'sesiones'} registradas</p>
              <div className="acciones">
                <button className="ghost" onClick={() => setForm(e)}>Editar</button>
                <button className="peligro" onClick={() => borrar(e)}>Eliminar</button>
              </div>
            </article>
          );
        })}
        {estudios.length === 0 && <p className="muted">Aún no hay estudios registrados.</p>}
      </div>

      {form && <EstudioForm estudio={form} onGuardar={guardar} onCerrar={() => setForm(null)} />}
    </>
  );
}
