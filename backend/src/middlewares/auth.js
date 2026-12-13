import jwt from 'jsonwebtoken';
import { porId } from '../models/usuario.js';
const usuarioDe = async t => { try { return await porId(jwt.verify(t, process.env.JWT_SECRET).id); } catch { return null; } };
export async function auth(req, res, next) {
  req.user = await usuarioDe((req.headers.authorization || '').slice(7));
  return req.user ? next() : res.status(401).json({ error: 'Inicia sesión' });
}
// Fotografías: <img> no envía encabezados, así que se validan con la cookie de sesión.
export async function fotos(req, res, next) {
  const t = /(?:^|;\s*)token=([^;]+)/.exec(req.headers.cookie || '')?.[1];
  return (await usuarioDe(t)) ? next() : res.status(401).end();
}
export const admin = (req, res, next) =>
  req.user.rol === 'administrador' ? next() : res.status(403).json({ error: 'No tienes permiso' });
