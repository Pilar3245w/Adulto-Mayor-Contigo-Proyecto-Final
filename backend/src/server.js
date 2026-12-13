import express from 'express';
import helmet from 'helmet';
import { fotos } from './middlewares/auth.js';
import routes from './routes/index.js';
import { init } from './config/seed.js';
if (!process.env.JWT_SECRET) throw new Error('Falta JWT_SECRET');
const app = express();
app.set('trust proxy', 1);
app.use(helmet(), express.json());
app.use('/uploads', fotos, express.static('uploads', { setHeaders: r => r.setHeader('Cache-Control', 'private, max-age=3600') }));
app.use('/api', routes);
app.use((e, req, res, next) => {
  const msg = { 23505: 'Ya existe un registro con ese DNI, usuario o correo', 23503: 'No se puede: tiene registros relacionados o no existe', 23514: 'Hay un valor no permitido', LIMIT_FILE_SIZE: 'La foto no debe superar 2 MB' }[e.code];
  if (!msg) console.error(e);
  res.status(msg ? 400 : e.status || 500).json({ error: msg || 'No se pudo completar la operación' });
});
await init();
app.listen(3000);
