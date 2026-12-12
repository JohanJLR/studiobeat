import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function NuevaContrasena() {
  const { sesion, cargando, recuperando } = useAuth();
  const navegar = useNavigate();
  const [clave, setClave] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function guardar(e) {
    e.preventDefault();
    setError('');
    if (clave !== confirmar) return setError('Las contraseñas no coinciden.');
    setOcupado(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: clave });
      if (error) throw error;
      await supabase.auth.signOut();
      navegar('/login', { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  if (cargando) return <p className="auth-panel">Validando enlace…</p>;

  if (!sesion || !recuperando) {
    return (
      <section className="auth-panel">
        <h1>Enlace no válido</h1>
        <p>El enlace venció o ya fue usado. Solicita uno nuevo.</p>
        <Link to="/recuperar">Recuperar contraseña</Link>
      </section>
    );
  }

  return (
    <section className="auth-panel">
      <h1>Nueva contraseña</h1>
      <form onSubmit={guardar}>
        <label>Contraseña
          <input type="password" minLength={8} required autoComplete="new-password" value={clave} onChange={e => setClave(e.target.value)} />
        </label>
        <label>Confirmar contraseña
          <input type="password" minLength={8} required autoComplete="new-password" value={confirmar} onChange={e => setConfirmar(e.target.value)} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="primary" disabled={ocupado}>Guardar contraseña</button>
      </form>
    </section>
  );
}
