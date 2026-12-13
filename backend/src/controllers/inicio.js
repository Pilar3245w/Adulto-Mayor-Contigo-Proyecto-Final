import { resumen } from '../models/adulto.js';
import * as I from '../models/inicio.js';
export async function ver(req, res) {
  const [r, adultos, seguimientos] = await Promise.all([resumen(), I.adultos(), I.seguimientos()]);
  res.json({ resumen: r, adultos, seguimientos });
}
