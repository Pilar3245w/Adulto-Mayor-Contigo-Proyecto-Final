import { q } from '../config/db.js';
export const adultos = () => q(`SELECT id, nombres, apellidos, dni, fotografia, estado_caso, fecha_registro
 FROM adultos_mayores ORDER BY fecha_registro DESC, id DESC LIMIT 5`);
export const seguimientos = () => q(`SELECT s.id, s.fecha, s.tipo_atencion, s.estado_caso, a.nombres||' '||a.apellidos AS adulto
 FROM seguimientos s JOIN adultos_mayores a ON a.id = s.adulto_mayor_id ORDER BY s.fecha DESC, s.id DESC LIMIT 5`);
