import { q } from '../config/db.js';
const cols = 'id,nombres,apellidos,correo,username,rol';
export const porUsername = async u => (await q('SELECT * FROM usuarios WHERE username=$1', [u]))[0];
export const porId = async id => (await q(`SELECT ${cols} FROM usuarios WHERE id=$1`, [id]))[0];
export const listar = () => q(`SELECT ${cols} FROM usuarios ORDER BY id`);
export const crear = v => q('INSERT INTO usuarios(nombres,apellidos,correo,username,rol,password_hash) VALUES($1,$2,$3,$4,$5,$6)', v);
export const editar = (id, v) => q('UPDATE usuarios SET nombres=$1,apellidos=$2,correo=$3,username=$4,rol=$5,password_hash=COALESCE($6,password_hash) WHERE id=$7', [...v, id]);
export const eliminar = id => q('DELETE FROM usuarios WHERE id=$1', [id]);
export const duplicado = async (username, correo, id = 0) => (await q(
  'SELECT username FROM usuarios WHERE (lower(username)=lower($1) OR lower(correo)=lower($2)) AND id<>$3', [username, correo, id]))[0];
