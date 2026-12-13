import { q } from '../config/db.js';
// Parámetros: [desde, hasta, estado]. Las fechas filtran por fecha de registro del adulto mayor.
const A = `FROM adultos_mayores WHERE ($1::date IS NULL OR fecha_registro::date >= $1)
 AND ($2::date IS NULL OR fecha_registro::date <= $2) AND ($3::text IS NULL OR estado_caso = $3)`;
export const tarjetas = async p => (await q(`SELECT count(*)::int total,
 count(*) FILTER (WHERE estado_caso='Pendiente')::int pendientes,
 count(*) FILTER (WHERE estado_caso='En seguimiento')::int seguimiento,
 count(*) FILTER (WHERE estado_caso='Atendido')::int atendidos ${A}`, p))[0];
export const meses = p => q(`WITH f AS (SELECT fecha_registro ${A})
 SELECT mes, total FROM (SELECT m, to_char(m,'YYYY-MM') AS mes, count(f.fecha_registro)::int AS total
 FROM generate_series((SELECT date_trunc('month',min(fecha_registro)) FROM f),
 (SELECT date_trunc('month',max(fecha_registro)) FROM f), interval '1 month') m
 LEFT JOIN f ON date_trunc('month',f.fecha_registro)=m GROUP BY m ORDER BY m DESC LIMIT 12) x ORDER BY m`, p);
// Las fechas filtran por la fecha del seguimiento.
export const seguimientos = p => q(`SELECT s.id, s.fecha, s.tipo_atencion, s.estado_caso,
 a.nombres||' '||a.apellidos AS adulto, u.nombres||' '||u.apellidos AS responsable
 FROM seguimientos s JOIN adultos_mayores a ON a.id=s.adulto_mayor_id JOIN usuarios u ON u.id=s.usuario_id
 WHERE ($1::date IS NULL OR s.fecha >= $1) AND ($2::date IS NULL OR s.fecha <= $2) AND ($3::text IS NULL OR s.estado_caso = $3)
 ORDER BY s.fecha DESC, s.id DESC LIMIT 10`, p);
