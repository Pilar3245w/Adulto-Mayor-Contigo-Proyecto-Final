import * as S from '../models/seguimiento.js';
const fallo = (res, error, s = 400) => res.status(s).json({ error });
const TIPOS = ['Visita domiciliaria', 'Llamada', 'Otra'];
const ESTADOS = ['Pendiente', 'En seguimiento', 'Atendido'];
// El administrador gestiona todos; el trabajador social, los que él registró.
const puede = (u, s) => u.rol === 'administrador' || s.usuario_id === u.id;
export const listar = async (req, res) => res.json(await S.todos());
export async function guardar(req, res) {
  const b = req.body || {}, id = req.params.id;
  const v = [Number(b.adulto_mayor_id), b.fecha, b.tipo_atencion, String(b.descripcion || '').trim(), b.estado_caso];
  if (!v[0] || !/^\d{4}-\d{2}-\d{2}$/.test(v[1]) || !v[3] || !TIPOS.includes(v[2]) || !ESTADOS.includes(v[4]))
    return fallo(res, 'Completa todos los campos obligatorios');
  if (id) {
    const s = await S.porId(id);
    if (!s) return fallo(res, 'Seguimiento no encontrado', 404);
    if (!puede(req.user, s)) return fallo(res, 'Solo puedes editar los seguimientos que registraste', 403);
    await S.editar(id, v, s.adulto_mayor_id);
  } else await S.crear([v[0], req.user.id, ...v.slice(1)]);
  res.json({ ok: true });
}
export async function eliminar(req, res) {
  const s = await S.porId(req.params.id);
  if (!s) return fallo(res, 'Seguimiento no encontrado', 404);
  if (!puede(req.user, s)) return fallo(res, 'Solo puedes eliminar los seguimientos que registraste', 403);
  await S.eliminar(s.id, s.adulto_mayor_id);
  res.json({ ok: true });
}
