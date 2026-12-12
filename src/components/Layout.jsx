import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout({ avisos }) {
  const { sesion, cerrarSesion } = useAuth();
  const correo = sesion?.user?.email || '';

  return (
    <div className="shell">
      <aside>
        <NavLink className="brand" to="/">
          <span className="logo" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
          <span>studio<b>beat</b></span>
        </NavLink>

        <nav aria-label="Principal">
          <NavLink to="/" end>Inicio</NavLink>
          <NavLink to="/estudios">Estudios</NavLink>
          <NavLink to="/sesiones">Sesiones</NavLink>
        </nav>

        <div className="profile">
          <small title={correo}>{correo}</small>
          <button className="ghost" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </aside>

      <main>
        {avisos}
        <Outlet />
      </main>
    </div>
  );
}
