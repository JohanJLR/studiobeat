import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RutaProtegida() {
  const { sesion, cargando, recuperando } = useAuth();
  if (cargando) return <p className="auth-panel">Verificando sesión…</p>;
  if (recuperando) return <Navigate to="/nueva-contrasena" replace />;
  return sesion ? <Outlet /> : <Navigate to="/login" replace />;
}
