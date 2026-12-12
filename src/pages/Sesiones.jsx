import React, { useState } from 'react';
import SesionForm from '../components/SesionForm.jsx';
import LineaTiempo from '../components/LineaTiempo.jsx';
import { ACTIVOS, ESTADOS_SESION, claseEstado, formatoHoras, horasDeSesion, hoyLocal, moneda, porInicio } from '../utils.js';

export default function Sesiones({ estudios, sesiones, guardar, eliminar }) {
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [buscar, setBuscar] = useState('');
  const [filtroEstudio, setFiltroEstudio] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [fechaElegida, setFechaElegida] = useState('');


  const proxima = [...sesiones].filter(s => ACTIVOS.includes(s.estado)).sort(porInicio)[0];
  const fechaVista = fechaElegida || proxima?.fecha || hoyLocal();

  const estudioDe = id => estudios.find(e => e.id === id);

  const visibles = sesiones
    .filter(s => s.artista.toLowerCase().includes(buscar.toLowerCase()))
    .filter(s => !filtroEstudio || s.estudio_id === Number(filtroEstudio))
    .filter(s => !filtroEstado || s.estado === filtroEstado)
    .sort(porInicio);

  async function borrar(sesion) {
    if (!window.confirm(`¿Eliminar la sesión de "${sesion.artista}"?`)) return;
    setError('');
    try {
      await eliminar(sesion.id);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <header className="cabecera">
        <div>
          <h1>Sesiones</h1>
          <p className="muted">Reservas por estudio. No se permiten sesiones activas superpuestas.</p>
        </div>
        <button className="primary" onClick={() => setForm({})} disabled={estudios.length === 0}>+ Nueva sesión</button>
      </header>

      {error && <p role="alert" className="error">{error}</p>}

      <section className="panel">
        <div className="panel-top">
          <h2>Ocupación del día</h2>
          <label className="inline">Fecha
            <input type="date" value={fechaVista} onChange={e => setFechaElegida(e.target.value)} />
          </label>
        </div>
        <LineaTiempo estudios={estudios} sesiones={sesiones} fecha={fechaVista} />
      </section>

      <div className="filtros">
        <input type="search" placeholder="Buscar por artista" aria-label="Buscar por artista" value={buscar} onChange={e => setBuscar(e.target.value)} />
        <select aria-label="Filtrar por estudio" value={filtroEstudio} onChange={e => setFiltroEstudio(e.target.value)}>
          <option value="">Todos los estudios</option>
          {estudios.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
        <select aria-label="Filtrar por estado" value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          {ESTADOS_SESION.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="tabla-contenedor">
        <table>
          <thead>
            <tr>
              <th>Artista</th><th>Estudio</th><th>Fecha y hora</th><th>Costo estimado</th><th>Estado</th><th><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {visibles.map(s => {
              const estudio = estudioDe(s.estudio_id);
              const horas = horasDeSesion(s.hora_inicio, s.hora_fin);
              return (
                <tr key={s.id}>
                  <td><strong>{s.artista}</strong></td>
                  <td>{estudio?.nombre ?? '—'}</td>
                  <td>{s.fecha}<br /><span className="muted">{s.hora_inicio}–{s.hora_fin} · {formatoHoras(horas)}</span></td>
                  <td className="num">{estudio ? moneda.format(horas * estudio.tarifa_hora) : '—'}</td>
                  <td><span className={claseEstado(s.estado)}>{s.estado}</span></td>
                  <td className="acciones">
                    <button className="ghost" onClick={() => setForm(s)}>Editar</button>
                    <button className="peligro" onClick={() => borrar(s)}>Eliminar</button>
                  </td>
                </tr>
              );
            })}
            {visibles.length === 0 && (
              <tr><td colSpan="6" className="muted">No hay sesiones que coincidan.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {form && <SesionForm sesion={form} estudios={estudios} onGuardar={guardar} onCerrar={() => setForm(null)} />}
    </>
  );
}
