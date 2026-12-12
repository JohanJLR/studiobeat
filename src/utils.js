export const ESTADOS_ESTUDIO = ['Activo', 'Mantenimiento', 'Inactivo'];
export const ESTADOS_SESION = ['Programada', 'En curso', 'Finalizada', 'Cancelada'];
export const ACTIVOS = ['Programada', 'En curso']; // estados que ocupan el estudio

export const moneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export const aMinutos = hora => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

export const horasDeSesion = (inicio, fin) => (aMinutos(fin) - aMinutos(inicio)) / 60;

export const formatoHoras = h => `${Number.isInteger(h) ? h : h.toFixed(1)} h`;

export const claseEstado = estado => 'pill ' + estado.toLowerCase().replace(/\s+/g, '-');

export const hoyLocal = () => {
  const d = new Date();
  const dos = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
};

export const porInicio = (a, b) => (a.fecha + a.hora_inicio).localeCompare(b.fecha + b.hora_inicio);
