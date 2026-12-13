import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as U from '../models/usuario.js';
const fallo = (res, error, s = 400) => res.status(s).json({ error });
export async function login(req, res) {
  const { username = '', password = '' } = req.body || {};
  const u = await U.porUsername(username);
  if (!u || !(await bcrypt.compare(password, u.password_hash))) return fallo(res, 'Usuario o contraseña incorrectos', 401);
  const { password_hash, ...user } = u;
  const token = jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'strict', secure: req.secure }); // para ver las fotografías
  res.json({ user, token });
}
export function logout(req, res) { res.clearCookie('token'); res.json({ ok: true }); }
export const listar = async (req, res) => res.json(await U.listar());
export async function guardar(req, res) {
  const b = req.body || {}, id = req.params.id;
  const v = ['nombres','apellidos','correo','username','rol'].map(k => String(b[k] || '').trim());
  if (v.some(x => !x) || !/^\S+@\S+\.\S+$/.test(v[2])) return fallo(res, 'Completa todos los campos con un correo válido');
  if ((!id || b.password) && String(b.password || '').length < 8) return fallo(res, 'La contraseña requiere 8 caracteres o más');
  if (Number(id) === req.user.id && v[4] !== 'administrador') return fallo(res, 'No puedes quitarte tu rol');
  const dup = await U.duplicado(v[3], v[2], id || 0);
  if (dup) return fallo(res, dup.username.toLowerCase() === v[3].toLowerCase() ? 'Ese nombre de usuario ya está en uso' : 'Ese correo ya está registrado');
  const hash = b.password ? await bcrypt.hash(b.password, 10) : null;
  await (id ? U.editar(id, [...v, hash]) : U.crear([...v, hash]));
  res.json({ ok: true });
}
export async function eliminar(req, res) {
  if (Number(req.params.id) === req.user.id) return fallo(res, 'No puedes eliminar tu propia cuenta');
  await U.eliminar(req.params.id); res.json({ ok: true });
}
