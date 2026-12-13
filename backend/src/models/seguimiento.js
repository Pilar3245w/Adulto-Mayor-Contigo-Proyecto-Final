import { db, q } from '../config/db.js';
const SEL = `SELECT s.id, s.adulto_mayor_id, s.usuario_id, s.fecha, s.tipo_atencion, s.descripcion, s.estado_caso,
 a.nombres||' '||a.apellidos AS adulto, a.dni, u.nombres||' '||u.apellidos AS responsable
 FROM seguimientos s JOIN adultos_mayores a ON a.id=s.adulto_mayor_id JOIN usuarios u ON u.id=s.usuario_id`;
export const listar = id => q(`SELECT s.*, u.nombres||' '||u.apellidos AS responsable FROM seguimientos s
 JOIN usuarios u ON u.id=s.usuario_id WHERE adulto_mayor_id=$1 ORDER BY fecha DESC, s.id DESC`, [id]);
export const todos = () => q(`${SEL} ORDER BY s.fecha DESC, s.id DESC`);
export const porId = async id => (await q(`${SEL} WHERE s.id=$1`, [id]))[0];
// El estado del caso del adulto mayor es el del seguimiento más reciente.
const recalcular = (c, id) => c.query(`UPDATE adultos_mayores SET estado_caso = COALESCE(
 (SELECT estado_caso FROM seguimientos WHERE adulto_mayor_id=$1 ORDER BY fecha DESC, id DESC LIMIT 1), estado_caso) WHERE id=$1`, [id]);
async function transaccion(fn) {
  const c = await db.connect();
  try { await c.query('BEGIN'); await fn(c); await c.query('COMMIT'); }
  catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}
// v = [adulto_mayor_id, usuario_id, fecha, tipo_atencion, descripcion, estado_caso]
export const crear = v => transaccion(async c => {
  await c.query('SELECT 1 FROM adultos_mayores WHERE id=$1 FOR UPDATE', [v[0]]);
  await c.query('INSERT INTO seguimientos(adulto_mayor_id,usuario_id,fecha,tipo_atencion,descripcion,estado_caso) VALUES($1,$2,$3,$4,$5,$6)', v);
  await recalcular(c, v[0]);
});
// v = [adulto_mayor_id, fecha, tipo_atencion, descripcion, estado_caso]
export const editar = (id, v, anterior) => transaccion(async c => {
  await c.query('UPDATE seguimientos SET adulto_mayor_id=$1, fecha=$2, tipo_atencion=$3, descripcion=$4, estado_caso=$5 WHERE id=$6', [...v, id]);
  await recalcular(c, anterior);
  if (Number(v[0]) !== Number(anterior)) await recalcular(c, v[0]);
});
export const eliminar = (id, adulto) => transaccion(async c => {
  await c.query('DELETE FROM seguimientos WHERE id=$1', [id]);
  await recalcular(c, adulto);
});
