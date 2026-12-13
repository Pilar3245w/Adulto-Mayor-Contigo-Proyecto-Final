import jwt from 'jsonwebtoken';
import { porId } from '../models/usuario.js';
export async function auth(req, res, next) {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').slice(7), process.env.JWT_SECRET);
    req.user = await porId(id);
  } catch { /* token inválido */ }
  return req.user ? next() : res.status(401).json({ error: 'Inicia sesión' });
}
export const admin = (req, res, next) =>
  req.user.rol === 'administrador' ? next() : res.status(403).json({ error: 'No tienes permiso' });
