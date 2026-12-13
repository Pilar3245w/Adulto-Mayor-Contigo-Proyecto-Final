import fs from 'fs/promises';
import { randomUUID } from 'crypto';
import * as A from '../models/adulto.js';
import * as S from '../models/seguimiento.js';
import { extension } from '../middlewares/upload.js';
const fallo = (res, error, s = 400) => res.status(s).json({ error });
const borrar = ruta => fs.unlink('.' + ruta).catch(() => {});
export const listar = async (req, res) => res.json(await A.listar(req.query.buscar));
export const resumen = async (req, res) => res.json(await A.resumen());
export async function ver(req, res) {
  const a = await A.porId(req.params.id);
  return a ? res.json(a) : fallo(res, 'Registro no encontrado', 404);
}
export async function guardar(req, res) {
  const id = req.params.id, previo = id ? await A.porId(id) : null;
  if (id && !previo) return fallo(res, 'Registro no encontrado', 404);
  const d = Object.fromEntries(A.campos.map(k => [k, String(req.body?.[k] || '').trim() || null]));
  const falta = A.campos.filter(k => !['telefono','observaciones','fotografia'].includes(k)).some(k => !d[k]);
  if (falta) return fallo(res, 'Completa los campos obligatorios');
  if (!/^\d{8}$/.test(d.dni)) return fallo(res, 'El DNI debe tener 8 dígitos');
  if (new Date(d.fecha_nacimiento) > new Date()) return fallo(res, 'Fecha de nacimiento no válida');
  if (d.telefono && !/^[\d +-]{6,15}$/.test(d.telefono)) return fallo(res, 'Teléfono no válido');
  const ext = req.file && extension(req.file.buffer);
  if (req.file && !ext) return fallo(res, 'La foto debe ser JPG, PNG o WEBP');
  if (!req.file && !previo) return fallo(res, 'La fotografía es obligatoria');
  d.fotografia = ext ? `/uploads/${randomUUID()}.${ext}` : previo.fotografia;
  if (ext) await fs.writeFile('.' + d.fotografia, req.file.buffer);
  const v = A.campos.map(k => d[k]);
  try { await (id ? A.editar(id, v) : A.crear(v)); }
  catch (e) { if (ext) await borrar(d.fotografia); throw e; }
  if (ext && previo) await borrar(previo.fotografia);
  res.json({ ok: true });
}
export async function eliminar(req, res) {
  const a = await A.porId(req.params.id);
  if (!a) return fallo(res, 'Registro no encontrado', 404);
  await A.eliminar(a.id); await borrar(a.fotografia); res.json({ ok: true });
}
export const seguimientos = async (req, res) => res.json(await S.listar(req.params.id));
export async function seguir(req, res) {
  const b = req.body || {};
  const v = [b.adulto_mayor_id, req.user.id, b.fecha, b.tipo_atencion, String(b.descripcion || '').trim(), b.estado_caso];
  if (v.some(x => !x)) return fallo(res, 'Completa todos los campos');
  await S.crear(v); res.json({ ok: true });
}
