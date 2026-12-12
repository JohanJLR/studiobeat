import React from 'react';

export default function Avisos({ error, mensaje, cargando }) {
  return (
    <>
      {error && <p role="alert" className="error">{error}</p>}
      {mensaje && <p role="status" className="success">{mensaje}</p>}
      {cargando && <p className="muted">Consultando API…</p>}
    </>
  );
}
