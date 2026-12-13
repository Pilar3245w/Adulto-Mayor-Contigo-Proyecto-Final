import * as R from '../models/reporte.js';
const fecha = s => /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
export async function ver(req, res) {
  const { desde, hasta, estado } = req.query;
  const p = [fecha(desde), fecha(hasta), ['Pendiente', 'En seguimiento', 'Atendido'].includes(estado) ? estado : null];
  if (p[0] && p[1] && p[0] > p[1]) return res.status(400).json({ error: 'La fecha de inicio no puede ser mayor que la de fin' });
  const [tarjetas, meses, seguimientos] = await Promise.all([R.tarjetas(p), R.meses(p), R.seguimientos(p)]);
  res.json({ tarjetas, meses, seguimientos });
}
