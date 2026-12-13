// Limita los intentos fallidos de inicio de sesión (en memoria).
const intentos = new Map();
const VENTANA = 15 * 60 * 1000;
setInterval(() => { const t = Date.now(); for (const [k, v] of intentos) if (v.hasta < t) intentos.delete(k); }, 60000).unref();
export function limiteLogin(req, res, next) {
  const ip = req.ip, user = String(req.body?.username || '').toLowerCase();
  const reglas = [{ k: `u|${ip}|${user}`, max: 5 }, { k: `i|${ip}`, max: 30 }]; // por usuario y por IP
  const ahora = Date.now();
  for (const { k, max } of reglas) {
    const e = intentos.get(k);
    if (e && e.hasta > ahora && e.n >= max)
      return res.status(429).json({ error: `Demasiados intentos fallidos. Espera ${Math.ceil((e.hasta - ahora) / 60000)} minutos e inténtalo de nuevo` });
  }
  res.on('finish', () => {
    for (const { k } of reglas) {
      if (res.statusCode === 200) { if (k.startsWith('u|')) intentos.delete(k); continue; }
      if (res.statusCode !== 401) continue;
      const e = intentos.get(k), t = Date.now();
      if (e && e.hasta > t) e.n++; else intentos.set(k, { n: 1, hasta: t + VENTANA });
    }
  });
  next();
}
