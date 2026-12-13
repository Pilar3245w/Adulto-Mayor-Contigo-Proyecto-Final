import { q } from '../config/db.js';
export const campos = ['nombres','apellidos','dni','fecha_nacimiento','sexo','direccion','telefono','situacion_vulnerabilidad','observaciones','fotografia'];
const sel = "SELECT *, date_part('year',age(fecha_nacimiento))::int AS edad FROM adultos_mayores";
export const listar = (b = '') => q(`${sel} WHERE concat_ws(' ',nombres,apellidos,dni) ILIKE $1 ORDER BY id DESC`, [`%${b}%`]);
export const porId = async id => (await q(`${sel} WHERE id=$1`, [id]))[0];
export const crear = v => q(`INSERT INTO adultos_mayores(${campos}) VALUES(${campos.map((_, i) => '$' + (i + 1))}) RETURNING id`, v);
export const editar = (id, v) => q(`UPDATE adultos_mayores SET ${campos.map((c, i) => `${c}=$${i + 1}`)} WHERE id=$11`, [...v, id]);
export const eliminar = id => q('DELETE FROM adultos_mayores WHERE id=$1', [id]);
export const resumen = async () => (await q(`SELECT count(*)::int total,
 count(*) FILTER (WHERE estado_caso='Pendiente')::int pendientes,
 count(*) FILTER (WHERE estado_caso='En seguimiento')::int seguimiento,
 count(*) FILTER (WHERE estado_caso='Atendido')::int atendidos FROM adultos_mayores`))[0];
