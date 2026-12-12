import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { supabase } from '../services/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { sesion, cargando, recuperando } = useAuth();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function ingresar(e) {
    e.preventDefault();
    setError('');
    setOcupado(true);
    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    if (error) setError('No fue posible iniciar sesión. Verifica tus credenciales.');
    setOcupado(false);
  }

  if (cargando) return <p className="auth-panel">Verificando sesión…</p>;
  if (recuperando) return <Navigate to="/nueva-contrasena" replace />;
  if (sesion) return <Navigate to="/" replace />;

  return (
    <section className="auth-panel">
      <h1>Bienvenido a StudioBeat</h1>
      <p>Ingresa para administrar tus estudios y sesiones de grabación.</p>
      <form onSubmit={ingresar}>
        <label>Correo
          <input type="email" required autoComplete="email" value={correo} onChange={e => setCorreo(e.target.value)} />
        </label>
        <label>Contraseña
          <input type="password" required autoComplete="current-password" value={clave} onChange={e => setClave(e.target.value)} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="primary" disabled={ocupado}>{ocupado ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
      <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
    </section>
  );
}
