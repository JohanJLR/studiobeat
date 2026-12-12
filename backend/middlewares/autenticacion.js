const { createClient } = require('@supabase/supabase-js');

let supabase; 
function cliente() {
  if (!supabase) {
    supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return supabase;
}

module.exports = async function autenticar(req, res, next) {
  const coincidencia = /^Bearer (\S+)$/i.exec(req.headers.authorization || '');
  if (!coincidencia) return res.status(401).json({ mensaje: 'Token requerido.' });

  try {
    const { data, error } = await cliente().auth.getUser(coincidencia[1]);
    if (error) {
      if (!error.status || error.status >= 500) {
        return res.status(503).json({ mensaje: 'Servicio de autenticación no disponible.' });
      }
      return res.status(401).json({ mensaje: 'Token inválido o vencido.' });
    }
    if (!data.user) return res.status(401).json({ mensaje: 'Usuario no válido.' });
    req.usuario = data.user;
    next();
  } catch {
    return res.status(503).json({ mensaje: 'Servicio de autenticación no disponible.' });
  }
};
