import pg from 'pg';
pg.types.setTypeParser(1082, v => v); // DATE como texto
export const db = new pg.Pool();
export const q = async (sql, p) => (await db.query(sql, p)).rows;
