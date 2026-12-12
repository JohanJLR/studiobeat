import { supabase } from './supabase.js';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function solicitar(ruta, opciones = {}) {
  const { data: { session }, error: errorSesion } = await supabase.auth.getSession();
  if (errorSesion || !session) throw new Error('Sesión no disponible.');

  const respuesta = await fetch(`${BASE}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...opciones.headers,
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => ({}));
    throw new Error(cuerpo.mensaje || cuerpo.message || `Error HTTP ${respuesta.status}`);
  }
  return respuesta.status === 204 ? null : respuesta.json();
}

const enviar = (metodo, ruta, datos) => solicitar(ruta, { method: metodo, body: JSON.stringify(datos) });

export const obtenerEstudios = () => solicitar('/estudios');
export const crearEstudio = datos => enviar('POST', '/estudios', datos);
export const actualizarEstudio = (id, datos) => enviar('PUT', `/estudios/${id}`, datos);
export const eliminarEstudio = id => solicitar(`/estudios/${id}`, { method: 'DELETE' });

export const obtenerSesiones = () => solicitar('/sesiones');
export const crearSesion = datos => enviar('POST', '/sesiones', datos);
export const actualizarSesion = (id, datos) => enviar('PUT', `/sesiones/${id}`, datos);
export const eliminarSesion = id => solicitar(`/sesiones/${id}`, { method: 'DELETE' });
