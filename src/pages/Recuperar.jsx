import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../services/supabase.js';

export default function Recuperar() {
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError('');
    setMensaje('');
    setOcupado(true);
    const { error } = await supabase.auth.resetPasswordForEmail(correo.trim(), {
      redirectTo: window.location.origin + '/nueva-contrasena',
    });
    if (error) setError('No fue posible enviar la solicitud. Intenta más tarde.');
    else setMensaje('Si el correo está registrado, recibirás un enlace de recuperación.');
    setOcupado(false);
  }

  return (
    <section className="auth-panel">
      <h1>Recuperar acceso</h1>
      <p>Te enviaremos un enlace para crear una nueva contraseña.</p>
      <form onSubmit={enviar}>
        <label>Correo
          <input type="email" required value={correo} onChange={e => setCorreo(e.target.value)} />
        </label>
        <button className="primary" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Enviar enlace'}</button>
      </form>
      {mensaje && <p role="status" className="success">{mensaje}</p>}
      {error && <p role="alert" className="error">{error}</p>}
      <Link to="/login">Volver al login</Link>
    </section>
  );
}
