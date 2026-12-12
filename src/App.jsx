import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Recuperar from './pages/Recuperar.jsx';
import NuevaContrasena from './pages/NuevaContrasena.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import Panel from './Panel.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/recuperar" element={<Recuperar />} />
      <Route path="/nueva-contrasena" element={<NuevaContrasena />} />
      {/* Todo lo demás exige sesión */}
      <Route element={<RutaProtegida />}>
        <Route path="/*" element={<Panel />} />
      </Route>
    </Routes>
  );
}
