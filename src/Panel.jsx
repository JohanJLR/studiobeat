import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Avisos from './components/Avisos.jsx';
import Inicio from './pages/Inicio.jsx';
import Estudios from './pages/Estudios.jsx';
import Sesiones from './pages/Sesiones.jsx';
import * as api from './services/api.js';

export default function Panel() {
  const [estudios, setEstudios] = useState([]);
  const [sesiones, setSesiones] = useState([]);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true; 
    Promise.all([api.obtenerEstudios(), api.obtenerSesiones()])
      .then(([e, s]) => {
        if (!activo) return;
        setEstudios(e);
        setSesiones(s);
      })
      .catch(e => activo && setError('No se pudo conectar a la API: ' + e.message))
      .finally(() => activo && setCargando(false));
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    if (!mensaje) return;
    const t = setTimeout(() => setMensaje(''), 4000);
    return () => clearTimeout(t);
  }, [mensaje]);

  async function guardarEstudio(id, datos) {
    if (id) await api.actualizarEstudio(id, datos);
    else await api.crearEstudio(datos);
    setEstudios(await api.obtenerEstudios());
    setMensaje(id ? 'Estudio actualizado.' : 'Estudio registrado.');
  }
  async function eliminarEstudio(id) {
    await api.eliminarEstudio(id);
    setEstudios(await api.obtenerEstudios());
    setMensaje('Estudio eliminado.');
  }
  async function guardarSesion(id, datos) {
    if (id) await api.actualizarSesion(id, datos);
    else await api.crearSesion(datos);
    setSesiones(await api.obtenerSesiones());
    setMensaje(id ? 'Sesión actualizada.' : 'Sesión registrada.');
  }
  async function eliminarSesion(id) {
    await api.eliminarSesion(id);
    setSesiones(await api.obtenerSesiones());
    setMensaje('Sesión eliminada.');
  }

  return (
    <Routes>
      <Route element={<Layout avisos={<Avisos error={error} mensaje={mensaje} cargando={cargando} />} />}>
        <Route index element={<Inicio estudios={estudios} sesiones={sesiones} />} />
        <Route
          path="estudios"
          element={<Estudios estudios={estudios} sesiones={sesiones} guardar={guardarEstudio} eliminar={eliminarEstudio} />}
        />
        <Route
          path="sesiones"
          element={<Sesiones estudios={estudios} sesiones={sesiones} guardar={guardarSesion} eliminar={eliminarSesion} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
