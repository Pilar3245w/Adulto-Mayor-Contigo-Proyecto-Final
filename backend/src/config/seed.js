import fs from 'fs';
import bcrypt from 'bcryptjs';
import { db, q } from './db.js';
export async function init() {
  await q(fs.readFileSync(new URL('./init.sql', import.meta.url), 'utf8'));
  if ((await q('SELECT 1 FROM usuarios LIMIT 1')).length) return;
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    for (const [n, a, u, rol, pass] of [
      ['Ana', 'Quispe', 'admin', 'administrador', process.env.ADMIN_PASSWORD],
      ['Luis', 'Mamani', 'social', 'trabajador_social', process.env.SOCIAL_PASSWORD]])
      await c.query('INSERT INTO usuarios(nombres,apellidos,correo,username,password_hash,rol) VALUES($1,$2,$3,$4,$5,$6)',
        [n, a, `${u}@contigo.test`, u, await bcrypt.hash(pass, 10), rol]);
    const datos = [
      ['Rosa','Flores Díaz','00000001','1945-03-12','Femenino','Vive sola','Pendiente','#2563eb'],
      ['Julio','Condori Apaza','00000002','1940-07-01','Masculino','Movilidad reducida','En seguimiento','#16a34a'],
      ['María','Huamán Soto','00000003','1950-11-23','Femenino','Escasos recursos','Atendido','#0891b2'],
      ['Pedro','Vilca Ramos','00000004','1948-01-30','Masculino','Abandono familiar','Pendiente','#1d4ed8'],
      ['Elena','Choque Luna','00000005','1938-09-09','Femenino','Enfermedad crónica','En seguimiento','#15803d']];
    for (const [i, [n, a, dni, f, s, sit, est, color]] of datos.entries()) {
      const foto = `ejemplo-${i + 1}.svg`;
      fs.writeFileSync(`uploads/${foto}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${color}"/><circle cx="50" cy="38" r="18" fill="#fff"/><path d="M18 100c0-48 64-48 64 0" fill="#fff"/></svg>`);
      await c.query('INSERT INTO adultos_mayores(nombres,apellidos,dni,fecha_nacimiento,sexo,direccion,situacion_vulnerabilidad,fotografia,estado_caso) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [n, a, dni, f, s, `Calle Ficticia ${100 + i}`, sit, `/uploads/${foto}`, est]);
    }
    await c.query('COMMIT');
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}
